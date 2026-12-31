def first_repeat(labels):
    seen = set()
    for label in labels:
        if label in seen:
            return label
        seen.add(label)
    return -1
