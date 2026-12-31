function firstUnique(labels) {
  // 看起來只有一層迴圈：答案正確，但太慢
  for (const label of labels) {
    if (labels.indexOf(label) === labels.lastIndexOf(label)) return label
  }
  return -1
}
