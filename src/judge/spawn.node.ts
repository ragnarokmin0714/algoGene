import { Worker } from 'node:worker_threads'
import type { FromWorker, WorkerPort } from './protocol.ts'

/** 給題目檢查和單元測試用，跑的是和網站同一套執行器 */
export function spawnNodeWorker(): WorkerPort {
  const worker = new Worker(new URL('./worker.node.ts', import.meta.url))
  return {
    post: (message) => { worker.postMessage(message) },
    listen: (onMessage, onCrash) => {
      worker.on('message', (message: FromWorker) => { onMessage(message) })
      worker.on('error', (error) => { onCrash(String(error)) })
    },
    terminate: () => { void worker.terminate() },
  }
}
