function missingNumber(samples) {
  // 只有一層迴圈，但 includes 會把陣列從頭找一遍
  for (let number = 0; number <= samples.length; number++) {
    if (!samples.includes(number)) return number
  }
}
