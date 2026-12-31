function commonSamples(first, second) {
  // 用集合去掉重複了，但 second 還是陣列，includes 會從頭找一遍
  return [...new Set(first)].filter((sample) => second.includes(sample))
}
