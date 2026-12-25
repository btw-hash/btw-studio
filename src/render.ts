import { MAIL, projects, ui, type Lang, type Project } from './content.js';
import { botLink, esc, fill, home, layout, ORIGIN, prefix, text, view } from './layout.js';

export { INLINE_JS } from './layout.js';

const HOME = view('home');
const TERMS = view('terms');

const workPath = (lang: Lang, slug: string) => `${prefix(lang)}/work/${slug}`;
const privacyPath = (lang: Lang) => `${prefix(lang)}/privacy`;
const samplePath = (lang: Lang) => `${prefix(lang)}/sample`;
const termsPath = (lang: Lang) => `${prefix(lang)}/terms`;

export function renderHome(lang: Lang, bot?: string, mail: string = MAIL): string {
  const t = ui[lang];
  const tg = botLink(lang, bot);
  const { sent, sending, errors } = t.brief;
  const org = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'BTW Studio',
    url: ORIGIN,
    logo: `${ORIGIN}/apple-touch-icon.png`,
    sameAs: ['https://github.com/btw-hash'],
  };
  return layout(lang, {
    title: t.siteTitle,
    desc: t.siteDesc,
    path: home,
    isHome: true,
    bot,
    script: '/home.js',
    body: fill(HOME, lang, {
      tg,
      messages: esc(JSON.stringify({ sending, ...errors })),
      sent: `<div class="done" id="done" role="status" tabindex="-1" hidden><h2>${esc(sent.title)}</h2><ol>${sent.items.map((x) => `<li>${text(x)}</li>`).join('')}</ol><p><a class="txt" href="${tg}" target="_blank" rel="noopener">${esc(sent.urgent)}</a></p><button class="btn" id="again" type="button">${esc(sent.again)}</button></div>`,
      mail: mail
        ? `<a class="mail" href="mailto:${esc(mail)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5h18v13H3z"/><path d="m3.5 6 8.5 7 8.5-7"/></svg>${esc(mail)}</a>`
        : '',
    }),
    head: `
<link rel="preload" as="image" href="/img/desk-d-off.webp" media="(min-aspect-ratio: 23/20)">
<link rel="preload" as="image" href="/img/desk-m-off.webp" media="(max-aspect-ratio: 23/20)">
<script type="application/ld+json">${JSON.stringify(org)}</script>`,
  });
}

export function renderTerms(lang: Lang, bot?: string): string {
  return layout(lang, {
    title: fill('{{Умови й питання|Terms and questions}} — BTW Studio', lang),
    desc: fill(
      '{{Як іде робота з BTW Studio: обсяг, оплата, виправлення, права на код і відповіді на часті питання.|How work with BTW Studio goes: scope, payment, fixes, rights to the code and answers to common questions.}}',
      lang
    ),
    path: termsPath,
    bot,
    body: fill(TERMS, lang),
  });
}

/** The order of the "Next" links on the project pages. */
const ORDER = [
  'aureval',
  'crm-pro',
  'agent-dashboard',
  'docfields',
  'citewise',
  'vault-research-agent',
  'benchmark-cc',
  'nox',
];

const list = (items: readonly (readonly [string, string])[]) =>
  items.map(([h, d]) => `<li><h3>${text(h)}</h3><p>${text(d)}</p></li>`).join('');

export function renderProject(lang: Lang, p: Project, bot?: string): string {
  const x = p.text[lang];
  const next = projects.find((q) => q.slug === ORDER[(ORDER.indexOf(p.slug) + 1) % ORDER.length])!;
  const film = p.film.replace('{lang}', lang);
  const numbers = x.numbers ?? x.proof.slice(0, 3).map(([k, v]): [string, string] => [v, k]);
  const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const title = text(x.title.join(' ').replace(/\.$/, '')).replace(
    /(?:ШІ|3D)-[а-яіїє]+/g,
    '<span class="nb">$&</span>'
  );
  const links = [
    p.demo
      ? p.demo.startsWith('/')
        ? `<a class="btn" href="${p.demo}">{{Дивитися фільм|Watch the film}} →</a>`
        : `<a class="btn" href="${p.demo}" target="_blank" rel="noopener">{{Спробувати|Try it}} ↗</a>`
      : '',
    p.repo
      ? `<a class="txt" href="${p.repo}" target="_blank" rel="noopener">{{Код на GitHub|Code on GitHub}} ↗</a>`
      : '',
  ].join('');
  const clips = (p.clips ?? []).map(
    (c) =>
      `<figure><video data-src="/media/${c.file}.mp4" poster="/media/${c.file}.webp" muted loop playsinline preload="none" aria-label="${esc(c.label[lang])}"></video><figcaption>${text(c.label[lang])}</figcaption></figure>`
  );
  const tour = p.tour
    ? `<figure class="tour"><video src="/media/${p.tour.file}.mp4" poster="/media/${p.tour.file}.webp" controls playsinline preload="none" aria-label="${esc(p.tour.label[lang])}"></video><figcaption>${text(p.tour.label[lang])}</figcaption></figure>`
    : '';

  const body = `<main class="view case">
 <div class="scene"><picture><source media="(max-aspect-ratio:23/20)" srcset="/img/case-m.webp"><img class="bgs" src="/img/case-d.webp" alt="" decoding="async"></picture>
  <div class="sh"><h1>${title}</h1><p class="go2">${links}</p></div>
  <div class="scr2"><video data-src="${film}.mp4" poster="${film}.webp" muted loop playsinline preload="none" aria-label="${esc(x.line)}"></video><button class="pl" type="button" aria-label="{{Пауза або відтворення|Pause or play}}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path class="i1" d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"/><path class="i2" d="M8 5l11 7-11 7z"/></svg></button></div></div>
 <section class="sec pg3"><ol>${list(x.study?.steps ?? [])}</ol></section>
 ${clips.length ? `<section class="sec pg3"><div class="clips">${clips.join('')}</div></section>` : ''}
 ${tour ? `<section class="sec pg3">${tour}</section>` : ''}
 <section class="sec pg3 nums"><ul>${numbers.map(([v, k]) => `<li><b${/^\d/.test(v) ? '' : ' class="w"'}>${text(upper(v))}</b><p>${text(k)}</p></li>`).join('')}</ul>${x.proofNote ? `<p class="pn">${text(x.proofNote)}</p>` : ''}</section>
 <section class="sec in"><details><summary><span>{{Як це зроблено|How it’s made}}</span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M10 3v14M3 10h14"/></svg></summary><ul>${list(x.study?.decisions ?? [])}${list(x.facts)}</ul></details></section>
 <p class="sec nx"><a href="~/work/${next.slug}"><small>{{Далі|Next}}</small><span>${text(next.short[lang])} →</span></a><a class="txt all" href="~/terms#more">{{Усі роботи|All work}}</a><a class="btn" href="~/#write">{{Написати нам|Write to us}}</a></p>
</main>`;

  return layout(lang, {
    title: `${x.title.join(' ')} — BTW Studio`,
    desc: x.line,
    path: (l) => workPath(l, p.slug),
    image: `/media/${p.poster ?? 'crm-pro.webp'}`,
    bot,
    body: fill(body, lang),
  });
}

/** A page of plain text: privacy, the sample proposal, not found. */
const textPage = (title: string, inner: string) => `<main class="view">
 <div class="top"><h1>${title}</h1></div>
 <div class="text">${inner}</div>
</main>`;

export function renderPrivacy(lang: Lang, bot?: string): string {
  const t = ui[lang].privacy;
  return layout(lang, {
    title: `${t.title} — BTW Studio`,
    desc: t.desc,
    path: privacyPath,
    bot,
    body: textPage(
      esc(t.title),
      `<p class="big">${text(t.lead)}</p>
  ${t.items.map(([h, p]) => `<h2>${text(h)}</h2>\n  <p>${text(p)}</p>`).join('\n  ')}
  <a class="btn" href="${home(lang)}">${esc(t.back)}</a>`
    ),
  });
}

export function renderSample(lang: Lang, bot?: string): string {
  const t = ui[lang];
  const s = t.sample;
  const example = projects.find((p) => p.slug === 'citewise')!;
  const sections = s.sections.map(
    ([h, items], i) =>
      `<section><h3>${text(h)}</h3><ul>${items.map((x) => `<li>${text(x)}</li>`).join('')}</ul>${i === 0 ? `<a class="txt" href="${workPath(lang, example.slug)}">${esc(s.example)}: ${text(example.short[lang])} →</a>` : ''}</section>`
  );
  return layout(lang, {
    title: `${s.title[0]} — BTW Studio`,
    desc: s.desc,
    path: samplePath,
    bot,
    body: textPage(
      esc(s.title.join(' ').replace(/\.$/, '')),
      `<p class="big">${text(s.lead)}</p>
  <article class="paper">
    <p class="kind">${esc(s.badge)}</p>
    <h2>${text(s.name)}</h2>
    <section><h3>${esc(s.request)}</h3><blockquote>${text(t.brief.whatPh)}</blockquote></section>
    ${sections.join('\n    ')}
    <section><h3>${esc(s.price[0])}</h3><p>${text(s.price[1])}</p></section>
  </article>
  <a class="btn" href="${home(lang)}#write">${esc(s.cta)}</a>`
    ),
  });
}

export function renderSitemap(): string {
  const entry = (path: (l: Lang) => string) =>
    (['en', 'uk'] as const)
      .map(
        (l) =>
          `<url><loc>${ORIGIN}${path(l)}</loc><xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}${path('en')}"/><xhtml:link rel="alternate" hreflang="uk" href="${ORIGIN}${path('uk')}"/></url>`
      )
      .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[entry(home), ...projects.map((p) => entry((l) => workPath(l, p.slug))), entry(termsPath), entry(samplePath), entry(privacyPath)].join('\n')}
</urlset>`;
}

export function renderNotFound(lang: Lang, bot?: string): string {
  const t = ui[lang];
  return layout(lang, {
    title: '404 — BTW Studio',
    desc: t.siteDesc,
    path: home,
    bot,
    body: textPage(
      esc(t.notFound.title),
      `<a class="btn" href="${home(lang)}">${esc(t.notFound.back)}</a>`
    ),
  });
}
