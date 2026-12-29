import { zhTW } from './zh-TW.ts'

export const LOCALES = ['zh-TW'] as const
export type Locale = (typeof LOCALES)[number]
export type Messages = typeof zhTW

const MESSAGES: Record<Locale, Messages> = { 'zh-TW': zhTW }

export function messagesFor(locale: string | undefined): Messages {
  return MESSAGES[LOCALES.find((item) => item === locale) ?? 'zh-TW']
}

export const localePaths = () => LOCALES.map((locale) => ({ params: { locale } }))
