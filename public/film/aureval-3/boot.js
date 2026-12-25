/* the film cannot run here: the finished watch stands as one picture, exactly as tall as the window */
window.still = function (why) {
  var c = document.body.classList; if (c.contains('nogl')) return; window.stillWhy = String(why && why.message || why || '');
  c.remove('photo', 'fin', 'end'); c.add('nogl', 'ready'); scrollTo(0, 0);
  document.getElementById('cta').onclick = function () { this.textContent = 'Demo only, nothing is ordered'; };
};
addEventListener('error', function (e) { if (e.target.tagName === 'SCRIPT' && /\/start\.js/.test(e.target.src)) window.still('the film did not load'); }, true);
if (!('noModule' in document.createElement('script'))) window.still('an old browser');
