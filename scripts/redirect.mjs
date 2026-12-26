// The Lab lives at boombignose.org/lab now. Turn every exported page into a
// redirect to the same path there; GitHub Pages cannot send a real 301.
import assert from 'node:assert/strict'
import { readdirSync, writeFileSync } from 'node:fs'
const home = 'https://boombignose.org/lab/'
const pages = readdirSync('out', { recursive: true }).filter((file) => file.endsWith('.html'))
assert(pages.includes('index.html') && pages.includes('404.html'), 'Missing export')
for (const file of pages) {
  const path = file.replace(/index\.html$/, '')
  const url = home + (/^(404|_not-found)/.test(path) ? '' : path)
  writeFileSync(
    'out/' + file,
    `<!doctype html>
<html lang="th">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BoomBigNose Lab</title>
<link rel="canonical" href="${url}">
<script>location.replace('${home}' + location.pathname.replace(/^\\/boombignose-lab\\/?/, '') + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0; url=${url}">
<p>BoomBigNose Lab ย้ายไปที่ <a href="${url}">${url}</a></p>
</html>
`,
  )
}
console.log(`Redirected ${pages.length} pages to ${home}`)
