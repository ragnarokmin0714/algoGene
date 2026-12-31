function countUntil(times, moments) {
  return moments.map((moment) => {
    let left = 0
    let right = times.length
    while (left < right) {
      const middle = Math.floor((left + right) / 2)
      if (times[middle] <= moment) left = middle + 1
      else right = middle
    }
    return left
  })
}
