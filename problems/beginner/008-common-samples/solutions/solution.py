def common_samples(first, second):
    known = set(second)
    return [sample for sample in set(first) if sample in known]
