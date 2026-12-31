/**
 * 檢查每一題的內容，見 docs/PLAN.md §3.4。
 *
 * 會執行題目資料夾裡的程式。別人投稿的題目請交給 CI 執行，不要在自己的電腦上直接跑。
 *
 * 用法：pnpm check:problems [題目 id…]
 */
import { execFile } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { isCorrect } from '../src/judge/compare.ts'
import { Judge, type Baseline } from '../src/judge/judge.ts'
import { ACCEPTED_SHARE, SLOW_FACTOR, timeLimit } from '../src/judge/limits.ts'
import { functionName } from '../src/judge/names.ts'
import { createRandom } from '../src/judge/random.ts'
import { Session } from '../src/judge/session.ts'
import { spawnNodeWorker } from '../src/judge/spawn.node.ts'
import { LANGUAGES, type JudgeProblem, type Language, type StressCase } from '../src/judge/types.ts'
import { acceptedPrograms, loadProblems, slowPrograms, type Problem, type Program } from '../src/lib/problems.ts'

type Generator = (context: { random: ReturnType<typeof createRandom>, language: Language }) => StressCase[]

const root = path.resolve(import.meta.dirname, '..')
const LOCALE = 'zh-TW'
let failures = 0

function report(ok: boolean, text: string): void {
  if (!ok) failures++
  console.log(`  ${ok ? '✓' : '✗'} ${text}`)
}

async function toJudgeProblem({ data, folder }: Problem): Promise<JudgeProblem> {
  const module = await import(pathToFileURL(path.join(root, folder, 'generator.js')).href) as { generate: Generator }
  return { ...data, generate: (language) => module.generate({ random: createRandom(data.seed), language }) }
}

function checkFiles({ folder }: Problem): void {
  const read = (name: string) => {
    const file = path.join(root, folder, name)
    return existsSync(file) ? readFileSync(file, 'utf8') : ''
  }
  report(read(`README.${LOCALE}.md`).length > 0, '有題目說明')
  report((read(`hints.${LOCALE}.md`).match(/^## /gm) ?? []).length === 2, '有第 1、2 層提示')
  report(read(`solutions/analysis.${LOCALE}.md`).length > 0, '有解法分析')
}

async function checkReferences(problem: JudgeProblem, judge: Judge): Promise<void> {
  const answers: string[] = []
  for (const language of LANGUAGES) {
    const code = problem.references[language]
    if (code === undefined) continue
    const verdict = await judge.submit({ language, code })
    report(verdict.status === 'AC', `${language} 參考解答：${verdict.status}，大測資 ${verdict.ms?.toFixed(1) ?? '—'} ms，限制 ${verdict.limit_ms ?? '—'} ms`)
    answers.push(language)
  }
  report(answers.length > 0, '至少有一種語言的參考解答')
}

/** 各語言的大測資大小可以不同，所以用同一份輸入再跑一次，答案才能互相比對 */
async function checkAgreement(problem: JudgeProblem, session: Session): Promise<void> {
  const languages = LANGUAGES.filter((language) => problem.references[language] !== undefined)
  if (languages.length < 2) return
  for (const { label, input } of await problem.generate('python')) {
    const values: unknown[] = []
    for (const language of languages) {
      const outcome = await session.run({
        language,
        code: problem.references[language] as string,
        function: functionName(problem.function, language),
        args: problem.params.map((param) => input[param.name]),
        types: problem.params.map((param) => param.type),
      }, 10_000)
      values.push(outcome.ok === true ? outcome.value : outcome)
    }
    report(values.every((value) => isCorrect(values[0], value, problem.checker)), `各語言的參考解答答案一致（${label}）`)
  }
}

async function checkAccepted(source: Problem, judge: Judge): Promise<void> {
  for (const { name, language, code } of acceptedPrograms(root, source)) {
    const { status, ms, limit_ms: limit } = await judge.submit({ language, code })
    const roomy = ms !== null && limit !== null && ms <= limit * ACCEPTED_SHARE
    report(status === 'AC' && roomy, `${name}：${status}，用了 ${ms?.toFixed(0) ?? '—'} ms，限制 ${limit ?? '—'} ms`)
  }
}

async function checkSlow(problem: JudgeProblem, source: Problem, judge: Judge, session: Session): Promise<void> {
  for (const { name, language, code } of slowPrograms(root, source)) {
    const small = await judge.submit({ language, code })
    // 大測資才超時，表示一般測資全部答對
    report(small.status === 'TLE' && small.stress !== null, `${name}：一般測資通過，大測資 ${small.status}`)
    for (const base of await judge.baseline(language)) report(...await isClearlySlow(problem, session, { name, language, code }, base))
  }
}

async function isClearlySlow(
  problem: JudgeProblem, session: Session, program: Program, base: Baseline,
): Promise<[boolean, string]> {
  const cap = timeLimit(base.ms, problem.timeFactor) * SLOW_FACTOR
  const outcome = await session.run({
    language: program.language,
    code: program.code,
    function: functionName(problem.function, program.language),
    args: problem.params.map((param) => base.input[param.name]),
    types: problem.params.map((param) => param.type),
  }, cap)
  const slow = outcome.ok === 'timeout' || (outcome.ok && outcome.ms > cap)
  const took = outcome.ok === true ? `只跑了 ${outcome.ms.toFixed(0)} ms` : '還沒跑完'
  return [slow, `${program.name}：到限制的 ${SLOW_FACTOR} 倍（${cap} ms）${took}`]
}

async function checkGenerator(problem: JudgeProblem): Promise<void> {
  for (const language of LANGUAGES) {
    const [first, second] = [await problem.generate(language), await problem.generate(language)]
    report(first.length > 0 && JSON.stringify(first) === JSON.stringify(second), `${language} 的大測資每次產生都相同`)
  }
}

async function check(source: Problem): Promise<void> {
  console.log(`\n${source.data.id}（${source.folder}）`)
  const problem = await toJudgeProblem(source)
  const session = new Session(spawnNodeWorker)
  const judge = new Judge(problem, session)
  checkFiles(source)
  await checkGenerator(problem)
  await checkReferences(problem, judge)
  await checkAgreement(problem, session)
  await checkAccepted(source, judge)
  await checkSlow(problem, source, judge, session)
  session.dispose()
}

/** 每一題用另一個程序檢查，同時跑幾題。每題要用到兩個核心，太多會互相拖慢，量到的時間就不準 */
async function checkInParallel(ids: string[]): Promise<void> {
  const waiting = [...ids]
  const next = async (): Promise<void> => {
    const id = waiting.shift()
    if (id === undefined) return
    try {
      process.stdout.write((await promisify(execFile)(process.execPath, [import.meta.filename, id])).stdout)
    } catch (error) {
      failures++
      const { stdout = '', stderr = '' } = error as { stdout?: string, stderr?: string }
      process.stdout.write(stdout + stderr)
    }
    return next()
  }
  await Promise.all(Array.from({ length: Math.min(4, Math.max(1, Math.floor(availableParallelism() / 2))) }, next))
}

const wanted = process.argv.slice(2)
const problems = loadProblems(root).filter((problem) => wanted.length === 0 || wanted.includes(problem.data.id))
if (problems.length === 0) throw new Error('找不到題目')

const [only, ...rest] = problems
if (only && rest.length === 0) await check(only)
else {
  await checkInParallel(problems.map((problem) => problem.data.id))
  console.log(failures === 0 ? `\n${problems.length} 題全部通過` : `\n${failures} 題沒過`)
}
process.exitCode = failures === 0 ? 0 : 1
