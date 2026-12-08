import { projects, ui, type Lang, type Project } from './content.js';

const ORIGIN = 'https://btwstudio.dev';
// Changes on every deploy, so a cached stylesheet never meets newer markup.
const V = Date.now().toString(36);
// The only inline script; its hash is allowed in the Content-Security-Policy.
// A Ukrainian-language browser that arrives at the English home page from outside the site,
// with no language picked here before, is sent to /uk; a pick in the menu is kept in localStorage.
export const INLINE_JS =
  "document.documentElement.className='js';try{if(location.pathname==='/'&&!localStorage.getItem('lang')&&/^uk\\b/i.test(navigator.language||'')&&document.referrer.indexOf(location.origin)!==0)location.replace('/uk'+location.search+location.hash)}catch(e){}try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t)}catch(e){}";

export function esc(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c
  );
}

const prefix = (lang: Lang) => (lang === 'uk' ? '/uk' : '');
const other = (lang: Lang): Lang => (lang === 'uk' ? 'en' : 'uk');
const home = (lang: Lang) => prefix(lang) || '/';
const workPath = (lang: Lang, slug: string) => `${prefix(lang)}/work/${slug}`;
const privacyPath = (lang: Lang) => `${prefix(lang)}/privacy`;
const samplePath = (lang: Lang) => `${prefix(lang)}/sample`;

function layout(
  lang: Lang,
  opts: {
    title: string;
    desc: string;
    path: (l: Lang) => string;
    body: string;
    image?: string;
    head?: string;
  }
): string {
  const t = ui[lang];
  const image = `${ORIGIN}/media/${opts.image ?? 'crm-pro.webp'}`;
  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#eef1f5">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#060607">
<title>${esc(opts.title)}</title>
<meta name="description" content="${esc(opts.desc)}">
<link rel="canonical" href="${ORIGIN}${opts.path(lang)}">
<link rel="alternate" hreflang="en" href="${ORIGIN}${opts.path('en')}">
<link rel="alternate" hreflang="uk" href="${ORIGIN}${opts.path('uk')}">
<link rel="alternate" hreflang="x-default" href="${ORIGIN}${opts.path('en')}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:title" content="${esc(opts.title)}">
<meta property="og:description" content="${esc(opts.desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${ORIGIN}${opts.path(lang)}">
<meta property="og:site_name" content="BTW Studio">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${image}">
<link rel="preload" as="font" type="font/woff2" href="/fonts/bricolage-grotesque-latin.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="/fonts/inter-tight-latin.woff2" crossorigin>
<link rel="stylesheet" href="/styles.css?v=${V}">
<script>${INLINE_JS}</script>${opts.head ?? ''}
</head>
<body>
<div class="progress" aria-hidden="true"></div>
<header class="in bar">
  <a class="mark" href="${home(lang)}">BTW Studio<span>${esc(t.tagline)}</span></a>
  <nav aria-label="Main">
    <a href="${home(lang)}#work">${esc(t.nav.work)}</a>
    <a href="${home(lang)}#method">${esc(t.nav.method)}</a>
    <a href="${opts.path(other(lang))}" hreflang="${other(lang)}" lang="${other(lang)}">${esc(t.langName)}</a>
    <button type="button" class="theme" id="theme" aria-pressed="false" aria-label="${esc(t.theme)}"><span class="sun"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></span><span class="moon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg></span></button>
    <a class="btn acc" href="${home(lang)}#brief">${esc(t.nav.brief)}</a>
  </nav>
</header>
<main>
${opts.body}
</main>
<footer class="in foot">
  <p class="other"><b>${esc(t.other.title)}</b> ${esc(t.other.text)}</p>
  <div class="frow">
    <span>© 2026 ${esc(t.footer.rights)}</span>
    <span class="links"><a href="${privacyPath(lang)}">${esc(t.privacy.link)}</a><a href="https://github.com/btw-hash">${esc(t.footer.github)}</a></span>
  </div>
</footer>
<script src="/app.js?v=${V}" defer></script>
</body>
</html>`;
}

function media(p: Project, lang: Lang, id = ''): string {
  const alt = esc(p.text[lang].line);
  const idAttr = id ? ` id="${id}"` : '';
  if (p.video) {
    return `<video${idAttr} class="shot" src="/media/${p.slug}.mp4?v=${V}" poster="/media/${p.poster}?v=${V}" muted loop playsinline autoplay preload="metadata" aria-label="${alt}"></video>`;
  }
  return `<img${idAttr} class="shot" src="/media/${p.poster}?v=${V}" alt="${alt}" width="1600" height="1000">`;
}

function primaryLink(p: Project, lang: Lang): { href: string; label: string } {
  const t = ui[lang];
  return p.demo ? { href: p.demo, label: t.open } : { href: p.repo ?? '#', label: t.code };
}

export function renderHome(lang: Lang, botUsername?: string): string {
  const t = ui[lang];
  const stage = projects.filter((p) => p.onStage);
  const first = stage[0]!;
  const stageData = stage.map((p) => ({
    slug: p.slug,
    video: p.video ? `/media/${p.slug}.mp4?v=${V}` : '',
    poster: `/media/${p.poster}?v=${V}`,
    text: p.text[lang].stage,
    href: primaryLink(p, lang).href,
    label: primaryLink(p, lang).label,
    more: workPath(lang, p.slug),
  }));
  const link = primaryLink(first, lang);
  const { downTg, ...errors } = t.brief.errors;
  const tg = botUsername ? `https://t.me/${esc(botUsername)}?start=${lang}` : '';
  const order = (big = '') =>
    `<a class="btn acc${big}" href="#brief">${esc(t.cta.label)}<i aria-hidden="true">→</i></a>`;
  const cta = (note: string) => `<p class="cta">${order()}<span>${esc(note)}</span></p>`;
  const sample = `<a class="more" href="${samplePath(lang)}">${esc(t.sample.link)} →</a>`;

  const body = `<div class="in">
  <h1 class="h rise">${esc(t.hero[0])} <span>${esc(t.hero[1])}</span></h1>
  <p class="sub rise" style="--i:1">${esc(t.sub)}</p>
  <p class="cta rise" style="--i:2">${order(' big')}<span>${esc(t.cta.note)}</span>${sample}</p>
  <h2 class="sec rise" style="--i:3" id="work">${esc(t.stageTitle)}</h2>
  <p class="note rise" style="--i:3">${esc(t.workNote)}</p>
  <section class="stage rise" style="--i:3" data-stage='${esc(JSON.stringify(stageData))}'>
    <div class="screen" id="screen">${media(first, lang)}</div>
    <div class="chan" role="group" aria-label="${esc(t.stageGroup)}">
      ${stage
        .map(
          (p, i) =>
            `<button type="button" data-i="${i}" aria-pressed="${i === 0}"><b>${esc((t.task as Record<string, string>)[p.slug] ?? p.text[lang].name)}</b><span>${esc(p.text[lang].name)} · ${esc(t.kind[p.kind])}</span></button>`
        )
        .join('\n      ')}
    </div>
    <div class="now">
      <div class="says" id="stage-text">
        ${stage.map((p, i) => `<p${i === 0 ? ' class="on"' : ' aria-hidden="true"'}>${esc(p.text[lang].stage)}</p>`).join('\n        ')}
      </div>
      <span class="links">
        <a class="tlink" id="stage-more" href="${workPath(lang, first.slug)}">${esc(t.how)}</a>
        <a class="pill ghost says" id="stage-link" href="${link.href}">${[t.open, t.code].map((l) => `<span${l === link.label ? ' class="on"' : ' aria-hidden="true"'} data-label="${esc(l)}">${esc(l)} ↗</span>`).join('')}</a>
      </span>
    </div>
  </section>

  <section class="blk">
    <h2 class="sec">${esc(t.benefits.title)}</h2>
    <div class="how ben">
      ${t.benefits.items.map(([h, p], i) => `<div class="rv" style="--i:${i}"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('\n      ')}
    </div>
  </section>

  <section class="blk">
    <h2 class="sec">${esc(t.compare.title)}</h2>
    <table class="cmp rv">
      <thead><tr><td></td>${t.compare.cols.map((c, i) => `<th scope="col"${i === 0 ? ' class="us"' : ''}>${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>
        ${t.compare.rows
          .map(
            ([h, ...cells]) =>
              `<tr><th scope="row">${esc(h)}</th>${cells.map((c, i) => `<td${i === 0 ? ' class="us"' : ''} data-col="${esc(t.compare.cols[i]!)}">${esc(c)}</td>`).join('')}</tr>`
          )
          .join('\n        ')}
      </tbody>
    </table>
    <p class="note after">${esc(t.compare.note)}</p>
  </section>

  <section class="blk">
    <h2 class="sec">${esc(t.orders.title)}</h2>
    <div class="list">
      ${t.orders.items
        .map((o, i) => {
          const p = projects.find((x) => x.slug === o.slug)!;
          return `<a class="item rv" style="--i:${i}" href="${workPath(lang, p.slug)}">
        <span class="tag">${esc(o.tag)}</span>
        <b>${esc(o.title)}</b>
        <span>${esc(o.text)}</span>
        <i><img src="/media/${p.poster}?v=${V}" alt="" width="76" height="48" loading="lazy">${esc(t.orders.example)}: ${esc(p.text[lang].name)} →</i>
      </a>`;
        })
        .join('\n      ')}
    </div>
    ${cta(t.orders.note)}
  </section>

  <section class="blk" id="method">
    <h2 class="sec">${esc(t.steps.title)}</h2>
    <ol class="steps">
      ${t.steps.items.map(([h, p], i) => `<li class="rv" style="--i:${i}"><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('\n      ')}
    </ol>
    ${cta(t.steps.note)}
  </section>

  <section class="doors blk">
    <div class="d rv"><h2>${esc(t.promises.title)}</h2><ul>${t.promises.items.map(([h, p]) => `<li><b>${esc(h)}.</b> ${esc(p)}</li>`).join('')}</ul></div>
    <div class="d thin rv" style="--i:1"><h2>${esc(t.brief.aboutTitle)}</h2><p>${esc(t.brief.about)}</p></div>
  </section>

  <section class="blk">
    <h2 class="sec">${esc(t.moreWork)}</h2>
    <div class="list four">
      ${projects
        .filter((p) => !p.onStage)
        .map(
          (p, i) => `<a class="item proj rv" style="--i:${i}" href="${workPath(lang, p.slug)}">
        <span class="tag">${esc(t.kind[p.kind])}</span>
        <b>${esc(p.text[lang].title.join(' '))}</b>
        <span>${esc(p.text[lang].line)}</span>
        <i>${esc(p.text[lang].name)} →</i>
      </a>`
        )
        .join('\n      ')}
    </div>
  </section>

  <section class="blk">
    <h2 class="sec">${esc(t.faq.title)}</h2>
    <div class="faq">
      ${t.faq.items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n      ')}
    </div>${
      tg
        ? `
    <p class="ask">${esc(t.faq.more)} <a href="${tg}" rel="noopener">${esc(t.faq.moreTg)} →</a></p>`
        : ''
    }
  </section>

  <section class="brief blk rv" id="brief">
    <div><h2>${esc(t.brief.title)}</h2><p class="promise">${esc(t.brief.promise)}</p><p class="alt">${sample}</p></div>
    <form id="brief-form" novalidate data-lang="${lang}" data-msg='${esc(JSON.stringify({ sending: t.brief.sending, ...errors, down: botUsername ? downTg : errors.down }))}'>
      <label for="f-what">${esc(t.brief.what)}</label>
      <textarea id="f-what" name="what" rows="5" maxlength="2000" required placeholder="${esc(t.brief.whatPh)}"></textarea>
      <label for="f-reply">${esc(t.brief.reply)}</label>
      <input id="f-reply" name="reply" type="text" maxlength="200" required autocomplete="email" placeholder="${esc(t.brief.replyPh)}">
      <div class="hp" aria-hidden="true"><label for="f-website">Website</label><input id="f-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
      <button type="submit" class="btn acc">${esc(t.brief.send)}</button>
      <p class="data">${esc(t.brief.data)} <a href="${privacyPath(lang)}">${esc(t.privacy.link)}</a></p>
      <p class="status" id="brief-status" role="status" aria-live="polite"></p>${
        tg
          ? `
      <p class="alt"><a href="${tg}" rel="noopener">${esc(t.brief.tg)} →</a></p>`
          : ''
      }
    </form>
    <div class="sent" id="brief-sent" role="status" tabindex="-1" hidden>
      <h3>${esc(t.brief.sent.title)}</h3>
      <ol>${t.brief.sent.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>${
        tg
          ? `
      <p class="alt"><a href="${tg}" rel="noopener">${esc(t.brief.sent.urgent)} →</a></p>`
          : ''
      }
      <p><button type="button" class="btn" id="brief-again">${esc(t.brief.sent.again)}</button></p>
    </div>
  </section>
</div>`;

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
    body,
    head: `\n<script type="application/ld+json">${JSON.stringify(org)}</script>`,
  });
}

export function renderProject(lang: Lang, p: Project): string {
  const t = ui[lang];
  const x = p.text[lang];
  const study = x.study;
  const index = projects.indexOf(p);
  const next = projects[(index + 1) % projects.length]!;
  const buttons = [
    p.demo ? `<a class="btn" href="${p.demo}">${esc(t.open)} ↗</a>` : '',
    p.repo ? `<a class="btn" href="${p.repo}">${esc(t.code)}</a>` : '',
  ].join('');

  const body = `<div class="in">
  <a class="crumb" href="${home(lang)}#work">← ${esc(t.project.back)}</a>
  <div class="ptop">
    <div><h1 class="h">${esc(x.title[0])} <span>${esc(x.title[1])}</span></h1><p class="sub">${esc(x.line)}</p></div>
    <span class="links">${buttons}</span>
  </div>
  ${p.poster ? `<div class="stage solo"><div class="screen">${media(p, lang)}</div></div>` : ''}
  ${
    p.clips
      ? `<div class="clips">${p.clips
          .map(
            (c) =>
              `<figure class="rv"><video src="/media/${c.file}.mp4?v=${V}" poster="/media/${c.file}.webp?v=${V}" muted loop playsinline preload="none" data-lazy aria-label="${esc(c.label[lang])}"></video><figcaption>${esc(c.label[lang])}</figcaption></figure>`
          )
          .join('')}</div>`
      : ''
  }
  ${
    p.tour
      ? `<figure class="tour rv"><video src="/media/${p.tour.file}.mp4?v=${V}" poster="/media/${p.tour.file}.webp?v=${V}" controls playsinline preload="none" aria-label="${esc(p.tour.label[lang])}"></video><figcaption>${esc(p.tour.label[lang])}</figcaption></figure>`
      : ''
  }
  ${
    study
      ? `<section class="plain rv">
    <h2 class="lab">${esc(t.project.plain)}</h2>
    <p class="lead">${esc(study.plain)}</p>
  </section>
  <section>
    <h2 class="lab">${esc(t.project.steps)}</h2>
    <ol class="steps">
      ${study.steps.map(([h, d], i) => `<li class="rv" style="--i:${i}"><h3>${esc(h)}</h3><p>${esc(d)}</p></li>`).join('\n      ')}
    </ol>
  </section>`
      : ''
  }
  <div class="pcols rv">
    <div>
      <h2>${esc(t.project.problem)}</h2>
      <p>${esc(x.problem)}</p>
      <h2>${esc(t.project.built)}</h2>
      <p>${esc(x.built)}</p>
      <h2>${esc(t.project.proof)}</h2>
      <table class="proof">
        ${x.proof.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('\n        ')}
      </table>
      ${x.proofNote ? `<p class="pnote">${esc(x.proofNote)}</p>` : ''}
    </div>
    <dl class="side">
      ${x.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('\n      ')}
    </dl>
  </div>
  ${
    study
      ? `<section class="hood rv">
    <h2>${esc(t.project.hood)}</h2>
    <ol class="flow" style="--n:${study.flow.length}">
      ${study.flow
        .map(
          (n, i) =>
            `<li style="--i:${i}"><div class="node"><b>${esc(n.label)}</b><span>${esc(n.note)}</span></div>${n.or ? `<em>${esc(t.project.or)}</em><div class="node alt"><b>${esc(n.or.label)}</b><span>${esc(n.or.note)}</span></div>` : ''}</li>`
        )
        .join('\n      ')}
    </ol>
    ${study.flowNote ? `<p class="fnote">${esc(study.flowNote)}</p>` : ''}
    <h3 class="lab">${esc(t.project.decisions)}</h3>
    <div class="dec">
      ${study.decisions.map(([h, d], i) => `<div class="rv" style="--i:${i % 2}"><h4>${esc(h)}</h4><p>${esc(d)}</p></div>`).join('\n      ')}
    </div>
  </section>`
      : ''
  }
  <div class="next">
    <a href="${workPath(lang, next.slug)}"><b>${esc(t.project.next)}:</b> ${esc(next.text[lang].title.join(' '))} →</a>
    <a class="btn acc" href="${home(lang)}#brief">${esc(t.project.cta)}</a>
  </div>
</div>`;

  return layout(lang, {
    title: `${x.title.join(' ')} — BTW Studio`,
    desc: x.line,
    path: (l) => workPath(l, p.slug),
    body,
    image: p.poster,
  });
}

export function renderPrivacy(lang: Lang): string {
  const t = ui[lang];
  const body = `<div class="in policy">
  <h1 class="h">${esc(t.privacy.title)}</h1>
  <p class="sub">${esc(t.privacy.lead)}</p>
  ${t.privacy.items.map(([h, p]) => `<h2>${esc(h)}</h2>\n  <p>${esc(p)}</p>`).join('\n  ')}
  <p><a class="btn" href="${home(lang)}">${esc(t.privacy.back)}</a></p>
</div>`;
  return layout(lang, {
    title: `${t.privacy.title} — BTW Studio`,
    desc: t.privacy.desc,
    path: privacyPath,
    body,
  });
}

export function renderSample(lang: Lang): string {
  const t = ui[lang];
  const s = t.sample;
  const example = projects.find((p) => p.slug === 'citewise')!;
  const body = `<div class="in sample">
  <a class="crumb" href="${home(lang)}">← ${esc(t.privacy.back)}</a>
  <h1 class="h">${esc(s.title[0])} <span>${esc(s.title[1])}</span></h1>
  <p class="sub">${esc(s.lead)}</p>
  <article class="d doc seen">
    <p class="tag">${esc(s.badge)}</p>
    <h2>${esc(s.name)}</h2>
    <section><h3>${esc(s.request)}</h3><blockquote>${esc(t.brief.whatPh)}</blockquote></section>
    ${s.sections
      .map(
        ([h, items], i) =>
          `<section><h3>${esc(h)}</h3><ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${i === 0 ? `<p class="alt"><a href="${workPath(lang, example.slug)}">${esc(t.orders.example)}: ${esc(example.text[lang].name)} →</a></p>` : ''}</section>`
      )
      .join('\n    ')}
    <section class="open"><h3>${esc(s.price[0])}</h3><p>${esc(s.price[1])}</p></section>
  </article>
  <p class="cta"><a class="btn acc big" href="${home(lang)}#brief">${esc(s.cta)}<i aria-hidden="true">→</i></a><span>${esc(t.cta.note)}</span></p>
</div>`;
  return layout(lang, {
    title: `${s.title[0]} — BTW Studio`,
    desc: s.desc,
    path: samplePath,
    body,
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
${[entry(home), ...projects.map((p) => entry((l) => workPath(l, p.slug))), entry(samplePath), entry(privacyPath)].join('\n')}
</urlset>`;
}

export function renderNotFound(lang: Lang): string {
  const t = ui[lang];
  return layout(lang, {
    title: `404 — BTW Studio`,
    desc: t.siteDesc,
    path: home,
    body: `<div class="in nf"><h1 class="h">${esc(t.notFound.title)}</h1><a class="btn acc" href="${home(lang)}#work">${esc(t.notFound.back)}</a></div>`,
  });
}
