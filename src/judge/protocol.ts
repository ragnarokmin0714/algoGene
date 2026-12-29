import type { ErrorCode, Language, ValueType } from './types.ts'

/** 主頁面交給 Worker 的一次執行；只有輸入，沒有期望輸出 */
export interface Job {
  language: Language
  code: string
  function: string
  args: unknown[]
  types: ValueType[]
}

export type ToWorker =
  | { type: 'load', language: Language }
  | { type: 'run', id: number, job: Job }

export interface Failure {
  code: ErrorCode
  message: string
  line: number | null
}

export type RunResult =
  | { ok: true, ms: number, value: unknown, output: string }
  | { ok: false, error: Failure, output: string }

export type FromWorker =
  | { type: 'ready' }
  | { type: 'load-failed', message: string }
  /** 資料準備好，要開始執行了。主頁面從這時開始計時 */
  | { type: 'started', id: number }
  /** broken：執行環境壞了，要換一個新的 Worker */
  | { type: 'done', id: number, result: RunResult, broken: boolean }

/** 瀏覽器的 Worker 和 Node 的 worker_threads 介面不同，包成同一種 */
export interface WorkerPort {
  post: (message: ToWorker) => void
  listen: (onMessage: (message: FromWorker) => void, onCrash: (message: string) => void) => void
  terminate: () => void
}
