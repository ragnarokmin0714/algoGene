function firstUnique(labels) {
  // 不記次數，只記「看過」和「看過兩次以上」
  const seen = new Set()
  const repeated = new Set()
  for (const label of labels) {
    if (seen.has(label)) repeated.add(label)
    seen.add(label)
  }
  return labels.find((label) => !repeated.has(label)) ?? -1
}
