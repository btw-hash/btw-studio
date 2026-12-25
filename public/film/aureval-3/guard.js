// no WebGL, or the film cannot start: the finished watch stands as a picture
(function (f) { addEventListener('error', function (e) { if (e.target === window || e.target.tagName === 'SCRIPT') f(); }, true); addEventListener('unhandledrejection', f); })(function () { var c = document.body.classList; if (!c.contains('ready')) c.add('nogl', 'ready'); });
