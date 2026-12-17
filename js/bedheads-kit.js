/* Shared helpers for the Bed Heads games (Sock Drop and Follow the Crumbs).
   BedHeads(stage) gives a game its screens, sounds, hearts, countdown, room fitting and room lighting.
   All positions are % of the room picture, so everything stays put at any screen size. */
window.BedHeads = function (stage) {
  const $ = (id) => document.getElementById(id);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* timers that can all be cancelled together */
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  /* screens */
  const overlays = [...stage.querySelectorAll('.game-overlay')];
  function show(id) {
    overlays.forEach((o) => { o.hidden = o.id !== id; });
    if (id) $(id).querySelector('.btn')?.focus({ preventScroll: true });
  }

  /* sound (synthesised) */
  let ctx = null, muted = false;
  function initSound() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
  }
  function tone(freq, at, dur, vol, type = 'triangle', slideTo = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  const run = (notes, gap, dur, vol, type) => notes.forEach((f, i) => tone(f, i * gap, dur, vol, type));
  const SFX = {
    count: () => tone(659.25, 0, 0.15, 0.08),
    go: () => { tone(1046.5, 0, 0.35, 0.09); tone(1318.5, 0.05, 0.35, 0.06); },
    good: (step = 0) => { const f = 523.25 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][step % 8] / 12); tone(f, 0, 0.18, 0.1); tone(f * 2, 0.05, 0.2, 0.04, 'sine'); },
    bonus: () => run([659.25, 830.6, 987.77, 1318.5], 0.06, 0.25, 0.08),
    silly: () => { tone(300, 0, 0.14, 0.09, 'triangle', 720); tone(720, 0.13, 0.2, 0.07, 'triangle', 420); },
    ouch: () => { tone(330, 0, 0.18, 0.08, 'triangle', 240); tone(240, 0.15, 0.28, 0.07, 'triangle', 160); },
    giggle: () => [880, 1046.5, 932, 1174.66, 1046.5].forEach((f, i) => tone(f, i * 0.07, 0.09, 0.05, 'sine')),
    win: () => run([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.1, 0.45, 0.08),
    sorry: () => run([523.25, 466.16, 392], 0.18, 0.4, 0.06, 'sine'),
  };
  const soundBtn = stage.querySelector('.hud-sound');
  soundBtn.addEventListener('click', () => {
    muted = !muted;
    soundBtn.textContent = muted ? '🔇' : '🔊';
    soundBtn.setAttribute('aria-pressed', String(muted));
    soundBtn.setAttribute('aria-label', muted ? 'Sound off. Tap to unmute' : 'Sound on. Tap to mute');
    if (!muted) initSound();
  });

  /* gentle hearts */
  const heartsEl = stage.querySelector('.bh-hearts');
  const MAX = 3;
  let hearts = MAX;
  function drawHearts(cls) {
    heartsEl.textContent = '❤️'.repeat(hearts) + '🤍'.repeat(MAX - hearts);
    heartsEl.setAttribute('aria-label', `${hearts} of ${MAX} hearts left`);
    heartsEl.classList.remove('is-hit', 'is-up');
    if (cls) { void heartsEl.offsetWidth; heartsEl.classList.add(cls); }
  }
  const H = {
    reset() { hearts = MAX; drawHearts(); },
    lose() { hearts = Math.max(0, hearts - 1); drawHearts('is-hit'); return hearts; },
    gain() { if (hearts === MAX) return false; hearts += 1; drawHearts('is-up'); return true; },
    get left() { return hearts; },
  };

  /* "3, 2, 1, Go!" */
  function countdown(el, done) {
    let n = 3;
    el.textContent = n; SFX.count();
    const tick = () => {
      n -= 1;
      if (n > 0) { el.textContent = n; SFX.count(); later(tick, 750); }
      else { el.textContent = 'Go!'; SFX.go(); later(done, 500); }
    };
    later(tick, 750);
  }

  /* Size the room picture. top/bottom: the part that must stay on screen (% of the picture), under the
     bar at the top. span: on narrow screens, how much of the picture's width to show.
     Returns the visible slice { l, w } in %. */
  function fit(room, { pic, top, bottom, span = 0, tuck = 0 }) {
    const W = stage.clientWidth, Hh = stage.clientHeight;
    const bar = stage.querySelector('.game-hud').getBoundingClientRect();
    const from = Math.max(0, bar.bottom - stage.getBoundingClientRect().top + 6 - tuck);
    let s, y;
    const cover = Math.max(W / pic.w, Hh / pic.h);
    const snug = (Hh - from) / (((bottom - top) / 100) * pic.h);
    if (span) {
      s = Math.min(W / ((pic.w * span) / 100), snug);
      y = from + (Hh - from - ((bottom - top) / 100) * pic.h * s) * 0.5 - (top / 100) * pic.h * s;
    } else {
      s = Math.min(cover, snug);
      y = clamp(Hh - (bottom / 100) * pic.h * s, Hh - pic.h * s, Math.max(0, Hh - pic.h * s));
      if (pic.h * s >= Hh) y = clamp(from - (top / 100) * pic.h * s, Hh - pic.h * s, 0);
    }
    const w = pic.w * s, h = pic.h * s;
    const x = w <= W ? (W - w) / 2 : (W - w) / 2;
    Object.assign(room.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
    room.style.setProperty('--fx', x > 1 ? '48px' : '0px');
    room.style.setProperty('--ft', y > 1 ? '60px' : '0px');
    room.style.setProperty('--fb', y + h < Hh - 1 ? '60px' : '0px');
    return { l: Math.max(0, (-x / w) * 100), w: Math.min(100, (W / w) * 100), s };
  }

  /* the room's light on something standing at (x, y): lamp glow, moonlight from above, warm floor bounce
     and the pink ambience. lamp = { x, y } and aspect = the picture's width / height */
  function lightAt(x, y, lamp, aspect, floor) {
    const far = Math.hypot((x - lamp.x) * aspect, y - lamp.y);
    const warm = clamp(1 - far / 90, 0.15, 0.85);
    const towards = (Math.atan2((lamp.x - x) * aspect, lamp.y - y === 0 ? 1 : -(lamp.y - y)) * 180) / Math.PI;
    const layers = [
      `linear-gradient(${(towards + 180).toFixed(0)}deg, rgba(255, 178, 92, ${warm.toFixed(2)}), rgba(255, 178, 92, 0) 70%)`,
      'linear-gradient(180deg, rgba(150, 140, 255, 0.4), rgba(150, 140, 255, 0) 32%)',
    ];
    if (floor) layers.push('linear-gradient(0deg, rgba(255, 140, 60, 0.55), rgba(255, 140, 60, 0) 38%)');
    layers.push('linear-gradient(rgba(255, 100, 180, 0.2), rgba(255, 100, 180, 0.2))');
    return layers.join(',');
  }
  function lit(src, opts = {}) {
    const s = document.createElement('span');
    s.className = 'bh-who';
    const img = document.createElement('img');
    img.src = src; img.alt = opts.alt || ''; img.draggable = false;
    s.append(img);
    ['bh-lit', 'bh-ao'].forEach((c) => { const l = document.createElement('span'); l.className = c; s.append(l); });
    s.style.setProperty('--src', `url("${new URL(src, document.baseURI).href}")`);
    if (opts.light) s.style.setProperty('--light', opts.light);
    if (opts.ao) s.style.setProperty('--ao', opts.ao);
    s.style.setProperty('--b', opts.b || 0.95);
    return s;
  }
  /* someone standing on the floor at (x, floor), w wide, with a shadow under their feet */
  function stand(src, x, floor, w, opts = {}) {
    const box = document.createElement('div');
    box.className = 'bh-stand is-pop';
    Object.assign(box.style, { left: `${x}%`, top: `${floor}%`, width: `${w}%` });
    const sh = document.createElement('span'); sh.className = 'bh-shadow';
    box.append(sh, lit(src, opts));
    return box;
  }

  /* little effects */
  function say(layer, x, y, text, cls = '') {
    const s = document.createElement('span');
    s.className = `bh-say ${cls}`; s.textContent = text;
    Object.assign(s.style, { left: `${x}%`, top: `${y}%` });
    layer.append(s); setTimeout(() => s.remove(), 1500);
  }
  function burst(layer, x, y, n = 10) {
    const b = document.createElement('span'); b.className = 'bh-burst';
    const cols = ['#ffd700', '#fff', '#ff9ed2', '#7ee0e0', '#c9b6ff'];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, d = rnd(35, 75), s = document.createElement('i');
      s.style.cssText = `--c:${cols[i % cols.length]};--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d).toFixed(0)}px`;
      b.append(s);
    }
    Object.assign(b.style, { left: `${x}%`, top: `${y}%` });
    layer.append(b); setTimeout(() => b.remove(), 900);
  }
  function sparkle(box, count, edgesOnly) {
    const colors = ['#ffd24d', '#ff8cc6', '#b28cff', '#6cc4ff'];
    box.textContent = '';
    for (let i = 0; i < count; i++) {
      let x = rnd(0, 100), y = rnd(0, 100);
      if (edgesOnly) {
        if (Math.random() < 0.5) y = Math.random() < 0.5 ? rnd(0, 12) : rnd(88, 100);
        else x = Math.random() < 0.5 ? rnd(0, 10) : rnd(90, 100);
      }
      const s = document.createElement('i'); s.className = 'spark';
      s.style.cssText = `--x:${x.toFixed(1)}%;--y:${y.toFixed(1)}%;--s:${rnd(16, 32).toFixed(0)}px;--c:${colors[i % 4]};--d:${rnd(1.2, 2.2).toFixed(2)}s;--del:-${rnd(0, 2).toFixed(2)}s`;
      box.append(s);
    }
  }
  const preload = (list) => list.forEach((src) => { const i = new Image(); i.src = src; });

  return { $, rnd, pick, clamp, shuffle, later, clearTimers, show, initSound, SFX, hearts: H, countdown, fit, lightAt, lit, stand, say, burst, sparkle, preload };
};
