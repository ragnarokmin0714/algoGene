/** 參考解答非常快，時間限制會是最低的那一檔，所以 JavaScript 的資料不用太大 */
const SIZE = { python: 100_000, javascript: 200_000 }

/** 每一段都很長：從前五分之一的某處，到後五分之一的某處 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const readings = Array.from({ length: n }, () => random.int(-1000, 1000))
  const ranges = Array.from({ length: n }, () => [
    random.int(0, Math.floor(n * 0.2)),
    random.int(Math.floor(n * 0.8), n - 1),
  ])
  return [{ label: `${n.toLocaleString('en-US')} 個讀數、${n.toLocaleString('en-US')} 段`, input: { readings, ranges } }]
}
