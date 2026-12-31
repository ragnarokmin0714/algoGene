function closestMix(doses, target) {
  // 每一瓶都用二分搜尋找最好的另一半：O(n log n)
  let best = Math.abs(doses[0] + doses[1] - target)
  for (let i = 0; i < doses.length; i++) {
    let left = i + 1
    let right = doses.length
    while (left < right) {
      const middle = (left + right) >> 1
      if (doses[middle] < target - doses[i]) left = middle + 1
      else right = middle
    }
    for (const j of [left - 1, left]) {
      if (j > i && j < doses.length) best = Math.min(best, Math.abs(doses[i] + doses[j] - target))
    }
  }
  return best
}
