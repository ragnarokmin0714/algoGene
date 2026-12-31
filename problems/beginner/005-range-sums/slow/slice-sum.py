def range_sums(readings, ranges):
    # 看起來只有一行，但切片和 sum 各自都要走過整段
    return [sum(readings[start:end + 1]) for start, end in ranges]
