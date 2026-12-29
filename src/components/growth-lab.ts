import { messagesFor } from '../i18n/index.ts'
import { GROWTH_SCALE, SECOND } from '../lib/scale.ts'
import { gelMarkup } from './gel.ts'

const t = messagesFor(document.documentElement.lang)

/** 實測的 Python 速度，見 docs/PLAN.md §0.1 */
const PAIRS_PER_SECOND = 20_000_000
const LOOKUPS_PER_SECOND = 10_000_000

const MAX_POWER = 6
const STEPS_PER_POWER = 10

/** 拉動 n，看兩種寫法的步驟數和時間怎麼成長 */
class GrowthLab extends HTMLElement {
  connectedCallback(): void {
    this.innerHTML = `
      <label><span>${t.growth.label} <output></output></span>
        <input type="range" min="${STEPS_PER_POWER}" max="${MAX_POWER * STEPS_PER_POWER}" value="${3 * STEPS_PER_POWER}">
      </label>
      <div data-gel></div>
      <p class="note">${t.growth.note}</p>`
    const input = this.querySelector('input') as HTMLInputElement
    input.addEventListener('input', () => { this.#draw(Number(input.value)) })
    this.#draw(Number(input.value))
  }

  #draw(value: number): void {
    const n = roundNicely(10 ** (value / STEPS_PER_POWER))
    const pairs = n * (n - 1) / 2
    const lane = (name: string, steps: number, perSecond: number, tone: 'normal' | 'slow') => {
      const ms = steps / perSecond * SECOND
      return { name, ms, tone, value: `${t.growth.steps(t.number(steps))}<br>${t.duration(ms)}` }
    }
    const text = t.number(n)
    ;(this.querySelector('output') as HTMLOutputElement).textContent = text
    this.querySelector('input')?.setAttribute('aria-valuetext', text)
    ;(this.querySelector('[data-gel]') as HTMLElement).innerHTML = gelMarkup({
      scale: GROWTH_SCALE,
      duration: t.duration,
      lanes: [
        lane(t.growth.once, n, LOOKUPS_PER_SECOND, 'normal'),
        lane(t.growth.pairs, pairs, PAIRS_PER_SECOND, 'slow'),
      ],
    })
  }
}

/** 只留兩位有效數字，n 才會是好讀的整數 */
function roundNicely(n: number): number {
  const unit = 10 ** Math.max(Math.floor(Math.log10(n)) - 1, 0)
  return Math.round(n / unit) * unit
}

customElements.define('growth-lab', GrowthLab)
