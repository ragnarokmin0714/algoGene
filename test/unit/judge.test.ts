import { afterAll, describe, expect, it } from 'vitest'
import { Judge } from '../../src/judge/judge.ts'
import { Session } from '../../src/judge/session.ts'
import { spawnNodeWorker } from '../../src/judge/spawn.node.ts'
import type { JudgeProblem, Language } from '../../src/judge/types.ts'

/** 把每個數字變成兩倍。夠簡單，錯誤的寫法一眼就看得出錯在哪 */
const problem: JudgeProblem = {
  id: 'double-all',
  function: 'double_all',
  params: [{ name: 'nums', type: 'int[]' }],
  returns: 'int[]',
  checker: 'exact',
  timeFactor: 30,
  cases: [{ input: { nums: [1, 2] }, expected: [2, 4] }, { input: { nums: [] }, expected: [] }],
  references: {
    python: 'def double_all(nums):\n    return [n * 2 for n in nums]',
    javascript: 'const doubleAll = (nums) => nums.map((n) => n * 2)',
  },
  generate: () => [{ label: 'n = 1,000', input: { nums: Array.from({ length: 1000 }, (_, i) => i) } }],
}

const sessions: Session[] = []
const judgeFor = () => {
  const session = new Session(spawnNodeWorker)
  sessions.push(session)
  return new Judge(problem, session)
}
afterAll(() => { for (const session of sessions) session.dispose() })

const programs: Record<Language, Record<string, string>> = {
  javascript: {
    right: 'function doubleAll(nums) { console.log("n", nums.length); return nums.map((n) => n + n) }',
    wrong: 'function doubleAll(nums) { return nums }',
    forgot: 'function doubleAll(nums) { nums.map((n) => n * 2) }',
    crash: 'function doubleAll(nums) {\n  return nums.missing.length\n}',
    syntax: 'function doubleAll(nums) {',
    renamed: 'function other(nums) { return nums }',
    set: 'function doubleAll(nums) { return new Set(nums) }',
    endless: 'function doubleAll(nums) { for (;;); }',
    endlessTop: 'for (;;);',
    onlyBig: 'function doubleAll(nums) { return nums.length > 10 ? [] : nums.map((n) => n * 2) }',
    recursion: 'function doubleAll(nums) { return doubleAll(nums) }',
  },
  python: {
    right: 'def double_all(nums):\n    print("n", len(nums))\n    return [n + n for n in nums]',
    wrong: 'def double_all(nums):\n    return nums',
    forgot: 'def double_all(nums):\n    [n * 2 for n in nums]',
    crash: 'def double_all(nums):\n    return nums[99]',
    syntax: 'def double_all(nums):\n    return [',
    renamed: 'def other(nums):\n    return nums',
    set: 'def double_all(nums):\n    return set(nums)',
    endless: 'def double_all(nums):\n    while True: pass',
    endlessTop: 'while True: pass',
    onlyBig: 'def double_all(nums):\n    return [] if len(nums) > 10 else [n * 2 for n in nums]',
    recursion: 'def double_all(nums):\n    return double_all(nums)',
  },
}

describe.each(['javascript', 'python'] as const)('judging %s', (language) => {
  const judge = judgeFor()
  const submit = (name: string) => judge.submit({ language, code: programs[language][name] as string })

  it('accepts a right answer and reports the times', async () => {
    const verdict = await submit('right')
    expect(verdict).toMatchObject({ status: 'AC', case: null, stress: 'n = 1,000', error: null, output: 'n 2\n' })
    expect(verdict.ms).toBeLessThanOrEqual(verdict.limit_ms ?? 0)
  })

  it('shows what was expected for a wrong answer', async () => {
    expect(await submit('wrong')).toMatchObject({ status: 'WA', case: 1, detail: { expected: [2, 4], actual: [1, 2] } })
    expect(await submit('forgot')).toMatchObject({ status: 'WA', case: 1, detail: { actual: null } })
  })

  it('judges the big input against the reference', async () => {
    expect(await submit('onlyBig')).toMatchObject({ status: 'WA', case: 3, stress: 'n = 1,000' })
  })

  it('points at the line that crashed', async () => {
    expect(await submit('crash')).toMatchObject({ status: 'RE', case: 1, error: { code: 'exception', line: 2 } })
    expect(await submit('syntax')).toMatchObject({ status: 'RE', error: { code: 'exception', message: expect.stringContaining('SyntaxError') } })
    expect(await submit('recursion')).toMatchObject({ status: 'RE', error: { code: 'exception' } })
  })

  it('explains a missing function and an unusable return value', async () => {
    expect(await submit('renamed')).toMatchObject({ status: 'RE', error: { code: 'no-function' } })
    expect(await submit('set')).toMatchObject({ status: 'RE', error: { code: 'bad-return', message: expect.stringMatching(/^set$/i) } })
  })

  it('stops endless loops and can judge again afterwards', async () => {
    const [inside, outside] = [await submit('endless'), await submit('endlessTop')]
    expect(inside).toMatchObject({ status: 'TLE', case: 1, stress: null })
    expect(outside).toMatchObject({ status: 'TLE', case: 1 })
    expect((await submit('right')).status).toBe('AC')
  })
})

describe('isolation between submissions', () => {
  it('does not let one submission change the next', async () => {
    const judge = judgeFor()
    await judge.submit({ language: 'javascript', code: 'Array.prototype.map = () => [];\nfunction doubleAll() { return [] }' })
    expect((await judge.submit({ language: 'javascript', code: programs.javascript['right'] as string })).status).toBe('AC')
  })
})
