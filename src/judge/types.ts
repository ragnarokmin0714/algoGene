export const LANGUAGES = ['python', 'javascript'] as const
export type Language = (typeof LANGUAGES)[number]

export type ValueType =
  | 'int' | 'float' | 'bool' | 'string'
  | 'int[]' | 'int[][]' | 'float[]' | 'string[]' | 'bool[]'

export type Checker = 'exact' | 'unordered' | 'float'

export type Input = Record<string, unknown>

export interface Param {
  name: string
  type: ValueType
}

export interface TestCase {
  input: Input
  expected: unknown
}

export interface StressCase {
  /** 給人看的規模，例如「n = 100,000」 */
  label: string
  input: Input
}

/** 判一題需要的全部資料，網站和 CI 各自準備 */
export interface JudgeProblem {
  id: string
  /** problem.json 裡的名稱，蛇形命名 */
  function: string
  params: Param[]
  returns: ValueType
  checker: Checker
  timeFactor: number
  cases: TestCase[]
  references: Partial<Record<Language, string>>
  generate: (language: Language) => StressCase[] | Promise<StressCase[]>
}

export interface Submission {
  language: Language
  code: string
}

export type Status = 'AC' | 'WA' | 'TLE' | 'RE'

/** `exception` 是程式自己丟出的錯誤，其他是判題程式發現的 */
export type ErrorCode = 'exception' | 'no-function' | 'bad-return'

/** 判題介面的輸出，見 docs/PLAN.md §4.1 */
export interface Verdict {
  status: Status
  /** 沒過的是第幾筆，從 1 開始；全部通過是 null */
  case: number | null
  /** 大測資的規模；在一般測資就沒過的話是 null */
  stress: string | null
  ms: number | null
  limit_ms: number | null
  reference_ms: number | null
  error: { code: ErrorCode, message: string, line: number | null } | null
  detail: { input: Input, expected: unknown, actual: unknown } | null
  /** 沒過的那一筆印出的內容；全部通過時是第一筆的 */
  output: string
}

export type Stage = 'boot' | 'baseline' | 'cases' | 'stress'
