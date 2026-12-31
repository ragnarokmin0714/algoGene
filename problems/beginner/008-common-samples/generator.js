const SIZE = { python: 60_000, javascript: 300_000 }

/** 兩份一樣長，只有百分之一相同，所以大部分的編號都要把另一份找完才知道沒有 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const shared = n / 100
  const first = random.shuffle(Array.from({ length: n }, (_, i) => i + 1))
  const second = random.shuffle(Array.from({ length: n }, (_, i) => (i < shared ? i + 1 : n + i + 1)))
  return [{ label: `兩份各 ${n.toLocaleString('en-US')} 個`, input: { first, second } }]
}
