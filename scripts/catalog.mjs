import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { category, hubInfo, owner, parseBenchmark, parseNotes } from './hub.ts'
import { labUrl, ocrSlug } from '../src/lib/lab.ts'

export const slugify = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
export function fingerprint(feed, revision) {
  return createHash('sha256')
    .update(JSON.stringify({ revision, feed }))
    .digest('hex')
}

export function catalog(curated, docs, orgMarkdown, ocrMarkdown) {
  const notes = parseNotes(orgMarkdown)
  assert(Object.keys(notes).length, 'Missing public lab notes')
  const report = { models: {}, notes: {}, warnings: [] }
  const bySlug = new Map()
  const featured = new Map(curated.featured.map((item) => [item.slug, item]))
  const publicDocs = docs
    .filter((m) => m.private === false && m.id.startsWith(owner + '/'))
    .sort((a, b) => a.id.localeCompare(b.id))
  assert(publicDocs.length, 'Unexpected empty public list')
  let id = Math.max(0, ...curated.featured.map((item) => item.id))
  for (const doc of publicDocs) {
    const name = doc.id.slice(owner.length + 1)
    const slug = slugify(name)
    assert(
      /^[\w.-]+$/.test(name) && slug && !bySlug.has(slug),
      'Invalid or duplicate slug',
    )
    assert(
      /^[0-9a-f]{40}$/.test(doc.sha) &&
        Number.isFinite(Date.parse(doc.lastModified)),
      'Invalid repository revision',
    )
    const info = hubInfo(doc)
    const seed = featured.get(slug)
    if (seed)
      assert.equal(seed.slug, name, 'Repository collides with curated work')
    const tags = Array.isArray(doc.cardData?.tags)
      ? doc.cardData.tags.filter((t) => typeof t === 'string' && t)
      : []
    const row = {
      ...seed,
      slug,
      id: seed?.id ?? ++id,
      featured: !!seed,
      category: seed?.category || category(info.task),
      title: seed?.title || name,
      summary:
        seed?.summary ||
        ['โมเดลจาก BoomBigNoseLab', info.task, info.base]
          .filter(Boolean)
          .join(' · ')
          .slice(0, 275),
      tags: [
        info.gated ? 'Gated weights' : 'Public weights',
        ...(seed?.tags ||
          [...new Set([info.task, ...tags].filter(Boolean))].slice(0, 8)),
      ],
      releaseDate: doc.createdAt || null,
      baseModel: info.base || seed?.baseModel || null,
      license: info.license || null,
      dataset: info.datasets.join(' · ') || seed?.dataset || null,
      links: [{ id: 'hub', label: 'Hugging Face', url: labUrl + '/' + name }],
    }
    if (
      /^[\w.-]+\/[\w.-]+$/.test(info.base) &&
      !info.base.split('/').some((p) => /^\.+$/.test(p))
    )
      row.links.push({
        id: 'base',
        label: 'Base model',
        url: 'https://huggingface.co/' + info.base,
      })
    if (slug === ocrSlug) {
      report.board = parseBenchmark(ocrMarkdown, doc.sha)
      const ours = report.board.rows.find((r) => r.ours)
      row.benchmark =
        'CER ' +
        ours.cer.toFixed(4) +
        ' · WER ' +
        ours.wer.toFixed(4) +
        ' (150 ภาพ)'
      row.details +=
        '\n\nBuilt with dots.mocr. ตรวจเงื่อนไขของอะแดปเตอร์และโมเดลฐานก่อนใช้งาน'
    }
    report.models[slug] = info
    bySlug.set(slug, row)
  }
  for (const [slug, note] of Object.entries(notes)) {
    if (bySlug.has(slug)) continue
    const seed = featured.get(slug)
    const [language, method, license] = note.split(' · ')
    bySlug.set(slug, {
      ...seed,
      id: seed?.id ?? ++id,
      slug,
      title: seed?.title || slug,
      category: 'Audio',
      featured: !!seed,
      summary: seed?.summary || [language, method].join(' · '),
      license: license.toUpperCase() + ' (metadata)',
      tags: ['Private weights', ...(seed?.tags || ['ASR', language])],
      details: [
        seed?.details,
        'ข้อมูลจากแล็บ · ' + language + '\n' + method,
        'แสดงเฉพาะข้อมูลการฝึกที่แล็บเปิดเผยไว้',
      ]
        .filter(Boolean)
        .join('\n\n'),
      links: [{ id: 'lab', label: 'Lab notes', url: labUrl }],
    })
  }
  const models = Array.from(bySlug.values()).sort(
    (a, b) =>
      (b.releaseDate || '').localeCompare(a.releaseDate || '') || b.id - a.id,
  )
  return {
    settings: curated.settings,
    projects: curated.projects,
    models,
    report,
  }
}
