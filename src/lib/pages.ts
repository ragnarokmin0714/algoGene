import { getCollection, getEntry, type CollectionEntry } from 'astro:content'
import type { Locale } from '../i18n/index.ts'
import { loadProblems, type Problem } from './problems.ts'

/** 頁面共用的查詢，只在建置時使用 */

export interface ProblemPage {
  problem: Problem
  statement: CollectionEntry<'statements'>
}

const problems = loadProblems()

export async function chaptersIn(locale: Locale): Promise<CollectionEntry<'course'>[]> {
  const chapters = await getCollection('course', ({ id }) => id.endsWith(`.${locale}`))
  return chapters.sort((a, b) => a.data.order - b.data.order)
}

export async function problemsIn(locale: Locale): Promise<ProblemPage[]> {
  return Promise.all(problems.map(async (problem) => {
    const statement = await getEntry('statements', documentId(problem, `README.${locale}`))
    if (!statement) throw new Error(`${problem.folder} 缺少 README.${locale}.md`)
    return { problem, statement }
  }))
}

export const documentId = (problem: Problem, name: string) => `${problem.folder.replace(/^problems\//, '')}/${name}`
