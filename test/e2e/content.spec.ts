import path from 'node:path'
import { test } from '@playwright/test'
import { acceptedPrograms, loadProblems, slowPrograms } from '../../src/lib/problems.ts'
import { openLab, run, write } from './lab.ts'

/**
 * 每一題的好解法要通過、慢解法要超時，在真的瀏覽器裡再驗一次。
 * 不能只靠 pnpm check:problems：同一支 includes 在 Chromium 比在 Node 快約 4 倍。
 */
const root = path.resolve(import.meta.dirname, '../..')
const NAMES = { python: 'Python', javascript: 'JavaScript' } as const

for (const problem of loadProblems(root)) {
  for (const language of ['python', 'javascript'] as const) {
    const programs = [
      ...acceptedPrograms(root, problem).map((item) => ({ ...item, heading: '通過' })),
      ...slowPrograms(root, problem).map((item) => ({ ...item, heading: '答案正確，但是太慢' })),
    ].filter((item) => item.language === language)
    test(`${problem.data.id} tells fast from slow in ${NAMES[language]}`, async ({ page }) => {
      test.setTimeout(30_000 + programs.length * 10_000)
      await openLab(page, NAMES[language], `/zh-TW/problems/${problem.data.id}/`)
      for (const { name, code, heading } of programs) {
        await test.step(name, async () => {
          await write(page, code)
          await run(page, heading)
          const lanes = await page.locator('.gel-value').allTextContents()
          console.log(`${problem.data.id} ${name}：參考 ${lanes[0]}，${lanes[1]}`)
        })
      }
    })
  }
}
