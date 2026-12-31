function longestRead(sequence, allowed) {
  // 用了視窗，但每次移動都重新數一遍 N
  let best = 0
  let start = 0
  for (let end = 1; end <= sequence.length; end++) {
    while (sequence.slice(start, end).split('N').length - 1 > allowed) start++
    best = Math.max(best, end - start)
  }
  return best
}
