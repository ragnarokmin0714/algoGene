/** 檢查每一頁第一次載入的 JavaScript 有沒有超過目標（docs/PLAN.md §5.3），用法：先 pnpm build */
import { globSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'

const KB = 1024
const LIMITS = [
  { pattern: /\/problems\//, kb: 300 },
  { pattern: /./, kb: 50 },
]

const dist = path.resolve(import.meta.dirname, '../dist')
const pages = globSync('**/*.html', { cwd: dist }).sort()
if (pages.length === 0) throw new Error('dist/ 是空的，先執行 pnpm build')

/** 靜態 import 的檔案也會跟著下載；動態 import 的不算 */
function collect(file: string, seen: Set<string>): Set<string> {
  if (seen.has(file)) return seen
  seen.add(file)
  const code = readFileSync(path.join(dist, file), 'utf8')
  for (const [, next] of code.matchAll(/(?:from|import)\s*["'](\.{1,2}\/[^"']+\.js)["']/g)) {
    collect(path.join(path.dirname(file), next as string), seen)
  }
  return seen
}

for (const page of pages) {
  const html = readFileSync(path.join(dist, page), 'utf8')
  const files = new Set<string>()
  for (const [, source] of html.matchAll(/<script[^>]+src="\/([^"]+)"/g)) collect(source as string, files)
  const size = [...files].reduce((total, file) => total + gzipSync(readFileSync(path.join(dist, file))).length, 0) / KB
  const limit = LIMITS.find(({ pattern }) => pattern.test(`/${page}`))?.kb ?? 0
  const ok = size <= limit
  if (!ok) process.exitCode = 1
  console.log(`${ok ? '✓' : '✗'} ${page}：${size.toFixed(0)} KB（上限 ${limit} KB）`)
}
