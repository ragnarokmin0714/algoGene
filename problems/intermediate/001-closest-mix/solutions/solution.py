def closest_mix(doses, target):
    left, right = 0, len(doses) - 1
    best = abs(doses[left] + doses[right] - target)
    while left < right:
        total = doses[left] + doses[right]
        best = min(best, abs(total - target))
        if total < target:
            left += 1
        elif total > target:
            right -= 1
        else:
            return 0
    return best
