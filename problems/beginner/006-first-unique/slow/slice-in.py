def first_unique(labels):
    # 切片會複製剩下的部分，in 又會從頭找一遍
    for i, label in enumerate(labels):
        if label not in labels[:i] and label not in labels[i + 1:]:
            return label
    return -1
