from functools import cache


def run_order(count, conflicts):
    # 「用過哪些」和「上一支是誰」相同時，後面的排法數也相同，記下來就好
    blocked = {(a, b) for a, b in conflicts} | {(b, a) for a, b in conflicts}

    @cache
    def arrange(last, used):
        if used == (1 << count) - 1:
            return 1
        return sum(
            arrange(sample, used | 1 << sample)
            for sample in range(count)
            if not used >> sample & 1 and (last, sample) not in blocked
        )

    return arrange(-1, 0)
