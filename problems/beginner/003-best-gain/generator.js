const SIZE = { python: 100_000, javascript: 200_000 }

/** 數量大致一路往下掉，最好的起點和終點都藏在中間，不能只看最大值和最小值 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const counts = Array.from({ length: n }, (_, i) => (n - i) * 1000 + random.int(0, 100_000_000))
  return [{ label: `n = ${n.toLocaleString('en-US')}`, input: { counts } }]
}
