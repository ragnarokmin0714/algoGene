import type { PyodideInterface } from 'pyodide'
import { OutputBuffer } from './output.ts'
import type { Job, RunResult } from './protocol.ts'

export type LoadPyodide = () => Promise<PyodideInterface>

export interface PythonRunner {
  /** 把輸入轉成 Python 的資料，不計時 */
  prepare: (job: Job) => void
  run: (job: Job) => RunResult
}

export async function startPython(loadPyodide: LoadPyodide, harness: string): Promise<PythonRunner> {
  const python = await loadPyodide()
  const output = new OutputBuffer()
  python.setStdout({ batched: (line) => { output.add(line) } })
  python.setStderr({ batched: (line) => { output.add(line) } })
  python.FS.writeFile('/home/pyodide/algogene_harness.py', harness)
  const module = python.pyimport('algogene_harness') as {
    prepare: (args: string, types: string) => void
    run: (code: string, name: string) => string
  }
  return {
    prepare: (job) => { module.prepare(JSON.stringify(job.args), JSON.stringify(job.types)) },
    run: (job) => {
      const result = JSON.parse(module.run(job.code, job.function)) as RunResult
      return { ...result, output: output.take() }
    },
  }
}
