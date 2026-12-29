def pair_sum(nums, target):
    # 每一對都檢查一次：答案正確，但太慢
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []
