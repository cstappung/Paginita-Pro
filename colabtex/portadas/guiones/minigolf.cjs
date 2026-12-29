/* PRO GOLFITO: un hoyo de verdad con cuatro bolas; la tarjeta es el molino
   del jardín y el banner, la Isla Pirata. Los golpes los da el propio juego. */
const css = "#menu,#barra,#pie,#cartel,#pista-ayuda,#hoja,#estado,.i18n-flota{display:none!important}";
const prepara = (campo, idx, zoom) => async s => {
  await s.p.waitForFunction(() => window.__minigolf, null, { timeout: 30000 });
  await s.espera(500);
  await s.ev(([c, i]) => { __minigolf.hoyo(c, i, "facil", { bots: 3 }); }, [campo, idx]);
  await s.para(); await s.pasa(5200, 160);
};
/* Se busca, simulando con el reloj del mundo de ese mismo cuadro, un golpe que
   emboque; así la portada siempre termina en el hoyo. */
const pega = (s, canon) => s.ev(canon => {
  const G = __minigolf, e = G.ver, H = MinigolfMotor.prepara(e.H.campo, e.H.idx), az = MinigolfMotor.rng(5), i = e.bolaT;
  let mejor = null, d = 1e9;
  for (let n = 0; n < 2500 && d > 0; n++) {
    const a = az() * 6.2832, t = { dx: Math.round(Math.cos(a) * 1e5) / 1e5, dy: Math.round(Math.sin(a) * 1e5) / 1e5, f: .3 + Math.round(az() * 70) / 100, k: G.kVis() };
    const S = MinigolfMotor.simula(H, e.fis.map((b, q) => ({ ...b, en: b.en || q === i })), e.mundo, i, t), b = S.bolas[i], v = canon && !S.ev.some(e => e.e === "riel") ? 99 : b.d ? 0 : 1 + Math.hypot(b.x - H.hoyo[0], b.y - H.hoyo[1]);
    if (v < d) { d = v; mejor = t; }
  }
  __minigolf.pega(mejor);
}, !!canon);
const cuadro = (s, t, i) => i === 8 ? pega(s) : 0;
module.exports = { minigolf: { url: "juegos/minigolf/index.html", vista: [800, 600], dpr: 1.2, dur: 5, foto: 1.75, css, prepara: prepara("jardin", 2), cuadro,
  banner: { vista: [1200, 706], corte: null, prop: 1.7, fondo: "0x1fa9c9", dur: 6, foto: 2.8, prepara: prepara("pirata", 2), cuadro: (s, t, i) => i === 8 ? pega(s, true) : 0 } } };
