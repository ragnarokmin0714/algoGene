function longestRead(sequence, allowed) {
  let best = 0
  let start = 0
  let unknown = 0
  for (let end = 0; end < sequence.length; end++) {
    if (sequence[end] === 'N') unknown++
    while (unknown > allowed) {
      if (sequence[start] === 'N') unknown--
      start++
    }
    best = Math.max(best, end - start + 1)
  }
  return best
}
