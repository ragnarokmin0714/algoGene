import { isCorrect } from './compare.ts'
import { BASELINE_RUNS, CASE_LIMIT_MS, GRACE_MS, timeLimit } from './limits.ts'
import { functionName } from './names.ts'
import type { Failure, Job } from './protocol.ts'
import type { Session } from './session.ts'
import type { Input, JudgeProblem, Language, Stage, StressCase, Submission, Verdict } from './types.ts'

/** 參考解答在這台機器上跑一筆大測資的結果 */
export interface Baseline extends StressCase {
  expected: unknown
  ms: number
}

const PASSED: Verdict = {
  status: 'AC', case: null, stress: null, ms: null, limit_ms: null, reference_ms: null, error: null, detail: null, output: '',
}

export class Judge {
  readonly #problem: JudgeProblem
  readonly #session: Session
  readonly #baselines = new Map<Language, Baseline[]>()

  constructor(problem: JudgeProblem, session: Session) {
    this.#problem = problem
    this.#session = session
  }

  /** 依序：參考解答量基準、一般測資、大測資。第一筆沒過就停 */
  async submit({ language, code }: Submission, onStage: (stage: Stage) => void = () => undefined): Promise<Verdict> {
    if (!this.#session.isLoaded(language)) onStage('boot')
    await this.#session.load(language)
    if (!this.#baselines.has(language)) onStage('baseline')
    const baselines = await this.baseline(language)
    // JavaScript 的程式改得到全域物件，所以每次提交都換新的；Python 重新啟動太慢，改用乾淨的命名空間
    if (language === 'javascript') this.#session.dispose()

    onStage('cases')
    const small = await this.#runCases(language, code)
    if (small.status !== 'AC') return small
    onStage('stress')
    return this.#runStress(language, code, baselines, small.output)
  }

  async baseline(language: Language): Promise<Baseline[]> {
    const known = this.#baselines.get(language)
    if (known) return known
    const code = this.#problem.references[language]
    if (code === undefined) throw new Error(`${this.#problem.id} 沒有 ${language} 的參考解答`)
    const measured: Baseline[] = []
    for (const stress of await this.#problem.generate(language)) {
      measured.push(await this.#measure(this.#job(language, code, stress.input), stress))
    }
    this.#baselines.set(language, measured)
    return measured
  }

  async #measure(job: Job, stress: StressCase): Promise<Baseline> {
    let ms = 0
    let expected: unknown
    for (let i = 0; i < BASELINE_RUNS; i++) {
      const outcome = await this.#session.run(job, 10_000)
      if (outcome.ok !== true) throw new Error(`${this.#problem.id} 的參考解答沒有跑完：${JSON.stringify(outcome)}`)
      ms = Math.max(ms, outcome.ms)
      expected = outcome.value
    }
    return { ...stress, ms, expected }
  }

  async #runCases(language: Language, code: string): Promise<Verdict> {
    let output = ''
    for (const [i, { input, expected }] of this.#problem.cases.entries()) {
      const outcome = await this.#session.run(this.#job(language, code, input), CASE_LIMIT_MS)
      const failed = { ...PASSED, case: i + 1, output: outcome.ok === 'timeout' ? '' : outcome.output }
      if (outcome.ok === 'timeout') return { ...failed, status: 'TLE' }
      if (!outcome.ok) return { ...failed, status: 'RE', error: outcome.error }
      if (!isCorrect(expected, outcome.value, this.#problem.checker)) {
        return { ...failed, status: 'WA', detail: { input, expected, actual: outcome.value } }
      }
      if (i === 0) output = outcome.output
    }
    return { ...PASSED, output }
  }

  async #runStress(language: Language, code: string, baselines: Baseline[], output: string): Promise<Verdict> {
    let slowest: Verdict = { ...PASSED, output }
    for (const [i, base] of baselines.entries()) {
      const limit = timeLimit(base.ms, this.#problem.timeFactor)
      const outcome = await this.#session.run(this.#job(language, code, base.input), limit + GRACE_MS)
      const at = { ...PASSED, case: this.#problem.cases.length + i + 1, stress: base.label, limit_ms: limit, reference_ms: base.ms }
      if (outcome.ok === 'timeout') return { ...at, status: 'TLE' }
      if (!outcome.ok) return { ...at, status: 'RE', error: outcome.error as Failure, output: outcome.output }
      if (outcome.ms > limit) return { ...at, status: 'TLE', ms: outcome.ms }
      if (!isCorrect(base.expected, outcome.value, this.#problem.checker)) {
        return { ...at, status: 'WA', ms: outcome.ms, detail: { input: base.input, expected: base.expected, actual: outcome.value } }
      }
      if (outcome.ms >= (slowest.ms ?? 0)) slowest = { ...slowest, stress: base.label, ms: outcome.ms, limit_ms: limit, reference_ms: base.ms }
    }
    return slowest
  }

  #job(language: Language, code: string, input: Input): Job {
    const { params, function: name } = this.#problem
    return {
      language, code, function: functionName(name, language), args: params.map((param) => input[param.name]), types: params.map((param) => param.type),
    }
  }
}
