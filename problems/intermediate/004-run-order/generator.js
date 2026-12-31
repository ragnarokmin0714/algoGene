/** 規模是樣本數，所以不能像其他題一樣用幾十萬 */
const SIZE = { python: 10, javascript: 12 }

/**
 * 先洗出一種順序，保證至少有一個答案，再讓其他大部分的組合都衝突。
 * 衝突越多，邊放邊檢查就能越早停下來；排完才檢查的寫法不會變快。
 */
export function generate({ random, language }) {
  const count = SIZE[language]
  const order = random.shuffle(Array.from({ length: count }, (_, i) => i))
  const pairs = []
  for (let i = 0; i < count; i++) {
    for (let j = i + 2; j < count; j++) pairs.push([order[i], order[j]])
  }
  const conflicts = random.shuffle(pairs).slice(0, Math.floor(pairs.length * 0.7))
  return [{ label: `${count} 支樣本、${conflicts.length} 組衝突`, input: { count, conflicts } }]
}
