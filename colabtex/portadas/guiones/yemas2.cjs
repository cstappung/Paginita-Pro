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
/* El segundo mapa, solo para su novedad: la Reina de la Marea sale del mar
   frente al muelle, con sus brazos alrededor. La cámara va suelta, sin arma. */
const preparaMar = async s => {
  await s.p.waitForFunction(() => window.__y2 && window.__y2.listo, null, { timeout: 120000 });
  await s.ev(async () => {
    const Y = window.__y2, M = await import("./js/mapa.js"), B = await import("./js/mapas/balneario-mision.js"); Y.manual = true; Y.entra(); Y.paso(1 / 60, 5);
    const p = Y.juego, yo = p.yo, h = p.D.h, m = p.E.mq, R = p.marea.reina; let t = 0, n = 9e8;
    for (const q of M.PUERTAS) p.D.pide(p.uid, n++, "puerta:" + q.id);
    p.D.pide(p.uid, n++, "luz"); yo.max = yo.vida = 1e6; h.paso = () => {}; h.l.length = 0; p.D.fase = "marea"; p.D.mar.paso = () => {};
    Object.assign(m, { f: 3, t: 0, te: [0, 2, 3].map(i => ({ i, e: 2, t: 9, a: 0, v: [1, 1, 1] })) }); m.cz.s = B.PLAZA; m.re.fa = 1; m.re.l = 2;
    yo.p.x = -9; yo.p.z = -66; const P = p.pintor, pinta = P.pinta.bind(P); P.pinta = () => {}; for (let i = 0; i < 240; i++) Y.paso(1 / 60);
    const ojo = { ...R.ojo }; p.marea.ojo = c => { const k = t * .22; c.position.set(ojo.x - 5.4 + k * 1.6, ojo.y - 3.2 + k * .5, ojo.z + 11.2 - k * 1.8); c.rotation.order = "YXZ"; c.lookAt(ojo.x - .3, ojo.y + .3, ojo.z); c.fov = 56; return true; };
    p.mundo.mal = 1; // el cielo ya rojo, como en la pelea
    P.pinta = (e, c, a, ...r) => pinta(e, c, null, ...r);
    window.anda = dt => { if (t < 1.1 && t + dt >= 1.1) R.ruge(1.5); t += dt; yo.vida = yo.max; Y.paso(dt); };
    for (let i = 0; i < 6; i++) anda(1 / 60);
  });
};
module.exports = {
  balneario: { url: "juegos/yemas2/index.html?mapa=balneario&calidad=alta", lento: 1, solo: 1, vista: [1200, 706], dpr: 1, dur: 4, foto: 2.2, banner: { prop: 1.7, fondo: "0x0a1116" }, css: "#cine,#radio,#hud,.i18n-flota,#tapa{display:none!important}", prepara: preparaMar, cuadro: s => s.ev(() => { anda(1 / 30); }) },
  yemas2: { url: "juegos/yemas2/index.html?calidad=alta", lento: 1, vista: [960, 720], dpr: 1, dur: 4, foto: 3.3, css: "#hud,.i18n-flota,#tapa{display:none!important}", prepara, cuadro: s => s.ev(() => { anda(1 / 60, true); anda(1 / 60, true); }) }
};
