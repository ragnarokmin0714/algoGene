def running_max(readings):
    # 每一分鐘都從頭找一次最大值：答案正確，但太慢
    result = []
    for i in range(len(readings)):
        highest = readings[0]
        for j in range(i + 1):
            if readings[j] > highest:
                highest = readings[j]
        result.append(highest)
    return result
