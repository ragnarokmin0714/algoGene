function runOrder(count, conflicts) {
  // 每一種順序都排完才檢查：答案正確，但太慢
  const isFine = (order) => order.every((sample, i) =>
    i === 0 || !conflicts.some(([a, b]) => (a === order[i - 1] && b === sample) || (b === order[i - 1] && a === sample)))

  const arrange = (order) => {
    if (order.length === count) return isFine(order) ? 1 : 0
    let total = 0
    for (let sample = 0; sample < count; sample++) {
      if (!order.includes(sample)) total += arrange([...order, sample])
    }
    return total
  }

  return arrange([])
}
