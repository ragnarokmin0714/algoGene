from bisect import bisect_left


def closest_mix(doses, target):
    # 每一瓶都用二分搜尋找最好的另一半：O(n log n)
    best = abs(doses[0] + doses[1] - target)
    for i, dose in enumerate(doses):
        at = bisect_left(doses, target - dose, i + 1)
        for j in (at - 1, at):
            if i < j < len(doses):
                best = min(best, abs(dose + doses[j] - target))
    return best
