function runningMax(readings) {
  // 不用另外的變數，直接看上一格的答案
  const result = [readings[0]]
  for (let i = 1; i < readings.length; i++) result.push(Math.max(result[i - 1], readings[i]))
  return result
}
