def base_pairs(structure):
    # 不用堆疊，改記「每一層目前是哪個位置」，道理相同
    result = [-1] * len(structure)
    opened = {}
    depth = 0
    for i, mark in enumerate(structure):
        if mark == "(":
            depth += 1
            opened[depth] = i
        elif mark == ")":
            result[i] = opened[depth]
            result[opened[depth]] = i
            depth -= 1
    return result
