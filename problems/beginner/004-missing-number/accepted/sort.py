def missing_number(samples):
    # 排序後，第一個和位置對不上的就是少掉的：O(n log n)
    for i, sample in enumerate(sorted(samples)):
        if sample != i:
            return i
    return len(samples)
