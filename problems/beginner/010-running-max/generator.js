/** 參考解答非常快，時間限制會是最低的那一檔，所以 JavaScript 的資料不用太大 */
const SIZE = { python: 100_000, javascript: 200_000 }

/** 溫度慢慢上升再加上隨機的起伏，最高紀錄會一直更新 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const readings = Array.from({ length: n }, (_, i) => i * 100 - 5_000_000 + random.int(-1_000_000, 1_000_000))
  return [{ label: `n = ${n.toLocaleString('en-US')}`, input: { readings } }]
}
