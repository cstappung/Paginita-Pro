/* «Gira el celular» para los juegos que viven en su propia página o marco y se
   juegan en horizontal: la misma pantalla de PRO HERO.

     <script src="../gira.js?v=2" data-juego="HaxBall"></script>

   Sale solo en un teléfono (táctil, lado corto ≤ 600 px) puesto de pie, y se va
   al girarlo. Al tocarla pide pantalla completa y bloquea la orientación donde
   el navegador deja (Android; el iPhone no). `data-cuando="html.jugando"`: solo
   mientras ese selector exista, para que el menú se pueda usar de pie.
   `data-libre`: agrega «Seguir así» (para un juego que igual se puede de pie).
   `window.Gira.puesta()` dice si está tapando, para que el juego espere. */
(() => {
  'use strict';
  const yo = document.currentScript, d = yo ? yo.dataset : {};
  const arriba = () => { try { return window.top.innerWidth ? window.top : window; } catch (e) { return window; } };
  const telefono = () => { try { const w = arriba(); return matchMedia('(pointer:coarse)').matches && Math.min(w.innerWidth, w.innerHeight) <= 600; } catch (e) { return false; } };
  const dePie = () => { const w = arriba(); return w.innerHeight > w.innerWidth; };
  let capa = null, libre = false, puesta = false;
  function crea() {
    const s = document.createElement('style');
    s.textContent = '.gira-capa{position:fixed;inset:0;z-index:2147482000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;box-sizing:border-box;text-align:center;color:#f2efff;background:radial-gradient(ellipse at center,#1b1430,#050508);font-family:system-ui,sans-serif;touch-action:none}' +
      '.gira-capa[hidden]{display:none}body:has(>.gira-capa:not([hidden])) .i18n-flota{display:none!important}.gira-capa i{box-sizing:border-box;width:46px;height:80px;border:4px solid #ffb21e;border-radius:10px;margin-bottom:14px;animation:giraCel 2.2s ease-in-out infinite}' +
      '.gira-capa b{font-size:1.7rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em}.gira-capa span{color:#a9a3c4;font-size:1.05rem}' +
      '.gira-capa button{all:unset;box-sizing:border-box;margin-top:14px;min-height:44px;padding:11px 18px;border-radius:12px;border:1px solid #ffffff40;background:#ffffff14;color:#fff;font:600 15px system-ui,sans-serif}' +
      '@keyframes giraCel{0%,25%{transform:rotate(0)}55%,100%{transform:rotate(-90deg)}}@media(prefers-reduced-motion:reduce){.gira-capa i{animation:none;transform:rotate(-90deg)}}';
    document.head.appendChild(s);
    capa = document.createElement('div'); capa.className = 'gira-capa'; capa.hidden = true; capa.setAttribute('role', 'alert');
    capa.innerHTML = '<i></i><b>Gira el celular</b><span></span>' + ('libre' in d ? '<button type="button">Seguir así</button>' : '');
    capa.querySelector('span').textContent = (d.juego || 'Este juego') + ' se juega en horizontal';
    const b = capa.querySelector('button');
    if (b) b.addEventListener('click', e => { e.stopPropagation(); libre = true; mira(); });
    // pointerup y no pointerdown: la pantalla completa cambia el tamaño con el dedo todavía puesto
    capa.addEventListener('pointerup', e => { if (!e.target.closest('button')) acuesta(); });
    document.body.appendChild(capa);
  }
  function acuesta() {
    const bloquea = () => { try { const r = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (r && r.catch) r.catch(() => {}); } catch (e) {} };
    if (document.fullscreenElement || document.webkitFullscreenElement) return bloquea();
    const el = document.documentElement, pide = el.requestFullscreen || el.webkitRequestFullscreen;
    try { const r = pide && pide.call(el, { navigationUI: 'hide' }); if (r && r.then) r.then(bloquea, () => {}); else bloquea(); } catch (e) {}
  }
  function mira() {
    const v = telefono() && dePie() && !libre && (!d.cuando || !!document.querySelector(d.cuando));
    if (v && !capa) crea();
    // solo si cambia: escribir `hidden` despierta al observador de abajo, y repetirlo era un ciclo sin fin que colgaba la página al girar
    if (capa && capa.hidden === v) capa.hidden = !v;
    if (v !== puesta) { puesta = v; dispatchEvent(new CustomEvent('gira', { detail: { puesta } })); }
  }
  window.Gira = { puesta: () => puesta, mira, acuesta };
  addEventListener('resize', mira); addEventListener('orientationchange', mira);
  const arranca = () => {
    mira();
    if (d.cuando) new MutationObserver(mira).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'hidden', 'data-pantalla', 'data-fase'], subtree: true });
  };
  if (document.body) arranca(); else document.addEventListener('DOMContentLoaded', arranca);
})();
