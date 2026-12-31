def count_until(times, moments):
    result = []
    for moment in moments:
        left, right = 0, len(times)
        while left < right:
            middle = (left + right) // 2
            if times[middle] <= moment:
                left = middle + 1
            else:
                right = middle
        result.append(left)
    return result
