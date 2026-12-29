import { OutputBuffer } from './output.ts'
import type { Failure, Job, RunResult } from './protocol.ts'

const FILE = 'solution.js'
const LOG_METHODS = ['log', 'info', 'warn', 'error', 'debug'] as const

/** 間接 eval：在全域執行，看不到這個檔案裡的變數 */
const evaluate = globalThis.eval

export function runJavaScript(job: Job): RunResult {
  const output = new OutputBuffer()
  const restore = captureConsole(output)
  try {
    const target = load(job)
    if (typeof target !== 'function') {
      return { ok: false, error: { code: 'no-function', message: job.function, line: null }, output: output.take() }
    }
    const start = performance.now()
    const value: unknown = target(...job.args)
    const ms = performance.now() - start
    return { ok: true, ms, value: plain(value), output: output.take() }
  } catch (error) {
    return { ok: false, error: describe(error), output: output.take() }
  } finally {
    restore()
  }
}

/** 使用者的程式碼從第 1 行開始，錯誤訊息的行號才會對得上 */
function load(job: Job): unknown {
  return evaluate(`"use strict";${job.code}
;typeof ${job.function} === 'undefined' ? undefined : ${job.function}
//# sourceURL=${FILE}`)
}

class BadReturn extends Error {}

/** 只留下 JSON 表示得出來的內容，否則送不回主頁面，也沒辦法比對 */
function plain(value: unknown): unknown {
  if (value === undefined || value === null) return null
  if (typeof value === 'object' && !Array.isArray(value)) throw new BadReturn(value.constructor?.name ?? 'object')
  if (typeof value === 'function' || typeof value === 'symbol' || typeof value === 'bigint') throw new BadReturn(typeof value)
  return JSON.parse(JSON.stringify(value))
}

function describe(error: unknown): Failure {
  if (error instanceof BadReturn) return { code: 'bad-return', message: error.message, line: null }
  if (!(error instanceof Error)) return { code: 'exception', message: String(error), line: null }
  const line = new RegExp(`${FILE.replace('.', '\\.')}:(\\d+)`).exec(error.stack ?? '')?.[1]
  return { code: 'exception', message: `${error.name}: ${error.message}`, line: line ? Number(line) : null }
}

function captureConsole(output: OutputBuffer): () => void {
  const original = LOG_METHODS.map((name) => console[name])
  for (const name of LOG_METHODS) console[name] = (...items: unknown[]) => { output.add(items.map(show).join(' ')) }
  return () => LOG_METHODS.forEach((name, i) => { console[name] = original[i] as typeof console.log })
}

function show(item: unknown): string {
  if (typeof item === 'string') return item
  if (item instanceof Map || item instanceof Set) return `${item.constructor.name} ${JSON.stringify([...item])}`
  try {
    return JSON.stringify(item) ?? String(item)
  } catch {
    return String(item)
  }
}
