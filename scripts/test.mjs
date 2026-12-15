import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalog, fingerprint } from './catalog.mjs'
import { publicList } from './hub.ts'
import curated from '../curated.json' with { type: 'json' }
const model = {
  id: 'BoomBigNoseLab/My_New_Model',
  sha: 'a'.repeat(40),
  private: false,
  lastModified: '2026-12-01T00:00:00Z',
  pipeline_tag: 'automatic-speech-recognition',
  downloads: 1,
  likes: 2,
}
const note = '| test-voice | ภาษาไทย | CTC | MIT |'
const get = (docs) => catalog(curated, docs, note, '')
test('Discover public models and lab notes only', () => {
  const feed = get([
    model,
    { ...model, id: 'BoomBigNoseLab/hidden', private: true },
    { ...model, id: 'Another/example' },
  ])
  assert.equal(feed.models.length, 2)
  const row = feed.models.find((m) => m.slug === 'my-new-model')
  assert.equal(row.category, 'Audio')
  assert.equal(row.links[0].url, 'https://huggingface.co/' + model.id)
  assert.equal(feed.report.models[row.slug].likes, 2)
  assert.equal(
    feed.models.find((m) => m.slug === 'test-voice').tags[0],
    'Private weights',
  )
})
test('Detect upstream and source changes without timestamp churn', () => {
  const digest = (model, ref = 'a') => fingerprint(get([model]), ref)
  assert.equal(digest(model), digest({ ...model }))
  assert.notEqual(digest(model), digest({ ...model, downloads: 2 }))
  assert.notEqual(digest(model), digest(model, 'b'))
})
test('Reject conflicting URLs, missing data and unreadable benchmarks', () => {
  assert.throws(() =>
    get([model, { ...model, id: 'BoomBigNoseLab/my-new-model' }]),
  )
  assert.throws(() => get([]))
  assert.throws(() =>
    get([{ ...model, id: 'BoomBigNoseLab/thai-ocr-dots-mocr-lora' }]),
  )
})
test('Paginate and fail on outages', async (t) => {
  let n = 0
  const mock = t.mock.method(globalThis, 'fetch', async () =>
    ++n === 1
      ? Response.json([model], {
          headers: {
            link: '<https://huggingface.co/api/models?cursor=two>; rel="next"',
          },
        })
      : Response.json([{ ...model, id: 'BoomBigNoseLab/second' }]),
  )
  assert.equal((await publicList()).length, 2)
  mock.mock.mockImplementation(async () => new Response('', { status: 503 }))
  await assert.rejects(publicList(), /503/)
})
