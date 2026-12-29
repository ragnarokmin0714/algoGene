import type { Messages } from '../i18n/index.ts'
import { CASE_LIMIT_MS } from '../judge/limits.ts'
import type { Verdict } from '../judge/types.ts'
import { VERDICT_SCALE } from '../lib/scale.ts'
import { gelMarkup, type Lane } from './gel.ts'

const MAX_VALUE_LENGTH = 160

/** 把判題結果畫出來。使用者的輸出一律用 textContent，不當成 HTML */
export function renderVerdict(host: HTMLElement, verdict: Verdict, t: Messages): void {
  const { title, text, tone } = headline(verdict, t)
  const heading = element('h3', title)
  heading.dataset['tone'] = tone
  host.replaceChildren(heading)
  if (text) host.append(element('p', text))
  if (verdict.error?.line) host.append(element('p', t.lab.line(verdict.error.line), 'note'))
  if (verdict.reference_ms !== null) host.append(timing(verdict, t))
  if (verdict.detail) host.append(comparison(verdict.detail, t))
  if (verdict.output) host.append(element('h4', t.lab.output), element('pre', verdict.output))
  if (verdict.status === 'AC') host.append(element('p', t.lab.better, 'note'))
}

function headline(verdict: Verdict, t: Messages): { title: string, text: string, tone: 'pass' | 'slow' } {
  const n = verdict.case ?? 0
  const { stress } = verdict
  switch (verdict.status) {
    case 'AC':
      return { title: t.lab.accepted, text: t.lab.acceptedText(verdict.stress ?? ''), tone: 'pass' }
    case 'TLE':
      return stress === null
        ? { title: t.lab.endless(n), text: t.lab.endlessText(t.duration(CASE_LIMIT_MS)), tone: 'slow' }
        : { title: t.lab.slow, text: t.lab.slowText(stress, t.duration(verdict.limit_ms ?? 0)), tone: 'slow' }
    case 'WA':
      return { title: stress === null ? t.lab.wrong(n) : t.lab.wrongStress(stress), text: '', tone: 'slow' }
    case 'RE': {
      const text = verdict.error ? t.lab.errors[verdict.error.code](verdict.error.message) : ''
      return { title: stress === null ? t.lab.crashed(n) : t.lab.crashedStress(stress), text, tone: 'slow' }
    }
  }
}

function timing(verdict: Verdict, t: Messages): HTMLElement {
  const reference = verdict.reference_ms ?? 0
  const limit = verdict.limit_ms ?? 0
  const lanes: Lane[] = [{ name: t.lab.reference, ms: reference, value: t.duration(reference), tone: 'normal' }]
  if (verdict.ms !== null) {
    lanes.push({ name: t.lab.you, ms: verdict.ms, value: t.duration(verdict.ms), tone: verdict.status === 'TLE' ? 'slow' : 'pass' })
  } else if (verdict.status === 'TLE') {
    lanes.push({ name: t.lab.you, ms: limit, value: t.lab.stopped(t.duration(limit)), tone: 'slow', open: true })
  }
  const box = document.createElement('div')
  box.innerHTML = gelMarkup({ lanes, scale: VERDICT_SCALE, duration: t.duration, limit: { ms: limit, label: `${t.lab.limit} ${t.duration(limit)}` } })
  return box
}

function comparison({ input, expected, actual }: NonNullable<Verdict['detail']>, t: Messages): HTMLElement {
  const list = document.createElement('dl')
  const row = (name: string, value: string) => { list.append(element('dt', name), element('dd', value)) }
  row(t.lab.input, Object.entries(input).map(([name, value]) => `${name} = ${short(value)}`).join('\n'))
  row(t.lab.expected, short(expected))
  row(t.lab.actual, actual === null ? t.lab.nothing : short(actual))
  return list
}

function short(value: unknown): string {
  // 大測資有幾十萬個數字，先取前面一段再轉成文字
  const text = JSON.stringify(Array.isArray(value) ? value.slice(0, MAX_VALUE_LENGTH) : value).replaceAll(',', ', ')
  return text.length > MAX_VALUE_LENGTH ? `${text.slice(0, MAX_VALUE_LENGTH)}…` : text
}

function element(tag: string, text: string, className = ''): HTMLElement {
  const node = document.createElement(tag)
  node.textContent = text
  if (className) node.className = className
  return node
}
