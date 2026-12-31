def missing_number(samples):
    # 時間 O(n)，但多用了 O(n) 的空間
    present = set(samples)
    for number in range(len(samples) + 1):
        if number not in present:
            return number
