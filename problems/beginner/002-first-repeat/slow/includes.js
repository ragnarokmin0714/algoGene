function firstRepeat(labels) {
  // 只有一層迴圈，但 includes 會把陣列從頭找一遍
  const seen = []
  for (const label of labels) {
    if (seen.includes(label)) return label
    seen.push(label)
  }
  return -1
}
