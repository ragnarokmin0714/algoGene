function mostFrequent(codes) {
  const times = new Map()
  for (const code of codes) times.set(code, (times.get(code) ?? 0) + 1)

  let best = codes[0]
  let bestTimes = times.get(best)
  for (const [code, count] of times) {
    if (count > bestTimes || (count === bestTimes && code < best)) {
      best = code
      bestTimes = count
    }
  }
  return best
}
