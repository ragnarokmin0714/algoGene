def longest_read(sequence, allowed):
    best = 0
    start = 0
    unknown = 0
    for end, base in enumerate(sequence):
        if base == "N":
            unknown += 1
        while unknown > allowed:
            if sequence[start] == "N":
                unknown -= 1
            start += 1
        best = max(best, end - start + 1)
    return best
