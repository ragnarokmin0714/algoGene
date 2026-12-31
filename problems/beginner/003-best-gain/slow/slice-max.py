def best_gain(counts):
    # 只看得到一層迴圈，但切片和 max 各自都要走過剩下的每一天
    best = 0
    for start in range(len(counts)):
        best = max(best, max(counts[start:]) - counts[start])
    return best
