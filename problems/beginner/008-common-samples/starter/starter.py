def common_samples(first, second):
    # 第一份的每個編號，都和第二份從頭比到尾：答案正確，但太慢
    result = []
    for a in first:
        for b in second:
            if a == b and a not in result:
                result.append(a)
    return result
