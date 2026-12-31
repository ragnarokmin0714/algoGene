def base_pairs(structure):
    # 每個左括號都往右數到配對的為止：答案正確，但太慢
    result = [-1] * len(structure)
    for i in range(len(structure)):
        if structure[i] != "(":
            continue
        depth = 0
        for j in range(i, len(structure)):
            if structure[j] == "(":
                depth += 1
            elif structure[j] == ")":
                depth -= 1
            if depth == 0:
                result[i] = j
                result[j] = i
                break
    return result
