import type { Language } from './types.ts'

/** problem.json 用蛇形命名；JavaScript 習慣駝峰命名 */
export function functionName(name: string, language: Language): string {
  if (language === 'python') return name
  return name.replace(/_([a-z0-9])/g, (_, letter: string) => letter.toUpperCase())
}
