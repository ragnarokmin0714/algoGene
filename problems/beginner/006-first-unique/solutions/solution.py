def first_unique(labels):
    times = {}
    for label in labels:
        times[label] = times.get(label, 0) + 1
    for label in labels:
        if times[label] == 1:
            return label
    return -1
