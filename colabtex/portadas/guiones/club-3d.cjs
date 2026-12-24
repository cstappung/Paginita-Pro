/* Los juegos que de verdad son en 3D: el juego corriendo, dibujado por
   programa (lento, pero el reloj es de mentira). */
const CLUB = k => ({ url: `juegos/club/${k}/index.html`, css: ".i18n-flota,.club-volumen{display:none!important}" });
module.exports = {
  metrorush: { ...CLUB("metrorush"), vista: [960, 900], dur: 5, pasos: 1, corte: { sel: "canvas", cubre: 1 },
    async prepara(s) {
      await s.p.waitForFunction(() => window.__metrorush && __metrorush.estado().estado === "portada"); await s.para();
      await s.ev(() => { __metrorush.semillaSiguiente(5); __metrorush.empezar(); for (const b of document.querySelectorAll("button")) if (/A correr/.test(b.textContent) && b.offsetParent) b.click(); if (__metrorush.estado().estado !== "jugando") __metrorush.empezar(); __metrorush.inmortal();
        window.robot = () => { const e = __metrorush.estado(), O = __metrorush.objetos(38); if (e.y > .3) return; const malo = c => O.filter(o => o.carril === c && !/moneda/.test(o.tipo + o.clase)).map(o => o.d - e.D).sort((a, b) => a - b)[0] ?? 99, oro = c => O.filter(o => o.carril === c && /moneda/.test(o.tipo + o.clase)).length;
          window.__o = O.slice(0, 12); const m = [0, 1, 2, -1].filter(c => Math.abs(c - e.carril) <= 1).map(c => [c, Math.min(malo(c), 30) + oro(c) - Math.abs(c - e.carril)]).sort((a, b) => b[1] - a[1])[0]; if (m && m[0] !== e.carril && malo(e.carril) < 24) __metrorush.pulsa(m[0] < e.carril ? "izq" : "der"); };
      }); await s.pasa(400, 2); await s.ev(() => { __metrorush.calidad("alta"); __metrorush.avanza(9); }); for (let i = 0; i < 100; i++) { await s.ev(() => { if (__R.t % 6 < 2) robot(); __metrorush.avanza(.04); }); } await s.pasa(200, 2); console.log(JSON.stringify(await s.ev(() => { robot(); return [__metrorush.estado(), __o]; })).slice(0, 1500));
    }, cuadro: (s, t, i) => i % 6 === 0 ? s.ev(() => robot()) : 0 }
};
