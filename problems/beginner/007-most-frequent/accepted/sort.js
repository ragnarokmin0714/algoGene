function mostFrequent(codes) {
  // 排序後相同的代碼會連在一起，數每一段有多長：O(n log n)
  const order = [...codes].sort((a, b) => a - b)
  let best = order[0]
  let bestTimes = 0
  let times = 0
  for (let i = 0; i < order.length; i++) {
    times = order[i] === order[i - 1] ? times + 1 : 1
    if (times > bestTimes) {
      best = order[i]
      bestTimes = times
    }
  }
  return best
}
