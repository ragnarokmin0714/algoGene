import type { FromWorker, WorkerPort } from './protocol.ts'

export function spawnBrowserWorker(): WorkerPort {
  const worker = new Worker(new URL('./worker.browser.ts', import.meta.url), { type: 'module', name: 'judge' })
  return {
    post: (message) => { worker.postMessage(message) },
    listen: (onMessage, onCrash) => {
      worker.addEventListener('message', (event: MessageEvent<FromWorker>) => { onMessage(event.data) })
      worker.addEventListener('error', (event) => { onCrash(event.message || 'worker error') })
    },
    terminate: () => { worker.terminate() },
  }
}
