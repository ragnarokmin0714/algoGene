function basePairs(structure) {
  // 每個左括號都往右數到配對的為止：答案正確，但太慢
  const result = new Array(structure.length).fill(-1)
  for (let i = 0; i < structure.length; i++) {
    if (structure[i] !== '(') continue
    let depth = 0
    for (let j = i; j < structure.length; j++) {
      if (structure[j] === '(') depth++
      else if (structure[j] === ')') depth--
      if (depth === 0) {
        result[i] = j
        result[j] = i
        break
      }
    }
  }
  return result
}
