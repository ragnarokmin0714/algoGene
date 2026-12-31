function firstRepeat(labels) {
  // 每掃到一支，就和前面的每一支比一次：答案正確，但太慢
  for (let i = 0; i < labels.length; i++) {
    for (let j = 0; j < i; j++) {
      if (labels[j] === labels[i]) return labels[i]
    }
  }
  return -1
}
