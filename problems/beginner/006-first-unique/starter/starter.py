def first_unique(labels):
    # 看起來只有一層迴圈：答案正確，但太慢
    for label in labels:
        if labels.count(label) == 1:
            return label
    return -1
