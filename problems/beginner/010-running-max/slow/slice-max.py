def running_max(readings):
    # 看起來只有一行，但切片和 max 各自都要走過前面的每一筆
    return [max(readings[:i + 1]) for i in range(len(readings))]
