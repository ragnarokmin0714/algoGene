function commonSamples(first, second) {
  const known = new Set(second)
  return [...new Set(first)].filter((sample) => known.has(sample))
}
