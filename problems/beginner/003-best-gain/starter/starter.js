function bestGain(counts) {
  // 每一組起點和終點都算一次：答案正確，但太慢
  let best = 0
  for (let start = 0; start < counts.length; start++) {
    for (let end = start + 1; end < counts.length; end++) {
      best = Math.max(best, counts[end] - counts[start])
    }
  }
  return best
}
