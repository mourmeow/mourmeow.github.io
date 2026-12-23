(() => {
  'use strict';
  const root = document.documentElement;
  const pointer = document.querySelector('.pointer');
  const dialog = document.querySelector('#contents');
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine) and (forced-colors: none)');
  let preference = true;
  const toggle = localPreview ? document.createElement('button') : null;
  if (toggle) {
    toggle.id = 'motion';
    toggle.type = 'button';
    document.querySelector('.menu-foot').append(toggle);
    try { preference = localStorage.getItem('oa-motion') !== 'off'; } catch { /* Локальный просмотр */ }
  }
  let on = false;
  let frame = 0;
  let panels = [];

  const monograms = document.querySelectorAll('.monogram');
  const pose = (offset, x, angle, y = 0) => ({
    offset, transform: `translate(${x}px, ${y}px) rotate(${angle}deg)`,
    easing: 'cubic-bezier(.37,0,.25,1)'
  });
  const rest = pose(0, 0, 0), settle = pose(1, 0, 0);
  const tugs = [
    { // Две попытки с паузой на второй.
      duration: 1050,
      roll: [rest, pose(.2, -6, -13), pose(.32, -4, -8), pose(.51, -6, -16),
             pose(.57, -6, -16), pose(.73, 1.6, 3.5), pose(.85, -.8, -1.6), settle],
      lean: [rest, pose(.1, 0, 0), pose(.31, 3, 5, -1), pose(.52, 4, 9, -1.75),
             pose(.57, 4, 9, -1.75), pose(.75, -1.5, -2, .4), pose(.87, .7, .9, -.2), settle]
    },
    { // А тянет первой, О сначала поддаётся.
      duration: 960,
      roll: [rest, pose(.22, 1.5, 3), pose(.48, -5.5, -12), pose(.68, 1.4, 3), settle],
      lean: [rest, pose(.24, 5, 10, -2), pose(.48, 3.5, 7, -1.5),
             pose(.65, -1, -2, .5), pose(.8, .6, 1), settle]
    },
    { // О чуть не утащила А с собой.
      duration: 1140,
      roll: [rest, pose(.29, -7.5, -16), pose(.44, -7, -15), pose(.59, -5, -11),
             pose(.74, 2, 4), pose(.87, -.7, -2), settle],
      lean: [rest, pose(.27, -2, -3, .6), pose(.54, 3, 7, -1.5),
             pose(.71, -1.2, -2, .4), settle]
    },
    { // Короткий разбег и отскок.
      duration: 820,
      roll: [rest, pose(.15, 1.4, 3), pose(.4, -5, -11), pose(.63, 1.2, 3), settle],
      lean: [rest, pose(.15, -1, -2, .3), pose(.43, 4, 8, -1.6),
             pose(.67, -1.5, -2, .3), pose(.81, .6, 1), settle]
    }
  ];

  // У всех фаз совпадают команды SVG. Третий контур — зрачок внутри просвета О.
  const winkMs = 3300;
  const closedO = 'M29 39C40 40 50 39 58 35 51 42 41 46 29 45 17 44 7 37 1 29 11 35 19 38 29 39ZM29 42C22 41 16 39 11 36 16 39 22 41 29 42 36 43 43 42 48 40 43 42 36 43 29 42Z';
  const catEye = 'M29 11C42 11 51 21 59 34 51 47 41 54 29 54 16 54 7 45 0 30 9 18 17 11 29 11ZM29 16C19 16 11 25 8 31 12 41 19 50 29 50 40 50 48 40 51 34 46 24 39 16 29 16Z';
  function pupil(x, top, bottom, width) {
    const dy = (bottom - top) / 3;
    const left = x - width, right = x + width;
    return `M${x} ${top}C${right} ${top+dy} ${right} ${bottom-dy} ${x} ${bottom} ${left} ${bottom-dy} ${left} ${top+dy} ${x} ${top}Z`;
  }
  function wink(letter, delay = 0) {
    const open = letter.getAttribute('d');
    const rest = open + pupil(29, 8, 56, 0);
    const awake = open + pupil(29, 8, 56, 7);
    const glance = open + pupil(38, 14, 50, 7);
    const shut = closedO + pupil(29, 42, 42, 0);
    const left = catEye + pupil(21, 20, 47, 7);
    const search = catEye + pupil(17, 22, 43, 6);
    const stare = catEye + pupil(29, 17, 49, 6);
    const focus = catEye + pupil(29, 17, 49, 4.5);
    const focused = catEye + pupil(29, 17, 49, 5.5);
    // Время в миллисекундах. Нашла читателя — 1,2 секунды полной неподвижности.
    const frames = [
      [0, rest], [240, awake], [300, awake], [420, glance], [800, glance],
      [880, shut], [930, shut], [1040, left], [1200, left], [1300, search],
      [1470, search], [1600, stare], [1800, stare],
      [2050, focus], [2160, focus], [2460, focused], [2800, focused],
      [2880, shut], [2930, shut], [3040, awake], [winkMs, rest]
    ];
    return animateEye(letter, frames, delay);
  }

  const rollMs = 2630;
  function rollEye(letter) {
    const open = letter.getAttribute('d');
    const rest = open + pupil(29, 8, 56, 0);
    const front = catEye + pupil(29, 17, 49, 6);
    // Угол у А остаётся в той же точке, что и у catEye.
    const bored = 'M29 18C42 18 51 24 59 34 51 47 41 54 29 54 16 54 7 45 0 30 9 22 17 18 29 18ZM29 23C19 23 11 27 8 31 12 41 19 50 29 50 40 50 48 40 51 34 46 28 39 23 29 23Z';
    const sigh = bored + pupil(29, 23, 49, 7);
    const up = bored + 'M30 23C38 23 37 28 30 28 23 28 22 23 30 23Z';
    return animateEye(letter, [
      [0, rest], [180, front], [380, front],
      [630, sigh], [760, sigh],
      [850, bored + pupil(42, 27, 38, 8)],
      [930, up], [1730, up],
      [1850, bored + pupil(18, 29, 40, 8)],
      [2050, sigh], [2350, sigh], [rollMs, rest]
    ], 0);
  }

  function animateEye(letter, frames, delay) {
    const duration = frames[frames.length - 1][0];
    const blink = document.createElementNS(letter.namespaceURI, 'animate');
    blink.setAttribute('attributeName', 'd');
    blink.setAttribute('begin', 'indefinite');
    blink.setAttribute('dur', duration + 'ms');
    blink.setAttribute('keyTimes', frames.map(([time]) => time / duration).join(';'));
    blink.setAttribute('values', frames.map(([, path]) => path).join(';'));
    letter.append(blink);
    blink.beginElementAt(delay / 1000);
    return blink;
  }

  let pulls = [], lastTug, count = 0;
  const busy = () => bookBlink || pulls.some(a => a.playState === 'running');
  try { count = Number(localStorage.getItem('oa-tugs')) || 0; } catch { /* Только до перезагрузки */ }
  function tugMonogram() {
    if (!on || busy()) return;
    const choices = tugs.filter(tug => tug !== lastTug);
    lastTug = choices[Math.floor(Math.random() * choices.length)];
    const {roll, lean, duration} = lastTug;
    count = (count + 1) % 27;
    try { localStorage.setItem('oa-tugs', String(count)); } catch { /* Хранилище недоступно */ }

    // Одна и та же попытка в обеих шапках, даже при закрытии оглавления.
    pulls = [];
    monograms.forEach(mark => {
      const o = mark.querySelector('.letter-o');
      const turn = o.animate(roll, {duration, endDelay: count === 0 ? winkMs + 40 : 0});
      pulls.push(turn, mark.querySelector('.letter-a').animate(lean, duration));
      if (count === 0) {
        const blink = wink(o, duration);
        turn.onfinish = turn.oncancel = () => blink.remove();
      }
    });
  }
  monograms.forEach(mark => {
    mark.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') tugMonogram(); });
    mark.addEventListener('focus', () => { if (mark.matches(':focus-visible')) tugMonogram(); });
    mark.addEventListener('click', tugMonogram);
  });

  // Станция следит за читателем. Каждая фраза срабатывает один раз за открытие «Книг».
  const seen = new WeakSet();
  let slogans = [], bookBlink, bookTimer = 0;
  function resetBookBlink() {
    clearTimeout(bookTimer);
    bookTimer = 0;
    bookBlink?.remove();
    bookBlink = null;
  }
  function readingLine() {
    if (!on || dialog.open || document.hidden || window.scrollY <= 0) return;
    const start = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const end = start + (window.innerHeight - start) * .65;
    return slogans.find(line => {
      const {top, bottom} = line.getBoundingClientRect();
      return top >= start && bottom <= end;
    });
  }
  function watchSlogans() {
    if (!slogans.length || bookTimer) return;
    const line = readingLine();
    if (!line) return;
    bookTimer = setTimeout(() => {
      bookTimer = 0;
      if (line !== readingLine() || busy()) { schedule(); return; }
      seen.add(line);
      slogans = slogans.filter(item => item !== line);
      const roll = line.dataset?.wink === 'roll';
      bookBlink = (roll ? rollEye : wink)(document.querySelector('#top .letter-o'));
      bookTimer = setTimeout(() => {
        resetBookBlink();
        schedule();
      }, (roll ? rollMs : winkMs) + 40);
    }, 240);
  }

  // Положение выбирается один раз при входе на плитку. Границы вылета задаёт CSS.
  document.querySelectorAll('.tile').forEach(tile => {
    let lastSide;
    tile.addEventListener('pointerenter', event => {
      if (!on || !mouse.matches || event.pointerType !== 'mouse') return;
      const sides = [-1, 0, 1].filter(side => side !== lastSide);
      lastSide = sides[Math.floor(Math.random() * sides.length)];
      tile.style.setProperty('--grain-x', lastSide * (.65 + Math.random() * .35));
      tile.style.setProperty('--grain-y', .5 + Math.random() * .5);
    });
  });

  function hidePointer() {
    pointer.hidden = true;
    pointer.classList.remove('pressed');
    root.classList.remove('has-pointer');
  }
  function follow(event) {
    if (!on || !mouse.matches || event.pointerType !== 'mouse' ||
        event.target.closest('p, input, textarea, [contenteditable], [data-select]')) {
      if (!pointer.hidden) hidePointer();
      return;
    }
    // Курсор должен находиться в том же слое, что и модальное окно.
    const layer = dialog.open ? dialog : document.body;
    if (pointer.parentNode !== layer) layer.append(pointer);
    const mode = event.target.closest('a.cover, a .cover, a .art') ? 'photo' : event.target.closest('a,button') ? 'link' : 'normal';
    if (pointer.dataset.mode !== mode) pointer.dataset.mode = mode;
    pointer.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
    if (pointer.hidden) {
      pointer.hidden = false;
      root.classList.add('has-pointer');
    }
  }
  function paint() {
    frame = 0;
    if (!on) return;
    watchSlogans();
    const viewport = window.innerHeight;
    const boxes = panels.map(panel => panel.getBoundingClientRect());
    panels.forEach((panel, i) => {
      const {top, height, bottom} = boxes[i];
      if (!height || bottom < 0 || top > viewport) return;
      const progress = (viewport - 2 * top - height) / (viewport + height);
      if (panel.dataset.art !== undefined) {
        const direction = panel.classList.contains('art-incident') ? -1 : 1;
        panel.style.setProperty('--phase', (progress * height * .005 * direction).toFixed(2)+'px');
        return;
      }
      const travel = Math.min(19, height * Number(panel.dataset.drift));
      panel.style.setProperty('--zoom', (1 + (travel * 2 + 1) / height).toFixed(5));
      panel.style.setProperty('--shift', (progress * travel).toFixed(2) + 'px');
    });
  }
  function schedule() {
    if (on && !frame) frame = requestAnimationFrame(paint);
  }
  function rescan() {
    hidePointer();
    resetBookBlink();
    slogans = Array.from(article.querySelectorAll('.book-copy > [data-wink]')).filter(line => !seen.has(line));
    panels = Array.from(document.querySelectorAll('#main > :not([hidden]) :is([data-drift],[data-art])'));
    schedule();
  }
  function apply() {
    on = preference && !quiet.matches;
    if (!on) pulls.forEach(a => a.cancel());
    if (!on && frame) { cancelAnimationFrame(frame); frame = 0; }
    if (toggle) {
      toggle.hidden = quiet.matches;
      toggle.setAttribute('aria-pressed', String(on));
      toggle.textContent = on ? 'Анимация включена' : 'Анимация выключена';
    }
    root.classList.toggle('motion', on);
    rescan();
  }
  toggle?.addEventListener('click', () => {
    preference = !preference;
    try { localStorage.setItem('oa-motion', preference ? 'on' : 'off'); } catch { /* Только на этой странице */ }
    apply();
  });
  quiet.addEventListener('change', apply);
  mouse.addEventListener('change', hidePointer);
  document.addEventListener('pointermove', follow, {passive:true});
  document.addEventListener('pointerdown', () => { if (!pointer.hidden) pointer.classList.add('pressed'); });
  document.addEventListener('pointerup', () => pointer.classList.remove('pressed'));
  document.addEventListener('pointerleave', hidePointer);
  document.addEventListener('pointercancel', hidePointer);
  document.addEventListener('keydown', hidePointer);
  document.addEventListener('visibilitychange', () => {
    hidePointer();
    if (document.hidden) resetBookBlink();
    else schedule();
  });
  dialog.addEventListener('focusin', () => {
    hidePointer();
    resetBookBlink();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    hidePointer();
    if (pointer.parentNode === dialog) document.body.append(pointer);
    schedule();
  });
  document.addEventListener('pagechange', rescan);
  window.addEventListener('blur', hidePointer);
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', rescan);
  apply();
})();
