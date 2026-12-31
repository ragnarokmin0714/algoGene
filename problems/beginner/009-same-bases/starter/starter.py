def same_bases(first, second):
    # 一個配一個，配到就拿走：答案正確，但太慢
    rest = list(second)
    for base in first:
        if base not in rest:
            return False
        rest.remove(base)
    return len(rest) == 0
