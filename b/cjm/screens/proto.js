// Живой экран CJM: разметка снята с концепта, кнопки ведут на следующие экраны.
// На карте страница просит карту перенести к нужному экрану; открытая отдельно — сама переходит на соседнюю.
// data-go — переход, data-toast — подсказка, data-st / data-sl / data-py — сохранённая прокрутка.
(function () {
  var here = window.PROTO;
  var framed = parent !== window;
  var root = document.documentElement;
  if (framed) root.classList.add('proto-framed');

  function tell(message) { message.key = here; try { parent.postMessage(message, '*'); } catch (err) {} }
  function go(target) {
    if (target === here) return hint();
    if (framed) tell({ proto: 'go', to: target });
    else location.href = target + '.html';
  }
  var toastEl, toastTimer;
  function toast(text) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'proto-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); void toastEl.offsetWidth; }
    toastEl.textContent = text;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
  }
  // Нажали мимо — коротко показываем, что здесь нажимается.
  var hintTimer;
  function hint() { root.classList.add('proto-hint'); clearTimeout(hintTimer); hintTimer = setTimeout(function () { root.classList.remove('proto-hint'); }, 800); }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-go],[data-toast]');
    if (el) {
      e.preventDefault();
      e.stopPropagation();
      if (el.hasAttribute('data-toast')) toast(el.getAttribute('data-toast'));
      else go(el.getAttribute('data-go'));
      return;
    }
    if (e.target.closest('a[href], button, summary')) e.preventDefault();
    if (!e.target.closest('input, textarea, select')) hint();
  }, true);
  document.addEventListener('submit', function (e) { e.preventDefault(); }, true);

  document.addEventListener('keydown', function (e) {
    if (!framed) { if (e.key === 'Escape') history.back(); return; }
    if (e.key === 'Escape') tell({ proto: 'back' });
    else if ((e.ctrlKey || e.metaKey) && ['=', '+', '-', '0'].indexOf(e.key) >= 0) { e.preventDefault(); tell({ proto: 'zoomkey', sign: e.key }); }
  });
  if (framed) document.addEventListener('wheel', function (e) {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    tell({ proto: 'zoom', dy: e.deltaY, x: e.clientX, y: e.clientY });
  }, { passive: false });

  // Прокрутка как на снимке. Повторяем после картинок и шрифтов, пока человек не начал листать сам.
  var touched = false;
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (t) { addEventListener(t, function () { touched = true; }, { passive: true, capture: true }); });
  function place() {
    if (touched) return;
    document.querySelectorAll('[data-st],[data-sl]').forEach(function (el) {
      el.style.scrollBehavior = 'auto';
      if (el.dataset.st) el.scrollTop = +el.dataset.st;
      if (el.dataset.sl) el.scrollLeft = +el.dataset.sl;
    });
    var y = +(document.body.dataset.py || 0);
    if (y) window.scrollTo({ top: y, behavior: 'instant' });
  }
  place();
  addEventListener('load', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
})();
