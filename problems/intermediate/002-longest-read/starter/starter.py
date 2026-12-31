def longest_read(sequence, allowed):
    # 從每一個位置往右延伸：答案正確，但太慢
    best = 0
    for start in range(len(sequence)):
        unknown = 0
        end = start
        while end < len(sequence):
            if sequence[end] == "N":
                unknown += 1
            if unknown > allowed:
                break
            end += 1
        best = max(best, end - start)
    return best
