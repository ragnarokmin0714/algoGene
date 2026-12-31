function runOrder(count, conflicts) {
  const blocked = Array.from({ length: count }, () => new Array(count).fill(false))
  for (const [a, b] of conflicts) blocked[a][b] = blocked[b][a] = true
  const used = new Array(count).fill(false)

  const arrange = (last, left) => {
    if (left === 0) return 1
    let total = 0
    for (let sample = 0; sample < count; sample++) {
      if (used[sample] || (last >= 0 && blocked[last][sample])) continue
      used[sample] = true
      total += arrange(sample, left - 1)
      used[sample] = false // 還回去，才能試下一支
    }
    return total
  }

  return arrange(-1, count)
}
