def most_frequent(codes):
    times = {}
    for code in codes:
        times[code] = times.get(code, 0) + 1

    best = codes[0]
    for code, count in times.items():
        if count > times[best] or (count == times[best] and code < best):
            best = code
    return best
