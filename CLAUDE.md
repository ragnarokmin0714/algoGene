# algogene

演算法學習網站。介紹見 [README.md](README.md)，設計決策、題目格式和各階段的驗收見 [docs/PLAN.md](docs/PLAN.md)；決策改變時先改 PLAN 再改程式碼。

## 規則

- 註解與介面文字用繁體中文（台灣用語）；commit 訊息用英文的 Conventional Commits。
- 介面文字一律放 `src/i18n/`，課程與題目的文字放 `course/`、`problems/`，檔名帶語言（`*.zh-TW.md`）。
- 一個檔案最多 400 行，函式最多 50 行，不用 `any`。
- 沒有後端，也不加 Worker 程式碼。頁面的 CSP 不放寬：不寫行內腳本和行內樣式表，`unsafe-eval` 只給 `/judge/`。
- `src/judge/` 同時給瀏覽器和 Node 用，不碰 DOM。期望輸出留在主頁面，不交給 Worker。
- 使用者的程式碼、輸出和錯誤訊息一律用 `textContent` 顯示。
- AI 的 key 不能放 IndexedDB，判題的 Worker 讀得到。
- 題目與判題要能重現：不用 `Math.random`，改用 `src/judge/random.ts`。
- 題目要原創，不抄其他平台的敘述和測資。`problem.json` 的 `id` 公開後不能改。
- 別人投稿的題目只在 CI 執行，不在自己的電腦上跑 `pnpm check:problems`。

## 完成之前

執行 `pnpm lint && pnpm typecheck && pnpm test && pnpm check:problems && pnpm build && pnpm check:size && pnpm test:e2e`。

改了時間限制、大測資或判題流程時，看 `pnpm test:e2e content` 印出的耗時：好的解法離限制要有 2 倍以上，慢的解法也是。Node 的數字不能代表瀏覽器。
