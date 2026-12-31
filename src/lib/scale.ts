/** 對數時間軸：每往右一格，時間乘上固定倍數 */
export interface Scale {
  min: number
  max: number
  ticks: number[]
}

export const SECOND = 1000
export const MINUTE = 60 * SECOND
export const HOUR = 60 * MINUTE

/** 判題結果：1 毫秒到 10 秒 */
export const VERDICT_SCALE: Scale = { min: 1, max: 10 * SECOND, ticks: [1, 10, 100, SECOND, 10 * SECOND] }

/** 首頁：1 毫秒到 10 分鐘 */
export const HOME_SCALE: Scale = { min: 1, max: 10 * MINUTE, ticks: [1, 10, 100, SECOND, 10 * SECOND, MINUTE, 10 * MINUTE] }

/** 課程的互動圖：0.001 毫秒到 10 小時 */
export const GROWTH_SCALE: Scale = { min: 0.001, max: 10 * HOUR, ticks: [1, SECOND, MINUTE, HOUR] }

/** 課程的互動圖，軸是步驟數不是時間：1 步到 1 兆步 */
export const STEP_SCALE: Scale = { min: 1, max: 1e12, ticks: [1, 1e3, 1e6, 1e9, 1e12] }

/** 在軸上的位置，0 到 100；超出範圍就貼在邊上 */
export function position(ms: number, { min, max }: Scale): number {
  const ratio = Math.log(Math.max(ms, min) / min) / Math.log(max / min)
  return Math.round(Math.min(Math.max(ratio, 0), 1) * 1000) / 10
}
