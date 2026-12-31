def range_sums(readings, ranges):
    total = [0]  # total[i] 是前 i 個讀數的總和
    for reading in readings:
        total.append(total[-1] + reading)
    return [total[end + 1] - total[start] for start, end in ranges]
