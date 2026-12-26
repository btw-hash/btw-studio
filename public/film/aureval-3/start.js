/* only the film's own failure counts, never an error of an extension or a blocked script; a lost file is asked for again */
const start = (n) => import(n ? './film.js?v=ea65206e&again=' + n : './film.js?v=ea65206e').catch((e) => { if (window.filmBegan || n > 2 || !/import|fetch|load/i.test(e && e.message)) still(e); else setTimeout(start, 700 * 3 ** n, n + 1); });
start(0);
