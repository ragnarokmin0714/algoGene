def same_bases(first, second):
    # 排序後完全相同，組成就相同：O(n log n)
    return sorted(first) == sorted(second)
