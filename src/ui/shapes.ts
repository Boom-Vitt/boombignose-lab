// Integer-grid solids. Only exposed cells enter the instanced mesh.
export type Cell = [number, number, number, number]
export function shapes() {
  const orange = 0xff7115,
    light = 0xff9d33,
    rust = 0xd94605,
    navy = 0x1e3456,
    ink = 0x0e1b34,
    white = 0xf6fbff
  const cells = new Map<string, Cell>()
  const key = (x: number, y: number, z: number) => [x, y, z].join(',')
  function put(x: number, y: number, z: number, c: number) {
    cells.set(key(x, y, z), [x, y, z, c])
  }
  function block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    r = 0,
  ) {
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++)
        for (let k = 0; k < d; k++) {
          const cut = [
            Math.min(i, w - i - 1),
            Math.min(j, h - j - 1),
            Math.min(k, d - k - 1),
          ].map((n) => Math.max(r - n, 0))
          if (cut.reduce((a, b) => a + b * b, 0) <= (r + 0.16) ** 2)
            put(x + i, y + j, z + k, c)
        }
  }
  function take(scale = 1) {
    const a: Cell[] = []
    for (const [x, y, z, c] of cells.values()) {
      if (
        ![
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
          [0, 0, -1],
          [-1, 0, 0],
          [0, -1, 0],
        ].every(([i, j, k]) => cells.has(key(x + i, y + j, z + k)))
      )
        a.push([x * scale, y * scale, z * scale, c])
    }
    cells.clear()
    return { points: a, size: scale }
  }
  // NoseBot
  block(-2, 11, -1, 5, 2, 4, rust)
  block(0, 12, 0, 1, 5, 1, navy)
  block(-1, 16, -1, 3, 3, 3, orange)
  block(-1, 18, 1, 1, 1, 1, 0xffde82)
  block(-10, -2, -7, 21, 15, 15, orange, 3)
  block(-8, -1, 6, 17, 12, 3, rust, 2)
  block(-8, 0, 7, 17, 11, 3, navy, 2)
  block(-7, 0, 8, 15, 10, 3, ink, 2)
  for (const s of [-1, 1]) {
    const x = s === 1 ? 3 : -4
    block(x, 4, 11, 2, 4, 1, white)
    block(s === 1 ? 5 : -6, 3, 11, 2, 1, 1, 0xfa6712)
    block(s === 1 ? 10 : -11, 1, -3, 2, 8, 7, ink, 1)
    block(s === 1 ? 11 : -12, 2, -2, 2, 6, 5, orange, 1)
    block(s * 12, 3, -1, 1, 3, 1, rust)
    block(s * 12, 3, 1, 1, 3, 1, rust)
  }
  block(-1, 3, 11, 3, 1, 1, orange)
  block(-3, -4, -2, 7, 2, 5, ink)
  block(-6, -11, -4, 13, 8, 10, orange, 2)
  block(-4, -10, 5, 9, 6, 1, rust, 1)
  block(-3, -9, 6, 7, 4, 1, ink)
  block(-2, -8, 7, 3, 1, 1, white)
  block(-2, -7, 7, 1, 1, 1, orange)
  block(1, -8, 7, 2, 1, 1, orange)
  for (const s of [-1, 1]) {
    block(s === 1 ? 6 : -8, -8, -2, 3, 4, 5, navy, 1)
    block(s === 1 ? 8 : -12, -9 + (s === 1 ? 0 : 2), -2, 5, 6, 6, orange, 1)
    block(s === 1 ? 9 : -11, -11 + (s === 1 ? 0 : 2), -1, 3, 2, 4, ink)
    block(s === 1 ? 2 : -4, -13, -1, 3, 3, 4, ink)
    block(s === 1 ? 1 : -6, -16, -2, 6, 4, 8, orange, 1)
    block(s === 1 ? 2 : -5, -16, -1, 4, 1, 6, rust)
  }
  const bot = take(1)
  for (let x = -16; x <= 16; x++)
    for (let y = -14; y <= 15; y++)
      for (let z = -14; z <= 14; z++) {
        const u = Math.abs(x)
        const folds =
          Math.sin(x * 0.58 + z * 0.46 + 1.5 * Math.sin(y * 0.52)) +
          Math.cos(y * 0.73 + 1.2 * Math.sin(z * 0.7) - x * 0.24) +
          Math.sin(z * 0.79 + Math.cos(x * 0.7))
        if (
          u > 0 &&
          ((u - 6) / 9.6) ** 2 + ((y - 2) / 11.5) ** 2 + (z / 14) ** 2 <
            0.94 + folds * 0.125
        )
          put(x, y, z, folds < -0.8 ? 0xd94209 : folds > 1 ? light : orange)
        if (y < -4 && u < 3 && Math.abs(z - 2 - y * 0.3) < 3) put(x, y, z, rust)
      }
  const brain = take(1.03)
  const pixels = (rows: string[], depth: number, scale: number) => {
    rows.forEach((row, i) =>
      [...row].forEach((n, j) => {
        if (n !== ' ')
          block(
            j * 2 - row.length,
            rows.length - i * 2,
            -depth,
            2,
            2,
            depth * 2,
            n === 'w' ? white : n === 'b' ? 0x568cff : orange,
          )
      }),
    )
    return take(scale)
  }
  const code = pixels(
    [
      '        x       ',
      '       xx       ',
      '   xx  xx  ww   ',
      '  xx   x    ww  ',
      ' xx   xx     ww ',
      '  xx  x     ww  ',
      '   xx x    ww   ',
      '     xx         ',
      '     x          ',
    ],
    2,
    1.08,
  )
  for (let i = -18; i <= 18; i++) {
    const h = Math.round(
      1 +
        (Math.cos(i * 0.53) + 1) * 5 * (1 - Math.abs(i) * 0.03) +
        Math.sin(i * 0.91) ** 2 * 3,
    )
    for (let j = -h; j <= h; j++)
      block(
        i,
        j,
        -2,
        1,
        1,
        5,
        Math.abs(j) > h - 2 ? light : Math.abs(i) % 5 === 0 ? white : orange,
      )
  }
  const wave = take(0.98)
  const picture = pixels(
    [
      ' bbbbbbbbbbbbbbb ',
      'b               b',
      'b  xx           b',
      'b xxxx          b',
      'b  xx     w     b',
      'b        www    b',
      'b    x  wwwww   b',
      'b   xxxwwwwwww  b',
      'b  xxxxxwwwwwww b',
      'b xxxxxxxwwwwwwwb',
      'bxxxxxxxxxwwwwwwb',
      ' bbbbbbbbbbbbbbb ',
    ],
    1,
    1,
  )
  return [bot, brain, code, wave, picture]
}
