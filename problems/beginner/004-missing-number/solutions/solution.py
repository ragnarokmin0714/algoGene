def missing_number(samples):
    n = len(samples)
    return n * (n + 1) // 2 - sum(samples)
