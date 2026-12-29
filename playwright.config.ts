import { defineConfig } from '@playwright/test'

const CI = Boolean(process.env['CI'])
const LOCAL = 'http://127.0.0.1:4321'
/** 部署之後可以對正式的網址再跑一次：BASE_URL=https://… pnpm test:e2e */
const remote = process.env['BASE_URL']
const OTHER_BROWSERS = ['firefox', 'webkit'] as const

/** 測試對象是 `pnpm build` 產生的 dist/，由 Cloudflare 的本機模擬器提供，會套用 _headers */
export default defineConfig({
  testDir: 'test/e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  // 判題會量時間，同時開太多會互相拖慢
  workers: CI ? 2 : 4,
  // github：把失敗的測試寫成註記，不用登入下載報告就看得到原因
  reporter: CI ? [['list'], ['github'], ['html', { open: 'never' }]] : 'line',
  use: { baseURL: remote ?? LOCAL, locale: 'zh-TW', trace: 'retain-on-failure' },
  ...(remote ? {} : {
    webServer: {
      command: 'pnpm preview --ip 127.0.0.1 --show-interactive-dev-session=false',
      env: { WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true', CI: '1' },
      url: `${LOCAL}/zh-TW/`,
      reuseExistingServer: !CI,
    },
  }),
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', testMatch: /pages\.spec\.ts/, use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    // 要另外安裝瀏覽器，所以平常不跑：ALL_BROWSERS=1 pnpm test:e2e --project=firefox
    ...(process.env['ALL_BROWSERS'] ? OTHER_BROWSERS : []).map((name) => ({ name, use: { browserName: name, viewport: { width: 1280, height: 800 } } })),
  ],
})
