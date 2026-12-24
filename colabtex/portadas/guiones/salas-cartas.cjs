/* Los juegos de sala con cartas y dados. */
const ROB = require("../robots.cjs");
const SALA = { sala: 1, vista: [900, 900] };
/* Una partida de los robots de los tests, vista desde la jugada `hasta`. */
const vuelve = (pedido, hasta, cada, salta, mas = {}) => ({ ...SALA, dur: 6, foto: 2, ...mas,
  async prepara(s) { const r = await pedido(); await s.ev(([r, h]) => { S.pon(r, h); S.monta(); }, [r, hasta]); await s.espera(500); await s.para(); await s.pasa(2500); if (process.env.CAJAS) console.log(await s.ev(() => [...document.querySelectorAll('#jgHost *')].map(e => [e, e.getBoundingClientRect()]).filter(([e, r]) => r.width > 200 && r.height > 90).map(([e, r]) => (e.id ? '#' + e.id : '') + '.' + (e.getAttribute('class') || e.tagName) + ' ' + [r.x, r.y, r.width, r.height].map(Math.round)).slice(0, 14).join('\n'))); },
  cuadro: (s, t, i) => i % cada === 6 ? s.ev(x => S.sigue(x), salta) : 0 });
module.exports = {
  cacho: vuelve(() => ROB.cacho(), 30, 40, ["k"], { oscuro: 1, corte: [9, 67, 882, 661] }),
  presidente: vuelve(() => ROB.presidente(), 60, 25, null, { corte: [38, 67, 824, 618] }),
  spicy: vuelve(() => ROB.spicy(), 40, 30, null, { corte: [38, 67, 824, 618] }),
  flip7: vuelve(() => ROB.flip7(), 40, 25, ["r"], { corte: [9, 67, 882, 661] }),
  catan: vuelve(() => ROB.catan(), 260, 25, ["k"], { corte: [70, 188, 760, 570] }),
  uno: { ...SALA, vista: [620, 1000], dur: 7, foto: 5.2, css: ".jg-un-hist,.jg-un-historial{visibility:hidden}", corte: [0, 232, 620, 465],
    async prepara(s) {
      await s.ev(async () => { const M = S.motor, U = ["u0", "u1", "u2", "u3"], sec = {}; let z = 4; const az = () => (z = z * 16807 % 2147483647) / 2147483647;
        S.crea("uno", 4, { modo: "clasico" }); for (const u of U) { sec[u] = { sem: 5000 + U.indexOf(u) * 77, sal: "s" + u }; Object.assign(S.p().jugadores[u], { hmazo: await M.compromiso(sec[u].sem, sec[u].sal), hcad: M.sha256hex(M.arrUno(sec[u].sem, sec[u].sal)), pk: M.dhPublica(sec[u].sem, sec[u].sal) }); }
        for (const u of U) S.mete(u, { t: "k", c: M.arrUno(sec[u].sem, sec[u].sal) });
        window.robot = () => { const e = S.est(), u = U.find(u => e.espera && e.espera.uid === u); if (!u) return; const s = sec[u], { mano } = M.manoUno(e, u, s), c = { modo: "clasico", tope: e.tope, pena: e.pena }; let q = mano.filter(x => M.jugableUno(x, c)), j;
          if (e.espera.k === "reto") j = { t: "carga" }; else if (e.espera.k === "tras") { const ul = M.cartaUno("clasico", s.sem, s.sal, e.mezcla, M.cuentaUno(e, u).robadas - 1); j = q.includes(ul) ? { t: "juega", c: ul } : { t: "pasa" }; } else j = q.length ? { t: "juega", c: q[Math.floor(az() * q.length)] } : e.pena ? { t: "carga" } : { t: "roba" };
          if (j.c && M.esComodinUno(j.c)) j.col = M.UNO_COLORES[Math.floor(az() * 4)]; if (j.t === "juega") j.uno = true; S.mete(u, j); if (window.lista) S.pinta(); };
        for (let i = 0; i < 9; i++) robot(); window.lista = 1; S.monta({ secreto: async () => sec.u0 }); });
      await s.espera(300); await s.para(); await s.pasa(1500);
    }, cuadro: (s, t, i) => i % 36 === 8 ? s.ev(() => robot()) : 0 }
};
