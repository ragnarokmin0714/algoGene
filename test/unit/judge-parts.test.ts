import { describe, expect, it } from 'vitest'
import { isCorrect } from '../../src/judge/compare.ts'
import { MIN_LIMIT_MS, TIME_FACTOR, timeLimit } from '../../src/judge/limits.ts'
import { functionName } from '../../src/judge/names.ts'
import { OutputBuffer } from '../../src/judge/output.ts'
import { createRandom } from '../../src/judge/random.ts'

describe('isCorrect', () => {
  it('compares exactly, including nested arrays', () => {
    expect(isCorrect([[1, 2], [3]], [[1, 2], [3]], 'exact')).toBe(true)
    expect(isCorrect([1, 2], [2, 1], 'exact')).toBe(false)
    expect(isCorrect([1], [1, 1], 'exact')).toBe(false)
    expect(isCorrect(true, 1, 'exact')).toBe(false)
  })

  it('ignores order but still counts repeats', () => {
    expect(isCorrect([2, 10, 1], [10, 1, 2], 'unordered')).toBe(true)
    expect(isCorrect([1, 1, 2], [1, 2, 2], 'unordered')).toBe(false)
    expect(isCorrect([[1, 2], [3, 4]], [[3, 4], [1, 2]], 'unordered')).toBe(true)
    expect(isCorrect([0, 1], null, 'unordered')).toBe(false)
  })

  it('allows a small error for float, and nothing else', () => {
    expect(isCorrect(0.3, 0.1 + 0.2, 'float')).toBe(true)
    expect(isCorrect(1e9, 1e9 + 100, 'float')).toBe(true)
    expect(isCorrect(1, 1.001, 'float')).toBe(false)
    expect(isCorrect([1.5], ['1.5'], 'float')).toBe(false)
  })
})

describe('timeLimit', () => {
  it('scales with the reference but never drops below the floor', () => {
    expect(timeLimit(50)).toBe(50 * TIME_FACTOR)
    expect(timeLimit(0.2)).toBe(MIN_LIMIT_MS)
    expect(timeLimit(100, 5)).toBe(500)
  })
})

describe('functionName', () => {
  it('follows the habit of each language', () => {
    expect(functionName('pair_sum', 'python')).toBe('pair_sum')
    expect(functionName('pair_sum', 'javascript')).toBe('pairSum')
    expect(functionName('top_2_items', 'javascript')).toBe('top2Items')
  })
})

describe('createRandom', () => {
  it('repeats the same numbers for the same seed', () => {
    const numbers = (seed: number) => Array.from({ length: 5 }, ((random) => () => random.int(1, 1000))(createRandom(seed)))
    expect(numbers(42)).toEqual(numbers(42))
    expect(numbers(42)).not.toEqual(numbers(43))
  })

  it('stays inside the range and keeps every item when shuffling', () => {
    const random = createRandom(7)
    const rolls = Array.from({ length: 500 }, () => random.int(1, 6))
    expect(new Set(rolls)).toEqual(new Set([1, 2, 3, 4, 5, 6]))
    expect(random.shuffle([1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5])
  })
})

describe('OutputBuffer', () => {
  it('cuts endless output and starts clean after take()', () => {
    const output = new OutputBuffer()
    for (let i = 0; i < 100_000; i++) output.add('hello')
    expect(output.take().length).toBeLessThan(4100)
    output.add('again')
    expect(output.take()).toBe('again\n')
  })
})
