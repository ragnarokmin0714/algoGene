import { runJavaScript } from './javascript.ts'
import type { FromWorker, Job, RunResult, ToWorker } from './protocol.ts'
import { type LoadPyodide, type PythonRunner, startPython } from './python.ts'

/** Worker 裡的主程式。瀏覽器和 Node 只差在怎麼收發訊息、從哪裡載入 Pyodide */
export function createExecutor(post: (message: FromWorker) => void, loadPyodide: LoadPyodide, harness: string) {
  let python: PythonRunner | undefined

  const load = async (language: Job['language']) => {
    try {
      if (language === 'python') python ??= await startPython(loadPyodide, harness)
      post({ type: 'ready' })
    } catch (error) {
      post({ type: 'load-failed', message: String(error) })
    }
  }

  const run = (id: number, job: Job) => {
    let broken = false
    let result: RunResult
    try {
      if (job.language === 'python') python?.prepare(job)
      post({ type: 'started', id })
      result = job.language === 'python' ? (python as PythonRunner).run(job) : runJavaScript(job)
    } catch (error) {
      // 程式的錯誤都已經在裡面處理，會到這裡表示執行環境本身壞了，例如 WebAssembly 的堆疊用完
      broken = true
      result = { ok: false, error: { code: 'exception', message: String(error), line: null }, output: '' }
    }
    post({ type: 'done', id, result, broken })
  }

  return (message: ToWorker) => {
    if (message.type === 'load') void load(message.language)
    else run(message.id, message.job)
  }
}
