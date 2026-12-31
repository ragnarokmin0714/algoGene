def most_frequent(codes):
    # 每看到一筆，就把整份紀錄數一遍：答案正確，但太慢
    best = codes[0]
    best_times = 0
    for code in codes:
        times = 0
        for other in codes:
            if other == code:
                times += 1
        if times > best_times or (times == best_times and code < best):
            best = code
            best_times = times
    return best
