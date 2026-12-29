function pairSum(nums, target) {
  // 每一對都檢查一次：答案正確，但太慢
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) return [i, j]
    }
  }
  return []
}
