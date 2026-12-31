def count_until(times, moments):
    # 每個時刻都從第一件開始數：答案正確，但太慢
    result = []
    for moment in moments:
        count = 0
        while count < len(times) and times[count] <= moment:
            count += 1
        result.append(count)
    return result
