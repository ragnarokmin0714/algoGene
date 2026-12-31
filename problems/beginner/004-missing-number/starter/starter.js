function missingNumber(samples) {
  // 每個號碼都到整排裡找一次：答案正確，但太慢
  for (let number = 0; number <= samples.length; number++) {
    let found = false
    for (const sample of samples) {
      if (sample === number) {
        found = true
        break
      }
    }
    if (!found) return number
  }
}
