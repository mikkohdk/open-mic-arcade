// Shared pixel engine for Open Mic Arcade games.
// Canvas sizing (180 px wide by default, or <html data-w="240"> for a sharper game; scaled up), sprites, 3x5 pixel font, a fixed-rate loop
// (20 fps: retro look + battery), hit effects (pop text, sparks, tumbling bodies, shake),
// storage, high scores and overlay helpers. Every game page has <canvas id="c">.
'use strict';
window.PX = (() => {
  const W = +document.documentElement.dataset.w || 180;
  const U = W / 180;            // height limits scale with the width
  let H = 320;
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);

  // ---------- helpers ----------
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const HEART = String.fromCharCode(0x2665);

  // ---------- sprites ----------
  const PAL = { h:'#ffd23f', f:'#f2c08a', s:'#3fd0ff', l:'#5a6cff', r:'#ff4d4d', d:'#8a2a2a', g:'#777',
    k:'#333', p:'#9b4dff', w:'#ffffff', n:'#3c3', m:'#aaa', b:'#a0622d', o:'#ff9f1c', e:'#2e8b57', y:'#1fbf5f' };
  function sprite(rows, only) {   // only = paint every pixel this colour (white hit-flash versions)
    const c = document.createElement('canvas');
    c.width = rows[0].length; c.height = rows.length;
    const x = c.getContext('2d');
    rows.forEach((row, y) => [...row].forEach((ch, i) => {
      if (ch !== '.') { x.fillStyle = only || PAL[ch]; x.fillRect(i, y, 1, 1); }
    }));
    return c;
  }

  // ---------- 3x5 pixel font ----------
  const F = s => s.split(' ');
  const FONT = {
    '0':F('111 101 101 101 111'), '1':F('010 110 010 010 111'), '2':F('111 001 111 100 111'),
    '3':F('111 001 111 001 111'), '4':F('101 101 111 001 001'), '5':F('111 100 111 001 111'),
    '6':F('111 100 111 101 111'), '7':F('111 001 001 010 010'), '8':F('111 101 111 101 111'),
    '9':F('111 101 111 001 111'), '+':F('000 010 111 010 000'), '-':F('000 000 111 000 000'),
    'x':F('000 101 010 101 000'), '/':F('010 000 111 000 010'), '!':F('010 010 010 000 010'),
    '?':F('111 001 010 000 010'), '.':F('000 000 000 000 010'), ':':F('000 010 000 010 000'),
    ' ':F('000 000 000 000 000'), '<':F('001 010 100 010 001'), '>':F('100 010 001 010 100'), '^':F('010 101 000 000 000'),
    'A':F('010 101 111 101 101'), 'B':F('110 101 110 101 110'), 'C':F('011 100 100 100 011'),
    'D':F('110 101 101 101 110'), 'E':F('111 100 110 100 111'), 'F':F('111 100 110 100 100'),
    'G':F('011 100 101 101 011'), 'H':F('101 101 111 101 101'), 'I':F('111 010 010 010 111'),
    'J':F('001 001 001 101 010'), 'K':F('101 101 110 101 101'), 'L':F('100 100 100 100 111'),
    'M':F('101 111 111 101 101'), 'N':F('110 101 101 101 101'), 'O':F('010 101 101 101 010'),
    'P':F('110 101 110 100 100'), 'Q':F('010 101 101 110 011'), 'R':F('110 101 110 101 101'),
    'S':F('011 100 010 001 110'), 'T':F('111 010 010 010 010'), 'U':F('101 101 101 101 111'),
    'V':F('101 101 101 101 010'), 'W':F('101 101 101 111 101'), 'X':F('101 101 010 101 101'),
    'Y':F('101 101 010 010 010'), 'Z':F('111 001 010 100 111'),
  };
  // <html data-hd="1">: draw at the screen's full resolution with a clean font instead of the pixel font
  const HD = document.documentElement.dataset.hd === '1';
  function text(str, cx, y, sc, col) {
    str = String(str);
    if (HD) {
      ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.font = 'bold ' + (5 * sc * U).toFixed(1) + 'px ui-rounded, system-ui, -apple-system, sans-serif';
      ctx.fillText(str, cx, y);
      return;
    }
    let x = Math.round(cx - (str.length * 4 * sc - sc) / 2);
    ctx.fillStyle = col;
    for (const ch of str) {
      const g = FONT[ch];
      if (g) for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++)
        if (g[r][c] === '1') ctx.fillRect(x + c * sc, Math.round(y) + r * sc, sc, sc);
      x += 4 * sc;
    }
  }
  function textS(str, cx, y, sc, col) { text(str, cx + 1, y + 1, sc, '#000'); text(str, cx, y, sc, col); }

  // ---------- sizing ----------
  let onResize = null;
  function fit() {
    const iw = window.innerWidth, ih = window.innerHeight;
    H = Math.max(Math.round(300 * U), Math.min(Math.round(420 * U), Math.round(W * ih / iw)));
    const s = Math.min(iw / W, ih / H);
    cv.style.width = Math.floor(W * s) + 'px';
    cv.style.height = Math.floor(H * s) + 'px';
    if (HD) {                      // backing store in device pixels, game still draws in W x H units
      const k = s * Math.min(window.devicePixelRatio || 1, 3);
      cv.width = Math.round(W * k); cv.height = Math.round(H * k);
      ctx.setTransform(k, 0, 0, k, 0, 0);
      cv.style.imageRendering = 'auto';
    } else { cv.width = W; cv.height = H; }
    ctx.imageSmoothingEnabled = false;
    if (onResize) onResize();
    redraw();
  }
  function toCanvas(e) {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  }

  // ---------- juice ----------
  let pops = [], parts = [], fallers = [], shake = 0;
  function pop(txt, x, y, col) {
    if (pops.length >= 12) pops.shift();
    pops.push({ txt, x: clamp(x, 4 + txt.length * 2, W - 4 - txt.length * 2), y, col, life: 0.7 });
  }
  function burst(x, y, col, n) {
    for (let i = 0; i < n && parts.length < 80; i++)
      parts.push({ x, y, vx: rnd(-40, 40), vy: rnd(-50, 10), life: rnd(0.3, 0.6), col });
  }
  function fall(spr, x, y, vx, vy) {
    if (fallers.length >= 40) fallers.shift();
    fallers.push({ spr, x, y, vx, vy, a: 0, va: (Math.random() < 0.5 ? -1 : 1) * rnd(6, 10), life: 0.6 });
  }
  function kick(px, ms) {
    shake = Math.max(shake, px);
    if (ms && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} }   // ignored on iPhone
  }
  function clearFx() { pops = []; parts = []; fallers = []; shake = 0; }
  function tickFx(dt) {
    shake = Math.max(0, shake - dt * 20);
    for (const p of pops) { p.y -= 22 * dt; p.life -= dt; }
    pops = pops.filter(p => p.life > 0);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; p.life -= dt; }
    parts = parts.filter(p => p.life > 0);
    for (const f of fallers) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 90 * dt; f.a += f.va * dt; f.life -= dt; }
    fallers = fallers.filter(f => f.life > 0);
  }
  function drawFx() {
    for (const p of parts) { ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
    for (const f of fallers) {           // tumbling bodies, rotation snapped to 45 degrees
      ctx.save();
      ctx.globalAlpha = Math.min(1, f.life / 0.4);
      ctx.translate(Math.round(f.x), Math.round(f.y));
      ctx.rotate(Math.round(f.a / (Math.PI / 4)) * (Math.PI / 4));
      ctx.drawImage(f.spr, -Math.floor(f.spr.width / 2), -Math.floor(f.spr.height / 2));
      ctx.restore();
    }
    for (const p of pops) {
      ctx.globalAlpha = Math.min(1, p.life / 0.3);
      textS(p.txt, p.x, p.y, 1, p.col);
      ctx.globalAlpha = 1;
    }
  }

  // ---------- loop: fixed retro rate, only while playing ----------
  let fps = 20, substeps = 2, raf = 0, last = 0, running = false, tickFn = null, drawFn = null;
  function drawFrame() {
    ctx.fillStyle = '#000';                       // true black: OLED pixels off
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    if (shake > 0 && running) ctx.translate(ri(-shake, shake), ri(-shake, shake));
    if (drawFn) drawFn();
    drawFx();
    ctx.restore();
  }
  function frame(ts) {
    raf = 0;
    if (!running) return;
    if (ts - last < 1000 / fps - 4) { raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.1, Math.max(0, (ts - last) / 1000));
    last = ts;
    for (let i = 0; i < substeps && running; i++) { tickFx(dt / substeps); tickFn(dt / substeps); }
    drawFrame();
    if (running) raf = requestAnimationFrame(frame);
  }
  function run() { running = true; if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function halt() { running = false; }
  function redraw() { if (!running) drawFrame(); }
  function setup(opts) {
    tickFn = opts.tick; drawFn = opts.draw;
    if (opts.fps) fps = opts.fps;
    if (opts.substeps) substeps = opts.substeps;
    if (opts.onResize) onResize = opts.onResize;
  }

  // ---------- storage & high scores ----------
  function load(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  const hs = {
    list: key => load(key, []),
    best: key => (load(key, [])[0] || {}).s || 0,
    record(key, score, level) {
      if (score <= 0) return -1;
      const l = load(key, []);
      const e = { s: score, l: level || 0, d: new Date().toISOString().slice(0, 10) };
      l.push(e); l.sort((a, b) => b.s - a.s);
      const top = l.slice(0, 5);
      save(key, top);
      return top.indexOf(e);
    },
    render(el, key, me, levelLabel) {
      const l = load(key, []);
      el.innerHTML = l.length
        ? l.map((h, i) => `<tr class="${i === me ? 'me' : ''}"><td>${i + 1}.</td><td>${h.s}</td>` +
            (levelLabel ? `<td>${levelLabel} ${h.l}</td>` : '') + `<td>${h.d}</td></tr>`).join('')
        : '<tr><td>No scores yet. Go make some noise.</td></tr>';
    },
  };

  // ---------- screens ----------
  function show(id) { document.querySelectorAll('.ov').forEach(o => o.classList.toggle('on', o.id === id)); }
  let bannerTimer = 0;
  function banner(txt) {
    const b = $('banner'); if (!b) return;
    b.textContent = txt; b.classList.add('on');
    clearTimeout(bannerTimer); bannerTimer = setTimeout(() => b.classList.remove('on'), 1600);
  }
  const hudCache = {};
  function hud(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; const e = $(id); if (e) e.textContent = v; } }
  function onHidden(fn) {
    document.addEventListener('visibilitychange', () => { if (document.hidden) fn(); });
    window.addEventListener('blur', fn);
  }

  if (document.documentElement.dataset.scroll !== 'yes')   // games: no page scrolling/bouncing
    document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  window.addEventListener('resize', fit);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const root = document.documentElement.dataset.root || './';
    navigator.serviceWorker.register(root + 'sw.js', { scope: root }).catch(() => {});
  }

  return {
    W, get H() { return H; }, cv, ctx, $, PAL, HEART,
    rnd, ri, clamp, pick, sprite, text, textS, fit, toCanvas,
    pop, burst, fall, kick, clearFx, setup, run, halt, redraw,
    get running() { return running; }, HD, load, save, hs, show, banner, hud, onHidden,
  };
})();
