import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { formatBrief, parseBrief, RateLimiter } from './brief.js';
import { projects, ui, WATCH_FILM } from './content.js';
import { fill } from './layout.js';
import { renderHome } from './render.js';

const root = join(import.meta.dirname, '..');

function start(delivery: Parameters<typeof createApp>[1]) {
  const server = createApp(root, delivery).listen(0);
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { server, base };
}

const post = (base: string, body: unknown) =>
  fetch(`${base}/api/brief`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

const good = {
  what: 'An assistant that answers from our help center.',
  when: 'January',
  reply: 'anna@studio.example',
};

describe('pages', () => {
  const { server, base } = start({});
  afterAll(() => server.close());

  it('serves the home page in both languages with the other language linked', async () => {
    const en = await (await fetch(`${base}/`)).text();
    const uk = await (await fetch(`${base}/uk`)).text();
    expect(en).toContain('We make work<br>faster with AI');
    expect(en).toMatch(/<a class="lang" href="\/uk" hreflang="uk"/);
    expect(uk).toContain('Робимо роботу<br>швидше');
    expect(uk).toContain('<html lang="uk">');
    expect(uk).toMatch(/<a class="lang" href="\/" hreflang="en"/);
  });

  it('fills every language mark, path and named part of the pages', async () => {
    for (const path of ['/', '/terms', '/work/nox', '/privacy', '/sample', '/nope']) {
      for (const pre of ['', '/uk']) {
        const html = await (await fetch(`${base}${pre}${path}`)).text();
        expect(html, `${pre}${path}`).not.toMatch(/\{\{|\}\}|\[\[|"~\//);
      }
    }
    expect(fill('{{так|yes}} <a href="~/#write"> <a href="~/terms"> [[x]]', 'uk', { x: '1' })).toBe(
      'так <a href="/uk#write"> <a href="/uk/terms"> 1'
    );
    expect(fill('{{так|yes}} <a href="~/#write"> <a href="~/terms">', 'en')).toBe(
      'yes <a href="/#write"> <a href="/terms">'
    );
  });

  it('leads every Telegram link to the bot, in the language of the page', async () => {
    for (const path of ['/', '/terms', '/work/nox', '/privacy', '/sample', '/nope']) {
      for (const [pre, lang] of [
        ['', 'en'],
        ['/uk', 'uk'],
      ] as const) {
        const html = await (await fetch(`${base}${pre}${path}`)).text();
        const links = html.match(/https:\/\/t\.me\/[^"]*/g) ?? [];
        expect(links.length, `${pre}${path}`).toBeGreaterThan(0);
        expect(new Set(links).size).toBe(1);
        expect(links[0]).toBe(`https://t.me/btw_dev_bot?start=${lang}`);
      }
    }
    expect(renderHome('en', 'some_bot')).toContain('https://t.me/some_bot?start=en');
  });

  it('asks for a full letter and shows a mail address only when there is one', () => {
    for (const lang of ['en', 'uk'] as const) {
      const html = renderHome(lang);
      expect(html).toMatch(/<textarea id="task" name="what" [^>]*maxlength="2000"/);
      expect(html).toContain('<input id="contact" name="reply"');
      expect(html).toContain('<input id="website" name="website" tabindex="-1"');
      expect(html).not.toMatch(/одного речення|one sentence/i);
      expect(html).toContain('href="mailto:team@btwstudio.dev"');
      expect(renderHome(lang, undefined, '')).not.toContain('mailto:');
    }
  });

  it('replaces the sent form with what happens next', () => {
    const html = renderHome('uk');
    expect(html).toContain('id="done" role="status" tabindex="-1" hidden');
    expect(html.match(/<ol><li>[^\n]*/)![0].split('<li>')).toHaveLength(
      ui.uk.brief.sent.items.length + 1
    );
    expect(html).toContain(ui.uk.brief.sent.urgent);
    expect(html).toContain(ui.uk.brief.sent.again);
  });

  it('serves a sample proposal without a price or a date, linked from the terms', async () => {
    for (const lang of ['en', 'uk'] as const) {
      const pre = lang === 'uk' ? '/uk' : '';
      expect(await (await fetch(`${base}${pre}/terms`)).text()).toContain(`href="${pre}/sample"`);
      const res = await fetch(`${base}${pre}/sample`);
      expect(res.status).toBe(200);
      const html = await res.text();
      const s = ui[lang].sample;
      expect(html).toContain(s.badge);
      expect(html.match(/<section/g)).toHaveLength(s.sections.length + 2);
      expect(html).toContain(`href="${pre || '/'}#write"`);
      expect(html).toContain(`href="${pre}/work/citewise"`);
      const doc = html.slice(html.indexOf('<article'), html.indexOf('</article>'));
      expect(doc).not.toMatch(/[$€₴]|\b\d+ (weeks?|days? to|тижн)/);
    }
  });

  it('links the privacy page from the form, and serves it and the terms in both languages', async () => {
    for (const pre of ['', '/uk'] as const) {
      const lang = pre ? 'uk' : 'en';
      expect(await (await fetch(`${base}${pre || '/'}`)).text()).toContain(
        `<a href="${pre}/privacy">`
      );
      const res = await fetch(`${base}${pre}/privacy`);
      expect(res.status).toBe(200);
      expect(await res.text()).toContain('Cookies');
      const terms = await (await fetch(`${base}${pre}/terms`)).text();
      expect(terms).toContain(`<html lang="${lang}">`);
      for (const id of ['agencies', 'faq', 'more']) expect(terms).toContain(`id="${id}"`);
    }
    const map = await (await fetch(`${base}/sitemap.xml`)).text();
    expect(map).toContain('/uk/privacy');
    expect(map).toContain('/uk/terms');
  });

  it('points a failed form at Telegram', () => {
    for (const lang of ['en', 'uk'] as const) {
      expect(renderHome(lang)).toContain(ui[lang].brief.errors.down);
      expect(ui[lang].brief.errors.down).toContain('Telegram');
    }
  });

  it('sends a Ukrainian-language browser from the English home page to /uk unless a language was picked', async () => {
    const html = await (await fetch(`${base}/`)).text();
    const inline = /<script>([^<]+)<\/script>/.exec(html)![1];
    const run = (over: {
      path?: string;
      lang?: string;
      saved?: string | null;
      referrer?: string;
      hash?: string;
    }) => {
      let went: string | null = null;
      const store: Record<string, string> = over.saved ? { lang: over.saved } : {};
      new Function('document', 'location', 'localStorage', 'navigator', inline)(
        { documentElement: { className: '', setAttribute() {} }, referrer: over.referrer ?? '' },
        {
          pathname: over.path ?? '/',
          origin: 'https://btwstudio.dev',
          search: '',
          hash: over.hash ?? '',
          replace: (to: string) => (went = to),
        },
        { getItem: (k: string) => store[k] ?? null },
        { language: over.lang ?? 'uk-UA' }
      );
      return went;
    };
    expect(run({})).toBe('/uk');
    expect(run({ hash: '#brief' })).toBe('/uk#brief');
    expect(run({ lang: 'uk' })).toBe('/uk');
    expect(run({ lang: 'en-US' })).toBeNull();
    expect(run({ lang: 'ru-UA' })).toBeNull();
    expect(run({ saved: 'en' })).toBeNull();
    expect(run({ referrer: 'https://btwstudio.dev/sample' })).toBeNull();
    expect(run({ referrer: 'https://www.google.com/' })).toBe('/uk');
    expect(run({ path: '/sample' })).toBeNull();
    expect(run({ path: '/uk' })).toBeNull();
    const js = await (await fetch(`${base}/site.js`)).text();
    expect(js).toContain("localStorage.setItem('lang', a.getAttribute('hreflang'))");
    expect(html).toMatch(/hreflang="uk" lang="uk"/);
  });

  it('has every picture, recording, script and font that its pages and styles name', async () => {
    const files = new Set<string>();
    const collect = (source: string) => {
      for (const m of source.matchAll(/["'(`](\/(?:img|v|media|fonts)\/[\w.-]+\.\w+)/g))
        files.add(m[1]!);
    };
    for (const pre of ['', '/uk']) {
      for (const path of ['/', '/terms', '/privacy', ...projects.map((p) => `/work/${p.slug}`)]) {
        collect(await (await fetch(`${base}${pre}${path}`)).text());
      }
    }
    for (const file of ['/site.css', '/home.js', '/site.js']) {
      const res = await fetch(`${base}${file}`);
      expect(res.status, file).toBe(200);
      collect(await res.text());
    }
    expect(files.size).toBeGreaterThan(50);
    for (const file of files) {
      expect((await fetch(`${base}${file}`, { method: 'HEAD' })).status, file).toBe(200);
    }
  });

  it('serves every project page in both languages', async () => {
    for (const p of projects) {
      for (const lang of ['en', 'uk'] as const) {
        const res = await fetch(`${base}${lang === 'uk' ? '/uk' : ''}/work/${p.slug}`);
        expect(res.status, `${lang} ${p.slug}`).toBe(200);
        const html = await res.text();
        expect(html).toContain(p.film.replace('{lang}', lang));
        expect(html.match(/<main class="view case">/g)).toHaveLength(1);
        expect(html).toContain(`href="${lang === 'uk' ? '/uk' : '/'}#write"`);
      }
    }
  });

  it('leads the earlier addresses of the watch film to the film', async () => {
    for (const old of ['/film/aureval-1/', '/film/aureval-2', '/film/aureval-2/']) {
      const res = await fetch(`${base}${old}`, { redirect: 'manual' });
      expect(res.status, old).toBe(301);
      expect(res.headers.get('location')).toBe(WATCH_FILM);
    }
    const film = await fetch(`${base}${WATCH_FILM}`);
    expect(film.headers.get('cache-control')).toBe('no-cache');
    const lost = await fetch(`${base}${WATCH_FILM}lost.js`);
    expect([lost.status, lost.headers.get('cache-control')]).toEqual([404, 'no-store']);
    const html = await film.text();
    expect(html).not.toMatch(/<script(?![^>]*src=)/);
    for (const [, file] of html.matchAll(/(?:src|href)="([\w.]+\.(?:js|css)[^"]*)"/g)) {
      expect(file).toMatch(/\?v=[0-9a-f]{8}$/);
      expect((await fetch(`${base}${WATCH_FILM}${file}`)).status, file).toBe(200);
    }
  });

  it('answers an unknown project and an unknown path with 404', async () => {
    expect((await fetch(`${base}/work/nope`)).status).toBe(404);
    const res = await fetch(`${base}/uk/whatever`);
    expect(res.status).toBe(404);
    expect(await res.text()).toContain(ui.uk.notFound.title);
  });

  it('leads old links of the pages that are gone to the rest of the work', async () => {
    for (const slug of ['ua-mcp', 'studio-site-v1']) {
      for (const pre of ['', '/uk']) {
        const res = await fetch(`${base}${pre}/work/${slug}`, { redirect: 'manual' });
        expect(res.status).toBe(302);
        expect(res.headers.get('location')).toBe(`${pre}/terms#more`);
        for (const path of ['/', '/terms', '/work/vault-research-agent', '/work/benchmark-cc']) {
          expect(await (await fetch(`${base}${pre}${path}`)).text()).not.toContain(slug);
        }
      }
      expect(await (await fetch(`${base}/sitemap.xml`)).text()).not.toContain(slug);
    }
  });

  it('lists every page in the sitemap and names it in robots.txt', async () => {
    const map = await (await fetch(`${base}/sitemap.xml`)).text();
    expect(map.match(/<loc>/g)?.length).toBe((projects.length + 4) * 2);
    expect(await (await fetch(`${base}/robots.txt`)).text()).toContain('/sitemap.xml');
  });

  it('sends a visitor who came over http to https', async () => {
    const res = await fetch(`${base}/work/nox?a=1`, {
      redirect: 'manual',
      headers: { 'cf-visitor': '{"scheme":"http"}' },
    });
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://127.0.0.1/work/nox?a=1');
    expect(
      (await fetch(`${base}/`, { headers: { 'cf-visitor': '{"scheme":"https"}' } })).status
    ).toBe(200);
  });

  it('gives each project page its own preview image and the site an icon', async () => {
    const html = await (await fetch(`${base}/work/citewise`)).text();
    expect(html).toContain('og:image" content="https://btwstudio.dev/media/citewise.webp"');
    const home = await (await fetch(`${base}/uk`)).text();
    expect(home).toContain('og:image" content="https://btwstudio.dev/img/share-uk.jpg"');
    expect((await fetch(`${base}/img/share-uk.jpg`)).status).toBe(200);
    expect((await fetch(`${base}/img/share-en.jpg`)).status).toBe(200);
    expect((await fetch(`${base}/favicon.svg`)).status).toBe(200);
    expect((await fetch(`${base}/apple-touch-icon.png`)).status).toBe(200);
  });

  it('serves the film about the watch under the same policy, with every file it asks for', async () => {
    const res = await fetch(`${base}${WATCH_FILM}`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).not.toMatch(/<script(?![^>]* src=)/);
    expect(html).toContain('<a href="/">BTW Studio</a>');
    for (const file of ['film.js', 'photo.js', 'lib/three.module.min.js', 'style.css']) {
      expect((await fetch(`${base}${WATCH_FILM}${file}`, { method: 'HEAD' })).status).toBe(200);
    }
    for (const shape of ['land', 'port']) {
      for (const file of [`shots/000000-${shape}.webp`, `end/cognac-${shape}.webp`]) {
        const head = await fetch(`${base}${WATCH_FILM}${file}`, { method: 'HEAD' });
        expect(head.status, file).toBe(200);
        expect(head.headers.get('cache-control')).toContain('immutable');
      }
    }
    for (const [pre, words] of [
      ['', 'Watch the film'],
      ['/uk', 'Дивитися фільм'],
    ]) {
      const page = await (await fetch(`${base}${pre}/work/aureval`)).text();
      expect(page).toContain(`<a class="btn" href="${WATCH_FILM}">${words} →</a>`);
    }
  });
  it('puts the game after the watch and opens it with a button of its own', async () => {
    for (const [pre, words] of [
      ['', 'Play'],
      ['/uk', 'Грати'],
    ]) {
      const front = await (await fetch(`${base}${pre || '/'}`)).text();
      const pins = [...front.matchAll(/<a class="pin"[^>]*href="[^"]*\/work\/([\w-]+)"/g)];
      expect(pins.slice(0, 2).map((m) => m[1])).toEqual(['aureval', 'lineblade']);
      const page = await (await fetch(`${base}${pre}/work/lineblade`)).text();
      expect(page).toContain(
        `<a class="btn" href="https://lineblade.btwstudio.dev" target="_blank" rel="noopener">${words} ↗</a>`
      );
    }
  });
  it('passes from project to project in one circle', async () => {
    const seen = new Set<string>();
    let path = '/work/crm-pro';
    while (!seen.has(path)) {
      seen.add(path);
      const html = await (await fetch(`${base}${path}`)).text();
      path = /<a href="([^"]+)"><small>Next/.exec(html)![1]!;
    }
    expect(seen.size).toBe(projects.length);
  });

  it('plays the recording of every project in its own language', async () => {
    for (const p of projects) {
      for (const lang of ['en', 'uk'] as const) {
        const film = p.film.replace('{lang}', lang);
        const html = await (
          await fetch(`${base}${lang === 'uk' ? '/uk' : ''}/work/${p.slug}`)
        ).text();
        expect(html).toContain(`data-src="${film}.mp4"`);
        for (const file of [`${film}.mp4`, `${film}.webp`, `/media/${p.poster}`]) {
          expect((await fetch(`${base}${file}`, { method: 'HEAD' })).status, file).toBe(200);
        }
      }
    }
  });

  it('leads every screen of the home page to a page of this site', async () => {
    const script = await (await fetch(`${base}/home.js`)).text();
    const pages = /const PAGE = \{(.*?)\};/s.exec(script)![1]!;
    const slugs = [...pages.matchAll(/: '([^']+)'/g)].map((m) => m[1]!);
    expect(slugs).toHaveLength(6);
    for (const slug of slugs)
      expect(
        projects.some((p) => p.slug === slug),
        slug
      ).toBe(true);
    for (const path of ['/', '/uk']) {
      const html = await (await fetch(`${base}${path}`)).text();
      for (const m of html.matchAll(/<a class="(?:pin|lb)[^>]*href="([^"]+)"/g)) {
        expect(m[1]).toMatch(/^(\/uk)?\/work\//);
      }
    }
  });

  it('shows how each project works, its figures and how it is made', async () => {
    for (const p of projects) {
      for (const lang of ['en', 'uk'] as const) {
        const path = `${lang === 'uk' ? '/uk' : ''}/work/${p.slug}`;
        const html = await (await fetch(`${base}${path}`)).text();
        const list = /<ol>(.*?)<\/ol>/s.exec(html)![1]!;
        expect(list.match(/<li>/g), path).toHaveLength(p.text[lang].study!.steps.length);
        const figures = /nums">(?:<h2>.*?<\/h2>)?<ul>(.*?)<\/ul>/s.exec(html)![1]!;
        expect(figures.match(/<li>/g), path).toHaveLength(3);
      }
    }
  });

  it('escapes content when rendering', async () => {
    const html = await (await fetch(`${base}/work/citewise`)).text();
    expect(html).toContain('&quot;lose my laptop&quot;');
  });
});

describe('brief validation', () => {
  it('accepts a complete brief', () => {
    expect(parseBrief(good)).toMatchObject({ brief: { when: 'January', lang: 'en' } });
  });
  it('rejects a brief without a real description', () => {
    expect(parseBrief({ ...good, what: 'hi' })).toEqual({ error: 'what' });
  });
  it('rejects a brief with no way to reply', () => {
    expect(parseBrief({ ...good, reply: 'anna' })).toEqual({ error: 'reply' });
  });
  it('treats a filled honeypot as spam', () => {
    expect(parseBrief({ ...good, website: 'http://spam.example' })).toEqual({ spam: true });
  });
  it('formats the message for the studio', () => {
    const parsed = parseBrief(good);
    if (!('brief' in parsed)) throw new Error('expected a brief');
    expect(formatBrief(parsed.brief)).toContain('By when: January');
    expect(formatBrief(parsed.brief)).toContain('Reply to: anna@studio.example');
  });
  it('limits repeated submissions', () => {
    const limiter = new RateLimiter(2, 1000);
    expect([limiter.allow('a', 0), limiter.allow('a', 1), limiter.allow('a', 2)]).toEqual([
      true,
      true,
      false,
    ]);
    expect(limiter.allow('a', 2000)).toBe(true);
  });
});

describe('brief delivery', () => {
  const sent: { url: string; body: { chat_id: string; text: string } }[] = [];
  let status = 200;
  const fetchImpl = (async (url: string, init: { body: string }) => {
    sent.push({ url, body: JSON.parse(init.body) });
    return new Response('{}', { status });
  }) as unknown as typeof fetch;

  let on: ReturnType<typeof start>;
  let off: ReturnType<typeof start>;
  beforeAll(() => {
    on = start({ tgToken: 'TEST', tgChatId: '42', fetchImpl });
    off = start({});
  });
  afterAll(() => {
    on.server.close();
    off.server.close();
  });

  it('sends a valid brief to the configured chat', async () => {
    const res = await post(on.base, good);
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.url).toContain('/botTEST/sendMessage');
    expect(sent[0]?.body.chat_id).toBe('42');
    expect(sent[0]?.body.text).toContain('help center');
  });

  it('still delivers when the copy of the brief cannot be written', async () => {
    const before = sent.length;
    const broken = start({
      tgToken: 'TEST',
      tgChatId: '42',
      fetchImpl,
      logDir: join(root, 'package.json', 'nope'),
    });
    const res = await post(broken.base, good);
    broken.server.close();
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(before + 1);
  });

  it('returns 422 for an invalid brief and sends nothing', async () => {
    const before = sent.length;
    const res = await post(on.base, { ...good, reply: '' });
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ error: 'reply' });
    expect(sent).toHaveLength(before);
  });

  it('accepts a honeypot submission silently and sends nothing', async () => {
    const before = sent.length;
    const res = await post(on.base, { ...good, website: 'x' });
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(before);
  });

  it('reports a delivery failure instead of pretending', async () => {
    status = 500;
    const res = await post(on.base, good);
    status = 200;
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: 'fail' });
  });

  it('says the form is down when delivery is not configured', async () => {
    const res = await post(off.base, good);
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: 'down' });
    expect(await (await fetch(`${off.base}/api/health`)).json()).toEqual({
      ok: true,
      briefs: false,
    });
  });
});

describe('preview mode', () => {
  it('asks search engines to stay away when the flag is set', async () => {
    const server = createApp(root, {}, { noindex: true }).listen(0);
    const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`);
    server.close();
    expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
  });
});

describe('hardening', () => {
  it('sends a policy that allows only its own files and the one inline script', async () => {
    const { server, base } = start({});
    const res = await fetch(`${base}/`);
    const html = await res.text();
    const font = await fetch(`${base}/fonts/inter-tight-var-latin.woff2`, { method: 'HEAD' });
    server.close();
    const csp = res.headers.get('content-security-policy') ?? '';
    expect(csp).toContain("default-src 'self'");
    expect(csp).toMatch(/script-src 'self' 'sha256-[A-Za-z0-9+/=]+'/);
    expect(html.match(/<script>/g)).toHaveLength(1);
    expect(html).not.toContain('<style');
    expect(html).not.toContain('fonts.googleapis.com');
    expect(html).not.toMatch(/ on[a-z]+="/);
    expect(font.status).toBe(200);
    expect(font.headers.get('cache-control')).toContain('immutable');
  });

  it('gives every project page a picture or a recording', () => {
    for (const p of projects) expect(p.poster, p.slug).toBeTruthy();
  });
});

describe('www', () => {
  it('sends the www host to the bare domain', async () => {
    const { server, base } = start({});
    const res = await fetch(`${base}/work/nox?x=1`, {
      redirect: 'manual',
      headers: { 'x-forwarded-host': 'www.btwstudio.dev' },
    });
    server.close();
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://btwstudio.dev/work/nox?x=1');
  });
});
