function closestMix(doses, target) {
  // 每一對都算一次：答案正確，但太慢
  let best = Math.abs(doses[0] + doses[1] - target)
  for (let i = 0; i < doses.length; i++) {
    for (let j = i + 1; j < doses.length; j++) {
      best = Math.min(best, Math.abs(doses[i] + doses[j] - target))
    }
  }
  return best
}
