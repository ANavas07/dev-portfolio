import en from "./en";
import es from "./es";

const languages = { en, es };

export type Lang = keyof typeof languages;
export const langs = Object.keys(languages) as Lang[];

// Usage inside any component:  const t = useTranslations(Astro.currentLocale);
export function useTranslations(lang: string | undefined) {
  return languages[lang as Lang] ?? en;
}

// Home page of each language. English is the default and has no prefix.
export function localePath(lang: string | undefined) {
  return lang === "es" ? "/es/" : "/";
}
