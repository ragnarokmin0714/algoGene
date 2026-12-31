function rangeSums(readings, ranges) {
  // 每一段都從頭加到尾：答案正確，但太慢
  const result = []
  for (const [start, end] of ranges) {
    let total = 0
    for (let i = start; i <= end; i++) total += readings[i]
    result.push(total)
  }
  return result
}
