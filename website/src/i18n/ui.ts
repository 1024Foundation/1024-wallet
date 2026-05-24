import en from './locales/en';
import zhCN from './locales/zh-CN';
import zhTW from './locales/zh-TW';
import ko from './locales/ko';
import ja from './locales/ja';
import es from './locales/es';
import pt from './locales/pt';

export const defaultLang = 'en' as const;

export const ui = {
  en,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  ko,
  ja,
  es,
  pt,
};

export type Lang = keyof typeof ui;
export type Translations = typeof en;

export const languages: { code: Lang; name: string }[] = (
  Object.keys(ui) as Lang[]
).map((code) => ({ code, name: ui[code].langName }));

export const nonDefaultLangs: Lang[] = (Object.keys(ui) as Lang[]).filter(
  (l) => l !== defaultLang,
);

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && value in ui;
}

export function getTranslations(lang: string | undefined): Translations {
  if (lang && isLang(lang)) return ui[lang] as Translations;
  return ui[defaultLang];
}

export function getLang(value: string | undefined): Lang {
  return isLang(value) ? value : defaultLang;
}
