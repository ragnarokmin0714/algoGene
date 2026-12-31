function rangeSums(readings, ranges) {
  // 反過來從結尾累加，道理相同
  const rest = new Array(readings.length + 1).fill(0)
  for (let i = readings.length - 1; i >= 0; i--) rest[i] = rest[i + 1] + readings[i]
  return ranges.map(([start, end]) => rest[start] - rest[end + 1])
}
