# algogene 施工計畫

> 這份文件記錄已經定案的設計決策，以及每個階段要做什麼、做到什麼程度算完成。
> 施工時照這份文件走；決策改變時，先改這份文件再改程式碼。
>
> 最後更新：2027-01-01（Phase 0 完成；Phase 1 做到可以部署，等第一次部署；Phase 2 的內容和 5 題中級寫完，還沒有人從頭讀過）

---

## 0. 已定案的決策

目標的優先順序：**先讓自己學會演算法，再公開給別人用**。平台做得越少越好，力氣放在課程和題目。

| 主題 | 決定 | 沒選的，以及原因 | 什麼情況下重新考慮 |
|---|---|---|---|
| 整體形式 | **純靜態網站**，本機和公開用同一份程式 | FastAPI + SQLite：公開時判題和進度儲存都要重寫 | 需要帳號、排行榜或免費 AI 額度 |
| 判題 | **在瀏覽器裡**：Python 用 Pyodide，JavaScript 直接執行，都放在 Web Worker | 容器 runner：第一批語言用不到，也不能公開部署 | 要支援 Rust、Go、Java（見 §9） |
| 前端 | **Astro + TypeScript** | Next.js 靜態輸出也做得到；但這裡大多是閱讀頁，Astro 預設不送 JavaScript，還能在建置時檢查內容格式 | 大部分頁面都變成互動介面 |
| 編輯器 | **CodeMirror 6**（壓縮後約 187 KB） | Monaco：約 1.2 MB，官方不支援手機 | 需要完整的型別提示 |
| 主機 | **Cloudflare Workers 免費版**，只放靜態檔案 | GitHub Pages：不能自訂安全標頭，擋不住判題程式連外 | 免費條款改變 |
| 學習進度 | 存在瀏覽器的 IndexedDB，可以匯出、匯入 | 資料庫：要有後端和帳號 | 需要跨裝置同步 |
| 語言（程式） | **Python + JavaScript** | Rust、Go、Java 以後再看 | 前兩種做穩，而且真的想練 |
| 語言（文字） | 先寫**繁體中文**，檔名和網址預留多語 | 一開始就三語：每題的寫作量約三倍 | 內容穩定後 |
| 題目工具 | `generator.js`、`checker.js` 用 **JavaScript** | Python 版：只寫 JS 的人也得下載約 6.3 MB 的 Python | — |
| 時間限制 | **參考解答在同一台機器上耗時的倍數** | 固定毫秒數：快的電腦會讓 O(n²) 過關 | — |
| AI | 使用者自備 key（BYOK），第一版不做 | 自己付費：需要後端、登入和額度控管 | 見 §9.2 |
| 後端 | **第一版沒有**。以後判題優先考慮 Go，帳號和 AI 轉接用 TypeScript | 見 §9 | — |

**第一版不做**：帳號、排行榜、伺服器判題、免費 AI 額度、記憶體限制的精準判定。

### 0.1 決策依據的實測（2026-12-29）

環境：aarch64 的 Ubuntu 24.04 VM，n = 100,000，都是最壞情況。

| | O(n) | O(n²) |
|---|---|---|
| Python（Pyodide 314.0.8，Python 3.14） | 約 10 ms | 雙層迴圈約 260 秒、`in list` 約 59 秒（由較小的 n 推估） |
| JavaScript 雙層迴圈 | 約 10 ms | 約 2,800 ms |
| JavaScript `includes` | 約 17 ms | **約 980 ms** |

用真的 Chromium 驗證：

- Python 第一次啟動 1.9 秒（不含下載），強制停止後重新啟動 1.3 秒，同一個 Worker 再跑不用重新啟動
- 無窮迴圈可以用 `worker.terminate()` 準時停止
- Worker 帶上 §5.2 的安全標頭後，Python 和 JavaScript 都連不到外部網站
- Worker 讀不到 `localStorage`，但**讀得到 IndexedDB**

還沒測：真的手機、實際網路的下載時間。

---

## 1. Phase 0：開工準備

機器已經就緒（Ubuntu 24.04、Node 24、pnpm），不需要另外安裝容器或 uv。

- [x] 第一個 commit：`.gitignore`（含 `.env`、`node_modules`、`dist`）、README、PLAN
- [x] 建立 Astro 專案；pnpm 版本寫在 `package.json` 的 `packageManager`；套件發布滿 3 天才安裝
- [x] CI（GitHub Actions）：lint、型別、單元測試、題目檢查、建置、瀏覽器測試（三種瀏覽器）
  - 第三方 action 用 commit SHA 鎖定，不用 `@v4` 這種會變動的標籤
  - 明確寫 `permissions:`，只給最小權限
  - 觸發用 `pull_request`，**絕對不要用 `pull_request_target` checkout PR 的程式碼**
  - `upload-artifact` 一定設 `retention-days`

**驗收**：乾淨 clone 之後，`pnpm install --frozen-lockfile` 和 `pnpm build` 都能成功，CI 綠燈。

---

## 2. Phase 1：最小但完整的一版

先做**一章課程加一題**，一路做到部署上線，再寫其他內容。主機和標頭的問題，在網站還是空的時候最容易發現。

- 課程第 1 章〈為什麼要算複雜度〉
- 題目 `pair-sum`：題目說明、提示、起始程式、參考解答、大測資
- 判題核心（§4）與內容檢查（§3.4）
- 進度儲存，含匯出和匯入
- 部署到 `*.workers.dev`，試用期間加 `noindex`

打勾的是已經有自動化測試、在本機通過的項目。

**驗收**

- [x] 能正確判出 AC / WA / TLE / RE，Python 和 JavaScript 都要
- [x] O(n²) 的起始程式會 TLE，**包含 JavaScript 的 `includes` 寫法**；排序的 O(n log n) 解法會通過
- [x] 無窮迴圈會被停止，之後可以繼續作答
- [ ] 部署後的網站上，判題程式連不到外部網站（本機已通過；部署後用 `BASE_URL=https://… pnpm test:e2e security` 再驗一次）
- [x] 重新整理後進度還在；匯出後在全新的瀏覽器匯入，進度和草稿相同
- [x] 關掉 JavaScript 仍然能讀課程、題目和提示
- [ ] 在真的手機上開過，量過 Python 的啟動時間
- [ ] 練習過一次退回上一版
- [x] 達到 §5.3 的效能目標

---

## 3. 題目格式

這是整個專案最難改的部分，寫了幾十題之後再改會很麻煩。

### 3.1 資料夾

```
problems/beginner/001-pair-sum/
├── README.zh-TW.md         # 題目說明、範例、限制
├── hints.zh-TW.md          # 第 1、2 層提示
├── problem.json            # 函式簽名、型別、比對方式
├── tests.json              # 一般測資
├── generator.js            # 大測資產生器（固定 seed）
├── starter/                # 正確但太慢的起始程式，可省略
│   ├── starter.py
│   └── starter.js
├── slow/                   # 其他太慢的寫法，必須超時，例如 includes.js
├── accepted/               # 和參考解答不同、但一樣算好的解法，必須通過，例如 sort.py
└── solutions/
    ├── solution.py
    ├── solution.js
    └── analysis.zh-TW.md
```

- **檔名帶語言**：之後加英文就是多一個 `README.en.md`，不用搬檔案
- **網址只用 `problem.json` 的 `id`**：`/zh-TW/problems/pair-sum/`，不放難度和題號，因為這兩個以後可能調整

### 3.2 `problem.json`

```json
{
  "id": "pair-sum",
  "function": "pair_sum",
  "params": [
    { "name": "nums", "type": "int[]" },
    { "name": "target", "type": "int" }
  ],
  "returns": "int[]",
  "checker": "unordered",
  "stress": { "seed": 42 }
}
```

| 欄位 | 說明 |
|---|---|
| `id` | 網址和進度紀錄用的名稱。**公開後不能改** |
| `function` | 函式名稱。各語言照慣例轉換：Python `pair_sum`、JS `pairSum` |
| `params`、`returns` | 名稱與型別 |
| `checker` | `exact` 完全相等、`unordered` 順序不重要、`float` 誤差 1e-6。多組正確答案的 `custom`（題目自帶 `checker.js`）等第一題需要時再加 |
| `time_factor` | 選填，覆寫時間限制的倍數（見 4.2） |
| `stress.seed` | `generator.js` 的固定 seed |

**第一批型別**：`int`、`float`、`bool`、`string`、`int[]`、`int[][]`、`float[]`、`string[]`、`bool[]`。樹、鏈結串列、圖到 Phase 3 再定義。

**`int` 的範圍是 ±(2⁵³ − 1)**，不是 64 位元：JavaScript 會把更大的整數讀錯（`9007199254740993` 會變成 `…992`）。

`schema/problem.schema.json` 定義格式，建置和 CI 都會檢查。

### 3.3 大測資

- 輸入由 `generator.js` 依 seed 產生，**不能用 `Math.random()`**
- 期望輸出由參考解答算出，不手寫
- `generator.js` 依語言給不同的 n：`pair-sum` 的 Python 是 100,000，JavaScript 是 600,000，不然快的寫法分不開
- 答案不要放在開頭、結尾或相鄰的位置，否則換個順序找的慢程式會剛好過關
- 參考解答如果要跑幾十毫秒，資料就縮小一點：限制是它的 30 倍，太長的話超時要等好幾秒才會停

### 3.4 內容檢查（content gate）

`pnpm check:problems`，CI 對每一題執行：

- [ ] `problem.json` 通過 schema 驗證，`id` 沒有重複
- [ ] 每一份參考解答都通過一般測資和大測資，而且各語言的答案一致
- [ ] `accepted/` 的每一份都通過，而且最多用掉時間限制的一半
- [ ] `starter/` 和 `slow/` 的每一份：一般測資**必須通過**（它是正確的）；大測資跑到時間限制的 **3 倍還沒結束**（它是太慢的），到這裡就停止，不用等它跑完
- [ ] `generator.js` 用同一個 seed 執行兩次，輸出完全一致
- [ ] `hints.zh-TW.md` 包含第 1、2 層提示

**同樣的程式還要在真的瀏覽器裡判一次**（`pnpm test:e2e content`，自動涵蓋每一題）。Node 的速度不能代表瀏覽器：同一支 `includes`，Chromium 比 Node 快約 4 倍。

別人投稿的題目**只在 CI 裡執行**，不在自己的電腦上直接跑；執行投稿內容的 job 不給任何 secrets。

---

## 4. 判題核心

### 4.1 判題介面

前端只認得這個介面。瀏覽器判題照這個格式，以後的 Go 後端也照這個格式，換掉時前端不用改。

輸入：

```json
{ "problem": "pair-sum", "language": "python", "code": "def pair_sum(nums, target): ..." }
```

輸出：

```json
{
  "status": "TLE",
  "case": 8,
  "stress": "n = 100,000",
  "ms": null,
  "limit_ms": 282,
  "reference_ms": 9.4,
  "error": null,
  "detail": null,
  "output": ""
}
```

| 欄位 | 說明 |
|---|---|
| `status` | `AC` 通過、`WA` 答案錯誤、`TLE` 超時、`RE` 執行錯誤。`CE`（編譯錯誤）、`MLE`（記憶體超限）保留給以後的後端 |
| `case` | 第幾筆測資沒過，大測資接在一般測資後面編號；全部通過時為 `null` |
| `stress` | 大測資的規模；在一般測資就沒過時為 `null` |
| `ms`、`limit_ms`、`reference_ms` | 大測資的耗時、時間限制、參考解答的耗時。被強制停止時 `ms` 為 `null` |
| `error` | RE 的原因：`code`（`exception`、`no-function`、`bad-return`）、`message`、`line` |
| `detail` | WA 的 `input`、`expected`、`actual` |
| `output` | `print` 和 `console.log` 的內容，最多 4,000 字 |

### 4.2 怎麼執行

1. 主頁面準備測資，只把**輸入**交給 Worker；期望輸出留在主頁面，由主頁面比對
2. Worker 先跑同語言的參考解答，量出這台機器的基準時間
3. Worker 通知「開始執行」，再呼叫使用者的函式；主頁面從這時開始計時
4. 超過限制就 `terminate()`，下次執行時再開新的 Worker
5. JavaScript 每次提交都換新的 Worker，因為程式改得到全域物件；Python 重新啟動太慢，改用乾淨的命名空間

**時間限制 = max(參考解答耗時 × 30, 300 ms)**，倍數用 `pair-sum` 在 Chromium 裡校準（2026-12-29）：

| JavaScript，n = 600,000 | 耗時 | 是參考解答的 |
|---|---|---|
| 參考解答（Map） | 32 ms | 1 倍 |
| 排序，O(n log n)，要通過 | 314 ms | 約 10 倍 |
| `includes`，O(n²)，要超時 | 超過 970 ms 就停止 | 推估約 90 倍 |

原本訂 10 倍，排序的解法在 n = 300,000 時離限制只差 1.3 倍，慢一點的電腦就會誤判。推估的依據是 n = 300,000 時實測 505 ms，資料變 2 倍，時間約變 4 倍。

最低限制原本是 100 ms，2027-01-01 提高到 300 ms：有些題目的參考解答只要 2 ms，一樣算好的排序解法卻要 33 ms，慢一點的電腦就會誤判。這類題目的 JavaScript 用 n = 200,000，不用 600,000。

沒有某個語言的參考解答，就沒有基準時間，所以那一題不開放用那個語言作答。

計時只算函式呼叫本身，不含 Pyodide 啟動和 JSON 解析。

Python 只在使用者第一次按「執行」時才下載和啟動。換頁會重新啟動，約 2 秒。題目多了以後如果覺得煩，可以改用 Astro 的 `<ClientRouter />` 沿用 Worker。

### 4.3 已知限制

- **記憶體限制判不準**：瀏覽器不能替單一 Worker 設上限，用太多記憶體會變成 RE 或分頁當掉
- **可以作弊**：判題在使用者自己的瀏覽器裡，改得動結果。沒有排行榜，所以不處理
- Pyodide 不支援 `threading` 和 `multiprocessing`，演算法題用不到

---

## 5. 安全、部署、效能

### 5.1 暴露等級

公開，但不收任何人的資料。主要風險是使用者貼上別人的程式碼、惡意的投稿，以及外洩的部署權杖。

- [ ] repo、git 歷史和建置結果裡沒有任何 key
- [ ] GitHub 和 Cloudflare 都開兩步驟驗證
- [x] 題目和提示的 Markdown 只來自 repo，不渲染使用者輸入的 HTML
- [x] 每週自動檢查相依套件的漏洞：會送到瀏覽器的套件擋 high 以上，建置工具擋 critical

### 5.2 安全標頭（`_headers`）

| 對象 | `Content-Security-Policy` |
|---|---|
| 判題 Worker 的檔案 | `default-src 'none'; script-src 'self' 'unsafe-eval'; connect-src 'self'` |
| 所有頁面 | `script-src 'self'`、`style-src 'self'`、`frame-ancestors 'none'` 等，完整內容見 `public/_headers` |

- `'unsafe-eval'` **只給 Worker**，因為它的工作就是執行使用者的程式碼；頁面不能有
- 沒有行內腳本和行內樣式表。CodeMirror 會動態加樣式，所以放在 shadow root 裡，它就改用不受 CSP 限制的 `adoptedStyleSheets`
- 只放行 `style-src-attr 'unsafe-inline'`：程式碼上色和電泳圖的位置用到 `style` 屬性
- `_headers` 的規則會疊加，相同的標頭用逗號接起來；要取代就得先用 `! 名稱` 拿掉

### 5.3 效能目標

| 項目 | 目標 | 怎麼量 |
|---|---|---|
| 課程頁的 JavaScript | 壓縮後 50 KB 以內 | 建置結果 |
| 寫題頁的 JavaScript（不含 Python） | 壓縮後 300 KB 以內 | 建置結果 |
| Python 啟動 | 桌機 3 秒以內（不含下載）；CI 的共用機器較慢，只擋超過 10 秒 | Playwright |

### 5.4 部署

- main 的 CI 全綠之後，由 GitHub Actions 部署剛測過的那一份；repository variable `DEPLOY` 設成 `on` 才會執行
- Cloudflare 權杖只給部署 Workers 的權限，存在 GitHub Secrets，PR 讀不到
- 退回上一版：`pnpm exec wrangler rollback`，或在 Cloudflare 後台的 Deployments 選舊版本
- **不加 Worker 程式碼**：靜態檔案的請求免費、不限次數；會執行到程式碼的請求才算進每天 100,000 次的額度
- 免費版上限（2026-12-29）：每版 20,000 個檔案、單檔 25 MiB。Pyodide 最大的檔案約 9.6 MB
  - 來源：[費用](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)、[限制](https://developers.cloudflare.com/workers/platform/limits/)

### 5.5 正式公開前

- [ ] **決定網址**：之後換網域，舊連結會失效，瀏覽器裡的進度也不會跟過去
- [ ] 授權確定並加入 LICENSE（見 §11）
- [ ] 用 gitleaks 掃描整個 git 歷史（GitHub 上的 repo 建立時就是 public，所以第一次 push 之前就要掃）
- [ ] 拿掉 `noindex`（`Page.astro` 和 `_headers` 兩處），加上標題、描述、預覽圖和 sitemap

參考解答在公開的 repo 裡任何人都看得到，這是開源課程的常態，不需要防。

---

## 6. Phase 2：課程與初級題目

- `course/00-complexity/` 六章，章節見 README，檔名同樣帶語言（`*.zh-TW.md`）
- 每章兩種練習：
  - **看程式碼判斷複雜度**：答案用 `<details>` 收起來
  - **改寫成更快的版本**：格式和一般題目相同，含 `starter/`
- 第一批 **10 題初級題目**，`pair-sum` 算在內，其中 6 題是各章的改寫題

**驗收**

- [x] 六章完成，每章至少 3 題判斷題、1 題改寫題
- [x] 10 題都有 Python 和 JavaScript 參考解答，並通過 content gate
- [x] 每一題在真的瀏覽器裡判過：好的解法最多用掉限制的一半，慢的解法跑到限制的 3 倍還沒結束（2027-01-01，Chromium 的 JavaScript，最少 3.7 倍）
- [ ] 自己從第 1 章讀到第 6 章、10 題都寫過一次，記下看不懂和太難的地方再改

---

## 7. Phase 3：擴充題目

- 定義樹、鏈結串列、圖的 JSON 表示法
- 中級、困難、進階題目
  - [x] 中級第一批 5 題，不需要新的型別：雙指標、滑動視窗、二分搜尋、回溯、堆疊各一題（2027-01-01）
- 可以沿用 borrowborne 演算法地牢的題目（見 §10），把敘述改寫成中性的題目說明

---

## 8. Phase 4：AI 引導

在這之前，自己學習時直接在 Claude Code 裡問就好。

### 8.1 key 的管理

使用者自備 key，由瀏覽器直接呼叫 Anthropic API。官方 SDK 支援，但要明確打開 `dangerouslyAllowBrowser`。

- **只存在 `sessionStorage`（關分頁就消失）或 `localStorage`（記住這台裝置），由使用者選擇。不能放 IndexedDB**，判題 Worker 讀得到
- 輸入時先驗證；只顯示末四碼；可以停用、更新、刪除
- 頁面的 CSP 才在這時加上 `connect-src 'self' https://api.anthropic.com`；Worker 的不變
- 提醒使用者開專用的 key 並設定花費上限
- 沒有 key 時網站照常運作

### 8.2 用在哪裡

| 任務 | 模型 |
|---|---|
| 第 1、2 層提示 | **不用模型**，直接讀 `hints.zh-TW.md` |
| 第 3 層：看程式碼給提示 | Haiku |
| 提交後的複雜度分析 | Haiku，評測不過再換 Sonnet |
| 開發時產生參考解答、提示、分析 | 在 Claude Code 裡產生，每份都要通過 content gate |

- prompt 由程式組成，只填入題目、語言、程式碼和大測資的實際結果，不提供自由輸入
- 程式碼設長度上限（例如 10 KB），也要設 `max_tokens`
- 顯示每次呼叫的 token 用量和估計費用
- 參考單價（2026-12-29）：Haiku 5.5 每百萬 token 輸入 $0.10、輸出 $0.50（prompt 在 100,000 token 以內），見[官方定價](https://platform.claude.com/docs/en/about-claude/pricing)。模型和價格開工時再查一次

### 8.3 評測集

20–30 個案例，Haiku 和 Sonnet 各跑一次：

- **複雜度陷阱**：迴圈裡用 `includes`、`slice`、字串相加，看模型能不能判斷正確
- **洩漏答案**：檢查第 3 層提示有沒有把解法講完

**驗收**：選定的模型洩漏答案的案例數為 0；停用 key 立即生效。

---

## 9. 以後：需要後端的時候

都不在目前的範圍，先記下設計，免得以後重想。

### 9.1 Rust、Go、Java 判題：Go 寫的 runner

- 照 §4.1 的介面，加上 `CE` 和 `MLE`
- **選 Go**：工作是啟動容器、計時、強制停止和同時處理多份提交，編譯後只有一個執行檔。Rust 也做得到，但時間都花在容器和使用者程式上，後端更快也感覺不到
- **先只在本機用**，只綁 `127.0.0.1`。不能放在 Cloudflare Workers 免費版
- 容器用 rootless Podman（這台機器已經裝好）：

```bash
podman run --rm \
  --network none \
  --memory 256m --memory-swap 256m \
  --cpus 1 --pids-limit 64 \
  --read-only --tmpfs /tmp:rw,size=64m \
  --cap-drop ALL --security-opt no-new-privileges \
  --user 65534:65534 \
  -v "$SUBMISSION_DIR":/work:ro \
  algogene-runner-rust
```

- 動工前先確認資源限制真的生效：在 `--memory 64m` 的容器裡配置 200 MB，必須被終止
- 編譯和容器啟動不計入執行時間；外層另設硬性逾時
- Rust 的 harness 需要 `serde_json`：映像裡預先建好依賴，執行時用 `cargo build --offline --release`

### 9.2 公開的伺服器：帳號、同步、免費 AI

用 TypeScript 跑在 Cloudflare Workers，和前端共用型別與題目格式。要做到：

1. 端點只收結構化資料，prompt 由後端組成，不能當作通用的 Claude 代理
2. 必須登入（GitHub OAuth）才能使用 AI
3. 三層額度：每人每日、每人頻率、全站每日預算，超過就降級成靜態提示
4. 限制輸入大小和 `max_tokens`
5. Anthropic Console 開獨立的 workspace 並設花費上限

如果要公開判 Rust / Go / Java，最大的風險是**沙箱被濫用**（挖礦、fork bomb、嘗試逃逸），runner 必須放在獨立的機器或 VM。

#### 動工前要先做的

有功能真的需要後端才動工（跨裝置同步、站方出錢的 AI）。在那之前靜態網站比較省事，也沒有額度可以被耗光。

- [ ] **買網域，並關掉 `workers.dev`**（`"workers_dev": false`）。防火牆規則和頻率限制只能設在自己的網域；留著舊網址，攻擊者就能繞過去
- [ ] **只有 `/api/*` 執行程式碼**，其他仍是靜態檔案。每天的額度被耗光時，只有登入、同步和 AI 停擺，課程和判題照常
- [ ] **縮小判題 Worker 的連線範圍**：`/judge/*` 的 `connect-src 'self'` 改成 `connect-src https://<網域>/pyodide/`。不改的話，使用者貼上的程式能用他的登入身分呼叫 `/api/*`（2026-12-31 在 Chromium、Firefox、WebKit 實測：`'self'` 打得到，改成路徑後會被擋，`/pyodide/` 仍可下載）
- [ ] 在防火牆設好 `/api/*` 的規則。被防火牆擋下的請求不算 Worker 的執行次數
- [ ] 重新評估 §5.1 的暴露等級：有帳號就是收了別人的資料
- [ ] 一起改 `CLAUDE.md` 的「沒有後端」和 §5.4 的「不加 Worker 程式碼」

免費的頻率限制只能設 1 條，計算和封鎖都是 10 秒。就算設成 10 秒 10 次，一個 IP 一直打，一天仍能用掉約 8.6 萬次，所以主要靠上面第二點，不是靠它。

#### 免費額度（2026-12-31）

| 產品 | 額度 | 超過時 |
|---|---|---|
| [Workers](https://developers.cloudflare.com/workers/platform/limits/) | 每天 100,000 次請求，每次 10 ms CPU（等資料庫和 AI 不算） | 回錯誤，00:00 UTC 重算 |
| [D1](https://developers.cloudflare.com/d1/platform/pricing/)（SQLite） | 每天讀 500 萬列、寫 10 萬列；共 5 GB，單一資料庫 500 MB | 回錯誤，00:00 UTC 重算；容量滿了要先刪資料 |

免費方案不會產生帳單。升級付費（每月最低 5 美元）時要同時設[支出上限](https://developers.cloudflare.com/workers/platform/spend-management/)；它只管 Worker 的請求和 CPU，不含 D1。

#### 部署步驟

設定和本機測試在 wrangler 4.177.0 試過；標「☁️」的要用 Cloudflare 帳號，還沒跑過。

1. ☁️ 登入並建立資料庫，記下印出的 `database_id`（不是密碼，可以 commit）：

   ```bash
   pnpm exec wrangler login --device   # 遠端機器用 --device，在自己電腦的瀏覽器確認
   pnpm exec wrangler d1 create algogene --location apac
   ```

2. `wrangler.jsonc` 加上程式的進入點、`/api/*` 的路由和資料庫：

   ```jsonc
   "main": "src/server/index.ts",
   "assets": {
     "directory": "./dist",
     "not_found_handling": "404-page",
     "run_worker_first": ["/api/*"]
   },
   "d1_databases": [
     { "binding": "DB", "database_name": "algogene", "database_id": "…" }
   ]
   ```

3. 用 `pnpm exec wrangler d1 migrations create algogene create_progress` 產生 SQL 檔，寫入資料表：

   ```sql
   CREATE TABLE progress (
     user_id TEXT NOT NULL,
     problem_id TEXT NOT NULL,
     solved_at TEXT NOT NULL,
     PRIMARY KEY (user_id, problem_id)
   );
   ```

4. 寫 `src/server/index.ts`。查詢一律用參數，不拼字串：

   ```ts
   const { results } = await env.DB
     .prepare('SELECT problem_id, solved_at FROM progress WHERE user_id = ?')
     .bind(userId)
     .all()
   ```

5. 在本機測試：

   ```bash
   pnpm exec wrangler types                                 # 產生 env.DB 的型別
   pnpm exec wrangler d1 migrations apply algogene --local
   pnpm build && pnpm preview
   ```

6. ☁️ 上線，先更新資料庫再部署程式：

   ```bash
   pnpm exec wrangler d1 migrations apply algogene --remote
   pnpm exec wrangler deploy
   ```

7. 改由 CI 部署：部署用的權杖加上 D1 的編輯權限，`deploy` job 在部署前先套用 migration

注意：

- 金鑰（GitHub OAuth、Anthropic）用 `pnpm exec wrangler secret put <名稱>` 存，本機放 `.dev.vars`（已在 `.gitignore`）
- `_headers` 只套用到靜態檔案，API 的回應要在程式裡自己加安全標頭
- 退回舊版程式時，資料庫不會跟著退。改資料表先只加欄位，新版穩定後再刪舊的
- 資料庫改壞了，可以用 [Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) 還原，免費方案保留 7 天

---

## 10. 與 borrowborne 的關係

borrowborne 的演算法地牢（`content/chapters/09-algorithm-dungeon.ron`）和 algogene 的核心教法相同：給一個正確但 O(n²) 的起始程式，用 10 萬筆資料讓它超時，再搭配分層提示。

| | borrowborne | algogene |
|---|---|---|
| 教什麼 | Rust 這門語言 | 演算法本身 |
| 演算法的角色 | 只有地牢一區，限 Hardcore 模式 | 主軸 |

**分工**：

- 演算法內容放在 algogene，**不再擴充演算法地牢**，避免兩邊維護同樣的東西
- 沿用 borrowborne 驗證過的設計：content gate、判題結果區分答案錯和崩潰
- 地牢的題目是原創題，可以改寫後收進 algogene
- 互相導流：地牢通關畫面連到 algogene；想學 Rust 的人從 algogene 連到 borrowborne

兩邊不共用程式碼，共用的是題目設計和驗證方法。

---

## 11. 待決事項

- [ ] 授權：程式碼 MIT，課程與題目內容 CC BY-SA 4.0？**收第一份外部投稿之前**要定，之後要改得問過每一位投稿者
- [ ] 正式網址：用 `*.workers.dev`，還是買網域（正式公開前決定；要加後端就得買，見 §9.2）
- [ ] 每個等級預計題數
- [ ] 樹、鏈結串列、圖的 JSON 表示法（Phase 3 前決定）
