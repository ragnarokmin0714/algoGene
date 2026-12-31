def run_order(count, conflicts):
    # 每一種順序都排完才檢查：答案正確，但太慢
    def is_fine(order):
        for i in range(1, len(order)):
            if [order[i - 1], order[i]] in conflicts or [order[i], order[i - 1]] in conflicts:
                return False
        return True

    def arrange(order):
        if len(order) == count:
            return 1 if is_fine(order) else 0
        total = 0
        for sample in range(count):
            if sample not in order:
                total += arrange(order + [sample])
        return total

    return arrange([])
