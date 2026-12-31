def count_until(times, moments):
    # 把時刻也排好，就能一路往右數，不用回頭：O(q log q + n)
    result = [0] * len(moments)
    count = 0
    for k in sorted(range(len(moments)), key=moments.__getitem__):
        while count < len(times) and times[count] <= moments[k]:
            count += 1
        result[k] = count
    return result
