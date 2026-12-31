def run_order(count, conflicts):
    blocked = [[False] * count for _ in range(count)]
    for a, b in conflicts:
        blocked[a][b] = blocked[b][a] = True
    used = [False] * count

    def arrange(last, left):
        if left == 0:
            return 1
        total = 0
        for sample in range(count):
            if used[sample] or (last >= 0 and blocked[last][sample]):
                continue
            used[sample] = True
            total += arrange(sample, left - 1)
            used[sample] = False  # 還回去，才能試下一支
        return total

    return arrange(-1, count)
