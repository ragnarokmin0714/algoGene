def common_samples(first, second):
    # 兩份都排序，再用兩個位置一起往右走：O(n log n + m log m)
    a, b = sorted(first), sorted(second)
    i = j = 0
    result = []
    while i < len(a) and j < len(b):
        if a[i] < b[j]:
            i += 1
        elif a[i] > b[j]:
            j += 1
        else:
            if not result or result[-1] != a[i]:
                result.append(a[i])
            i += 1
            j += 1
    return result
