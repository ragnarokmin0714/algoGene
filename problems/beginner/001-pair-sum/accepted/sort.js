function pairSum(nums, target) {
  // 排序後從兩端往中間夾：O(n log n)
  const order = nums.map((num, i) => [num, i]).sort((a, b) => a[0] - b[0])
  let left = 0
  let right = order.length - 1
  while (left < right) {
    const total = order[left][0] + order[right][0]
    if (total === target) return [order[left][1], order[right][1]]
    if (total < target) left++
    else right--
  }
  return []
}
