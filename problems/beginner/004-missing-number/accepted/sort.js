function missingNumber(samples) {
  // 排序後，第一個和位置對不上的就是少掉的：O(n log n)
  const order = [...samples].sort((a, b) => a - b)
  const i = order.findIndex((sample, at) => sample !== at)
  return i === -1 ? samples.length : i
}
