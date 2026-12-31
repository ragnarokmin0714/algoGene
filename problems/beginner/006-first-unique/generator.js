const SIZE = { python: 100_000, javascript: 600_000 }

/** 前半是全部的編號，後半是另一種順序的備份，只有一支沒有備份，位置接近前半的結尾 */
export function generate({ random, language }) {
  const kinds = SIZE[language] / 2
  const labels = random.shuffle(Array.from({ length: kinds }, (_, i) => i + 1))
  const lonely = labels[random.int(Math.floor(kinds * 0.9), Math.floor(kinds * 0.95))]
  const copies = random.shuffle(labels.filter((label) => label !== lonely))
  const n = labels.length + copies.length
  return [{ label: `n = ${n.toLocaleString('en-US')}`, input: { labels: [...labels, ...copies] } }]
}
