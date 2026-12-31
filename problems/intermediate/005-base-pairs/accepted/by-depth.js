function basePairs(structure) {
  // 不用堆疊，改記「每一層目前是哪個位置」，道理相同
  const result = new Array(structure.length).fill(-1)
  const opened = []
  let depth = 0
  for (let i = 0; i < structure.length; i++) {
    if (structure[i] === '(') opened[++depth] = i
    else if (structure[i] === ')') {
      const j = opened[depth--]
      result[i] = j
      result[j] = i
    }
  }
  return result
}
