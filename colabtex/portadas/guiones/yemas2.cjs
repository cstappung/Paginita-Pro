/* Yemas 2: la sala de incubación con la luz puesta y la horda que llega de
   frente, mientras un robot aguanta con la Revuelta. El juego se lleva a mano
   (`__y2.manual`); el azar es el de `reloj.js`. */
const prepara = async s => {
  await s.p.waitForFunction(() => window.__y2 && window.__y2.listo, null, { timeout: 120000 });
  await s.ev(async () => {
    const Y = window.__y2, M = await import("./js/mapa.js"); Y.manual = true; Y.entra(); Y.paso(1 / 60, 5);
    const p = Y.juego, k = p.control, yo = p.yo; let n = 9e8;
    for (const q of M.PUERTAS) if (q.id !== "silo") p.D.pide(p.uid, n++, "puerta:" + q.id);
    p.D.pide(p.uid, n++, "luz"); yo.max = yo.vida = 1e6;
    yo.armas = [{ id: "revuelta", pap: false, bal: 7, res: 400 }]; yo.sel = 0; yo.saca(true);
    const [x, z, mx, mz] = window.PUESTO || [5.2, -2.2, 0, -8.5]; yo.p.x = x; yo.p.z = z;
    let gx = Math.atan2(x - mx, z - mz), gy = -.03, q = 0; const cerca = () => p.zombis().filter(o => o.est !== "muere").map(o => [Math.hypot(o.x - yo.p.x, o.z - yo.p.z), o]).sort((a, b) => a[0] - b[0])[0];
    p.D.ronda = 8; p.D.h.empieza(9, 4);
    /* Agachado, para verles la cara; el que se acerca demasiado se quiebra. */
    window.anda = (dt, tira) => {
      yo.agachado = true; p.D.h.quedan = 0; for (const o of p.zombis()) if (o.est !== "muere" && Math.hypot(o.x - yo.p.x, o.z - yo.p.z) < 2) p.D.h.golpea(o.id, 1e9, "n", p.uid);
      const c = cerca(); let a = gx, b = gy;
      if (c && c[0] < 9) { const o = c[1]; a = Math.atan2(yo.p.x - o.x, yo.p.z - o.z); a = gx + Math.max(-.5, Math.min(.5, Math.atan2(Math.sin(a - gx), Math.cos(a - gx)))); b = Math.atan2(o.y + 1.35 - p.camara.position.y, c[0]); }
      yo.yaw += Math.atan2(Math.sin(a - yo.yaw), Math.cos(a - yo.yaw)) * Math.min(1, dt * 7); yo.pitch += (b - yo.pitch) * Math.min(1, dt * 7);
      k.on.fuego = false; if (tira && c && c[0] < 6.5 && (q -= dt) <= 0) { q = 1.3; k.aprieta("fuego", true); }
      yo.arma.bal = 7; yo.vida = yo.max; Y.paso(dt);
    };
    yo.yaw = gx; for (let i = 0; i < 60 * 14 && p.D.h.vivos() < 9; i++) Y.paso(1 / 60);
    /* Los que entraron, puestos delante en abanico y a paso de zombi. */
    const f = [Math.sin(gx + Math.PI), Math.cos(gx + Math.PI)], l = [f[1], -f[0]]; let i = 0;
    for (const o of p.D.h.l) { if (o.est === "muere") continue; const d = 4.2 + i * .5, w = [-.9, .75, -2, .1, 1.9, -1.2, .9, -2.6, 2.4, 0][i % 10] * (window.ANCHO || 1); o.ven = null; o.est = "anda"; if (o.tipo === "hinchado") o.tipo = "podrido"; o.x = yo.p.x + f[0] * d + l[0] * w; o.y = 0; o.z = yo.p.z + f[1] * d + l[1] * w; o.vel = .55; o.hp = i % 3 ? 1e6 : 1; i++; }
    for (let j = 0; j < 20; j++) anda(1 / 60, false);
  });
};
/* El segundo mapa, solo para su novedad: el muelle bajo la lluvia, la horda del
   mar y la Burbujera, que los va dejando flotando. */
const preparaMar = async s => {
  await s.p.waitForFunction(() => window.__y2 && window.__y2.listo, null, { timeout: 120000 });
  await s.ev(async () => {
    const Y = window.__y2, M = await import("./js/mapa.js"); Y.manual = true; Y.entra(); Y.paso(1 / 60, 5);
    const p = Y.juego, k = p.control, yo = p.yo, h = p.D.h; let t = 0, n = 9e8;
    for (const q of M.PUERTAS) p.D.pide(p.uid, n++, "puerta:" + q.id);
    p.D.pide(p.uid, n++, "luz"); yo.max = yo.vida = 1e6; p.D.ronda = 8; h.ronda = 8; h.quedan = 0; h.l.length = 0;
    yo.p.x = -1.2; yo.p.z = -12.5; await p.armas.carga(["burbujera"]); yo.recibe("burbujera"); const P = p.pintor, pinta = P.pinta.bind(P); P.pinta = () => {};
    /* Nadie salta ni escupe: taparían la vista. */
    const quieto = () => { h.quedan = 0; for (const z of h.l) if (z.est === "salta" || z.est === "escupe") { z.est = "anda"; z.p = 0; } yo.vida = yo.max; yo.arma.bal = 6; };
    for (let i = 0; i < 230; i++) { quieto(); yo.yaw = -.27; yo.pitch = .07; Y.paso(1 / 60); }
    for (const [tipo, x, z] of [["podrido", -1.5, -17.6], ["hinchado", 2, -18.6], ["escupidor", -3.9, -19.2], ["podrido", .5, -20], ["clueca", -.6, -24.6], ["polluelo", .1, -16.6], ["podrido", 4.4, -21.5], ["podrido", -2.6, -22], ["hinchado", 2.6, -24]]) h.nuevo(tipo, x, 0, z, { vel: tipo === "polluelo" ? 1 : .75 });
    for (let i = 0; i < 24; i++) { quieto(); Y.paso(1 / 60); } P.pinta = pinta;
    const tiros = [[.6, -1.3, 1.2, -17], [2.5, 1.8, 1.2, -17.6]];
    window.anda = dt => {
      quieto(); t += dt; const q = tiros.find(q => t > q[0] - .5 && t < q[0] + .25); let a = -.27 + Math.sin(t * .9) * .02, b = .07;
      if (q) { a = a * .5 + .5 * Math.atan2(yo.p.x - q[1], yo.p.z - q[3]); b = 0; } yo.yaw += (a - yo.yaw) * Math.min(1, dt * 5); yo.pitch += (b - yo.pitch) * Math.min(1, dt * 5);
      if (q && !q.ya && t >= q[0]) { q.ya = 1; k.aprieta("fuego", true); } else k.aprieta("fuego", false); Y.paso(dt);
    };
  });
};
module.exports = {
  balneario: { url: "juegos/yemas2/index.html?mapa=balneario&calidad=alta", lento: 1, solo: 1, vista: [1200, 706], dpr: 1, dur: 4, foto: 1.9, banner: { prop: 1.7, fondo: "0x0a1116" }, css: "#hud,.i18n-flota,#tapa{display:none!important}", prepara: preparaMar, cuadro: s => s.ev(() => { anda(1 / 30); }) },
  yemas2: { url: "juegos/yemas2/index.html?calidad=alta", lento: 1, vista: [960, 720], dpr: 1, dur: 4, foto: 3.3, css: "#hud,.i18n-flota,#tapa{display:none!important}", prepara, cuadro: s => s.ev(() => { anda(1 / 60, true); anda(1 / 60, true); }) }
};
