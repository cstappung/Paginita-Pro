/* El reloj de mentira que se le pone a cada documento antes de que cargue
   (y a sus marcos). Mientras corre «en vivo» sigue al de verdad, para que el
   juego cargue solo; `__R.para()` lo detiene y desde ahí solo avanza con
   `__R.pasa(ms)`: temporizadores, requestAnimationFrame, performance.now,
   Date, el reloj del audio y las animaciones de CSS, todos a la vez. Así se
   graba cualquier juego a 30 cuadros exactos aunque dibujar cada uno tarde
   un segundo. */
(() => {
  if (window.__R) return;
  const P = performance, real = P.now.bind(P), D = Date, rST = setTimeout.bind(window), rSI = setInterval.bind(window);
  let t = 0, vivo = true, ult = real(), n = 1; const cola = new Map(), raf = new Map(), ep = window.__EPOCA || 1791000000000;
  const pon = (f, ms, rep, a) => { const id = n++; cola.set(id, { f, en: t + Math.max(rep ? 4 : 0, +ms || 0), rep: rep ? Math.max(4, +ms || 0) : 0, a, id }); return id; };
  const di = (f, a) => { try { typeof f === "function" ? f(...a) : (0, eval)(f); } catch (e) { rST(() => { throw e; }); } };
  const pasa = ms => {
    const fin = t + ms;
    for (let g = 0; g < 5000; g++) {
      let s = null; for (const c of cola.values()) if (c.en <= fin && (!s || c.en < s.en || (c.en === s.en && c.id < s.id))) s = c;
      if (!s) break; t = Math.max(t, s.en); if (s.rep) s.en = t + s.rep; else cola.delete(s.id); di(s.f, s.a);
    }
    t = fin; const r = [...raf.entries()]; raf.clear(); for (const [, f] of r) di(f, [t]);
  };
  P.now = () => t; const F = function (...a) { return new.target ? (a.length ? new D(...a) : new D(ep + t)) : new D(ep + t).toString(); };
  F.prototype = D.prototype; Object.setPrototypeOf(F, D); F.now = () => Math.floor(ep + t); F.UTC = D.UTC; F.parse = D.parse; window.Date = F;
  window.setTimeout = (f, ms, ...a) => pon(f, ms, 0, a); window.setInterval = (f, ms, ...a) => pon(f, ms, 1, a);
  window.clearTimeout = window.clearInterval = id => { cola.delete(id); };
  window.requestAnimationFrame = f => { const id = n++; raf.set(id, f); return id; }; window.cancelAnimationFrame = id => { raf.delete(id); };
  window.requestIdleCallback = f => pon(() => f({ didTimeout: false, timeRemaining: () => 20 }), 1, 0, []); window.cancelIdleCallback = window.clearTimeout;
  if (window.BaseAudioContext) Object.defineProperty(BaseAudioContext.prototype, "currentTime", { get: () => t / 1000 });
  const R = window.__R = {
    real, get t() { return t; }, get vivo() { return vivo; },
    para() { vivo = false; R.css(); }, sigue() { ult = real(); vivo = true; for (const a of document.getAnimations()) if (a.__b !== undefined) { delete a.__b; a.play(); } },
    /* Las animaciones de CSS, llevadas a mano. */
    css() { for (const a of document.getAnimations()) {
      if (a.__b === undefined) { if (a.playState === "paused") continue; a.__b = (+a.currentTime || 0) - t; a.pause(); }
      const x = t + a.__b, f = a.effect ? a.effect.getComputedTiming().endTime : 0; if (x >= f && f !== Infinity) { try { a.finish(); } catch (e) { a.cancel(); } } else a.currentTime = x; } },
    pasa(ms) { pasa(ms); R.css(); }
  };
  rSI(() => { if (!vivo) return; const h = real(), d = Math.min(100, h - ult); ult = h; pasa(d); }, 8);
  /* Las semillas que un juego pide a `crypto` también. */
  if (window.crypto) crypto.getRandomValues = a => { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 256; return a; };
  /* Azar repetible: la misma toma sale igual cada vez. */
  let s = window.__SEMILLA || 7; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
})();
