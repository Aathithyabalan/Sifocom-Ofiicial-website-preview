// Runs before the page is drawn, so the chosen theme never flashes and parts that rise in are only hidden when scripts work
(function () {
  var root = document.documentElement;
  root.dataset.js = '1';
  // Hands a canvas to public/opening.js, which draws the opening in a thread of its own
  function metal() {
    var worker = new Worker('/Sifocom-Ofiicial-website-preview/opening.js'); var canvas = document.createElement('canvas'); var paper = canvas.transferControlToOffscreen(); var begun = false; var over = false; var go;
    // The page behind the curtain is laid out once the metal is on the screen (see main.jsx and base.css): the other way round it would have to wait
    window.opening = new Promise(function (ready) { go = ready; });
    function view() { worker.postMessage({ view: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio, dark: root.dataset.theme === 'dark' } }); }
    function skip() { worker.postMessage({ skip: true }); }
    function move(e) { worker.postMessage({ mouse: [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1] }); }
    function end(next) {
      begun = true; over = true;
      worker.terminate(); canvas.remove(); removeEventListener('resize', view); removeEventListener('pointerdown', skip); removeEventListener('keydown', skip); removeEventListener('pointermove', move);
      if (next) root.dataset.intro = next; else delete root.dataset.intro;
      go();
    }
    (function place() { var stage = document.querySelector('.intro'); if (stage && !over) stage.appendChild(canvas); else if (!over) requestAnimationFrame(place); }());
    worker.onerror = function () { end('1'); };
    // Two pictures later the last change is on the screen
    function painted(then) { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(then, 30); }); }); }
    // metal: the canvas gets ready. on: the metal moves, and the page is laid out unseen. still: the page is painted, then the curtain opens.
    worker.onmessage = function (e) {
      if (e.data === 'on') { begun = true; painted(function () { if (root.dataset.intro === 'metal') root.dataset.intro = 'on'; go(); }); }
      else if (e.data === 'still') { root.dataset.intro = 'still'; go(); painted(function () { worker.postMessage({ ready: true }); }); }
      else end(e.data === 'unable' ? '1' : '');
    };
    addEventListener('resize', view); addEventListener('pointerdown', skip); addEventListener('keydown', skip); addEventListener('pointermove', move);
    view(); worker.postMessage({ canvas: paper }, [paper]);
    // Nobody waits long for it: the page is shown. The second step lets a message through that is already here.
    setTimeout(function () { setTimeout(function () { if (!begun) end(''); }, 60); }, 1600);
  }
  try {
    if (localStorage.getItem('sifocom-theme') === 'dark') { root.dataset.theme = 'dark'; document.querySelector('meta[name="theme-color"]').content = '#000000'; }
    // The opening plays once for each visit, and never for people who asked for less movement
    if (!/^\/admin\b/.test(location.pathname) && !sessionStorage.getItem('sifocom-seen') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // In liquid metal where the device can draw it, otherwise the simple one in base.css
      var able = window.Worker && window.OffscreenCanvas && 'transferControlToOffscreen' in HTMLCanvasElement.prototype && 'WebGL2RenderingContext' in window && (navigator.hardwareConcurrency || 4) > 2 && !(navigator.connection && navigator.connection.saveData);
      root.dataset.intro = able ? 'metal' : '1'; if (able) metal();
    }
    if (!/^\/admin\b/.test(location.pathname)) sessionStorage.setItem('sifocom-seen', '1');
  } catch { /* storage is switched off: light theme, no opening */ }
})();
