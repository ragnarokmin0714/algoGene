from bisect import bisect_right


def count_until(times, moments):
    return [bisect_right(times, moment) for moment in moments]
