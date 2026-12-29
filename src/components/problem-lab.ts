import { messagesFor } from '../i18n/index.ts'
import { Judge } from '../judge/judge.ts'
import { createRandom } from '../judge/random.ts'
import { Session } from '../judge/session.ts'
import { spawnBrowserWorker } from '../judge/spawn.browser.ts'
import type { Language, StressCase } from '../judge/types.ts'
import type { ProblemData } from '../lib/problems.ts'
import { markDone, readDraft, saveDraft } from '../lib/store.ts'
import { createEditor, type CodeEditor } from './editor.ts'
import { renderVerdict } from './verdict-view.ts'

interface GeneratorModule {
  generate: (context: { random: ReturnType<typeof createRandom>, language: Language }) => StressCase[]
}

const generators = import.meta.glob<GeneratorModule>('/problems/*/*/generator.js')
const t = messagesFor(document.documentElement.lang)

/** 寫題區：編輯、執行、看結果。草稿和進度自動存下來 */
class ProblemLab extends HTMLElement {
  #data!: ProblemData
  #editor!: CodeEditor
  #judge!: Judge
  #session!: Session
  #language: Language = 'python'
  #running = false

  connectedCallback(): void {
    this.#data = JSON.parse(this.querySelector('script')?.textContent ?? '') as ProblemData
    this.#session = new Session(spawnBrowserWorker)
    this.#judge = new Judge({ ...this.#data, generate: (language) => this.#generate(language) }, this.#session)
    this.#editor = createEditor({
      host: this.#find('[data-editor]'),
      label: t.lab.editor,
      helpId: 'editor-help',
      onChange: (code) => { this.#save(code) },
      onRun: () => void this.#run(),
    })
    for (const radio of this.querySelectorAll<HTMLInputElement>('input[name="language"]')) {
      if (radio.checked) this.#language = radio.value as Language
      radio.addEventListener('change', () => void this.#open(radio.value as Language))
    }
    this.#find('[data-run]').addEventListener('click', () => void this.#run())
    this.#find('[data-reset]').addEventListener('click', () => {
      this.#editor.replace(this.#starter())
      this.#editor.focus()
    })
    this.hidden = false
    void this.#open(this.#language)
  }

  async #generate(language: Language): Promise<StressCase[]> {
    const load = generators[this.#data.generator]
    if (!load) throw new Error(`找不到 ${this.#data.generator}`)
    return (await load()).generate({ random: createRandom(this.#data.seed), language })
  }

  #starter(): string {
    return this.#data.starters[this.#language] ?? ''
  }

  async #open(language: Language): Promise<void> {
    this.#language = language
    const draft = await readDraft(`${this.#data.id}:${language}`).catch(() => undefined)
    // 讀草稿的時候又換了語言，就不要蓋掉新的
    if (this.#language === language) this.#editor.open(language, draft ?? this.#starter())
  }

  /** 每次修改都立刻存：等離開頁面時才存，IndexedDB 會來不及寫完 */
  #save(code: string): void {
    saveDraft(`${this.#data.id}:${this.#language}`, code).catch(() => undefined)
  }

  async #run(): Promise<void> {
    if (this.#running) return
    this.#setRunning(true)
    const language = this.#language
    const host = this.#find('[data-verdict]')
    host.replaceChildren()
    try {
      const verdict = await this.#judge.submit({ language, code: this.#editor.read() }, (stage) => {
        this.#say(stage === 'boot' && language === 'python' ? `${t.lab.stages.boot}${t.lab.firstPython}` : t.lab.stages[stage])
      })
      renderVerdict(host, verdict, t)
      host.focus({ preventScroll: true })
      host.scrollIntoView({ block: 'nearest' })
      if (verdict.status === 'AC') await markDone(`problem:${this.#data.id}`, language).catch(() => undefined)
      this.#say('')
    } catch (error) {
      console.error(error)
      this.#say(t.lab.bootFailed)
    } finally {
      this.#setRunning(false)
    }
  }

  #setRunning(running: boolean): void {
    this.#running = running
    const button = this.#find<HTMLButtonElement>('[data-run]')
    button.disabled = running
    button.textContent = running ? t.lab.running : t.lab.run
    for (const radio of this.querySelectorAll<HTMLInputElement>('input[name="language"]')) radio.disabled = running
  }

  #say(text: string): void {
    this.#find('[data-stage]').textContent = text
  }

  #find<T extends HTMLElement = HTMLElement>(selector: string): T {
    const found = this.querySelector<T>(selector)
    if (!found) throw new Error(`problem-lab 缺少 ${selector}`)
    return found
  }
}

customElements.define('problem-lab', ProblemLab)
