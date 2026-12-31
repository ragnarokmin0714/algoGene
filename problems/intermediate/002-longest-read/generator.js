/** 參考解答非常快，時間限制會是最低的那一檔，所以 JavaScript 的資料不用太大 */
const SIZE = { python: 100_000, javascript: 200_000 }

/** 平均每 100 個字有一個 N，允許的數量約是全部的一半，所以每個起點都要延伸很遠 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const sequence = Array.from({ length: n }, () => (random.int(1, 100) === 1 ? 'N' : 'ACGT'[random.int(0, 3)])).join('')
  return [{ label: `${n.toLocaleString('en-US')} 個字`, input: { sequence, allowed: n / 200 } }]
}
