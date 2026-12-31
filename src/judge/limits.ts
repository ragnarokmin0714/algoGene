/**
 * 時間限制是參考解答在同一台機器上耗時的幾倍。
 *
 * 用 pair-sum 校準：排序的解法約是參考解答的 7 倍，應該通過；
 * JavaScript 的 includes 約 150 倍，應該超時。
 */
export const TIME_FACTOR = 30

/**
 * 參考解答太快時，倍數會放大計時誤差，所以限制不低於這個值。
 * 也不能太低：missing-number 的參考解答只要 2 ms，一樣算好的排序解法卻要 33 ms，慢的電腦會更久。
 */
export const MIN_LIMIT_MS = 300

/** 一般測資很小，超過這個時間幾乎都是無窮迴圈 */
export const CASE_LIMIT_MS = 2000

/** 超過限制後再等多久才強制停止，留給載入程式碼 */
export const GRACE_MS = 500

/** accepted/ 裡的解法最多用掉限制的幾成，留餘裕給比較慢的電腦 */
export const ACCEPTED_SHARE = 0.5

/** 起始程式要慢到限制的這個倍數，才算是「太慢」 */
export const SLOW_FACTOR = 3

/** 參考解答跑幾次，取最慢的一次當基準 */
export const BASELINE_RUNS = 2

export function timeLimit(referenceMs: number, factor = TIME_FACTOR): number {
  return Math.max(Math.ceil(referenceMs * factor), MIN_LIMIT_MS)
}
