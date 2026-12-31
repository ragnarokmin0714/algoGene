function countUntil(times, moments) {
  // 把時刻也排好，就能一路往右數，不用回頭：O(q log q + n)
  const order = moments.map((_, k) => k).sort((a, b) => moments[a] - moments[b])
  const result = new Array(moments.length)
  let count = 0
  for (const k of order) {
    while (count < times.length && times[count] <= moments[k]) count++
    result[k] = count
  }
  return result
}
