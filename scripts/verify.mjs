import { readFileSync, existsSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const feed = JSON.parse(readFileSync('src/feed.json'))
assert.deepEqual(
  readFileSync('public/sync.json'),
  readFileSync('out/sync.json'),
)
for (const page of [
  '',
  'models/',
  'projects/',
  'about/',
  ...feed.models.map((m) => 'models/' + m.slug + '/'),
  ...feed.projects.map((m) => 'projects/' + m.slug + '/'),
]) {
  const html = readFileSync('out/' + page + 'index.html', 'utf8')
  assert(
    !/Try OCR|localhost:3000|href="\/admin|\/api\/media\/file\/|\/ocr\/read/.test(
      html,
    ),
    'Local URL in public output',
  )
  for (const [, url] of html.matchAll(/ (?:href|src)="(\/[^"]*)"/g)) {
    const path = decodeURIComponent(url.split(/[?#]/)[0])
    assert(
      path.startsWith('/boombignose-lab/') &&
        existsSync('out/' + path.slice('/boombignose-lab/'.length)),
      'Missing asset or route ' + path,
    )
  }
}
for (const file of readdirSync('out', { recursive: true })) {
  assert(
    !/\.(db|env|safetensors|pem|map)$|^(_?admin|api|ocr)(\/|$)/.test(file),
    'Unexpected export path',
  )
}
console.log('Verified all public pages and linked assets')
