function firstRepeat(labels) {
  const seen = new Set()
  for (const label of labels) {
    if (seen.has(label)) return label
    seen.add(label)
  }
  return -1
}
