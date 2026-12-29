const MAX_LENGTH = 4000

/** 收集 print 和 console.log 的內容，太長就截斷，避免在迴圈裡印東西把分頁撐爆 */
export class OutputBuffer {
  #text = ''
  #full = false

  add(line: string): void {
    if (this.#full) return
    this.#text += `${line}\n`
    if (this.#text.length > MAX_LENGTH) {
      this.#text = `${this.#text.slice(0, MAX_LENGTH)}\n…`
      this.#full = true
    }
  }

  take(): string {
    const text = this.#text
    this.#text = ''
    this.#full = false
    return text
  }
}
