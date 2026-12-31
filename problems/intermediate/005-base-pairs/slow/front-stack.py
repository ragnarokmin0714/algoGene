def base_pairs(structure):
    # 想法對了，但是從最前面放、從最前面拿，每次都要移動全部
    result = [-1] * len(structure)
    waiting = []
    for i, mark in enumerate(structure):
        if mark == "(":
            waiting.insert(0, i)
        elif mark == ")":
            j = waiting.pop(0)
            result[i] = j
            result[j] = i
    return result
