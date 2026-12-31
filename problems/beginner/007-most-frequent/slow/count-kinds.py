def most_frequent(codes):
    # 每一種只數一次，還是太慢：種類很多時，count 仍然要呼叫好幾萬次
    return min(set(codes), key=lambda code: (-codes.count(code), code))
