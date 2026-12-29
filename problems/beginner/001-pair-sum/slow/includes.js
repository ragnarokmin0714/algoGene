function pairSum(nums, target) {
  // 只有一層迴圈，但 includes 和 indexOf 會把陣列從頭找一遍
  const seen = []
  for (let i = 0; i < nums.length; i++) {
    const partner = target - nums[i]
    if (seen.includes(partner)) return [seen.indexOf(partner), i]
    seen.push(nums[i])
  }
  return []
}
