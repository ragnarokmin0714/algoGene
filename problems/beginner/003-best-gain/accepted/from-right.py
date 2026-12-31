def best_gain(counts):
    # 反過來從右走到左，記住後面最多是多少
    best = 0
    highest = 0
    for count in reversed(counts):
        highest = max(highest, count)
        best = max(best, highest - count)
    return best
