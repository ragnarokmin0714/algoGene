import type { ErrorCode, Language, Stage } from '../judge/types.ts'
import type { Level } from '../lib/problems.ts'

const number = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 0 })
const compact = new Intl.NumberFormat('zh-TW', { notation: 'compact', maximumSignificantDigits: 3 })
const decimal = new Intl.NumberFormat('zh-TW', { maximumSignificantDigits: 2 })
/** 很大的數字寫成「166 萬」「1 兆」 */
const short = (value: number) => (value < 10_000 ? number.format(value) : compact.formatToParts(value).map(({ value: part }) => part).join(' ').replace(' . ', '.'))
const small = (value: number) => (value < 10 ? decimal : number).format(value)

const MINUTE = 60_000
const HOUR = 60 * MINUTE

const LANGUAGE_NAMES: Record<Language, string> = { python: 'Python', javascript: 'JavaScript' }
const LEVEL_NAMES: Record<Level, string> = { beginner: '初級', intermediate: '中級', hard: '困難', advanced: '進階' }

const STAGES: Record<Stage, string> = {
  boot: '正在準備執行環境…',
  baseline: '正在量這台電腦的速度…',
  cases: '正在跑一般測資…',
  stress: '正在跑大測資…',
}

const ERRORS: Record<ErrorCode, (message: string) => string> = {
  exception: (message) => message,
  'no-function': (name) => `找不到函式 ${name}。函式名稱要和起始程式一樣。`,
  'bad-return': (type) => `回傳了 ${type}，這不是題目要的格式。`,
}

export const zhTW = {
  number: (value: number) => number.format(value),
  duration: (ms: number) => {
    if (ms < 0.1) return '不到 0.1 毫秒'
    if (ms < 1000) return `${small(ms)} 毫秒`
    if (ms < MINUTE) return `${small(ms / 1000)} 秒`
    if (ms < HOUR) return `${small(ms / MINUTE)} 分鐘`
    return `${small(ms / HOUR)} 小時`
  },
  languages: LANGUAGE_NAMES,
  levels: LEVEL_NAMES,
  site: {
    name: 'algogene',
    description: '從看懂複雜度開始，一步一步走到能解進階演算法題。直接在瀏覽器裡寫程式、判題。',
    skip: '跳到主要內容',
    home: '首頁',
    course: '課程',
    problems: '題目',
    progress: '我的進度',
    footer: '程式碼只在你的瀏覽器裡執行，不會上傳。進度也只存在這個瀏覽器。',
  },
  home: {
    title: [
      { text: '答案都對，', tone: '' },
      { text: '一支 0.01 秒，', tone: 'fast' },
      { text: '一支 4 分鐘', tone: 'slow' },
    ],
    lead: 'algogene 教你看出差別在哪裡，再親手把慢的改快。題目直接在瀏覽器裡執行，不用安裝。',
    start: '讀第 1 章',
    practice: '先寫一題',
    figure: '同一題、同樣 10 萬筆資料，兩種寫法的耗時',
    fast: '記住看過的',
    slow: '逐對比較',
    figureNote: 'Python 在瀏覽器裡的實測。逐對比較的時間由較小的資料推估，因為沒有人想等它跑完。橫軸上同樣的距離，代表同樣的倍數。',
    courseTitle: '複雜度入門',
    courseLead: '先學會判斷一支程式好不好，再開始刷題。',
    chapter: (order: number) => `第 ${order} 章`,
    writing: '撰寫中',
    problemsTitle: '題目',
    problemsLead: '每一題都附一支正確但太慢的程式。你的工作是讓它通過大測資。',
    outline: ['為什麼要算複雜度', 'Big-O 基本概念', '從程式碼看出複雜度', '空間複雜度', '取捨', '常見陷阱'],
  },
  progress: {
    title: '我的進度',
    note: '進度存在這個瀏覽器裡。換電腦或清除瀏覽資料之前，先匯出一份。',
    empty: '還沒有紀錄。讀完一章或通過一題之後，會出現在這裡。',
    summary: (chapters: number, problems: number) => `讀完 ${chapters} 章，通過 ${problems} 題。`,
    export: '匯出進度',
    import: '匯入進度',
    imported: (count: number) => `已匯入 ${count} 筆紀錄。`,
    importFailed: '這不是 algogene 匯出的檔案，沒有匯入任何東西。',
    unavailable: '這個瀏覽器不允許儲存資料，所以進度不會保留。無痕模式常會這樣。',
    done: '完成',
  },
  chapter: {
    markDone: '我讀完了',
    marked: '已讀完',
    exercise: '改寫題',
    contents: '這一章',
    next: '下一章',
    finished: '六章都讀完了，去寫題目',
    exerciseLead: '這支程式答案是對的，但是太慢。把它改快。',
  },
  growth: {
    label: '片段數 n',
    size: '資料量 n',
    pairs: '逐對比較',
    once: '記住看過的',
    steps: (count: string) => `${count} 步`,
    roughSteps: (count: number) => (count < 10_000 ? `${short(count)} 步` : `${short(count)}步`),
    note: '以 Python 在瀏覽器裡的速度估算：每秒約 2,000 萬次比較，或查 1,000 萬次表。',
    ordersNote: '橫軸是步驟數，每往右一格是 1,000 倍。時間以每秒 2,000 萬步估算。',
  },
  problem: {
    hints: '提示',
    hintsLead: '卡住了再打開。一次看一層就好。',
    hint: (n: number) => `第 ${n} 層提示`,
    solution: '參考解答',
    solutionNote: '先自己試過再看，學得比較多。',
    solutionFor: (language: string) => `${language} 的寫法`,
    needsJs: '寫程式和判題需要 JavaScript。題目、提示和參考解答不需要，都可以直接閱讀。',
  },
  lab: {
    title: '寫程式',
    language: '程式語言',
    editor: '程式碼編輯器',
    editorHelp: '按 Ctrl + Enter 執行。要用鍵盤離開編輯器，先按 Esc 再按 Tab。',
    run: '執行',
    running: '執行中…',
    reset: '還原起始程式',
    firstPython: '第一次執行 Python 要下載約 6 MB，之後就不用了。',
    stages: STAGES,
    errors: ERRORS,
    bootFailed: '執行環境沒有啟動成功。檢查網路後再執行一次。',
    accepted: '通過',
    acceptedText: (stress: string) => `答案正確，${stress} 也在時間內跑完。`,
    better: '還有沒有別的做法？打開參考解答，比較看看。',
    slow: '答案正確，但是太慢',
    slowText: (stress: string, limit: string) => `小測資都答對了。${stress} 時，${limit}內沒有跑完。`,
    endless: (n: number) => `第 ${n} 筆測資沒有跑完`,
    endlessText: (limit: string) => `這筆測資很小，卻跑了 ${limit} 還沒結束，可能有無窮迴圈。`,
    wrong: (n: number) => `第 ${n} 筆測資答案不對`,
    wrongStress: (stress: string) => `${stress} 時答案不對`,
    crashed: (n: number) => `第 ${n} 筆測資執行時出錯`,
    crashedStress: (stress: string) => `${stress} 時執行出錯`,
    line: (n: number) => `第 ${n} 行`,
    input: '輸入',
    expected: '應該是',
    actual: '你的答案',
    nothing: '沒有回傳任何東西。是不是忘了 return？',
    output: '印出的內容',
    you: '你的程式',
    reference: '參考解答',
    limit: '時間限制',
    stopped: (limit: string) => `超過 ${limit}`,
  },
  notFound: { title: '找不到這一頁', text: '網址可能打錯了，或是這一頁搬走了。', back: '回到首頁' },
}
