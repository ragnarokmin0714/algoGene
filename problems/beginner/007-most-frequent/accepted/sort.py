def most_frequent(codes):
    # 排序後相同的代碼會連在一起，數每一段有多長：O(n log n)
    best = None
    best_times = 0
    times = 0
    previous = None
    for code in sorted(codes):
        times = times + 1 if code == previous else 1
        previous = code
        if times > best_times:
            best = code
            best_times = times
    return best
