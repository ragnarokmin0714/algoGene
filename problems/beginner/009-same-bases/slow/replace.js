function sameBases(first, second) {
  // 字串不能直接改，replace 每次都要找一遍，再抄一份新的
  for (const base of first) {
    if (!second.includes(base)) return false
    second = second.replace(base, '')
  }
  return second === ''
}
