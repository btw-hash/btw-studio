// Every page: the phone menu, the picked language and the recordings.
{
  const $$ = (s) => [...document.querySelectorAll(s)],
    head = document.getElementById('head'),
    burger = document.getElementById('burger');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const menu = (o) => {
    head.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o);
  };
  burger.onclick = () => menu(!head.classList.contains('open'));
  document.getElementById('nav').onclick = () => menu(false);
  addEventListener('keydown', (e) => {
    if (e.key == 'Escape') menu(false);
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#head')) menu(false);
  });
  // a language picked here is remembered, so the home page does not send the visitor back to the other one
  for (const a of $$('a[hreflang]'))
    a.addEventListener('click', () => {
      try {
        localStorage.setItem('lang', a.getAttribute('hreflang'));
      } catch (e) {}
    });

  // silent recordings are fetched a little ahead and play only while they can be seen
  const load = (v) => {
    if (!v.src) v.src = v.dataset.src;
  };
  // a recording that is easier to follow at a slower pace carries its own speed
  const play = (v) => {
    v.playbackRate = v.dataset.rate || 1;
    return v.play().catch(() => {});
  };
  const films = $$('video[data-src]');
  const near = new IntersectionObserver(
    (es) =>
      es.forEach(({ target: v, isIntersecting: on }) => {
        if (!on) return;
        v.preload = 'auto';
        load(v);
        near.unobserve(v);
      }),
    { rootMargin: '50% 0px' }
  );
  const reel = new IntersectionObserver(
    (es) =>
      es.forEach(({ target: v, isIntersecting, intersectionRatio: k }) => {
        const on = isIntersecting && k >= 0.15;
        if (on == !!v.on) return;
        v.on = on;
        if (on) load(v);
        if (calm) return;
        on && !v.stop ? play(v) : v.pause();
      }),
    { threshold: [0, 0.15] }
  );
  for (const v of films) {
    near.observe(v);
    reel.observe(v);
  }
  for (const b of $$('.pl')) {
    const v = b.previousElementSibling;
    b.classList.toggle('off', calm);
    b.onclick = () => {
      load(v);
      v.stop = !v.paused;
      v.paused ? play(v) : v.pause();
    };
    v.onplay = v.onpause = () => b.classList.toggle('off', v.paused);
  }
  document.addEventListener('visibilitychange', () => {
    for (const v of films) if (v.on && !calm && !v.stop) document.hidden ? v.pause() : play(v);
  });
}
