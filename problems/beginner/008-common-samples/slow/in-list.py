def common_samples(first, second):
    # 用集合去掉重複了，但 second 還是串列，in 會從頭找一遍
    return [sample for sample in set(first) if sample in second]
