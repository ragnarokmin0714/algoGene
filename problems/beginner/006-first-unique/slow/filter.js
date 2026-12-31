function firstUnique(labels) {
  // filter 每次都把整排看一遍
  for (const label of labels) {
    if (labels.filter((other) => other === label).length === 1) return label
  }
  return -1
}
