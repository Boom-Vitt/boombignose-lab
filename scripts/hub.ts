import type { Scores, Board, HubInfo } from '../src/lib/lab'
import type { Model } from '../src/payload-types'
export const owner = 'BoomBigNoseLab'
export const orgCard =
  'https://huggingface.co/spaces/BoomBigNoseLab/README/raw/main/README.md'
export type PublicModel = {
  id: string
  private: boolean
  sha: string
  gated: boolean | string
  createdAt: string
  lastModified: string
  downloads: number
  likes: number
  pipeline_tag?: string
  cardData?: {
    license?: string
    base_model?: string | string[]
    datasets?: string[]
    tags?: string[]
  }
}
const clean = (s: string) => s.replace(/[*_`]/g, '').trim()
const columns = (line: string) => line.split('|').slice(1, -1).map(clean)
function score(s: string) {
  const n = s.match(/^(\d+(?:\.\d+)?)(?:\s|$)/)
  return n ? Number(n[1]) : null
}
export function parseBenchmark(text: string, revision: string): Board {
  const lines = text.split(/\r?\n/)
  const start = lines.findIndex(
    (l) =>
      /^\|\s*Model\s*\|/.test(l) &&
      l.includes('CER clean-ref') &&
      l.includes('444') &&
      l.includes('WER'),
  )
  if (start < 0 || !text.includes('subset150'))
    throw Error('OCR evaluation format changed')
  const heading = columns(lines[start])
  if (
    heading.length !== 5 ||
    !/^CER /.test(heading[1]) ||
    !/^WER /.test(heading[2]) ||
    !heading[3].includes('clean-ref') ||
    !heading[4].includes('444')
  )
    throw Error('Unexpected metric order')
  const rows: Scores[] = []
  for (const line of lines.slice(start + 2)) {
    if (!line.startsWith('|')) break
    const parts = columns(line)
    if (parts.length !== 5) throw Error('Invalid row')
    const [label, ...numbers] = parts
    const [cer, wer, clean, full] = numbers.map(score)
    if ([cer, wer, clean, full].every((n) => n === null)) continue
    const ours = label.includes('this adapter')
    const name = ours
      ? 'Thai OCR LoRA'
      : label
          .replace(' (no fine-tune)', '')
          .replace(' (iApp)', '')
          .replace(' (claude CLI)', '')
          .replace(' (PorsukR)', '')
    rows.push({ name, cer, wer, clean, full, ours })
  }
  if (
    rows.length < 2 ||
    rows.filter((r) => r.ours && r.cer !== null && r.wer !== null).length !== 1
  )
    throw Error('OCR model not identified')
  const source = lines.find((l) =>
    l.startsWith('Per-source CER on subset150 (ours vs baseline)'),
  )
  const bySource = source
    ? Array.from(
        clean(source).matchAll(
          /(?:^.*?\): |· )([^·]+?) (\d+\.\d+) vs (\d+\.\d+)/g,
        ),
        ([, name, a, b]) => ({
          name: name.trim(),
          adapter: Number(a),
          base: Number(b),
        }),
      )
    : []
  return { revision, rows, bySource }
}
export function parseNotes(text: string) {
  const notes: Record<string, string> = {}
  for (const l of text.split(/\r?\n/)) {
    const [slug, language, description, license] = columns(l)
    if (
      !slug ||
      !/^[a-z0-9]+(-[a-z0-9]+)+$/.test(slug) ||
      !language ||
      !license ||
      !description ||
      /ไม่มีการเทรน/.test(description)
    )
      continue
    if (/fine-tune|CTC/i.test(description))
      notes[slug] = [language, description, license].join(' · ')
  }
  return notes
}
export function category(task = ''): Model['category'] {
  if (/audio|speech|voice|music/.test(task)) return 'Audio'
  if (/video/.test(task)) return 'Video'
  if (/3d/.test(task)) return '3D'
  if (/image|vision|object-detection|ocr/.test(task)) return 'Vision'
  if (/text|translation|language|question|summarization|sentence/.test(task))
    return 'Language'
  return 'Tools'
}
export function hubInfo(m: PublicModel): HubInfo {
  const card = m.cardData || {}
  const base = [card.base_model || []]
    .flat()
    .filter((x) => typeof x === 'string')
    .join(', ')
  return {
    id: m.id,
    sha: m.sha,
    lastModified: m.lastModified,
    downloads: m.downloads,
    likes: m.likes,
    task: m.pipeline_tag || '',
    datasets: (Array.isArray(card.datasets) ? card.datasets : []).filter(
      (x) => typeof x === 'string',
    ),
    license: typeof card.license === 'string' ? card.license.toUpperCase() : '',
    base,
    gated: Boolean(m.gated),
  }
}
export async function request(url: string) {
  const resp = await fetch(url, {
    signal: AbortSignal.timeout(18000),
    headers: { 'User-Agent': 'BoomBigNose-Lab/1.0' },
  })
  if (!resp.ok) throw Error('Hugging Face ' + resp.status)
  return resp
}
export async function publicList() {
  let url =
    'https://huggingface.co/api/models?author=' +
    owner +
    '&full=true&cardData=true&limit=100'
  const seen = new Set<string>()
  const models: PublicModel[] = []
  while (url) {
    const endpoint = new URL(url)
    if (
      endpoint.origin !== 'https://huggingface.co' ||
      endpoint.pathname !== '/api/models' ||
      seen.has(url)
    )
      throw Error('Bad pagination')
    seen.add(url)
    const res = await request(url)
    const docs: PublicModel[] = await res.json()
    if (!Array.isArray(docs)) throw Error('Bad list')
    for (const m of docs) {
      if (m.private !== false || !m.id?.startsWith(owner + '/')) continue
      if (!/^[\w.-]+$/.test(m.id.split('/')[1]) || !m.sha || !m.lastModified)
        throw Error('Invalid metadata')
      models.push(m)
    }
    url = res.headers.get('link')?.match(/<([^>]+)>;\s*rel="next"/)?.[1] || ''
  }
  return models
}
