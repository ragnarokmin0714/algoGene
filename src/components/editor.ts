import { indentWithTab, isolateHistory } from '@codemirror/commands'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language'
import { Compartment, EditorState, Prec } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import { basicSetup } from 'codemirror'
import type { Language } from '../judge/types.ts'

export interface CodeEditor {
  read: () => string
  /** 換掉全部內容，可以用復原找回來 */
  replace: (code: string) => void
  /** 換語言：內容、縮排和語法顏色一起換 */
  open: (language: Language, code: string) => void
  focus: () => void
}

interface EditorOptions {
  host: HTMLElement
  label: string
  helpId: string
  onChange: (code: string) => void
  onRun: () => void
}

const LANGUAGE_SETUP = {
  python: () => [python(), indentUnit.of('    ')],
  javascript: () => [javascript(), indentUnit.of('  ')],
}

const colors = HighlightStyle.define([
  { tag: [tags.keyword, tags.definitionKeyword, tags.controlKeyword, tags.operatorKeyword, tags.modifier], color: 'var(--band)', fontWeight: '600' },
  { tag: [tags.string, tags.special(tags.string)], color: 'var(--pass)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--slow)' },
  { tag: tags.comment, color: 'var(--muted)' },
])

const theme = EditorView.theme({
  '&': { color: 'var(--ink)', backgroundColor: 'var(--paper)', fontSize: '15px' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.65', minHeight: '17rem', maxHeight: '55vh' },
  '.cm-content': { caretColor: 'var(--ink)', paddingBlock: '.75rem' },
  '.cm-cursor': { borderLeftColor: 'var(--ink)' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--muted)', border: 'none' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'color-mix(in srgb, var(--gel) 55%, transparent)' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': {
    backgroundColor: 'color-mix(in srgb, var(--band) 26%, transparent)',
  },
  '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': { backgroundColor: 'color-mix(in srgb, var(--band) 22%, transparent)' },
  '.cm-tooltip': { backgroundColor: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--line)' },
  '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: 'var(--band)', color: 'var(--on-band)' },
})

export function createEditor({ host, label, helpId, onChange, onRun }: EditorOptions): CodeEditor {
  // CodeMirror 會動態加入樣式。放在 shadow root 裡，它改用 adoptedStyleSheets，不需要放寬 CSP
  const root = host.attachShadow({ mode: 'open' })
  const language = new Compartment()
  const run = Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => { onRun(); return true } }]))
  const extensions = [
    run, basicSetup, keymap.of([indentWithTab]), EditorView.lineWrapping, theme, syntaxHighlighting(colors),
    EditorView.contentAttributes.of({ tabindex: '0', 'aria-label': label, 'aria-describedby': helpId }),
    EditorView.updateListener.of((update) => { if (update.docChanged) onChange(update.state.doc.toString()) }),
  ]
  const view = new EditorView({ parent: root, root })
  return {
    read: () => view.state.doc.toString(),
    // isolateHistory：不要和剛才打的字併成同一步，復原才會剛好回到換掉之前
    replace: (code) => {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code }, annotations: isolateHistory.of('full') })
    },
    open: (name, code) => {
      view.setState(EditorState.create({ doc: code, extensions: [...extensions, language.of(LANGUAGE_SETUP[name]())] }))
    },
    focus: () => { view.focus() },
  }
}
