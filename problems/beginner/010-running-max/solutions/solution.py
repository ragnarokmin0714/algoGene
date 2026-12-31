def running_max(readings):
    highest = readings[0]
    result = []
    for reading in readings:
        if reading > highest:
            highest = reading
        result.append(highest)
    return result
