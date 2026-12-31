def first_repeat(labels):
    # 排序後相同的編號會相鄰，再找出最早的「第二次」：O(n log n)
    order = sorted((label, i) for i, label in enumerate(labels))
    earliest = len(labels)
    for k in range(1, len(order)):
        if order[k][0] == order[k - 1][0]:
            earliest = min(earliest, order[k][1])
    return labels[earliest] if earliest < len(labels) else -1
