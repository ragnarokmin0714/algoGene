import { messagesFor } from '../i18n/index.ts'
import { allProgress, exportBackup, importBackup } from '../lib/store.ts'

const t = messagesFor(document.documentElement.lang)

/** 首頁的進度摘要、匯出與匯入，並標出清單裡已完成的項目 */
class ProgressPanel extends HTMLElement {
  connectedCallback(): void {
    const file = this.querySelector('input') as HTMLInputElement
    this.querySelector('[data-export]')?.addEventListener('click', () => void this.#export())
    this.querySelector('[data-import]')?.addEventListener('click', () => { file.click() })
    file.addEventListener('change', () => void this.#import(file))
    void this.#show()
  }

  #say(text: string): void {
    (this.querySelector('[data-summary]') as HTMLElement).textContent = text
  }

  async #show(): Promise<void> {
    try {
      const done = new Set((await allProgress()).map((record) => record.id))
      for (const mark of document.querySelectorAll<HTMLElement>('[data-done]')) mark.hidden = !done.has(mark.dataset['done'] ?? '')
      const count = (kind: string) => [...done].filter((id) => id.startsWith(`${kind}:`)).length
      this.#say(done.size === 0 ? t.progress.empty : t.progress.summary(count('chapter'), count('problem')))
    } catch {
      this.#say(t.progress.unavailable)
    }
  }

  async #export(): Promise<void> {
    const url = URL.createObjectURL(new Blob([JSON.stringify(await exportBackup(), null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `algogene-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    setTimeout(() => { URL.revokeObjectURL(url) }, 10_000)
  }

  async #import(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0]
    if (!file) return
    try {
      const count = await importBackup(await file.text())
      await this.#show()
      this.#say(t.progress.imported(count))
    } catch {
      this.#say(t.progress.importFailed)
    }
    input.value = ''
  }
}

customElements.define('progress-panel', ProgressPanel)
