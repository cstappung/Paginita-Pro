/* Un jugador de mentira, para las pruebas: baja los tres tableros y se va.
   `cuidado` 0..1: cuánto se agacha, se detiene a oír y se esconde. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./mapa.js"), require("./motor.js"));
  else raiz.TrastiendaRobot = fabrica(raiz.TrastiendaMapa, raiz.TrastiendaMotor);
})(typeof self !== "undefined" ? self : this, function (M, T) {
  "use strict";
  const { CEL, N } = M;
  // `ciego`: no sabe dónde está nada; recorre salas y sigue lo que alcanza a ver.
  // `lider`: número de la persona a la que acompaña (en vez de jugar por su cuenta).
  return function robot(est, k, cuidado, ciego, lider) {
    const j = est.jug[k], m = est.mapa, libre = M.camina(m.s, m.muebles, 2), campo = {}, r = M.azar(est.semilla + 77 + k);
    let giro = j.giro, alza = 0, huye = 0, quieto = 0, dentroT = 0, pulso = 0, atasco = 0, vx = 0, vz = 0, notas = m.sueltos.map((o, i) => i).filter(i => m.sueltos[i].t === "nota"), cand = null, candT = 0;
    const visto = [0, 0, 0, 0], fue = m.salas.map(q => q.c < 0 ? 1 : 0); let sala = -1;
    const llega = (x, z) => { const c = M.cerca(libre, Math.floor(x / CEL), Math.floor(z / CEL), 6); return campo[c] || (campo[c] = M.distancias(libre, c)); };
    let lejos = 0, guia = null, guiaT = -99;
    const va = (x, z) => vaCampo(llega(x, z)), vaCampo = d => {
      const a = M.cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5);
      let b = a, bx = (a % N + 0.5) * CEL, bz = ((a / N | 0) + 0.5) * CEL;
      for (let n = 0; n < 5; n++) { let w = b; for (let q = -1; q <= 1; q++) for (let i = -1; i <= 1; i++) { const o = b + q * N + i; if (d[o] >= 0 && d[o] < d[w] && (!i || !q || (d[b + i] >= 0 && d[b + q * N] >= 0))) w = o; } b = w; }
      if (b !== a) { bx = (b % N + 0.5) * CEL; bz = ((b / N | 0) + 0.5) * CEL; }
      giro = Math.atan2(j.x - bx, j.z - bz);
      return d[a] * CEL;
    };
    const mira = (x, z) => { giro = Math.atan2(j.x - x, j.z - z); };
    return function () {
      const q = est.inq, e = { ax: 0, az: 0, giro, alza, agacha: false, corre: false, usa: false, aguanta: false, linterna: false };
      if (j.caido || !j.vivo || j.espera || j.fuera) { huye = 0; cand = null; return e; }
      if (j.preso) { pulso++; e.usa = pulso % 150 < 3; return e; }
      const caza = q.est === "persigue", d = Math.hypot(q.x - j.x, q.z - j.z);
      pulso++;
      if (j.tras > 0) return e;
      const oscuro = T.claridad(est, j.x, j.z) < 0.12;
      if (!!j.linterna !== (oscuro && !caza && j.dentro < 0) && pulso % 30 === 0) e.linterna = true;
      if (j.dentro >= 0) {
        dentroT += T.DT; e.aguanta = d < 4.5 && j.aliento > 0.05; e.linterna = false;
        if (dentroT > 9 && (d > 9 || q.fuera) || dentroT > 45) { e.usa = pulso % 2 === 0; }
        return e;
      }
      dentroT = 0;
      if (caza && cuidado > 0.15) {
        if (candT-- <= 0 || cand === null) { // un casillero a mano y que no esté hacia él
          candT = 40; let mv = 1e9; cand = -1;
          m.casilleros.forEach((o, i) => { const v = llega(o.fx, o.fz)[M.cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5)] * CEL, w = Math.hypot(o.fx - q.x, o.fz - q.z); const p = v + (w < v ? 14 : 0) + (T.seVen(est, q.x, q.z, o.fx, o.fz) ? 7 : 0); if (p < mv) { mv = p; cand = i; } });
        }
        const o = m.casilleros[cand], f = va(o.fx, o.fz);
        if (f < 0.45) { mira(o.x, o.z); e.giro = giro; e.usa = pulso % 2 === 0; return e; }
        e.giro = giro; e.az = -1; e.corre = true; return abre(e);
      }
      cand = null;
      // Los que no se cuidan corren; los cuidadosos paran a oír.
      if (quieto > 0) { quieto -= T.DT; return e; }
      if (r() < T.DT * 0.12 * cuidado) quieto = 1.5;
      let x, z, usa = null;
      // Un compañero encerrado va primero: golpea la puerta y se le oye.
      if (est.varios) {
        const p = est.jug.find(p => p !== j && p.preso && p.vivo && p.presoT > 5);
        if (p && est.mapa.casilleros[p.dentro]) {
          const o = m.casilleros[p.dentro]; if (va(o.fx, o.fz) < 0.5 || j.haz) { mira(o.x, o.z); e.giro = giro; e.usa = j.haz ? true : pulso % 12 > 0; return e; }
          e.giro = giro; e.az = -1; e.corre = j.aire > 0.4 && (q.fuera || q.cerca > 16); return abre(e);
        }
      }
      const L = lider >= 0 && est.jug[lider]; if (L && L.vivo && !L.fuera) {
        const c = M.cerca(libre, Math.floor(L.x / CEL), Math.floor(L.z / CEL), 7); lejos = lejos ? 1 : 0; const lx = (c % N + 0.5) * CEL, lz = ((c / N | 0) + 0.5) * CEL, dd = Math.hypot(L.x - j.x, L.z - j.z);
        if (c >= 0 && (dd > (lejos ? 2.3 : 4) || !T.seVen(est, j.x, j.z, L.x, L.z))) {
          lejos = 1; if (pulso - guiaT > 20 || !guia) { guia = M.distancias(libre, c, 0, guia); guiaT = pulso; } campo.guia = guia;
          const f = vaCampo(guia); e.giro = giro; e.az = -1; e.agacha = !!L.agachado && f < 9; e.corre = f > 8 && j.aire > 0.3; void lx; void lz; return abre(e);
        }
        lejos = 0; giro = L.giro + Math.sin(pulso / 170 + k) * 1.1; e.giro = giro; e.agacha = !!L.agachado; return e;
      }
      const n = notas.find(i => est.sueltos[i] && Math.hypot(m.sueltos[i].x - j.x, m.sueltos[i].z - j.z) < 5);
      const ojo = (x, z) => !ciego || (Math.hypot(x - j.x, z - j.z) < 10 && T.seVen(est, j.x, j.z, x, z));
      m.tableros.forEach((o, i) => { if (ojo(o.fx, o.fz)) visto[i] = 1; });
      { const g = M.GIROS[m.salida.g]; if (ojo(m.salida.x + g[0] * 0.7, m.salida.z + g[1] * 0.7)) visto[3] = 1; }
      const aqui = m.deSala[Math.min(M.NT - 1, Math.floor(j.z / 0.6)) * M.NT + Math.min(M.NT - 1, Math.floor(j.x / 0.6))];
      if (aqui >= 0) fue[aqui] = 1;
      // Sin fusible a mano, primero los archivadores que tenga a la vista.
      const f = [0, 1, 2].filter(i => !est.tab[i] && visto[i] && (est.fus[i] || est.llevan > 0)), urge = est.fus.filter(v => !v).length > est.llevan; let cj = -1, cd = 1e9;
      if (j.haz && j.hazQ === "registra") cj = j.mira ? j.mira.i : -1; else if (urge) m.cajones.forEach((o, i) => { const v = Math.hypot(o.fx - j.x, o.fz - j.z); if (est.caj[i] && v < cd && v < 8 && T.seVen(est, j.x, j.z, o.fx, o.fz)) { cd = v; cj = i; } });
      const listo = est.tab[0] + est.tab[1] + est.tab[2] === 3;
      if (n !== undefined && !j.haz) { x = m.sueltos[n].x; z = m.sueltos[n].z; usa = [x, z]; }
      else if (cj >= 0 && !(j.haz && j.hazQ !== "registra")) { const o = m.cajones[cj]; x = o.fx; z = o.fz; usa = [o.x, o.z]; }
      else if (f.length) {
        const a = M.cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5);
        const i = j.haz ? j.mira.i : f.sort((p, s) => llega(m.tableros[p].fx, m.tableros[p].fz)[a] - llega(m.tableros[s].fx, m.tableros[s].fz)[a])[0];
        x = m.tableros[i].fx; z = m.tableros[i].fz; usa = [m.tableros[i].x, m.tableros[i].z];
      } else if (!listo || !visto[3]) { // a la sala sin conocer más cercana, a veces a otra
        if (sala < 0 || fue[sala]) {
          const a = M.cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5), d = M.distancias(libre, a); let mv = 1e9;
          if (fue.every(v => v)) fue.fill(0);
          m.salas.forEach(o => { if (fue[o.i] || o.c < 0) return; const v = d[o.c] * CEL + r() * 14; if (v < mv) { mv = v; sala = o.i; } });
        }
        const o = m.salas[sala]; x = (o.c % N + 0.5) * CEL; z = ((o.c / N | 0) + 0.5) * CEL;
        if (va(x, z) < 0.5) fue[sala] = 1;
        e.giro = giro; e.az = -1; e.agacha = cuidado > 0.6 && !q.fuera && q.cerca < 9; e.corre = cuidado < 0.2 && j.aire > 0.3;
        return abre(e);
      } else if (est.varios && est.jug.some(p => p.preso)) return e; else { const g = M.GIROS[m.salida.g]; x = m.salida.x + g[0] * 0.7; z = m.salida.z + g[1] * 0.7; usa = [m.salida.x, m.salida.z]; }
      const falta = va(x, z);
      if (falta < 0.5 || j.haz) { mira(usa[0], usa[1]); e.giro = giro; e.usa = j.haz ? true : pulso % 12 > 0; return e; }
      e.giro = giro; e.az = -1;
      e.agacha = cuidado > 0.6 && !q.fuera && q.cerca < 9;
      e.corre = cuidado < 0.2 && j.aire > 0.3;
      return abre(e);
    };
    function abre(e) {
      if (Math.abs(j.x - vx) + Math.abs(j.z - vz) < 0.004) atasco++; else atasco = 0;
      vx = j.x; vz = j.z;
      if (j.mira && j.mira.q === "puerta" && !est.puertas[j.mira.i].ab && pulso % 8 === 0) e.usa = true;
      if (atasco > 25) { e.ax = atasco % 120 < 60 ? 1 : -1; e.az = 0.2; }
      return e;
    }
  };
});
