// The home page: the desk of the first screen, the long desk under it, the path of a task and the form.
{
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)],
    root = document.documentElement,
    hero = $('.hero');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    tall = matchMedia('(max-aspect-ratio:23/20)');
  // corners of every screen in the picture, % of its width and height: top left, top right, bottom right, bottom left
  const Q = {
    d: {
      crm: [
        [43.315, 36.506],
        [78.501, 36.506],
        [77.703, 70.88],
        [43.502, 70.88],
      ],
      'doc-lap': [
        [14.446, 63.672],
        [35.064, 62.492],
        [35.846, 82.518],
        [14.919, 84.764],
      ],
      of0: [
        [79.047, 62.173],
        [94.234, 63.052],
        [93.605, 80.142],
        [78.649, 78.645],
      ],
      nox: [
        [72.289, 64.584],
        [79.709, 64.814],
        [79.587, 90.56],
        [72.064, 90.091],
      ],
    },
    m: {
      crm: [
        [4.028, 42.693],
        [95.972, 42.693],
        [95.061, 68.908],
        [4.939, 68.908],
      ],
      of0: [
        [47.494, 76.578],
        [87.024, 77.296],
        [86.628, 91.07],
        [47.52, 90.001],
      ],
      nox: [
        [7.079, 75.974],
        [26.987, 75.747],
        [28.565, 95.925],
        [8.438, 96.337],
      ],
    },
  };
  // the page of every project that stands on the first screen
  const PAGE = {
    watch: 'aureval',
    crm: 'crm-pro',
    cite: 'citewise',
    doc: 'docfields',
    office: 'agent-dashboard',
    nox: 'nox',
  };
  const page = (n) => (root.lang == 'uk' ? '/uk' : '') + '/work/' + PAGE[n];
  const D5 = {
    d: {
      q: {
        watch: [
          [88.4, 271.0],
          [790.8, 258.7],
          [797.2, 654.4],
          [94.7, 666.7],
        ],
        blade: [
          [906.9, 261.8],
          [1509.3, 275.8],
          [1501.2, 652.5],
          [898.9, 638.5],
        ],
        of: [
          [162.9, 915.8],
          [441.0, 883.3],
          [453.4, 1078.1],
          [175.2, 1110.6],
        ],
        crm: [
          [728.6, 751.9],
          [1431.3, 751.9],
          [1431.3, 1190.5],
          [728.6, 1190.5],
        ],
        cite: [
          [109.5, 1342.0],
          [671.6, 1325.7],
          [681.0, 1677.4],
          [118.9, 1693.7],
        ],
        doc: [
          [928.4, 1315.7],
          [1490.5, 1332.0],
          [1481.1, 1683.7],
          [919.0, 1667.4],
        ],
        one: [
          [622.6, 1924.2],
          [1505.3, 1924.2],
          [1505.3, 2476.9],
          [622.6, 2476.9],
        ],
        tg: [
          [1155.0, 2649.7],
          [1305.0, 2649.7],
          [1305.0, 2957.7],
          [1155.0, 2957.7],
        ],
      },
    },
    m: {
      q: {
        watch: [
          [43.6, 235.8],
          [736.4, 235.8],
          [736.4, 625.5],
          [43.6, 625.5],
        ],
        blade: [
          [43.6, 752.9],
          [736.4, 752.9],
          [736.4, 1185.5],
          [43.6, 1185.5],
        ],
        of: [
          [407.4, 1411.5],
          [679.1, 1440.0],
          [668.3, 1629.8],
          [396.6, 1601.3],
        ],
        crm: [
          [43.6, 1777.9],
          [736.4, 1777.9],
          [736.4, 2210.5],
          [43.6, 2210.5],
        ],
        cite: [
          [35.7, 2390.8],
          [638.1, 2376.8],
          [646.1, 2753.5],
          [43.8, 2767.5],
        ],
        doc: [
          [142.0, 2916.8],
          [744.3, 2930.8],
          [736.2, 3307.5],
          [133.9, 3293.5],
        ],
        one: [
          [43.6, 3706.2],
          [736.4, 3706.2],
          [736.4, 4139.9],
          [43.6, 4139.9],
        ],
      },
    },
  };
  const NAME = {
    watch: { uk: 'Фільм про годинник', en: 'A film about a watch' },
    crm: { uk: 'CRM з асистентом', en: 'CRM with an assistant' },
    cite: { uk: 'Відповіді з документів', en: 'Answers from documents' },
    doc: { uk: 'Рахунки в перевірені дані', en: 'Invoices into checked data' },
    office: { uk: 'ШІ-агенти наживо', en: 'AI agents live' },
    nox: { uk: 'Особистий асистент', en: 'Personal assistant' },
  };
  // what is typed in the field and which demo the big screen shows with it
  const SHOW = [
    ['watch', { uk: 'Показати товар у 3D', en: 'Show our product in 3D' }],
    ['crm', { uk: 'Нагадувати про угоди', en: 'Chase stalled deals' }],
    ['doc', { uk: 'Зводити рахунки в таблицю', en: 'Turn invoices into a table' }],
    ['cite', { uk: 'Шукати в документах', en: 'Search our documents' }],
  ];
  let now = 'watch';

  // place an element of w×h onto four points
  function pin(el, w, h, p) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p,
      dx1 = x1 - x2,
      dx2 = x3 - x2,
      dx3 = x0 - x1 + x2 - x3,
      dy1 = y1 - y2,
      dy2 = y3 - y2,
      dy3 = y0 - y1 + y2 - y3,
      D = dx1 * dy2 - dx2 * dy1,
      g = (dx3 * dy2 - dx2 * dy3) / D,
      k = (dx1 * dy3 - dx3 * dy1) / D;
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.transform =
      'matrix3d(' +
      [
        (x1 - x0 + g * x1) / w,
        (y1 - y0 + g * y1) / w,
        0,
        g / w,
        (x3 - x0 + k * x3) / h,
        (y3 - y0 + k * y3) / h,
        0,
        k / h,
        0,
        0,
        1,
        0,
        x0,
        y0,
        0,
        1,
      ].join() +
      ')';
  }
  for (const s of $$('.stage')) {
    const m = s.classList.contains('m') ? 'm' : 'd',
      W = +s.dataset.w,
      H = +s.dataset.h,
      on = s.querySelector('.on'),
      pts = (q) => q.map(([x, y]) => [(x * W) / 100, (y * H) / 100]);
    const mon = document.createElement('div');
    mon.className = 'scr mon';
    mon.innerHTML = ['watch', 'crm', 'doc', 'cite']
      .map((n) => `<img data-n="${n}" data-src="/img/mon${m == 'm' ? '-m' : ''}-${n}.webp" alt="">`)
      .join('');
    on.append(mon);
    pin(mon, 1000, 625, pts(Q[m].crm));
    const fg = new Image();
    fg.dataset.src = `/img/desk-${m}-fg.webp`;
    fg.alt = '';
    on.append(fg);
    const crt = document.createElement('div');
    crt.className = 'scr crt';
    crt.innerHTML = [0, 1, 2, 3].map((n) => `<img data-src="/img/of${n}.webp" alt="">`).join('');
    on.append(crt);
    pin(crt, 365, 271, pts(Q[m].of0));
    if (m == 'd') {
      const lap = document.createElement('div');
      lap.className = 'scr lap';
      lap.innerHTML = '<img class="now" data-src="/img/lap-doc.webp" alt="">';
      on.append(lap);
      pin(lap, 470, 299, pts(Q.d['doc-lap']));
      const ph = new Image();
      ph.dataset.src = '/img/desk-d-ph.webp';
      ph.alt = '';
      on.append(ph);
    }
    for (const [q, n] of [
      ['crm', 'mon'],
      ['doc-lap', 'doc'],
      ['of0', 'office'],
      ['nox', 'nox'],
    ]) {
      if (!Q[m][q]) continue;
      const P = pts(Q[m][q]),
        X = P.map((p) => p[0]),
        Y = P.map((p) => p[1]),
        a = document.createElement('a'),
        x = Math.max(0, Math.min(...X)),
        y = Math.min(...Y);
      a.className = 'spot';
      a.dataset.n = n;
      a.style.cssText = `left:${x}px;top:${y}px;width:${Math.min(W, Math.max(...X)) - x}px;height:${Math.max(...Y) - y}px`;
      if (n != 'mon') a.append(document.createElement('span'));
      s.append(a);
    }
  }
  function size() {
    const m = tall.matches,
      s = $(m ? '.stage.m' : '.stage.d'),
      W = +s.dataset.w,
      H = +s.dataset.h,
      vw = root.clientWidth,
      h = hero.offsetHeight,
      k = Math.max(vw / W, m ? 0 : h / H);
    hero.style.setProperty('--k', k);
    const q = Q[m ? 'm' : 'd'].crm,
      c = $('#cap'),
      x = vw / 2 + (q[1][0] / 100 - 0.5) * W * k,
      y = h - (1 - q[1][1] / 100) * H * k;
    c.style.right = Math.max(vw * 0.05, vw - x) + 'px';
    c.style.top = y - 46 + 'px';
    for (const i of s.querySelectorAll('[data-src]')) {
      i.src = i.dataset.src;
      i.removeAttribute('data-src');
    }
  }
  function show(n) {
    now = n;
    for (const i of $$('.mon img')) i.classList.toggle('now', i.dataset.n == n);
    label();
  }
  function label() {
    const l = root.lang;
    const c = $('#cap');
    c.href = page(now);
    c.textContent = NAME[now][l] + ' →';
    for (const a of $$('.spot')) {
      const n = a.dataset.n == 'mon' ? now : a.dataset.n;
      a.href = page(n);
      a.setAttribute('aria-label', NAME[n][l]);
      if (a.firstChild) a.firstChild.textContent = NAME[n][l] + ' →';
    }
  }

  // examples type themselves until the visitor takes the field
  const need = $('#need');
  let turn = 0,
    step = 0,
    seen = true;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function type() {
    const me = ++turn;
    while (me == turn) {
      const [n, t] = SHOW[step % SHOW.length],
        s = t[root.lang];
      if (calm) {
        need.placeholder = s;
        show(n);
        return;
      }
      if (!seen || document.hidden) {
        await wait(500);
        continue;
      }
      for (let i = 1; i <= s.length; i++) {
        if (me != turn) return;
        need.placeholder = s.slice(0, i) + (i < s.length ? '|' : '');
        await wait(38 + Math.random() * 34);
        if (i == 9) show(n);
      }
      await wait(3400);
      for (let i = s.length; i > 0; i -= 2) {
        if (me != turn) return;
        need.placeholder = s.slice(0, i) + '|';
        await wait(14);
      }
      step++;
    }
  }
  need.onfocus = () => {
    turn++;
    need.placeholder = root.lang == 'uk' ? 'Напишіть своїми словами' : 'In your own words';
  };
  need.onblur = () => {
    if (!need.value) type();
  };
  $('#ask').onsubmit = (e) => {
    e.preventDefault();
    if (need.value.trim()) {
      $('#task').value = need.value.trim();
      $('#task').dispatchEvent(new Event('input', { bubbles: true }));
    }
    again();
    $('#write').scrollIntoView({ block: 'center' });
    (need.value.trim() ? $('#contact') : $('#task')).focus({ preventScroll: true });
  };

  // the office on the small orange screen
  let f = 0;
  const frame = () => {
    for (const c of $$('.crt'))
      [...c.children].forEach((i, n) => i.classList.toggle('now', n == f % 4));
    f++;
  };
  frame();
  if (!calm) setInterval(() => seen && !document.hidden && frame(), 650);

  // the desk: films and drawings lie exactly on the screens of the render
  const fx = $('#fx'),
    dsk = $('#desk');
  function desk() {
    const m = tall.matches ? 'm' : 'd',
      q = D5[m].q,
      W = m == 'm' ? 780 : 1600,
      vw = root.clientWidth,
      s = (m == 'm' ? vw : Math.min(vw, 2100)) / W;
    dsk.style.setProperty('--W', s * W + 'px');
    fx.style.transform = `scale(${s})`;
    for (const e of $$('.pin')) pin(e, +e.dataset.w, +e.dataset.h, q[e.dataset.q]);
    for (const e of $$('[data-box]')) {
      const p = q[e.dataset.box];
      if (!p) continue;
      const w = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]),
        h = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]),
        cx = (p[0][0] + p[2][0]) / 2,
        cy = (p[0][1] + p[2][1]) / 2;
      for (const [k, v] of [
        ['--bx0', cx - w / 2],
        ['--by0', cy - h / 2],
        ['--bw', w],
        ['--bh', h],
      ])
        e.style.setProperty(k, v);
    }
  }
  // the task goes through four steps. One screen plays them all. Every frame is a function of time
  const sgP = (t, a, d = 0.5) => {
      const x = Math.min(1, Math.max(0, (t - a) / d));
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    },
    otP = (t, a, d) => 1 - Math.pow(1 - Math.min(1, Math.max(0, (t - a) / d)), 3);
  for (const c of $$('.bub span'))
    c.innerHTML = [...c.textContent].map((x) => `<u>${x}</u>`).join('');
  const setP = (e, o, y = 0) => {
    e.style.opacity = o;
    e.style.transform = y ? `translateY(${y}px)` : '';
  };
  const typeP = (box, k) => {
    for (const s of box.children) {
      const n = s.children.length;
      [...s.children].forEach((u, i) => (u.style.visibility = i < n * k ? '' : 'hidden'));
    }
  };
  const rowsP = (el, t, a, gap = 0.95) =>
    [...el.children].forEach((r, i) => {
      const s = a + i * gap;
      setP(r, otP(t, s, 0.45), 14 * (1 - otP(t, s, 0.45)));
      r.children[1].style.transform = `scaleX(${sgP(t, s + 0.12, 0.5)})`;
      r.querySelector('path').style.strokeDashoffset = 30 * (1 - sgP(t, s + 0.5, 0.35));
    });
  const build = (a, t, s, g) =>
    [...a.querySelectorAll('.t')].forEach((e, i) => {
      const k = otP(t, s + i * g, 0.5);
      setP(e, k, 16 * (1 - k));
    });
  const fill = (a, t, s, g) => {
    const R = [...a.querySelectorAll('.r')];
    R.forEach((r, i) => {
      r.querySelector('.cv').style.transform = `scaleX(${1 - sgP(t, s + i * g, 0.34)})`;
      r.querySelector('.cb').style.opacity = 1 - sgP(t, s + i * g + 0.24, 0.16);
    });
    for (const e of a.querySelectorAll('.ok3'))
      e.style.opacity = sgP(t, s + R.length * g + 0.25, 0.45);
  };
  const PA = {
    T: 17.4,
    S: [0, 3.4, 7.3, 11.3],
    at(t) {
      const p = $('#pa'),
        b = p.children[0],
        l = p.children[1],
        a = p.children[2],
        out = 1 - sgP(t, 16.8, 0.6);
      const k = sgP(t, 3.4, 0.8);
      b.style.opacity = otP(t, 0.2, 0.4) * (1 - sgP(t, 7.1, 0.4));
      b.style.transform = `translate(${((1280 - b.offsetWidth) / 2) * (1 - k) + 64 * k}px,${340 * (1 - k) + 60 * k}px) scale(${1 - 0.42 * k})`;
      typeP(b, (t - 0.6) / 1.9);
      l.style.opacity = 1 - sgP(t, 7.1, 0.4);
      rowsP(l, t, 4.1);
      a.style.opacity = otP(t, 7.6, 0.5) * out;
      build(a, t, 7.85, 0.27);
      fill(a, t, 11.5, 0.32);
    },
  };
  let pt = 0,
    pl = 0,
    pon = false,
    pq = 0;
  function drawP(t) {
    PA.at(t);
    $$('.st').forEach((e, i) => {
      const a = PA.S[i],
        b = PA.S[i + 1] ?? PA.T - 0.6,
        on = t >= a && t < b;
      e.style.setProperty(
        '--p',
        Math.min(1, Math.max(0, (t - a) / (b - a))) * (1 - sgP(t, PA.T - 0.6, 0.6))
      );
      e.classList.toggle('now', on || calm);
    });
  }
  function tickP(n) {
    if (!pon || calm) return;
    pt += Math.min(0.05, (n - pl) / 1e3);
    pl = n;
    if (pt >= PA.T) pt = 0;
    drawP(pt);
    pq = requestAnimationFrame(tickP);
  }
  drawP(calm ? 15.4 : 0);
  if (!calm)
    new IntersectionObserver(
      (es) => {
        const on = es.at(-1).isIntersecting;
        if (on == pon) return;
        pon = on;
        cancelAnimationFrame(pq);
        if (on) {
          pl = performance.now();
          pq = requestAnimationFrame(tickP);
        }
      },
      { rootMargin: '-8% 0px' }
    ).observe($('#pathbox'));

  // the task field grows with the text
  const task = $('#task'),
    grow = () => {
      task.style.height = 'auto';
      task.style.height = Math.min(task.scrollHeight + 4, innerHeight * 0.3) + 'px';
    };
  task.addEventListener('input', grow);
  addEventListener('resize', grow);
  // the form
  const form = $('#f'),
    done = $('#done'),
    err = $('#err'),
    contact = $('#contact'),
    msg = JSON.parse(form.dataset.msg);
  function again() {
    form.hidden = false;
    done.hidden = true;
  }
  function say(text, field) {
    err.textContent = text;
    err.hidden = !text;
    for (const i of [task, contact]) {
      i.classList.toggle('bad', i == field);
      i == field ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid');
    }
    if (field) field.focus();
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    // the same two rules as on the server, so an unfinished form is not counted as an attempt
    const reply = contact.value.trim();
    if (task.value.trim().length < 10) return say(msg.what, task);
    if (reply.length < 5 || !/[@.]/.test(reply)) return say(msg.reply, contact);
    const button = form.querySelector('button'),
      label = button.textContent;
    button.disabled = true;
    button.textContent = msg.sending;
    say('');
    let key = 'fail';
    try {
      const r = await fetch('/api/brief', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          what: task.value,
          reply: contact.value,
          website: form.elements.website.value,
          lang: root.lang,
        }),
      });
      key = r.ok ? '' : (await r.json()).error;
    } catch (x) {}
    button.disabled = false;
    button.textContent = label;
    if (key) {
      say(msg[key] || msg.fail, { what: task, reply: contact }[key]);
      return;
    }
    form.reset();
    grow();
    form.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
    $('#write').scrollIntoView({ block: 'center' });
  };
  form.oninput = (e) => {
    if (e.target.classList.contains('bad')) say('');
  };
  $('#again').onclick = () => {
    again();
    task.focus();
  };

  // links to the sections of the earlier home page still land in the right place
  const was = { '#work': 'works', '#method': 'path', '#brief': 'write' }[location.hash];
  if (was)
    addEventListener('load', () =>
      document
        .getElementById(was)
        .scrollIntoView({ behavior: 'instant', block: was == 'write' ? 'center' : 'start' })
    );

  const eye = new IntersectionObserver(
    (es) => {
      seen = es.at(-1).isIntersecting;
      hero.classList.toggle('away', !seen);
    },
    { threshold: 0.1 }
  );
  eye.observe(hero);
  label();
  show('watch');
  new ResizeObserver(() => {
    size();
    desk();
  }).observe(hero);
  tall.addEventListener('change', () => {
    size();
    desk();
  });
  desk();
  document.fonts?.ready.then(size);
  const lit = () => {
    hero.classList.add('lit');
    setTimeout(() => hero.classList.add('live'), 1300);
    type();
  };
  const big = $(tall.matches ? '.m .glow' : '.d .glow');
  (big.decode ? big.decode() : Promise.resolve())
    .catch(() => {})
    .then(() => setTimeout(lit, calm ? 0 : 450));
}
