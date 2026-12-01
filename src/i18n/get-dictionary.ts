import type { LocaleCode } from './config'
import { en, type Dictionary } from './dictionaries/en'

/**
 * Interface text for a locale. Arabic falls back to English until its
 * dictionary is written; add `ar` here when the Arabic locale is enabled.
 */
const dictionaries: Partial<Record<LocaleCode, Dictionary>> = { en }

export function getDictionary(locale: LocaleCode): Dictionary {
  return dictionaries[locale] ?? en
}
