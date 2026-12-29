import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { Ajv } from 'ajv'
import { TIME_FACTOR } from '../judge/limits.ts'
import { LANGUAGES, type JudgeProblem, type Language, type TestCase } from '../judge/types.ts'

/** 只在建置和檢查題目時使用；瀏覽器拿到的是整理好的 ProblemData */

export const LEVELS = ['beginner', 'intermediate', 'hard', 'advanced'] as const
export type Level = (typeof LEVELS)[number]

const EXTENSION: Record<Language, string> = { python: 'py', javascript: 'js' }

/** 送進瀏覽器的題目資料 */
export interface ProblemData extends Omit<JudgeProblem, 'generate'> {
  seed: number
  /** generator.js 的路徑，前端用它找到對應的模組 */
  generator: string
  starters: Partial<Record<Language, string>>
}

export interface Problem {
  data: ProblemData
  level: Level
  /** 相對於專案根目錄，例如 problems/beginner/001-pair-sum */
  folder: string
}

interface ProblemFile {
  id: string
  function: string
  params: JudgeProblem['params']
  returns: JudgeProblem['returns']
  checker: JudgeProblem['checker']
  time_factor?: number
  stress: { seed: number }
}

/** 讀出全部題目，依難度和資料夾編號排序。格式不對就直接失敗，不讓網站帶著壞題目上線 */
export function loadProblems(root = process.cwd()): Problem[] {
  const validate = new Ajv({ allErrors: true }).compile<ProblemFile>(readJson(path.join(root, 'schema/problem.schema.json')) as object)
  const problems = LEVELS.flatMap((level) => folders(path.join(root, 'problems', level)).map((name) => {
    const folder = `problems/${level}/${name}`
    const file = readJson(path.join(root, folder, 'problem.json'))
    if (!validate(file)) {
      const reasons = validate.errors?.map((error) => `${error.instancePath || '/'} ${error.message ?? ''}`).join('；')
      throw new Error(`${folder}/problem.json 格式不對：${reasons ?? ''}`)
    }
    return { level, folder, data: toData(root, folder, file) }
  }))
  const ids = problems.map((problem) => problem.data.id)
  const repeated = ids.find((id, i) => ids.indexOf(id) !== i)
  if (repeated) throw new Error(`題目 id 重複：${repeated}`)
  return problems
}

function toData(root: string, folder: string, file: ProblemFile): ProblemData {
  const { cases } = readJson(path.join(root, folder, 'tests.json')) as { cases: TestCase[] }
  return {
    id: file.id,
    function: file.function,
    params: file.params,
    returns: file.returns,
    checker: file.checker,
    timeFactor: file.time_factor ?? TIME_FACTOR,
    seed: file.stress.seed,
    generator: `/${folder}/generator.js`,
    cases,
    references: sources(path.join(root, folder, 'solutions'), 'solution'),
    starters: sources(path.join(root, folder, 'starter'), 'starter'),
  }
}

function sources(folder: string, name: string): Partial<Record<Language, string>> {
  return Object.fromEntries(LANGUAGES.flatMap((language) => {
    const file = path.join(folder, `${name}.${EXTENSION[language]}`)
    return existsSync(file) ? [[language, readFileSync(file, 'utf8')]] : []
  }))
}

export interface Program {
  name: string
  language: Language
  code: string
}

/** accepted/ 裡是和參考解答不同、但一樣算好的解法，用來確認時間限制沒有太嚴 */
export function acceptedPrograms(root: string, problem: Problem): Program[] {
  return programs(root, problem, 'accepted')
}

/** 起始程式和 slow/ 裡的程式答案正確但太慢，用來確認大測資抓得到各種慢法 */
export function slowPrograms(root: string, problem: Problem): Program[] {
  const starters = LANGUAGES.flatMap((language) => {
    const code = problem.data.starters[language]
    return code === undefined ? [] : [{ name: `starter.${EXTENSION[language]}`, language, code }]
  })
  return [...starters, ...programs(root, problem, 'slow')]
}

function programs(root: string, problem: Problem, kind: 'accepted' | 'slow'): Program[] {
  const folder = path.join(root, problem.folder, kind)
  if (!existsSync(folder)) return []
  return readdirSync(folder).sort().map((name) => {
    const language = LANGUAGES.find((item) => name.endsWith(`.${EXTENSION[item]}`))
    if (!language) throw new Error(`${problem.folder}/${kind}/${name} 不是支援的語言`)
    return { name: `${kind}/${name}`, language, code: readFileSync(path.join(folder, name), 'utf8') }
  })
}

function folders(folder: string): string[] {
  if (!existsSync(folder)) return []
  return readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort()
}

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, 'utf8'))
}
