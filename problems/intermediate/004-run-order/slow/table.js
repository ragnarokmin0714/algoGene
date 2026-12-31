function runOrder(count, conflicts) {
  // 查衝突很快，但還是把每一種順序都排完才看有沒有違規
  const blocked = Array.from({ length: count }, () => new Array(count).fill(false))
  for (const [a, b] of conflicts) blocked[a][b] = blocked[b][a] = true
  const used = new Array(count).fill(false)

  const arrange = (last, left, broken) => {
    if (left === 0) return broken ? 0 : 1
    let total = 0
    for (let sample = 0; sample < count; sample++) {
      if (used[sample]) continue
      used[sample] = true
      total += arrange(sample, left - 1, broken || (last >= 0 && blocked[last][sample]))
      used[sample] = false
    }
    return total
  }

  return arrange(-1, count, false)
}
