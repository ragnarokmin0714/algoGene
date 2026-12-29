/** 把 Pyodide 放到 public/，由自己的網站提供，不依賴外部 CDN */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const source = path.join(root, 'node_modules/pyodide')
const FILES = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']

const { version } = JSON.parse(readFileSync(path.join(source, 'package.json'), 'utf8')) as { version: string }
const target = path.join(root, 'public/pyodide', version)

if (!existsSync(target)) {
  rmSync(path.join(root, 'public/pyodide'), { recursive: true, force: true })
  mkdirSync(target, { recursive: true })
  for (const file of FILES) cpSync(path.join(source, file), path.join(target, file))
  console.log(`Pyodide ${version} → public/pyodide/${version}/`)
}
