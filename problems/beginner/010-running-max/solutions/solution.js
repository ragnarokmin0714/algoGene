function runningMax(readings) {
  let highest = readings[0]
  const result = []
  for (const reading of readings) {
    if (reading > highest) highest = reading
    result.push(highest)
  }
  return result
}
