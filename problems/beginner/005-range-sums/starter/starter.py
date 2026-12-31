def range_sums(readings, ranges):
    # 每一段都從頭加到尾：答案正確，但太慢
    result = []
    for start, end in ranges:
        total = 0
        for i in range(start, end + 1):
            total += readings[i]
        result.append(total)
    return result
