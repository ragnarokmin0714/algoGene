function runningMax(readings) {
  // 看起來只有一行，但 slice 和 reduce 各自都要走過前面的每一筆
  return readings.map((_, i) => readings.slice(0, i + 1).reduce((a, b) => Math.max(a, b)))
}
