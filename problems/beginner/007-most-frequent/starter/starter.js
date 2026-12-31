function mostFrequent(codes) {
  // 每看到一筆，就把整份紀錄數一遍：答案正確，但太慢
  let best = codes[0]
  let bestTimes = 0
  for (const code of codes) {
    let times = 0
    for (const other of codes) {
      if (other === code) times++
    }
    if (times > bestTimes || (times === bestTimes && code < best)) {
      best = code
      bestTimes = times
    }
  }
  return best
}
