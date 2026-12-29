/** 進度與草稿，存在這個瀏覽器的 IndexedDB */

const DATABASE = 'algogene'
const VERSION = 1
const FORMAT = 1

export interface ProgressRecord {
  /** 例如 problem:pair-sum、chapter:why-complexity */
  id: string
  doneAt: string
  /** 通過時用的語言；章節是空的 */
  languages: string[]
}

export interface Draft {
  /** 例如 pair-sum:python */
  id: string
  code: string
}

export interface Backup {
  app: 'algogene'
  format: number
  progress: ProgressRecord[]
  drafts: Draft[]
}

type StoreName = 'progress' | 'drafts'

let opened: Promise<IDBDatabase> | undefined

function open(): Promise<IDBDatabase> {
  opened ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, VERSION)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('progress', { keyPath: 'id' })
      request.result.createObjectStore('drafts', { keyPath: 'id' })
    }
    request.onsuccess = () => { resolve(request.result) }
    request.onerror = () => { reject(request.error ?? new Error('IndexedDB')) }
  })
  return opened
}

function settle<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => { resolve(request.result) }
    request.onerror = () => { reject(request.error ?? new Error('IndexedDB')) }
  })
}

async function read<T>(name: StoreName, id: string): Promise<T | undefined> {
  const store = (await open()).transaction(name).objectStore(name)
  return settle(store.get(id) as IDBRequest<T | undefined>)
}

async function write(name: StoreName, items: (ProgressRecord | Draft)[]): Promise<void> {
  const transaction = (await open()).transaction(name, 'readwrite')
  for (const item of items) transaction.objectStore(name).put(item)
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => { resolve() }
    transaction.onerror = () => { reject(transaction.error ?? new Error('IndexedDB')) }
    transaction.onabort = transaction.onerror
  })
}

export async function allProgress(): Promise<ProgressRecord[]> {
  return settle((await open()).transaction('progress').objectStore('progress').getAll() as IDBRequest<ProgressRecord[]>)
}

/** 第一次完成的時間保留，語言累加 */
export async function markDone(id: string, language?: string): Promise<void> {
  const known = await read<ProgressRecord>('progress', id)
  const languages = new Set(known?.languages)
  if (language) languages.add(language)
  await write('progress', [{ id, doneAt: known?.doneAt ?? new Date().toISOString(), languages: [...languages].sort() }])
}

export const isDone = async (id: string) => (await read<ProgressRecord>('progress', id)) !== undefined

export const readDraft = async (id: string) => (await read<Draft>('drafts', id))?.code

export const saveDraft = (id: string, code: string) => write('drafts', [{ id, code }])

export async function exportBackup(): Promise<Backup> {
  const drafts = await settle((await open()).transaction('drafts').objectStore('drafts').getAll() as IDBRequest<Draft[]>)
  return { app: 'algogene', format: FORMAT, progress: await allProgress(), drafts }
}

/** 匯入會覆蓋相同的項目，其他的保留。回傳進度的筆數；格式不對就整份拒絕 */
export async function importBackup(text: string): Promise<number> {
  const backup = parseBackup(text)
  await write('progress', backup.progress)
  await write('drafts', backup.drafts)
  return backup.progress.length
}

export function parseBackup(text: string): Backup {
  const data = JSON.parse(text) as Partial<Backup> | null
  if (data?.app !== 'algogene' || data.format !== FORMAT) throw new Error('not a backup')
  const { progress, drafts } = data
  if (!Array.isArray(progress) || !progress.every(isProgress)) throw new Error('bad progress')
  if (!Array.isArray(drafts) || !drafts.every(isDraft)) throw new Error('bad drafts')
  return { app: 'algogene', format: FORMAT, progress: progress.map(({ id, doneAt, languages }) => ({ id, doneAt, languages })), drafts: drafts.map(({ id, code }) => ({ id, code })) }
}

function isProgress(item: unknown): item is ProgressRecord {
  const { id, doneAt, languages } = (item ?? {}) as Record<string, unknown>
  return typeof id === 'string' && typeof doneAt === 'string' && Array.isArray(languages) && languages.every((name) => typeof name === 'string')
}

function isDraft(item: unknown): item is Draft {
  const { id, code } = (item ?? {}) as Record<string, unknown>
  return typeof id === 'string' && typeof code === 'string'
}
