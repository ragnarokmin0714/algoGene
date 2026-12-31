function firstRepeat(labels) {
  // 排序後相同的編號會相鄰，再找出最早的「第二次」：O(n log n)
  const order = labels.map((label, i) => [label, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  let earliest = labels.length
  for (let k = 1; k < order.length; k++) {
    if (order[k][0] === order[k - 1][0]) earliest = Math.min(earliest, order[k][1])
  }
  return earliest < labels.length ? labels[earliest] : -1
}
