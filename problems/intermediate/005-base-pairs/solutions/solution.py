def base_pairs(structure):
    result = [-1] * len(structure)
    waiting = []  # 還沒配對的左括號的位置
    for i, mark in enumerate(structure):
        if mark == "(":
            waiting.append(i)
        elif mark == ")":
            j = waiting.pop()
            result[i] = j
            result[j] = i
    return result
