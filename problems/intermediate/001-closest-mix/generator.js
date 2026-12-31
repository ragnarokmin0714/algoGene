/** 參考解答非常快，時間限制會是最低的那一檔，所以 JavaScript 的資料不用太大 */
const SIZE = { python: 100_000, javascript: 200_000 }

/** 劑量全部是偶數、目標是奇數，所以最少差 1，不會因為剛好等於 0 就提早停下來 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const doses = Array.from({ length: n }, () => random.int(0, 250_000_000) * 2).sort((a, b) => a - b)
  return [{ label: `n = ${n.toLocaleString('en-US')}`, input: { doses, target: 500_000_001 } }]
}
