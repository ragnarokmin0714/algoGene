function commonSamples(first, second) {
  // 第一份的每個編號，都和第二份從頭比到尾：答案正確，但太慢
  const result = []
  for (const a of first) {
    for (const b of second) {
      if (a === b && !result.includes(a)) result.push(a)
    }
  }
  return result
}
