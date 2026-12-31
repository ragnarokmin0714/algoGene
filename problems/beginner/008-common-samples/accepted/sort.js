function commonSamples(first, second) {
  // 兩份都排序，再用兩個位置一起往右走：O(n log n + m log m)
  const a = [...first].sort((x, y) => x - y)
  const b = [...second].sort((x, y) => x - y)
  const result = []
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i] < b[j]) i++
    else if (a[i] > b[j]) j++
    else {
      if (result.at(-1) !== a[i]) result.push(a[i])
      i++
      j++
    }
  }
  return result
}
