import { messagesFor } from '../i18n/index.ts'
import { isDone, markDone } from '../lib/store.ts'

const t = messagesFor(document.documentElement.lang)

/** 章節最後的「我讀完了」 */
async function connect(button: HTMLButtonElement): Promise<void> {
  const id = button.dataset['chapter'] ?? ''
  const finish = () => {
    button.textContent = t.chapter.marked
    button.disabled = true
    button.classList.add('done')
  }
  button.addEventListener('click', () => {
    markDone(id).then(finish, () => { button.textContent = t.progress.unavailable })
  })
  if (await isDone(id).catch(() => false)) finish()
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-chapter]')) void connect(button)
