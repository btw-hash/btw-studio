import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOT, ui, type Lang } from './content.js';

export const ORIGIN = 'https://btwstudio.dev';
// Changes on every deploy, so a cached stylesheet never meets newer markup.
const V = Date.now().toString(36);
// The only inline script; its hash is allowed in the Content-Security-Policy.
// A Ukrainian-language browser that arrives at the English home page from outside the site,
// with no language picked here before, is sent to /uk; a pick in the menu is kept in localStorage.
export const INLINE_JS =
  "document.documentElement.className='js';try{if(location.pathname==='/'&&!localStorage.getItem('lang')&&/^uk\\b/i.test(navigator.language||'')&&document.referrer.indexOf(location.origin)!==0)location.replace('/uk'+location.search+location.hash)}catch(e){}";

// The home page and the terms are HTML with both languages side by side: {{українською|in English}}.
// "~/" is a path inside the current language, [[name]] is a part filled in by the page.
const views = join(dirname(fileURLToPath(import.meta.url)), '..', 'views');
export const view = (name: string) => readFileSync(join(views, `${name}.html`), 'utf8');

export function esc(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c
  );
}

export const prefix = (lang: Lang) => (lang === 'uk' ? '/uk' : '');
const other = (lang: Lang): Lang => (lang === 'uk' ? 'en' : 'uk');
export const home = (lang: Lang) => prefix(lang) || '/';
export const botLink = (lang: Lang, bot = BOT) => `https://t.me/${esc(bot)}?start=${lang}`;

/** Picks one language of a two-language text and fills in the paths and the named parts. */
export function fill(source: string, lang: Lang, parts: Record<string, string> = {}): string {
  return source
    .replace(/\{\{([^|{}]*)\|([^|{}]*)\}\}/g, (_m, uk: string, en: string) =>
      lang === 'uk' ? uk : en
    )
    .replace(/"~\/#/g, `"${home(lang)}#`)
    .replace(/"~\//g, `"${prefix(lang)}/`)
    .replace(/\[\[(\w+)\]\]/g, (_m, name: string) => parts[name] ?? '');
}

/** Text from content.ts as it is set on a page: no dashes, a short Ukrainian word stays with the next one. */
export function text(value: string): string {
  return esc(value.replace(/ — /g, ', ')).replace(
    /(?<=^|\s)([ЙйІіЗзУуВвАа]|не|до|за|із|на|та|для|від|про|під|[Щщ]о,|як|ви) (?=[а-яіїєґ«\d]|ШІ|PDF)/g,
    '$1\u00a0'
  );
}

const HEADER = `<header id="head"><a class="logo" href="[[top]]">BTW Studio</a>
  <nav id="nav" aria-label="{{Меню|Menu}}"><a href="[[base]]#works">{{Роботи|Work}}</a><a href="[[base]]#path">{{Як працюємо|How we work}}</a><a href="~/terms#agencies">{{Агенціям|For agencies}}</a><a href="~/terms#faq">{{Питання|Questions}}</a></nav>
  <a class="lang" href="[[otherPath]]" hreflang="[[other]]" lang="[[other]]" aria-label="{{Switch to English|Перемкнути на українську}}">{{EN|UA}}</a><a class="btn" href="[[base]]#write">{{Написати|Write to us}}</a><button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="{{Меню|Menu}}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 8.5h16"/><path d="M4 15.5h16"/></svg></button></header>`;

const FOOTER = `<footer><span>© 2026 BTW Studio</span><a href="~/terms">{{Умови й питання|Terms and questions}}</a><a href="~/terms#more">{{Ще роботи|More work}}</a><a href="~/privacy">{{Конфіденційність|Privacy}}</a><a href="https://github.com/btw-hash" target="_blank" rel="noopener">GitHub</a><a href="[[tg]]" target="_blank" rel="noopener">Telegram</a></footer>`;

export interface Page {
  title: string;
  desc: string;
  path: (l: Lang) => string;
  body: string;
  /** the picture for a shared link */
  image?: string;
  bot?: string;
  head?: string;
  script?: string;
  /** the home page itself: the menu scrolls instead of leaving the page */
  isHome?: boolean;
}

export function layout(lang: Lang, page: Page): string {
  const image = `${ORIGIN}${page.image ?? `/img/share-${lang}.jpg`}`;
  const parts = {
    top: page.isHome ? '#top' : home(lang),
    base: page.isHome ? '' : home(lang),
    other: other(lang),
    otherPath: page.path(other(lang)),
    tg: botLink(lang, page.bot),
  };
  return `<!doctype html>
<html lang="${ui[lang].htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#0c0a09">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.desc)}">
<link rel="canonical" href="${ORIGIN}${page.path(lang)}">
<link rel="alternate" hreflang="en" href="${ORIGIN}${page.path('en')}">
<link rel="alternate" hreflang="uk" href="${ORIGIN}${page.path('uk')}">
<link rel="alternate" hreflang="x-default" href="${ORIGIN}${page.path('en')}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${ORIGIN}${page.path(lang)}">
<meta property="og:site_name" content="BTW Studio">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${image}">
<link rel="preload" as="font" type="font/woff2" href="/fonts/inter-tight-var-${lang === 'uk' ? 'cyrillic' : 'latin'}.woff2" crossorigin>
<link rel="stylesheet" href="/site.css?v=${V}">
<script>${INLINE_JS}</script>${page.head ?? ''}
</head>
<body>
${fill(HEADER, lang, parts)}
${page.body}
${fill(FOOTER, lang, parts)}
<script src="/site.js?v=${V}" defer></script>${page.script ? `\n<script src="${page.script}?v=${V}" defer></script>` : ''}
</body>
</html>`;
}
