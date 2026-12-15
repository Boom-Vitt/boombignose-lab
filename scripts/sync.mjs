import { appendFile, readFile, writeFile } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'
import { publicList, orgCard, request } from './hub.ts'
import { ocrSlug, labUrl } from '../src/lib/lab.ts'
import { catalog, fingerprint } from './catalog.mjs'
import assert from 'node:assert/strict'
const curated = JSON.parse(await readFile('curated.json', 'utf8'))
async function fromHub() {
  const docs = await publicList()
  const ocr = docs.find((m) => m.id === 'BoomBigNoseLab/' + ocrSlug)
  if (ocr) assert(/^[a-f0-9]{40}$/.test(ocr.sha))
  const text = async (url) => (await request(url)).text()
  const [org, card] = await Promise.all([
    text(orgCard),
    ocr ? text(labUrl + '/' + ocrSlug + '/raw/' + ocr.sha + '/README.md') : '',
  ])
  return catalog(curated, docs, org, card)
}
let feed
for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    feed = await fromHub()
    break
  } catch (error) {
    if (attempt === 3) throw error
    console.warn('Hugging Face check failed, retrying', error.message)
    await delay(3000 * attempt)
  }
}
const digest = fingerprint(feed, process.env.GITHUB_SHA || 'local')
const checked = new Date().toISOString()
let published
if (
  process.env.GITHUB_ACTIONS === 'true' &&
  process.env.FORCE_BUILD !== 'true'
) {
  const url =
    'https://boom-vitt.github.io/boombignose-lab/sync.json?run=' +
    encodeURIComponent(process.env.GITHUB_RUN_ID)
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
  if (res.ok) published = await res.json()
  else assert.equal(res.status, 404, 'Could not verify live Pages version')
}
const changed = digest !== published?.digest
feed.report.checked = checked
const models = Object.keys(feed.report.models).length
const manifest = {
  checked,
  digest,
  models,
  notes: feed.models.length - models,
  revision: process.env.GITHUB_SHA || 'local',
}
await writeFile('src/feed.json', JSON.stringify(feed))
await writeFile('public/sync.json', JSON.stringify(manifest) + '\n')
const summary =
  checked +
  ' · ' +
  models +
  ' public models · ' +
  manifest.notes +
  ' lab notes · ' +
  (changed ? 'build required' : 'unchanged, keeping live deployment')
console.log(summary)
if (process.env.GITHUB_OUTPUT)
  await appendFile(process.env.GITHUB_OUTPUT, 'changed=' + changed + '\n')
if (process.env.GITHUB_STEP_SUMMARY)
  await appendFile(process.env.GITHUB_STEP_SUMMARY, summary + '\n')
