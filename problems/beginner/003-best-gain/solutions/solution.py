def best_gain(counts):
    lowest = counts[0]
    best = 0
    for count in counts:
        best = max(best, count - lowest)
        lowest = min(lowest, count)
    return best
