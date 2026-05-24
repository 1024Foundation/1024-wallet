import { defaultLang, isLang, type Lang } from './ui';

export function stripLangFromPath(pathname: string): {
  lang: Lang;
  rest: string;
} {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length > 0 && isLang(segments[0])) {
    return {
      lang: segments[0] as Lang,
      rest: '/' + segments.slice(1).join('/'),
    };
  }
  return { lang: defaultLang, rest: pathname };
}

export function localizedPath(targetLang: Lang, pathname: string): string {
  const { rest } = stripLangFromPath(pathname);
  const cleanRest = rest.replace(/\/+$/, '') || '/';

  if (targetLang === defaultLang) {
    return cleanRest;
  }

  if (cleanRest === '/') return `/${targetLang}/`;
  return `/${targetLang}${cleanRest}/`;
}

export function localeToHtmlLang(lang: Lang): string {
  return lang;
}
