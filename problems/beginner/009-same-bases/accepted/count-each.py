def same_bases(first, second):
    # 只有四種鹼基，所以 count 最多呼叫八次，不會跟著長度變多
    return len(first) == len(second) and all(first.count(base) == second.count(base) for base in "ACGT")
