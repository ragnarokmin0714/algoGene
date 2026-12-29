import type { FromWorker, Job, RunResult, WorkerPort } from './protocol.ts'
import type { Language } from './types.ts'

export type Outcome = RunResult | { ok: 'timeout' }

interface Pending {
  onMessage: (message: FromWorker) => void
  onCrash: (message: string) => void
}

/** 管理一個 Worker：啟動、執行、超時就強制停止，下次要用時再開新的 */
export class Session {
  readonly #spawn: () => WorkerPort
  #port: WorkerPort | undefined
  #loaded: Language | undefined
  #pending: Pending | undefined
  #nextId = 1

  constructor(spawn: () => WorkerPort) {
    this.#spawn = spawn
  }

  isLoaded(language: Language): boolean {
    return this.#port !== undefined && this.#loaded === language
  }

  /** 準備好執行環境；已經準備好就直接返回 */
  async load(language: Language): Promise<void> {
    if (this.isLoaded(language)) return
    this.dispose()
    const port = this.#open()
    await this.#wait<void>((resolve, reject) => {
      port.post({ type: 'load', language })
      return (message) => {
        if (message.type === 'ready') resolve()
        if (message.type === 'load-failed') reject(new Error(message.message))
      }
    }).catch((error: unknown) => {
      this.dispose()
      throw error
    })
    this.#loaded = language
  }

  /** 從程式開始執行起算，超過 capMs 就停止 */
  async run(job: Job, capMs: number): Promise<Outcome> {
    await this.load(job.language)
    const id = this.#nextId++
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      return await this.#wait<Outcome>((resolve) => {
        this.#port?.post({ type: 'run', id, job })
        return (message) => {
          if (message.type === 'started' && message.id === id) {
            timer = setTimeout(() => { this.dispose(); resolve({ ok: 'timeout' }) }, capMs)
          }
          if (message.type === 'done' && message.id === id) {
            if (message.broken) this.dispose()
            resolve(message.result)
          }
        }
      })
    } catch (error) {
      this.dispose()
      return { ok: false, error: { code: 'exception', message: String(error), line: null }, output: '' }
    } finally {
      clearTimeout(timer)
    }
  }

  dispose(): void {
    this.#port?.terminate()
    this.#port = undefined
    this.#loaded = undefined
  }

  #open(): WorkerPort {
    const port = this.#spawn()
    port.listen(
      (message) => { if (this.#port === port) this.#pending?.onMessage(message) },
      (message) => { if (this.#port === port) this.#pending?.onCrash(message) },
    )
    this.#port = port
    return port
  }

  #wait<T>(start: (resolve: (value: T) => void, reject: (error: Error) => void) => (message: FromWorker) => void): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const pending: Pending = { onMessage: () => undefined, onCrash: (message) => { reject(new Error(message)) } }
      this.#pending = pending
      pending.onMessage = start(resolve, reject)
    })
  }
}
