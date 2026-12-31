def longest_read(sequence, allowed):
    # 只看 N 的位置：第 k 個和第 k + allowed + 1 個 N 之間，就是一段可用的
    marks = [-1] + [i for i, base in enumerate(sequence) if base == "N"] + [len(sequence)]
    if len(marks) - 2 <= allowed:
        return len(sequence)
    return max(marks[k + allowed + 1] - marks[k] - 1 for k in range(len(marks) - allowed - 1))
