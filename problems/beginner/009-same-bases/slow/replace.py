def same_bases(first, second):
    # 字串不能直接改，replace 每次都要找一遍，再抄一份新的
    for base in first:
        if base not in second:
            return False
        second = second.replace(base, "", 1)
    return second == ""
