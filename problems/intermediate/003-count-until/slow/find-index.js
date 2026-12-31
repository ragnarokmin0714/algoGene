function countUntil(times, moments) {
  // 看起來只有一行，但 findIndex 是從頭找
  return moments.map((moment) => {
    const at = times.findIndex((time) => time > moment)
    return at === -1 ? times.length : at
  })
}
