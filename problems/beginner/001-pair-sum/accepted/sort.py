def pair_sum(nums, target):
    # 排序後從兩端往中間夾：O(n log n)
    order = sorted((num, i) for i, num in enumerate(nums))
    left, right = 0, len(order) - 1
    while left < right:
        total = order[left][0] + order[right][0]
        if total == target:
            return [order[left][1], order[right][1]]
        if total < target:
            left += 1
        else:
            right -= 1
    return []
