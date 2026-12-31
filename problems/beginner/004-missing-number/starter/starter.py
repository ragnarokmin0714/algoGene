def missing_number(samples):
    # 每個號碼都到整排裡找一次：答案正確，但太慢
    for number in range(len(samples) + 1):
        found = False
        for sample in samples:
            if sample == number:
                found = True
                break
        if not found:
            return number
