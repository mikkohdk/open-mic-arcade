// The way back to the arcade: a small house button in the top-left corner that you HOLD for 0.7 s.
// Random taps (and first-time players) kept leaving the games by accident when ARCADE sat under PLAY.
// Every game includes this file; it turns each link or button to the arcade into this button.
(() => {
  const HOLD = 700;
  const css = document.createElement('style');
  css.textContent = `
  .homeBtn{position:fixed;top:calc(env(safe-area-inset-top) + 10px);left:10px;z-index:60;width:48px;height:48px;
    border-radius:50%;border:2px solid #555;background:#151515;color:#bbb;font:22px/44px sans-serif;text-align:center;
    padding:0;margin:0;text-decoration:none;display:block;-webkit-user-select:none;user-select:none;touch-action:none;
    -webkit-touch-callout:none;--p:0}
  .homeBtn::before{content:'';position:absolute;inset:-5px;border-radius:50%;
    background:conic-gradient(#ffd23f calc(var(--p) * 1turn), transparent 0);
    -webkit-mask:radial-gradient(circle, transparent 26px, #000 27px);mask:radial-gradient(circle, transparent 26px, #000 27px)}
  .homeBtn .hint{position:absolute;left:54px;top:12px;font:12px sans-serif;color:#aaa;white-space:nowrap;opacity:0;transition:opacity .2s}
  .homeBtn.tip .hint{opacity:1}`;
  document.head.appendChild(css);
  function make(el) {
    if (el.dataset.home) return;
    el.dataset.home = '1';
    const href = el.getAttribute('href') || '../../index.html';
    el.removeAttribute('onclick'); el.onclick = null;
    el.className = 'homeBtn'; el.removeAttribute('id');
    el.setAttribute('aria-label', 'Hold to go back to the arcade');
    el.innerHTML = '⌂<span class="hint">HOLD</span>';
    let start = 0, raf = 0, tipT = 0;
    const stop = () => { start = 0; cancelAnimationFrame(raf); el.style.setProperty('--p', 0); };
    const step = () => {
      if (!start) return;
      const p = Math.min(1, (performance.now() - start) / HOLD);
      el.style.setProperty('--p', p);
      if (p >= 1) { start = 0; location.href = href; return; }
      raf = requestAnimationFrame(step);
    };
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); start = performance.now(); raf = requestAnimationFrame(step); });
    const up = e => {
      if (start && performance.now() - start < HOLD) { el.classList.add('tip'); clearTimeout(tipT); tipT = setTimeout(() => el.classList.remove('tip'), 1200); }
      stop();
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointerleave', stop); el.addEventListener('pointercancel', stop);
    el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
    el.addEventListener('contextmenu', e => e.preventDefault());
  }
  const scan = () => document.querySelectorAll('a[href$="../index.html"], #arcadeBtn, button[onclick*="index.html"]').forEach(make);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
})();
