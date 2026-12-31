function longestRead(sequence, allowed) {
  // 從每一個位置往右延伸：答案正確，但太慢
  let best = 0
  for (let start = 0; start < sequence.length; start++) {
    let unknown = 0
    let end = start
    while (end < sequence.length) {
      if (sequence[end] === 'N') unknown++
      if (unknown > allowed) break
      end++
    }
    best = Math.max(best, end - start)
  }
  return best
}
