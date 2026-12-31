import { messagesFor } from '../i18n/index.ts'
import { GROWTH_SCALE, SECOND, STEP_SCALE, type Scale } from '../lib/scale.ts'
import { gelMarkup, type Lane } from './gel.ts'

const t = messagesFor(document.documentElement.lang)

/** 實測的 Python 速度，見 docs/PLAN.md §0.1 */
const STEPS_PER_SECOND = 20_000_000
const LOOKUPS_PER_SECOND = 10_000_000

const MAX_POWER = 6
const STEPS_PER_POWER = 10

interface Chart {
  label: string
  note: string
  scale: Scale
  tick: (value: number) => string
  lanes: (n: number) => Lane[]
}

const CHARTS: Record<'pairs' | 'orders', Chart> = {
  /** 第 1 章：兩種寫法，橫軸是時間 */
  pairs: {
    label: t.growth.label,
    note: t.growth.note,
    scale: GROWTH_SCALE,
    tick: t.duration,
    lanes: (n) => {
      const lane = (name: string, steps: number, perSecond: number, tone: Lane['tone']): Lane => {
        const ms = steps / perSecond * SECOND
        return { name, ms, tone, value: `${t.growth.steps(t.number(steps))}<br>${t.duration(ms)}` }
      }
      return [lane(t.growth.once, n, LOOKUPS_PER_SECOND, 'normal'), lane(t.growth.pairs, n * (n - 1) / 2, STEPS_PER_SECOND, 'slow')]
    },
  },
  /** 第 2 章：五種成長速度，橫軸是步驟數 */
  orders: {
    label: t.growth.size,
    note: t.growth.ordersNote,
    scale: STEP_SCALE,
    tick: t.growth.roughSteps,
    lanes: (n) => {
      const orders = { 'O(1)': 1, 'O(log n)': Math.floor(Math.log2(n)) + 1, 'O(n)': n, 'O(n log n)': n * Math.log2(n), 'O(n²)': n * n }
      return Object.entries(orders).map(([name, steps]) => ({
        name, ms: steps, tone: name === 'O(n²)' ? 'slow' : 'normal', value: `${t.growth.roughSteps(steps)}<br>${t.duration(steps / STEPS_PER_SECOND * SECOND)}`,
      }))
    },
  },
}

/** 拉動 n，看步驟數和時間怎麼成長 */
class GrowthLab extends HTMLElement {
  #chart = CHARTS.pairs

  connectedCallback(): void {
    if (this.dataset['kind'] === 'orders') this.#chart = CHARTS.orders
    this.innerHTML = `
      <label><span>${this.#chart.label} <output></output></span>
        <input type="range" min="${STEPS_PER_POWER}" max="${MAX_POWER * STEPS_PER_POWER}" value="${3 * STEPS_PER_POWER}">
      </label>
      <div data-gel></div>
      <p class="note">${this.#chart.note}</p>`
    const input = this.querySelector('input') as HTMLInputElement
    input.addEventListener('input', () => { this.#draw(Number(input.value)) })
    this.#draw(Number(input.value))
  }

  #draw(value: number): void {
    const n = roundNicely(10 ** (value / STEPS_PER_POWER))
    const text = t.number(n)
    ;(this.querySelector('output') as HTMLOutputElement).textContent = text
    this.querySelector('input')?.setAttribute('aria-valuetext', text)
    const { scale, tick, lanes } = this.#chart
    ;(this.querySelector('[data-gel]') as HTMLElement).innerHTML = gelMarkup({ scale, duration: tick, lanes: lanes(n) })
  }
}

/** 只留兩位有效數字，n 才會是好讀的整數 */
function roundNicely(n: number): number {
  const unit = 10 ** Math.max(Math.floor(Math.log10(n)) - 1, 0)
  return Math.round(n / unit) * unit
}

customElements.define('growth-lab', GrowthLab)
