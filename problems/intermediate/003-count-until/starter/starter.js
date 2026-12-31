function countUntil(times, moments) {
  // 每個時刻都從第一件開始數：答案正確，但太慢
  const result = []
  for (const moment of moments) {
    let count = 0
    while (count < times.length && times[count] <= moment) count++
    result.push(count)
  }
  return result
}
