/** 參考解答非常快，時間限制會是最低的那一檔，所以 JavaScript 的資料不用太大 */
const SIZE = { python: 100_000, javascript: 200_000 }

/** 少的號碼偏後面，從 0 號開始找和從 n 號開始找都要找很多次 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const missing = random.int(Math.floor(n * 0.6), Math.floor(n * 0.7))
  const samples = random.shuffle(Array.from({ length: n + 1 }, (_, i) => i).filter((i) => i !== missing))
  return [{ label: `n = ${n.toLocaleString('en-US')}`, input: { samples } }]
}
