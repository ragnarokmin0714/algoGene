function runOrder(count, conflicts) {
  // ways[used][last]：用過 used 這些、最後一支是 last 的排法數
  const blocked = Array.from({ length: count }, () => new Array(count).fill(false))
  for (const [a, b] of conflicts) blocked[a][b] = blocked[b][a] = true
  const full = 1 << count
  const ways = Array.from({ length: full }, () => new Array(count).fill(0))
  for (let sample = 0; sample < count; sample++) ways[1 << sample][sample] = 1
  for (let used = 1; used < full; used++) {
    for (let last = 0; last < count; last++) {
      if (ways[used][last] === 0) continue
      for (let sample = 0; sample < count; sample++) {
        if (!(used >> sample & 1) && !blocked[last][sample]) ways[used | 1 << sample][sample] += ways[used][last]
      }
    }
  }
  return ways[full - 1].reduce((a, b) => a + b, 0)
}
