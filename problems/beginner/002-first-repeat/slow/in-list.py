def first_repeat(labels):
    # 只有一層迴圈，但 in 會把串列從頭找一遍
    seen = []
    for label in labels:
        if label in seen:
            return label
        seen.append(label)
    return -1
