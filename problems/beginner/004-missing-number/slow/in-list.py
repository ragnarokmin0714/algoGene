def missing_number(samples):
    # 只有一層迴圈，但 not in 會把串列從頭找一遍
    for number in range(len(samples) + 1):
        if number not in samples:
            return number
