from itertools import accumulate


def running_max(readings):
    return list(accumulate(readings, max))
