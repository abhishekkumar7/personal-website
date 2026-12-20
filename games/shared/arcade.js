/* Shared helpers for the AI Games: DOM shortcuts, overlays, sound, canvas sizing. */
window.Arcade = (function(){
  'use strict';
  const $ = id => document.getElementById(id);
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function show(id){ $(id).hidden = false; const f = $(id).querySelector('button'); if (f) f.focus(); }
  function hide(id){ $(id).hidden = true; }
  function say(t){ const l = $('live'); if (l) l.textContent = t; }
  let AC = null, muted = false, key = 'arcade-muted';
  try { muted = localStorage.getItem(key) === '1'; } catch (e) {}
  const SETS = {click:['square',660,660,.04,.05], beep:['square',1200,1200,.05,.12], laser:['sawtooth',900,120,.08,.35], zap:['sawtooth',1400,200,.07,.25], good:['triangle',520,1040,.12,.4], bad:['square',180,70,.1,.45], boom:['sawtooth',120,30,.12,.5], step:['sine',300,500,.06,.12], scan:['sine',300,900,.06,1.2]};
  function sfx(kind){
    if (muted || !SETS[kind]) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const s = SETS[kind], o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime;
      o.connect(g); g.connect(AC.destination); o.type = s[0];
      o.frequency.setValueAtTime(s[1], n); o.frequency.exponentialRampToValueAtTime(s[2], n + s[4]);
      g.gain.setValueAtTime(s[3], n); g.gain.exponentialRampToValueAtTime(.001, n + s[4]);
      o.start(n); o.stop(n + s[4]);
    } catch (e) {}
  }
  function soundButton(id){
    const b = $(id); if (!b) return;
    const paint = () => { b.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on'); b.style.opacity = muted ? .5 : 1; };
    b.onclick = () => { muted = !muted; try { localStorage.setItem(key, muted ? '1' : '0'); } catch (e) {} paint(); };
    paint();
  }
  function canvas(id, W, H){
    const cv = $(id), ctx = cv.getContext('2d');
    const fit = () => { const d = Math.min(window.devicePixelRatio || 1, 2); cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    fit(); addEventListener('resize', fit);
    cv.style.aspectRatio = W + '/' + H;
    return ctx;
  }
  function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(r){ let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function stars(ctx, W, H, t, seed){
    const r = rng(seed || 3);
    for (let i = 0; i < 70; i++){ const x = r() * W, y = r() * H, s = r() * 1.6 + .3, p = r() * 6; ctx.globalAlpha = reduce ? .5 : .3 + .3 * Math.sin(t * 1.4 + p); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, s, s); }
    ctx.globalAlpha = 1;
  }
  return {$, reduce, show, hide, say, sfx, soundButton, canvas, rng, gauss, clamp, stars};
})();
