import { detectLang, saveLang, t, type Lang } from './i18n';

const buttons = document.querySelectorAll<HTMLButtonElement>('[data-lang]');

function show(lang: Lang): void {
  document.documentElement.lang = lang;
  document.title = `${t(lang).privacyLink} · ${t(lang).brand}`;
  document.querySelector('[data-i18n="brand"]')!.textContent = t(lang).brand;
  document.querySelectorAll<HTMLElement>('article[lang]').forEach((a) => (a.hidden = a.lang !== lang));
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
}

buttons.forEach((b) =>
  b.addEventListener('click', () => {
    saveLang(b.dataset.lang as Lang);
    show(b.dataset.lang as Lang);
  }),
);

show(detectLang());
