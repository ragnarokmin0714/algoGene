function basePairs(structure) {
  const result = new Array(structure.length).fill(-1)
  const waiting = [] // 還沒配對的左括號的位置
  for (let i = 0; i < structure.length; i++) {
    if (structure[i] === '(') waiting.push(i)
    else if (structure[i] === ')') {
      const j = waiting.pop()
      result[i] = j
      result[j] = i
    }
  }
  return result
}
