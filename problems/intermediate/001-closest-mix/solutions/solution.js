function closestMix(doses, target) {
  let left = 0
  let right = doses.length - 1
  let best = Math.abs(doses[left] + doses[right] - target)
  while (left < right) {
    const total = doses[left] + doses[right]
    best = Math.min(best, Math.abs(total - target))
    if (total < target) left++
    else if (total > target) right--
    else return 0
  }
  return best
}
