def pair_sum(nums, target):
    # 只有一層迴圈，但 in 和 index 會把串列從頭找一遍
    seen = []
    for i, num in enumerate(nums):
        if target - num in seen:
            return [seen.index(target - num), i]
        seen.append(num)
    return []
