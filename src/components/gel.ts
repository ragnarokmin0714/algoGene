import { position, type Scale } from '../lib/scale.ts'

export interface Lane {
  name: string
  ms: number
  value: string
  tone: 'normal' | 'pass' | 'slow'
  /** 沒跑完就被停止：條帶從這裡一路淡到右邊 */
  open?: boolean
}

interface GelOptions {
  lanes: Lane[]
  scale: Scale
  duration: (ms: number) => string
  limit?: { ms: number, label: string }
}

/**
 * 耗時的電泳圖：一列是一支程式，條帶越靠右越慢，橫軸是對數。
 * 建置時和瀏覽器裡都用這個函式。內容都來自 i18n 和數字，不可以放使用者輸入的文字。
 */
export function gelMarkup({ lanes, scale, duration, limit }: GelOptions): string {
  const at = (ms: number) => `${position(ms, scale)}%`
  const rows = lanes.map(({ name, ms, value, tone, open }) => `
    <div class="gel-lane" data-tone="${tone}"${open ? ' data-open' : ''}>
      <span class="gel-name">${name}</span>
      <span class="gel-track" style="--at:${at(ms)}"><i class="gel-band"></i></span>
      <span class="gel-value">${value}</span>
    </div>`).join('')
  const ticks = scale.ticks.map((ms) => `<span style="--at:${at(ms)}">${duration(ms)}</span>`).join('')
  const mark = limit ? ` data-limit style="--limit:${at(limit.ms)}"` : ''
  const legend = limit ? `<p class="gel-limit">${limit.label}</p>` : ''
  return `<div class="gel"${mark}>${rows}<div class="gel-axis" aria-hidden="true">${ticks}</div>${legend}</div>`
}
