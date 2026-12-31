import { describe, expect, it } from 'vitest'
import { gelMarkup } from '../../src/components/gel.ts'
import { messagesFor } from '../../src/i18n/index.ts'
import { position, VERDICT_SCALE } from '../../src/lib/scale.ts'
import { parseBackup } from '../../src/lib/store.ts'

const t = messagesFor('zh-TW')

describe('position', () => {
  it('moves by the same distance for every factor of ten', () => {
    expect([1, 10, 100, 1000, 10_000].map((ms) => position(ms, VERDICT_SCALE))).toEqual([0, 25, 50, 75, 100])
  })

  it('stays on the axis', () => {
    expect(position(0, VERDICT_SCALE)).toBe(0)
    expect(position(1e9, VERDICT_SCALE)).toBe(100)
  })
})

describe('duration', () => {
  it.each([
    [0.01, '不到 0.1 毫秒'], [9.54, '9.5 毫秒'], [397, '397 毫秒'], [2000, '2 秒'], [261_000, '4.4 分鐘'], [90_000_000, '25 小時'],
  ])('writes %d ms as %s', (ms, text) => { expect(t.duration(ms)).toBe(text) })
})

describe('roughSteps', () => {
  it.each([
    [1, '1 步'], [9966, '9,966 步'], [1_660_964, '166 萬步'], [1e10, '100 億步'], [1e12, '1 兆步'], [16_600, '1.66 萬步'],
  ])('writes %d as %s', (count, text) => { expect(t.growth.roughSteps(count)).toBe(text) })
})

describe('gelMarkup', () => {
  it('draws the limit and leaves a stopped lane open', () => {
    const html = gelMarkup({
      lanes: [{ name: 'a', ms: 100, value: 'v', tone: 'slow', open: true }], scale: VERDICT_SCALE, duration: t.duration, limit: { ms: 100, label: 'limit' },
    })
    expect(html).toContain('data-open')
    expect(html).toContain('--limit:50%')
  })
})

describe('parseBackup', () => {
  const good = { app: 'algogene', format: 1, progress: [{ id: 'problem:pair-sum', doneAt: '2026-12-29T00:00:00Z', languages: ['python'] }], drafts: [{ id: 'pair-sum:python', code: 'x' }] }

  it('reads its own export', () => { expect(parseBackup(JSON.stringify(good))).toEqual(good) })

  it.each([
    ['another app', { ...good, app: 'other' }],
    ['a future format', { ...good, format: 2 }],
    ['a broken record', { ...good, progress: [{ id: 1 }] }],
    ['a broken draft', { ...good, drafts: [null] }],
    ['nothing', null],
  ])('refuses %s', (_, data) => { expect(() => parseBackup(JSON.stringify(data))).toThrow() })
})
