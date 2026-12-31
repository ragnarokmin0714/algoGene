function sameBases(first, second) {
  // 一個配一個，配到就拿走：答案正確，但太慢
  const rest = [...second]
  for (const base of first) {
    const at = rest.indexOf(base)
    if (at === -1) return false
    rest.splice(at, 1)
  }
  return rest.length === 0
}
