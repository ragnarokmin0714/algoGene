/**
 * JavaScript 快得多，資料要更大才分得開。
 * Chromium 的 includes 特別快：n = 300,000 時只要約 0.5 秒，離時間限制不到 2 倍。
 */
const SIZE = { python: 100_000, javascript: 600_000 }

/**
 * 答案唯一：整排只有一個奇數，其他都是不重複的偶數。
 * target 是奇數，所以一定要用到那個奇數，另一半也就只剩一種可能。
 *
 * 答案放在中間偏左和偏右的位置，不管從頭找、從尾找還是從相鄰的開始找，
 * 逐對比較都要做非常多次。
 */
export function generate({ random, language }) {
  const n = SIZE[language]
  const nums = random.shuffle(Array.from({ length: n }, (_, i) => (i + 1) * 2))
  const left = random.int(Math.floor(n * 0.43), Math.floor(n * 0.47))
  const right = random.int(Math.floor(n * 0.53), Math.floor(n * 0.57))
  nums[left] = 2 * n + 1
  return [{
    label: `n = ${n.toLocaleString('en-US')}`,
    input: { nums, target: nums[left] + nums[right] },
  }]
}
