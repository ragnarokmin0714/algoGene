function bestGain(counts) {
  // 只看得到一層迴圈，但 slice 和 reduce 各自都要走過剩下的每一天
  let best = 0
  for (let start = 0; start < counts.length; start++) {
    const highest = counts.slice(start).reduce((a, b) => Math.max(a, b))
    best = Math.max(best, highest - counts[start])
  }
  return best
}
