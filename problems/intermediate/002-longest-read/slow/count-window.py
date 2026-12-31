def longest_read(sequence, allowed):
    # 用了視窗，但每次縮小都重新數一遍 N
    best = 0
    start = 0
    for end in range(1, len(sequence) + 1):
        while sequence[start:end].count("N") > allowed:
            start += 1
        best = max(best, end - start)
    return best
