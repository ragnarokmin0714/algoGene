/** Python 的 insert(0) 和 pop(0) 移動得很快，資料要夠大才分得開 */
const SIZE = { python: 300_000, javascript: 200_000 }

/** 一層包一層，包得非常深，所以每個左括號的對象都很遠；中間隨機夾一些沒有配對的位置 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const depth = Math.floor(n * 0.4)
  const loose = n - depth * 2
  const half = random.int(Math.floor(loose * 0.4), Math.floor(loose * 0.6))
  const side = (mark, dots) => random.shuffle([...mark.repeat(depth), ...'.'.repeat(dots)]).join('')
  return [{ label: `${n.toLocaleString('en-US')} 個字`, input: { structure: side('(', half) + side(')', loose - half) } }]
}
