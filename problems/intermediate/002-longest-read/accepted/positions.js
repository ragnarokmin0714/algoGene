function longestRead(sequence, allowed) {
  // 只看 N 的位置：第 k 個和第 k + allowed + 1 個 N 之間，就是一段可用的
  const marks = [-1]
  for (let i = 0; i < sequence.length; i++) if (sequence[i] === 'N') marks.push(i)
  marks.push(sequence.length)
  if (marks.length - 2 <= allowed) return sequence.length
  let best = 0
  for (let k = 0; k + allowed + 1 < marks.length; k++) best = Math.max(best, marks[k + allowed + 1] - marks[k] - 1)
  return best
}
