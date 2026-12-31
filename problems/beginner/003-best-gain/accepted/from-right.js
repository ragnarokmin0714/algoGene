function bestGain(counts) {
  // 反過來從右走到左，記住後面最多是多少
  let best = 0
  let highest = 0
  for (let i = counts.length - 1; i >= 0; i--) {
    highest = Math.max(highest, counts[i])
    best = Math.max(best, highest - counts[i])
  }
  return best
}
