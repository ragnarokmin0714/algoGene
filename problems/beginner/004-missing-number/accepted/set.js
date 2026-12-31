function missingNumber(samples) {
  // 時間 O(n)，但多用了 O(n) 的空間
  const present = new Set(samples)
  for (let number = 0; number <= samples.length; number++) {
    if (!present.has(number)) return number
  }
}
