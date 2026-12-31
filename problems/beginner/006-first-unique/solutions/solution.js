function firstUnique(labels) {
  const times = new Map()
  for (const label of labels) times.set(label, (times.get(label) ?? 0) + 1)
  for (const label of labels) {
    if (times.get(label) === 1) return label
  }
  return -1
}
