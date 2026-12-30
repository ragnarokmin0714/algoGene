import { expect, test } from '@playwright/test'
import { editor, openLab, PROBLEM, program, run, write } from './lab.ts'

const LANGUAGES = [
  { name: 'Python', extension: 'py', endless: 'def pair_sum(nums, target):\n    while True: pass', crash: 'def pair_sum(nums, target):\n    return nums[99]' },
  { name: 'JavaScript', extension: 'js', endless: 'function pairSum() { for (;;); }', crash: 'function pairSum(nums) {\n  return nums.missing.length\n}' },
] as const

for (const { name, extension, endless, crash } of LANGUAGES) {
  test.describe(name, () => {
    test('the starter is right but too slow, the solution passes and is remembered', async ({ page }) => {
      await openLab(page, name)
      await run(page, '答案正確，但是太慢')
      await expect(page.locator('[data-verdict] .gel-lane')).toHaveCount(2)

      await write(page, program(`solutions/solution.${extension}`))
      await run(page, '通過')

      await page.reload()
      await page.getByRole('radio', { name }).check({ force: true })
      await expect(editor(page)).toContainText('partner')
      await page.goto('/zh-TW/#progress')
      await expect(page.getByText('讀完 0 章，通過 1 題。')).toBeVisible()
      await expect(page.locator('[data-done="problem:pair-sum"]')).toBeVisible()
    })

    test('an endless loop is stopped, then judging goes on', async ({ page }) => {
      await openLab(page, name)
      await write(page, endless)
      await run(page, '第 1 筆測資沒有跑完')
      await write(page, crash)
      await run(page, '第 1 筆測資執行時出錯')
      await expect(page.locator('[data-verdict]')).toContainText('第 2 行')
    })
  })
}

test('a wrong answer shows the input, both answers and what was printed', async ({ page }) => {
  await openLab(page, 'JavaScript')
  await write(page, 'function pairSum(nums, target) { console.log("<b>target</b>", target); return [0, 1] }')
  await run(page, '第 1 筆測資答案不對')
  const verdict = page.locator('[data-verdict]')
  await expect(verdict).toContainText('nums = [120, 75, 310, 45]')
  await expect(verdict.locator('dd').nth(1)).toHaveText('[2, 3]')
  await expect(verdict.locator('dd').nth(2)).toHaveText('[0, 1]')
  // 使用者印出的內容不能變成 HTML
  await expect(verdict.locator('pre')).toHaveText('<b>target</b> 355\n')
})

test('a syntax error never points at a line that does not exist', async ({ page }) => {
  await openLab(page, 'JavaScript')
  // 結尾要換行：停在只有 } 的那一行，編輯器會重排它的縮排
  await write(page, 'function pairSum(nums) {\n  return [\n}\n')
  await run(page, '第 1 筆測資執行時出錯')
  const verdict = page.locator('[data-verdict]')
  await expect(verdict).toContainText('SyntaxError')
  const line = /第 (\d+) 行/.exec(await verdict.textContent() ?? '')?.[1]
  expect(Number(line ?? 1)).toBeLessThanOrEqual(4)
})

test('keyboard: Ctrl+Enter runs, and Esc then Tab leaves the editor', async ({ page }) => {
  await openLab(page, 'JavaScript')
  await editor(page).click()
  await page.keyboard.press('Control+Enter')
  await expect(page.locator('[data-verdict] h3')).toHaveText('答案正確，但是太慢', { timeout: 20_000 })
  await editor(page).click()
  await page.keyboard.press('Escape')
  await page.keyboard.press('Tab')
  await expect(editor(page)).not.toBeFocused()
})

test('reset brings the starter back, and undo brings the code back', async ({ page }) => {
  await openLab(page, 'Python')
  await write(page, 'def pair_sum(nums, target):\n    return "mine"')
  await page.getByRole('button', { name: '還原起始程式' }).click()
  await expect(editor(page)).toContainText('每一對都檢查一次')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(editor(page)).toContainText('mine')
})

// 目標是桌機 3 秒。GitHub 的共用機器同一份程式要 3.6–4.9 秒，所以那裡只擋明顯變慢
const PYTHON_START_MS = process.env['CI'] ? 10_000 : 3000

test('Python starts in time once downloaded', async ({ page }) => {
  await openLab(page, 'Python')
  // 先跑一次讓檔案進快取，再量重新載入後的啟動時間
  await write(page, 'def pair_sum(nums, target):\n    return []')
  await run(page, '第 1 筆測資答案不對')
  await page.goto(PROBLEM)
  const start = Date.now()
  await run(page, '第 1 筆測資答案不對')
  const ms = Date.now() - start
  test.info().annotations.push({ type: 'python start', description: `${ms} ms` })
  console.log(`Python 啟動加第一筆測資：${ms} ms`)
  expect(ms).toBeLessThan(PYTHON_START_MS)
})
