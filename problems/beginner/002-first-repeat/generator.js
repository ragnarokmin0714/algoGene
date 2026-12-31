const SIZE = { python: 100_000, javascript: 600_000 }

/** 只有一組重複：第一次出現在中間，第二次接近結尾，所以幾乎要看完整排才找得到 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const labels = random.shuffle(Array.from({ length: n }, (_, i) => i + 1))
  const first = random.int(Math.floor(n * 0.45), Math.floor(n * 0.5))
  const second = random.int(Math.floor(n * 0.9), Math.floor(n * 0.95))
  labels[second] = labels[first]
  return [{ label: `n = ${n.toLocaleString('en-US')}`, input: { labels } }]
}
