/** Python 的二分搜尋比較慢，資料再大的話，超時要等好幾秒才會停 */
const SIZE = { python: 40_000, javascript: 200_000 }

/** 時刻集中在後半，從頭數的話每次都要數很多件 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const times = Array.from({ length: n }, () => random.int(0, 1_000_000_000)).sort((a, b) => a - b)
  const moments = Array.from({ length: n }, () => random.int(500_000_000, 1_000_000_000))
  return [{ label: `${n.toLocaleString('en-US')} 個事件、${n.toLocaleString('en-US')} 個時刻`, input: { times, moments } }]
}
