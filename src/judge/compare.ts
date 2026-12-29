import type { Checker } from './types.ts'

const TOLERANCE = 1e-6

/** 使用者的輸出是否符合期望 */
export function isCorrect(expected: unknown, actual: unknown, checker: Checker): boolean {
  if (checker === 'unordered' && Array.isArray(expected) && Array.isArray(actual)) {
    return sameItems(expected, actual)
  }
  return same(expected, actual, checker === 'float' ? closeEnough : (a, b) => a === b)
}

function same(a: unknown, b: unknown, equal: (a: unknown, b: unknown) => boolean): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => same(item, b[i], equal))
  }
  return equal(a, b)
}

function closeEnough(a: unknown, b: unknown): boolean {
  if (typeof a !== 'number' || typeof b !== 'number') return a === b
  return Math.abs(a - b) <= TOLERANCE * Math.max(1, Math.abs(a), Math.abs(b))
}

function sameItems(a: unknown[], b: unknown[]): boolean {
  if (a.length !== b.length) return false
  const left = a.map((item) => JSON.stringify(item)).sort()
  const right = b.map((item) => JSON.stringify(item)).sort()
  return left.every((item, i) => item === right[i])
}
