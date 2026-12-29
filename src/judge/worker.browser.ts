import { version } from 'pyodide/package.json'
import { createExecutor } from './executor.ts'
import harness from './harness.py?raw'
import type { FromWorker, ToWorker } from './protocol.ts'

/** 由 scripts/copy-pyodide.ts 放在 public/，網址帶版本，可以長期快取 */
const PYODIDE_URL = `/pyodide/${version}/`

const loadPyodide = async () => {
  const url = `${PYODIDE_URL}pyodide.mjs`
  const module = await import(/* @vite-ignore */ url) as typeof import('pyodide')
  return module.loadPyodide({ indexURL: PYODIDE_URL })
}

const receive = createExecutor((message: FromWorker) => { postMessage(message) }, loadPyodide, harness)
addEventListener('message', (event: MessageEvent<ToWorker>) => { receive(event.data) })
