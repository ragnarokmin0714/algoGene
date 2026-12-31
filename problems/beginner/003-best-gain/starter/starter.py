def best_gain(counts):
    # 每一組起點和終點都算一次：答案正確，但太慢
    best = 0
    for start in range(len(counts)):
        for end in range(start + 1, len(counts)):
            best = max(best, counts[end] - counts[start])
    return best
