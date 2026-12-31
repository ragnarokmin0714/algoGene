function mostFrequent(codes) {
  // 每一種只數一次，還是太慢：種類很多時，filter 仍然要呼叫好幾萬次
  let best = codes[0]
  let bestTimes = 0
  for (const code of new Set(codes)) {
    const times = codes.filter((other) => other === code).length
    if (times > bestTimes || (times === bestTimes && code < best)) {
      best = code
      bestTimes = times
    }
  }
  return best
}
