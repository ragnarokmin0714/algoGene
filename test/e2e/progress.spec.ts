import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { editor, openLab, write } from './lab.ts'

test('progress and drafts survive export, a fresh browser and import', async ({ page, browser, baseURL }) => {
  await page.goto('/zh-TW/course/why-complexity/')
  await page.getByRole('button', { name: '我讀完了' }).click()
  await expect(page.getByRole('button', { name: '已讀完' })).toBeDisabled()
  await openLab(page, 'JavaScript')
  await write(page, 'function pairSum() { return "draft" }')

  await page.goto('/zh-TW/#progress')
  await expect(page.getByText('讀完 1 章，通過 0 題。')).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '匯出進度' }).click()
  const file = await (await download).path()
  expect(JSON.parse(readFileSync(file, 'utf8'))).toMatchObject({ app: 'algogene', progress: [{ id: 'chapter:why-complexity' }] })

  const other = await browser.newContext({ ...(baseURL ? { baseURL } : {}) })
  const fresh = await other.newPage()
  await fresh.goto('/zh-TW/')
  await expect(fresh.getByText('還沒有紀錄')).toBeVisible()
  await fresh.locator('input[type="file"]').setInputFiles(file)
  await expect(fresh.getByText('已匯入 1 筆紀錄。')).toBeVisible()
  await expect(fresh.locator('[data-done="chapter:why-complexity"]')).toBeVisible()
  await openLab(fresh, 'JavaScript')
  await expect(editor(fresh)).toContainText('draft')
  await other.close()
})

test('leaving right after typing keeps the draft', async ({ page }) => {
  await openLab(page, 'Python')
  await write(page, 'def pair_sum(nums, target):\n    return "last words"')
  await page.goto('/zh-TW/')
  await openLab(page, 'Python')
  await expect(editor(page)).toContainText('last words')
})

test('a file from somewhere else is refused', async ({ page }) => {
  await page.goto('/zh-TW/')
  await page.locator('input[type="file"]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') })
  await expect(page.getByText('這不是 algogene 匯出的檔案')).toBeVisible()
})
