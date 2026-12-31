def closest_mix(doses, target):
    # 每一對都算一次：答案正確，但太慢
    best = abs(doses[0] + doses[1] - target)
    for i in range(len(doses)):
        for j in range(i + 1, len(doses)):
            best = min(best, abs(doses[i] + doses[j] - target))
    return best
