function rangeSums(readings, ranges) {
  // 看起來只有一行，但 slice 和 reduce 各自都要走過整段
  return ranges.map(([start, end]) => readings.slice(start, end + 1).reduce((a, b) => a + b, 0))
}
