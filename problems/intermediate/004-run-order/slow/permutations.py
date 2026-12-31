from itertools import permutations


def run_order(count, conflicts):
    # 查衝突很快，但還是把每一種順序都排完了
    blocked = {(a, b) for a, b in conflicts} | {(b, a) for a, b in conflicts}
    return sum(
        all((order[i - 1], order[i]) not in blocked for i in range(1, count))
        for order in permutations(range(count))
    )
