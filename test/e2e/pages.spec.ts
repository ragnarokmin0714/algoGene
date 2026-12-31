import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { loadProblems } from '../../src/lib/problems.ts'

const root = path.resolve(import.meta.dirname, '../..')
const TEMPLATES = ['/zh-TW/', '/zh-TW/course/why-complexity/', '/zh-TW/problems/pair-sum/']
const chapters = readdirSync(path.join(root, 'course/00-complexity')).map((name) =>
  /^slug: (\S+)$/m.exec(readFileSync(path.join(root, 'course/00-complexity', name), 'utf8'))?.[1] ?? name)
const others = [
  ...chapters.map((slug) => `/zh-TW/course/${slug}/`),
  ...loadProblems(root).map(({ data }) => `/zh-TW/problems/${data.id}/`),
].filter((address) => !TEMPLATES.includes(address))

/** 三種版型看淺色和深色，其他頁的版型相同，只看淺色 */
const PAGES = [...TEMPLATES.flatMap((address) => [[address, 'light'], [address, 'dark']] as const), ...others.map((address) => [address, 'light'] as const)]

for (const [address, colorScheme] of PAGES) {
  test(`${address} is accessible and fits the screen (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto(address)
    for (const summary of await page.locator('summary').all()) await summary.click()
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`)).toEqual([])
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBe(0)
  })
}

test('chapters lead from one to the next, and the last one to the problems', async ({ page }) => {
  await page.goto('/zh-TW/course/why-complexity/')
  for (const title of ['Big-O 基本概念', '從程式碼看出複雜度', '空間複雜度', '取捨', '常見陷阱']) {
    await page.locator('.next a').click()
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  }
  await page.locator('.next a').click()
  await expect(page).toHaveURL(/\/zh-TW\/#problems$/)
})

test('the five orders grow apart', async ({ page }) => {
  await page.goto('/zh-TW/course/big-o/')
  await page.getByRole('slider').press('End')
  await expect(page.locator('growth-lab')).toContainText('1 兆步')
  await expect(page.locator('growth-lab')).toContainText('14 小時')
})

test('the slider shows how the two ways grow', async ({ page }) => {
  await page.goto('/zh-TW/course/why-complexity/')
  const slider = page.getByRole('slider')
  await slider.press('End')
  await expect(page.locator('growth-lab output')).toHaveText('1,000,000')
  await expect(page.locator('growth-lab')).toContainText('499,999,500,000 步')
})

test('unknown addresses get a real 404, and / leads to the home page', async ({ page }) => {
  expect((await page.goto('/zh-TW/nothing/'))?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: '找不到這一頁' })).toBeVisible()
  await page.goto('/')
  await expect(page).toHaveURL(/\/zh-TW\/$/)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the chapter, the problem, its hints and its solution can still be read', async ({ page }) => {
    await page.goto('/zh-TW/course/why-complexity/')
    await expect(page.getByText('複雜度說的是：資料變多時')).toBeVisible()
    await page.goto('/zh-TW/problems/pair-sum/')
    await expect(page.getByText('挑出兩段不同的片段')).toBeVisible()
    await expect(page.getByText('寫程式和判題需要 JavaScript')).toBeVisible()
    await page.getByText('第 1 層提示').click()
    await expect(page.getByText('你要找的另一半有多長')).toBeVisible()
    await page.locator('summary', { hasText: '參考解答' }).click()
    await expect(page.getByText('這是用空間換時間')).toBeVisible()
  })
})
