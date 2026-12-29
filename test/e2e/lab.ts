import { readFileSync } from 'node:fs'
import { expect, type Page } from '@playwright/test'

export const PROBLEM = '/zh-TW/problems/pair-sum/'
const folder = new URL('../../problems/beginner/001-pair-sum/', import.meta.url)

export const program = (name: string) => readFileSync(new URL(name, folder), 'utf8')

export async function openLab(page: Page, language: 'Python' | 'JavaScript', path = PROBLEM): Promise<void> {
  await page.goto(path)
  await page.getByRole('radio', { name: language }).check({ force: true })
  await expect(editor(page)).toHaveAttribute('data-language', language.toLowerCase())
}

export const editor = (page: Page) => page.getByRole('textbox', { name: '程式碼編輯器' })

/** 一次輸入整段文字，不逐字打，編輯器才不會自動縮排或補括號 */
export async function write(page: Page, code: string): Promise<void> {
  await editor(page).click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(code)
  // 內容要和輸入的一模一樣，後面的判斷才有意義
  await expect.poll(() => editor(page).locator('.cm-line').allTextContents()).toEqual(code.split('\n'))
}

export async function run(page: Page, heading: string | RegExp): Promise<void> {
  await page.getByRole('button', { name: '執行', exact: true }).click()
  await expect(page.locator('[data-verdict] h3')).toHaveText(heading, { timeout: 20_000 })
}
