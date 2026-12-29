export interface Random {
  /** 0 到 1 之間，不含 1 */
  next: () => number
  /** min 到 max 之間的整數，兩端都包含 */
  int: (min: number, max: number) => number
  /** 就地洗牌，回傳同一個陣列 */
  shuffle: <T>(items: T[]) => T[]
}

/** 相同的 seed 一定得到相同的數列（mulberry32） */
export function createRandom(seed: number): Random {
  let state = seed >>> 0
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1))
  const shuffle = <T>(items: T[]) => {
    for (let i = items.length - 1; i > 0; i--) {
      const j = int(0, i)
      const held = items[i] as T
      items[i] = items[j] as T
      items[j] = held
    }
    return items
  }
  return { next, int, shuffle }
}
