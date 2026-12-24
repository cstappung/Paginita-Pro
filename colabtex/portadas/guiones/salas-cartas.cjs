/* Los juegos de sala con cartas y dados. */
const SALA = { sala: 1, vista: [1200, 1000] };
module.exports = {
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
