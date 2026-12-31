from itertools import accumulate


def range_sums(readings, ranges):
    total = list(accumulate(readings, initial=0))
    return [total[end + 1] - total[start] for start, end in ranges]
