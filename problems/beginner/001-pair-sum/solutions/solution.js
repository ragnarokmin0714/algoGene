function pairSum(nums, target) {
  const seen = new Map() // 長度 → 位置
  for (let i = 0; i < nums.length; i++) {
    const partner = target - nums[i]
    if (seen.has(partner)) return [seen.get(partner), i]
    seen.set(nums[i], i)
  }
  return []
}
