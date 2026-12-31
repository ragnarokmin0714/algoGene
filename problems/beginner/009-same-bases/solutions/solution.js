function sameBases(first, second) {
  if (first.length !== second.length) return false
  const times = new Map()
  for (const base of first) times.set(base, (times.get(base) ?? 0) + 1)
  for (const base of second) times.set(base, (times.get(base) ?? 0) - 1)
  return [...times.values()].every((count) => count === 0)
}
