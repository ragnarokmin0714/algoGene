def pair_sum(nums, target):
    seen = {}  # 長度 → 位置
    for i, num in enumerate(nums):
        partner = target - num
        if partner in seen:
            return [seen[partner], i]
        seen[num] = i
    return []
