import { readFileSync } from 'node:fs'
import { parentPort } from 'node:worker_threads'
import { loadPyodide } from 'pyodide'
import { createExecutor } from './executor.ts'
import type { ToWorker } from './protocol.ts'

const harness = readFileSync(new URL('./harness.py', import.meta.url), 'utf8')
const receive = createExecutor((message) => { parentPort?.postMessage(message) }, () => loadPyodide(), harness)
parentPort?.on('message', (message: ToWorker) => { receive(message) })
