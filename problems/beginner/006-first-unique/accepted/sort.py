def first_unique(labels):
    # 排序後，和左右鄰居都不同的就是落單的，再挑位置最前面的：O(n log n)
    order = sorted((label, i) for i, label in enumerate(labels))
    first = len(labels)
    for k, (label, i) in enumerate(order):
        same_left = k > 0 and order[k - 1][0] == label
        same_right = k + 1 < len(order) and order[k + 1][0] == label
        if not same_left and not same_right:
            first = min(first, i)
    return labels[first] if first < len(labels) else -1
