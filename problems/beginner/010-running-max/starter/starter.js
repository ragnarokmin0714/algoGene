function runningMax(readings) {
  // 每一分鐘都從頭找一次最大值：答案正確，但太慢
  const result = []
  for (let i = 0; i < readings.length; i++) {
    let highest = readings[0]
    for (let j = 0; j <= i; j++) {
      if (readings[j] > highest) highest = readings[j]
    }
    result.push(highest)
  }
  return result
}
