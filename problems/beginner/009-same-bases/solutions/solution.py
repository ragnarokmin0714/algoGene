def same_bases(first, second):
    if len(first) != len(second):
        return False
    times = {}
    for base in first:
        times[base] = times.get(base, 0) + 1
    for base in second:
        times[base] = times.get(base, 0) - 1
    return all(count == 0 for count in times.values())
