def count_until(times, moments):
    # 看起來只有一行，但每個時刻都把全部的事件看一遍
    return [sum(time <= moment for time in times) for moment in moments]
