/** 參考解答非常快，時間限制會是最低的那一檔，所以 JavaScript 的資料不用太大 */
const SIZE = { python: 100_000, javascript: 200_000 }

/** 兩段的組成相同，但一段從 A 排到 T、一段從 T 排到 A，一個一個找的話每次都要找很遠 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const quarter = n / 4
  const shift = random.int(1, Math.floor(quarter / 10))
  const blocks = [['A', quarter + shift], ['C', quarter - shift], ['G', quarter], ['T', quarter]]
  const write = (order) => order.map(([base, times]) => base.repeat(times)).join('')
  return [{ label: `兩段各 ${n.toLocaleString('en-US')} 個字`, input: { first: write(blocks), second: write(blocks.toReversed()) } }]
}
