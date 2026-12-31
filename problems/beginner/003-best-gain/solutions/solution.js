function bestGain(counts) {
  let lowest = counts[0]
  let best = 0
  for (const count of counts) {
    best = Math.max(best, count - lowest)
    lowest = Math.min(lowest, count)
  }
  return best
}
