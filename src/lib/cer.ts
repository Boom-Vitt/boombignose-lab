// Unicode code points after NFC and whitespace normalization, reference as denominator.
export function compareText(reference: string, prediction: string) {
  const normalize = (s: string) =>
    Array.from(s.normalize('NFC').trim().replace(/\s+/gu, ' '))
  const a = normalize(reference),
    b = normalize(prediction)
  const costs = Array.from(
    { length: a.length + 1 },
    () => new Uint16Array(b.length + 1),
  )
  for (let i = 0; i <= a.length; i++) costs[i][0] = i
  for (let j = 0; j <= b.length; j++) costs[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      costs[i][j] = Math.min(
        costs[i - 1][j] + 1,
        costs[i][j - 1] + 1,
        costs[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]),
      )
    }
  let i = a.length,
    j = b.length,
    added = 0,
    removed = 0,
    changed = 0
  while (i || j) {
    if (
      i &&
      j &&
      costs[i][j] === costs[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1])
    ) {
      if (a[i - 1] !== b[j - 1]) changed++
      i--
      j--
    } else if (i && costs[i][j] === costs[i - 1][j] + 1) {
      removed++
      i--
    } else {
      added++
      j--
    }
  }
  const edits = costs[a.length][b.length]
  return {
    edits,
    added,
    removed,
    changed,
    count: a.length,
    rate: a.length ? edits / a.length : null,
  }
}
