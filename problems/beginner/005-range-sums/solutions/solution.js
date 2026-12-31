function rangeSums(readings, ranges) {
  const total = [0] // total[i] 是前 i 個讀數的總和
  for (const reading of readings) total.push(total[total.length - 1] + reading)
  return ranges.map(([start, end]) => total[end + 1] - total[start])
}
