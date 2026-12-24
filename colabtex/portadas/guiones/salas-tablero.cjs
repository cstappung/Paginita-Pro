/* Los juegos de sala con tablero: la sala de verdad, sin red (`sala.js`). */
/* El color de detrás del tablero, cuando no llena el cuadro. */
const tras = c => `html,body,#pantalla,#jgHost,#jgHost>*,#jgHost>*>:not(svg){background:${c}!important;box-shadow:none!important;border-color:transparent!important}`;
const SALA = { sala: 1, vista: [1200, 1000] };
/* Cada `cada` cuadros, el robot de la página hace una jugada. */
const turnos = (cada, desde = 6) => (s, t, i) => i % cada === desde ? s.ev(() => robot()) : 0;
module.exports = {
  reversi: { ...SALA, css: tras("#5b4030"), dur: 6, corte: { sel: "#jgHost svg", margen: 12 },
    prepara: s => s.ev(() => { let k = 3; const az = () => (k = k * 16807 % 2147483647) / 2147483647; S.crea("reversi", 2, { semilla: 3 }); const L = () => S.est().legales;
      window.robot = () => { const e = S.est(), l = Object.entries(e.legales || {}); if (!l.length) return; l.sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1)); const [f, c] = l[Math.floor(az() * Math.min(3, l.length))][0].split("_").map(Number); S.mete(e.turno, { t: "p", f, c }); if (window.lista) S.pinta(); };
      for (let i = 0; i < 26; i++) robot(); window.lista = 1; S.monta(); }), cuadro: turnos(33) },
  cuadritos: { ...SALA, css: tras("#dfe6f2"), dur: 6, corte: { sel: "#jgHost svg", margen: 10 },
    prepara: s => s.ev(() => { let k = 5; const az = () => (k = k * 16807 % 2147483647) / 2147483647; S.crea("cuadritos", 3, { lado: 5 });
      window.robot = () => { const e = S.est(), n = 5, r = []; for (const o of ["h", "v"]) for (let f = 0; f < (o === "h" ? n + 1 : n); f++) for (let c = 0; c < (o === "h" ? n : n + 1); c++) if (!e.rayas[`${o}_${f}_${c}`]) r.push([o, f, c]);
        const v = r.map(x => { const p = S.p(), kk = String(Object.keys(p.jugadas).length).padStart(4, "0"); p.jugadas[kk] = { uid: e.turno, t: "l", o: x[0], f: x[1], c: x[2] }; const q = S.est(); delete p.jugadas[kk]; return [x, Object.keys(q.cajas).length, az()]; }).sort((a, b) => b[1] - a[1] || a[2] - b[2]); if (!v.length) return;
        const [o, f, c] = v[0][0]; S.mete(e.turno, { t: "l", o, f, c }); if (window.lista) S.pinta(); };
      for (let i = 0; i < 38; i++) robot(); window.lista = 1; S.monta(); }), cuadro: turnos(14) },
  gato: { ...SALA, css: tras("#6b4426"), dur: 6, foto: 4.7, corte: { sel: "#jgHost svg", margen: 10 }, 
    prepara: s => s.ev(() => { S.crea("gato", 2, { semilla: 2 }); const J = [4, 0, 2, 6, 3, 5, 1, 7, 8]; let i = 0; window.robot = () => { const e = S.est(); if (i < J.length) S.juega(e.turno, { t: "p", i: J[i++] }); }; robot = window.robot; S.monta(); }), cuadro: turnos(26) },
  cadena: { ...SALA, dur: 6, foto: 1.5, crf: 26, oscuro: 1, corte: { sel: "#jgHost svg", cubre: 1, dy: -200, margen: 6 },
    prepara: s => s.ev(() => { const { reducir } = S.motor; let k0 = 1; const juega = (sem, n) => { let k = sem; const az = () => (k = k * 16807 % 2147483647) / 2147483647; S.crea("cadena", 3, { malla: "clasica" }); let e = S.est(); for (let i = 0; i < n && e.fase === "jugando"; i++) { const op = []; e.tab.forEach((o, i) => { if (!o || o.u === e.turno) op.push(i); }); const q = op[Math.floor(az() * op.length)]; S.mete(e.turno, { t: "p", f: Math.floor(q / e.cols), c: q % e.cols }); e = S.est(); } return e; };
      for (let sem = 11; sem < 900; sem++) { const e = juega(sem, 60), L = e.ultima.ondas.length; if (e.fase === "jugando" && L >= 6 && L <= 9) { k0 = sem; break; } } juega(k0, 60); const p = S.p(), u = p.jugadas["0059"]; delete p.jugadas["0059"]; window.robot = () => { const { uid, at, ...j } = u; S.juega(uid, j); }; S.monta(); }),
    cuadro: (s, t, i) => i === 12 ? s.ev(() => robot()) : 0 }
};
