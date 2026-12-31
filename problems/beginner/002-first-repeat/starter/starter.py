def first_repeat(labels):
    # 每掃到一支，就和前面的每一支比一次：答案正確，但太慢
    for i in range(len(labels)):
        for j in range(i):
            if labels[j] == labels[i]:
                return labels[i]
    return -1
