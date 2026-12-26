/* TRASTIENDA · la red, sin red: arma y lee los paquetes; quién los lleva es
   asunto de la sala (malla.js) o de las pruebas.
   - Cada uno mueve su propio cuerpo y lo cuenta 15 veces por segundo.
   - Lo que hizo (puertas, tableros, cinta…) va numerado y se repite durante
     tres segundos: el canal pierde paquetes y nadie los reenvía.
   - Uno solo dirige al Inquilino y decide a quién atrapa: `rol "dirige"`.
     Si se calla, lo releva el de menor número que siga hablando, con el
     Inquilino donde iba. `ep` crece en cada relevo: manda el más alto. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./motor.js"), require("./hotel.js"));
  else raiz.TrastiendaRed = fabrica(raiz.TrastiendaMotor, raiz.TrastiendaHotel);
})(typeof self !== "undefined" ? self : this, function (Motor, Hotel) {
  "use strict";
  const MIOS = new Set(["puerta", "nota", "pila", "cinta", "corte", "entra", "sale", "jadeo", "ahogo", "toca", "agarra", "rescata", "escapa", "linterna", "lata", "lanza", "registra", "fusible", "contesta", "tapa", "pista", "descuelga", "muestra", "llama", "hace"]);
  const SUYOS = new Set(["atrapa", "preso", "muere", "ve", "oyo", "llamado", "demas", "visto", "portazo", "golpe", "perdio", "escucha", "desiste", "asoma", "puerta", "deslumbra", "golpea", "suceso", "apaga", "prende", "embobado", "tentado", "debajo", "sacude", "infla", "aburrido", "cede", "musica", "para", "marcha", "deshace", "espera", "cantan", "sopla", "senala", "desfila", "revienta", "sospecha", "puertaF", "salen", "pasa"]);
  const VIVE = 3, CALLA = 2.2, SEFUE = 45, d2 = v => Math.round(v * 100) / 100, d3 = v => Math.round(v * 1000) / 1000;

  return function red(est, marca, lugar) { // `marca`: cambia si recargas la página, y con ella la cuenta de lo que hiciste. `lugar`: qué partida y qué nivel; lo que llega de otro (alguien que todavía carga, o que sigue en la antesala) no cuenta
    lugar = lugar || "";
    marca = marca || 0;
    const n = est.jug.length, yo = est.yo, oido = est.jug.map(() => -1), marcas = est.jug.map(() => null), ult = est.jug.map(() => 0), cola = [], par = est.jug.map(() => null);
    let id = 0, ep = 0, jefe = 0, reloj = 0, llego = false;
    est.jug.forEach((j, k) => { j.ajeno = k !== yo; j.red = null; });
    est.rol = yo === 0 ? "dirige" : "sigue";

    // Después de cada paso: guarda lo mío (y lo de él, si dirijo) para contarlo.
    function anota() {
      reloj += Motor.DT;
      // En la antesala, de quien no se sabe hace 25 s (cerró la pestaña sin avisar) no se espera que abra: puede otro.
      if (est.sala) for (let k = 0; k < n; k++) est.jug[k].mudo = k !== yo && reloj - ult[k] > 25;
      for (const e of est.ev) {
        const t = e[0]; let va = false; if (t === "rescata" && est.jug[e[2]]) est.jug[e[2]].salvo = reloj;
        if (MIOS.has(t)) va = t === "puerta" ? e[3] === yo || (e[3] < 0 && est.rol === "dirige") : e[1] === yo;
        else if (SUYOS.has(t)) va = est.rol === "dirige";
        if (va) cola.push([++id, reloj, e.slice()]);
      }
      while (cola.length && reloj - cola[0][1] > VIVE) cola.shift();
      for (let k = 0; k < n; k++) if (k !== yo && reloj - ult[k] > SEFUE && !est.jug[k].ido) falta(k); // no se sabe nada de esa persona: puede volver
      if (est.rol !== "dirige" && reloj - ult[jefe] > CALLA && !est.fin) { // el que dirigía se calló
        let m = yo; for (let k = 0; k < n; k++) if (k !== jefe && k !== yo && reloj - ult[k] < 1 && ult[k] && k < m) m = k;
        if (m === yo) releva();
      }
    }
    function releva() {
      ep++; jefe = yo; est.rol = "dirige"; const q = est.inq; q.campoC = -2; q.meta = -1; if (q.est === "atrapa" || q.est === "asoma" || !q.red) { q.est = "lejos"; q.fuera = true; est.dir.calma = 15; } q.t = 0; q.red = null; est.dir.calma = Math.max(est.dir.calma, 6);
      est.jug.forEach((j, k) => { if (j.espera || (j.caido > 0 && j.vidas <= 0 && !j.ajeno)) { j.espera = 0; j.caido = 0; Motor.despierta(est, j, k); } });
      for (const e of est.ev) if (e[0] === "preso" || e[0] === "muere" || e[0] === "pasa") cola.push([++id, reloj, e.slice()]);
    }

    function sale() {
      const j = est.jug[yo], q = est.inq;
      const o = { k: yo, s: marca, l: lugar, ep, je: jefe, p: [d2(j.x), d2(j.z), d3(j.giro), d2(j.alza), j.modo, (j.agachado ? 1 : 0) | (j.linterna ? 2 : 0) | (j.aguanta ? 4 : 0), j.dentro, d2(j.haz), d2(j.vx), d2(j.vz)], e: cola.map(c => [c[0], ...c[2].map(v => typeof v === "number" ? d3(v) : v)]) };
      // el estado entero, por si a alguien se le perdió algo más de tres segundos
      if (est.fue) o.f = Motor.Fuego.cuenta(est); // túneles: dónde está la llama y cómo va
      o.w = [est.fue ? "" : est.tab.join(""), est.sueltos.join(""), est.jug[yo].fuera ? 1 : 0, est.jug[yo].notas.length, est.caj.join(""), est.fus.join("")];
      if (est.hotel) o.w[6] = Hotel.cuenta(est, j);
      if (est.sala) { o.h = est.hastas[yo]; return o; }
      if (est.rol === "dirige") o.m = { i: [d2(q.x), d2(q.z), d3(q.giro), q.est, d2(q.t), q.fuera ? 1 : 0, q.quien || 0, d2((q.x - (q.ax === undefined ? q.x : q.ax)) / Math.max(0.001, reloj - (q.at || 0))), d2((q.z - (q.az === undefined ? q.z : q.az)) / Math.max(0.001, reloj - (q.at || 0))), d2(q.ve || 0)], v: est.jug.map(p => [p.vidas, p.vivo ? 1 : p.falta ? 2 : 0, p.preso ? p.dentro : p.falta ? p.falta.dentro : -1, p.fuera ? 1 : 0]), pu: est.puertas.map(p => p.ab).join(""), c: d2(est.dir.calma), t: d2(est.t), x: Motor.propio(est) ? Motor.propio(est).estado(est) : undefined };
      if (est.rol === "dirige" && est.fila) o.m.f = Motor.Fila.cuenta(est);
      if (est.rol === "dirige") { q.ax = q.x; q.az = q.z; q.at = reloj; }
      return o;
    }

    const num = v => typeof v === "number" && isFinite(v);
    // Un paquete de otro. Lo que hizo queda en est.ev para que se vea y se oiga.
    function entra(k, o) {
      if (!(k >= 0 && k < n) || k === yo || !o || (o.l || "") !== lugar || !Array.isArray(o.p) || !o.p.every(num)) return;
      const j = est.jug[k], p = o.p; if (est.sala && num(o.h)) est.hastas[k] = o.h; ult[k] = reloj; par[k] = o; llego = true; if (o.s !== marcas[k]) { marcas[k] = o.s; oido[k] = -1; } if (j.falta) vuelve(k);
      if (num(o.ep) && (o.ep > ep || (o.ep === ep && o.m && k < jefe))) { ep = o.ep; jefe = num(o.je) && o.je < n ? o.je : k; est.rol = jefe === yo ? "dirige" : "sigue"; if (est.rol === "sigue") ult[jefe] = Math.max(ult[jefe], reloj - 1); }
      if (!j.preso && !(j.caido > 0) && j.vivo) { j.red = { x: p[0], z: p[1], giro: p[2], alza: p[3], vx: p[8] || 0, vz: p[9] || 0, t: est.t }; j.modo = p[4] | 0; j.agachado = !!(p[5] & 1); j.linterna = p[5] & 2 ? 1 : 0; j.aguanta = p[5] & 4 ? 1 : 0; if (j.tras > 0) { /* entrando o saliendo: lo cuenta el suceso */ } else if (p[6] < 0 && j.dentro >= 0 && !j.preso) j.dentro = -1; else if (p[6] >= 0 && p[6] < est.mapa.casilleros.length) j.dentro = p[6] | 0; j.haz = p[7] || 0; }
      for (const c of Array.isArray(o.e) ? o.e : []) {
        if (!Array.isArray(c) || !num(c[0]) || c[0] <= oido[k]) continue; oido[k] = c[0]; const e = c.slice(1), t = e[0];
        const deEl = SUYOS.has(t) && k === jefe && (t !== "puerta" || e[3] < 0), deK = MIOS.has(t) && (t === "puerta" ? e[3] === k : e[1] === k);
        if ((deEl || deK) && Motor.aplica(est, e)) { if (t === "rescata") est.jug[e[2]].salvo = reloj; nuevos.push(e); }
      }
      if (Array.isArray(o.w)) { const [tb, su, fu, , cj, fs] = o.w; if (cj && cj.length === est.caj.length) for (let i = 0; i < cj.length; i++) if (cj[i] === "0" && est.caj[i]) { Motor.aplica(est, ["registra", k, i]); } if (fs && fs.length === 3) for (let i = 0; i < 3; i++) if (fs[i] === "1" && !est.fus[i]) Motor.aplica(est, ["fusible", k, i]); for (let i = 0; i < 3; i++) if (tb && tb[i] === "1" && !est.tab[i]) { est.tab[i] = est.baja[i] = 1; nuevos.push(["corte", k, i]); } if (su && su.length === est.sueltos.length) for (let i = 0; i < su.length; i++) if (su[i] === "0") est.sueltos[i] = 0; if (fu && !j.fuera) { j.fuera = true; est.abre = 1; } }
      if (est.fue && o.f) Motor.Fuego.recibe(est, k, o.f, nuevos);
      if (est.hotel && Array.isArray(o.w)) nuevos.push(...Hotel.lee(est, k, o.w[6], Motor.H));
      if (o.m && k === jefe && est.rol === "sigue" && Array.isArray(o.m.i)) {
        const q = est.inq, i = o.m.i; q.red = { x: i[0], z: i[1], giro: i[2], vx: i[7] || 0, vz: i[8] || 0, t: est.t }; if (q.est !== i[3]) { q.est = String(i[3]); q.t = i[4]; } q.fuera = !!i[5]; q.quien = i[6] | 0; if (est.nivel === 5) q.ve = +i[9] || 0; // cuánto tiene inflado el globo
        if (est.fila && o.m.f) Motor.Fila.recibe(est, o.m.f);
        if (o.m.x && Motor.propio(est)) Motor.propio(est).lee(est, o.m.x);
        est.dir.calma = o.m.c || 0; if (num(o.m.t) && Math.abs(o.m.t - est.t - (est.desfase || 0)) > 0.4) est.desfase = o.m.t - est.t;
        (o.m.v || []).forEach((v, a) => { const h = est.jug[a]; if (!h || !Array.isArray(v)) return; if (v[0] < h.vidas && !(h.caido > 0)) h.vidas = v[0]; if (!v[1] && h.vivo) { Motor.aplica(est, ["muere", a]); nuevos.push(["muere", a]); } if (v[2] >= 0 && !h.preso && h.vivo && !(h.caido > 0) && reloj - (h.salvo || -9) > 1.5) { Motor.aplica(est, ["preso", a, v[2]]); nuevos.push(["preso", a, v[2]]); } if (v[2] < 0 && h.preso && h.presoT > 1.5) { Motor.aplica(est, ["rescata", k, a]); nuevos.push(["rescata", k, a]); } });
        if (o.m.pu && o.m.pu.length === est.puertas.length) est.puertas.forEach((u, a) => { if (est.t - (u.cuando || -9) > 1.5) u.ab = o.m.pu[a] === "1" ? 1 : 0; });
      }
    }
    const nuevos = [];
    /* Callar 45 s (una llamada en el celular, otra pestaña, una carga lenta) te saca de la cuenta, para que los
       demás no esperen a nadie; pero al primer paquete vuelves como estabas. Antes te daban por muerto y al volver morías. */
    function falta(k) { const j = est.jug[k], v = j.vivo && !j.fuera && { dentro: j.preso ? j.dentro : -1, presoT: j.presoT }; va(k); if (v) j.falta = v; }
    function vuelve(k) { const j = est.jug[k], f = j.falta; j.falta = null; j.vivo = true; j.ido = false; j.dentro = -1; if (f.dentro >= 0) { Motor.aplica(est, ["preso", k, f.dentro]); j.presoT = f.presoT; } }
    // Se fue de verdad: dejó la sala.
    function va(k) { const j = est.jug[k]; if (j && k !== yo) j.falta = null; if (j && k !== yo && j.vivo && !j.fuera) { j.vivo = false; j.caido = 0; j.preso = 0; j.ido = true; } if (k === jefe && est.rol !== "dirige") ult[k] = -99; }
    return {
      anota, sale, entra, get dirige() { return est.rol === "dirige"; }, get jefe() { return jefe; }, get oyo() { return llego; },
      callado: k => k !== yo && reloj - ult[k] > 4,
      // Va justo después de paso(): suma lo ajeno a los sucesos de este paso.
      recoge() { for (const e of nuevos) { if (e[0] === "rescata" && est.jug[e[2]]) est.jug[e[2]].salvo = reloj; est.ev.push(e); } nuevos.length = 0; },
      // Alguien se fue de la partida: deja de contar.
      va,
    };
  };
});
