const SIZE = { python: 100_000, javascript: 600_000 }

/** 代碼的種類很多，每一種平均只出現 3 次；另外讓其中一種明顯多一點，答案才唯一 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const kinds = Math.floor(n / 3)
  const winner = random.int(1, kinds)
  const codes = Array.from({ length: n }, (_, i) => (i < 50 ? winner : random.int(1, kinds)))
  return [{ label: `n = ${n.toLocaleString('en-US')}`, input: { codes: random.shuffle(codes) } }]
}
