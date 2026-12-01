export type TextDirection = 'ltr' | 'rtl'

export interface LocaleDefinition {
  code: string
  label: string
  dir: TextDirection
  /** A locale is routable only once its content exists. */
  enabled: boolean
}

export const locales = [
  { code: 'en', label: 'English', dir: 'ltr', enabled: true },
  { code: 'ar', label: 'العربية', dir: 'rtl', enabled: false },
] as const satisfies readonly LocaleDefinition[]

export type LocaleCode = (typeof locales)[number]['code']

export const defaultLocale: LocaleCode = 'en'

export const enabledLocales: readonly LocaleCode[] = locales
  .filter((locale) => locale.enabled)
  .map((locale) => locale.code)

export function isEnabledLocale(value: string): value is LocaleCode {
  return enabledLocales.some((code) => code === value)
}

export function getLocaleDirection(code: LocaleCode): TextDirection {
  return locales.find((locale) => locale.code === code)?.dir ?? 'ltr'
}
