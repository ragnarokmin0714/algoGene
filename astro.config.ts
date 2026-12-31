import { satteri } from '@astrojs/markdown-satteri'
import { defineConfig } from 'astro/config'

export default defineConfig({
  // 正式網址定案後再設定 site，產生 sitemap 和 canonical 時才需要
  trailingSlash: 'always',
  redirects: { '/': '/zh-TW/' },
  devToolbar: { enabled: false },
  // CSP 不允許行內的樣式表和腳本，全部輸出成檔案
  build: { inlineStylesheets: 'never' },
  markdown: {
    processor: satteri({
      // 寬的表格在手機上要左右捲動；可以取得焦點，用鍵盤才捲得動
      hastPlugins: [{ name: 'focusable-tables', element: { filter: ['table'], visit: (node, context) => { context.setProperty(node, 'tabIndex', 0) } } }],
    }),
    shikiConfig: { theme: 'css-variables' },
  },
  vite: {
    build: { assetsInlineLimit: 0 },
    worker: {
      format: 'es',
      // 判題的 Worker 有自己的 CSP，放在固定的路徑，_headers 才對得到
      rolldownOptions: { output: { entryFileNames: 'judge/[name]-[hash].js', chunkFileNames: 'judge/[name]-[hash].js' } },
    },
  },
})
