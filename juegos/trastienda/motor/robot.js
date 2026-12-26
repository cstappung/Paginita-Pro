/* Un jugador de mentira, para las pruebas: baja los tres tableros y se va.
   `cuidado` 0..1: cuánto se agacha, se detiene a oír y se esconde. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./mapa.js"), require("./motor.js"), require("./hotel.js"));
  else raiz.TrastiendaRobot = fabrica(raiz.TrastiendaMapa, raiz.TrastiendaMotor, raiz.TrastiendaHotel);
})(typeof self !== "undefined" ? self : this, function (M, T, Hotel) {
  "use strict";
  const { CEL, N } = M;
  // `ciego`: no sabe dónde está nada; recorre salas y sigue lo que alcanza a ver.
  // `lider`: número de la persona a la que acompaña (en vez de jugar por su cuenta).
  // Como compañero habla en susurros (`e.di` → suceso "dice"), avisa antes de que te cacen, registra archivadores y obedece «espera» y «sígueme».
  const FRASES = { hola: 1, oye: 3, detras: 2, ahi: 1, corre: 1, archivador: 2, fusible: 1, pila: 1, lata: 1, gracias: 2, saca: 2, tablero: 1, corte: 1, salida: 1, espera: 1, sigue: 1, sefue: 1,
    oyeT: 2, apagaT: 2, archivadorT: 2, fusibleT: 1, lataT: 1, tableroT: 1, corteT: 1, salidaT: 1, oyeP: 2, debajoP: 2, correP: 1, archivadorP: 2, fusibleP: 1, lataP: 1, tableroP: 1, corteP: 1,
    oyeH: 2, correH: 1, archivadorH: 2, libroH: 1, pistaH: 2, retratoH: 1, libreH: 1, noeraH: 1, lataH: 1, corteH: 1, salidaH: 1, oyeF: 2, ahiF: 1, correF: 1, sefueF: 1, archivadorF: 2, lataF: 1, corteF: 1, salidaF: 1 }; // con T, solo en los túneles; P, piscinas; H, hotel; F, fiesta
  const robot = function (est, k, cuidado, ciego, lider) {
    const j = est.jug[k], m = est.mapa, todo = M.camina(m.s, m.muebles, 2), libre = todo.slice(), r = M.azar(est.semilla + 77 + k);
    // Piscinas: las rejas que siguen arriba y el hoyo de la honda no se cruzan. Cambian con el agua, y con ellas los caminos.
    let campo = {}, paso3 = ""; const P3 = T.Piscinas, mide3 = () => { const v = est.nada + est.rejas.map(q => q.ab).join(""); if (v === paso3) return; paso3 = v; campo = {}; for (let c = 0; c < N * N; c++) libre[c] = todo[c] && !P3.tapado(est, c) ? 1 : 0; m.rejas.forEach((o, i) => { if (est.rejas[i].ab) return; const [a, b, x, z] = P3.cajaReja(o); for (let q = Math.floor(b / CEL) - 1; q <= Math.floor(z / CEL) + 1; q++) for (let p = Math.floor(a / CEL) - 1; p <= Math.floor(x / CEL) + 1; p++) libre[q * N + p] = 0; }); };
    let giro = j.giro, alza = 0, huye = 0, quieto = 0, dentroT = 0, pulso = 0, atasco = 0, vx = 0, vz = 0, notas = m.sueltos.map((o, i) => i).filter(i => m.sueltos[i].t === "nota"), cand = null, candT = 0;
    const visto = [0, 0, 0, 0], tapon = [], fue = m.salas.map(q => q.c < 0 ? 1 : 0); let sala = -1;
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
    /* --- lo que nota y dice --- */
    const voz = { ult: -99, por: {}, va: null, cola: [], n: {} }; let apunta = null, cj2 = -1, cjT = 0, quietoL = 0, dt = 99, veo = false; const jefe = lider >= 0 ? est.jug[lider] : null;
    const propio = ["", "", "T", "P", "H", "F"][est.nivel || 1], di = (id0, cada, hueco) => { const id = FRASES[id0 + propio] ? id0 + propio : id0; if (!FRASES[id]) return false; if (est.t - voz.ult < hueco || est.t - (voz.por[id] === undefined ? -999 : voz.por[id]) < cada) return false; const i = voz.n[id] = (voz.n[id] === undefined ? -1 : voz.n[id]) + 1; voz.va = id + i % FRASES[id]; voz.ult = voz.por[id] = est.t; return true; };
    function atento() {
      const q = est.inq; if (!j.vivo || j.fuera || j.caido) return; if (lider < 0 || !jefe) return;
      for (const v of est.ev) switch (v[0]) { // est.ev trae todavía lo del paso anterior
        case "ve": di("corre", 6, 0.8); apunta = null; break;
        case "rescata": if (v[1] === k) voz.cola.push([est.t + 0.5, "saca"]); else if (v[2] === k) voz.cola.push([est.t + 1.4, "gracias"]); break;
        case "sopla": case "rebalsa": case "corte": voz.cola.push([est.t + 1.6, "corte"]); break;
        case "pista": voz.cola.push([est.t + (v[2] ? 2.2 : 3), v[2] ? "pista" : "libro"]); break;
        case "descuelga": if (v[1] === lider && v[3] < 0) voz.cola.push([est.t + 0.9, "retrato"]); break;
        case "muestra": voz.cola.push([est.t + (v[3] ? 1.6 : 0.3), v[3] ? "libre" : "noera"]); break;
        case "apaga": if (dt < 24) di("apaga", 12, 1); break;
        case "debajo": if (di("debajo", 10, 0.6)) apunta = null; break;
        case "perdio": voz.cola.push([est.t + 3, "sefue"]); break;
        case "registra": if (v[1] === k && v[3] && !(est.fila && v[3] === "fusible") && v[3] !== "pista") voz.cola.push([est.t + 0.3, v[3]]); break;
        case "orden": if (v[1] === lider) { voz.cola.push([est.t + 0.25, v[2] ? "espera" : "sigue"]); cj2 = -1; } break;
        case "demas": case "oyo": if (dt < 18) { if (di("oye", 18, 4)) apunta = { x: q.x, z: q.z, t: est.t + 2.4 }; } break;
        case "suceso": if (v[1] === "puertas" || v[1] === "apagon") di("oye", 14, 3); break;
      }
      for (let i = 0; i < voz.cola.length; i++) if (voz.cola[i][0] <= est.t) { const id = voz.cola.splice(i--, 1)[0][1]; if (!(id === "sefue" && !q.fuera && dt < 12)) di(id, id === "espera" || id === "sigue" ? 0 : 2, id === "sefue" ? 3 : 0.7); }
      if (pulso % 6) return;
      dt = q.fuera ? 99 : T.camino(est, j); const d = Math.hypot(q.x - j.x, q.z - j.z); veo = !q.fuera && d < 15 && j.dentro < 0 && T.seVen(est, j.x, j.z, q.x, q.z);
      if (est.t > 4) di("hola", 9999, 1);
      // Lo oye o lo ve venir: lo dice una vez y apunta la luz hacia allá.
      if (!q.fuera && q.est !== "persigue" && q.est !== "atrapa" && (veo || (dt < 13 && q.anda > 0.3))) {
        const g = (Math.sin(jefe.giro) * (jefe.x - q.x) + Math.cos(jefe.giro) * (jefe.z - q.z)) / (Math.hypot(jefe.x - q.x, jefe.z - q.z) || 1); // 1: lo tienes al frente
        if (di(g < -0.3 && (veo || dt < 8) ? "detras" : g > 0.6 && veo ? "ahi" : "oye", 20, 7)) apunta = { x: q.x, z: q.z, t: est.t + 2.4 };
      }
      if (q.fuera || dt > 16) {
        const T3 = est.tab[0] + est.tab[1] + est.tab[2], a = est.hotel ? -1 : m.tableros.findIndex((o, i) => !est.fila && !est.tab[i] && est.fus[i] && Math.hypot(o.fx - j.x, o.fz - j.z) < 7 && T.seVen(est, j.x, j.z, o.fx, o.fz)); if (a >= 0) di("tablero", 70, 8);
        if (est.nivel === 3 ? est.nada : T3 === 3) { const G = M.GIROS[m.salida.g], x = m.salida.x + G[0] * 0.7, z = m.salida.z + G[1] * 0.7; if (Math.hypot(x - j.x, z - j.z) < 11 && T.seVen(est, j.x, j.z, x, z)) di("salida", 60, 4); }
      }
    }
    /* --- túneles y piscinas: cuándo se da cuenta y qué hace --- */
    const malos = {}; let terco = 0; // lo que no consigue alcanzar desde donde se para: a los 4 s lo deja
    let fijo = -1, papel = -1, nota = 0, sombra = -1, sombraT = 0, tieso = 0;
    // Túneles: ve la lámpara (o que se apagó) y se sale del camino a oscuras.
    function aOscuras(e, q, d) {
      const amaga = !q.fuera && (q.est === "acecha" || (d < 21 && q.est !== "lejos" && T.seVen(est, j.x, j.z, q.x, q.z))); nota = Math.max(0, Math.min(1, nota + (amaga ? T.DT * (0.45 + cuidado * 1.6) : -T.DT * 0.25)));
      if (nota < 0.8 && !(sombraT > est.t)) return null;
      if (nota >= 0.8 && sombraT < est.t) sombra = -1; if (nota >= 0.8) sombraT = est.t + 3;
      if (j.linterna && !e.linterna) e.linterna = !j.linA;
      if (q.est !== "acecha" && d < 6 && !q.fuera && sombra >= 0 && T.seVen(est, j.x, j.z, q.x, q.z) && pulso % 40 === 0) sombra = -1; // viene para acá: otro rincón
      if (sombra < 0) { // el rincón más cercano que no se vea desde donde está él
        const a = M.cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5), D = M.distancias(libre, a); let mv = 1e9;
        for (let n = 0; n < 160; n++) { const c = (r() * N * N) | 0; if (!libre[c] || D[c] < 0 || D[c] * CEL > 14 || D[c] * CEL < 3) continue; const x = (c % N + 0.5) * CEL, z = ((c / N | 0) + 0.5) * CEL; if (T.seVen(est, q.x, q.z, x, z)) continue; const v = D[c] * CEL - 0.8 * Math.hypot(x - q.x, z - q.z); if (v < mv) { mv = v; sombra = c; } }
        if (sombra < 0) return null;
      }
      if (va((sombra % N + 0.5) * CEL, ((sombra / N | 0) + 0.5) * CEL) > 0.4) { e.giro = giro; e.az = -1; return abre(e); }
      return e;
    }
    // Piscinas: si lo siente cerca y está en el agua, se queda inmóvil hasta que se va.
    function quietud(e, q, d) {
      const ve = !q.fuera && d < 12 && q.est !== "lejos"; nota = Math.max(0, Math.min(1, nota + (ve ? T.DT * (0.35 + cuidado * 1.7) : -T.DT * 0.5)));
      if (nota < 0.8 || !(j.hasta > 0.02) || d > (cuidado > 0.4 ? 9 : 6)) { tieso = 0; return null; }
      tieso += T.DT; if (q.est === "persigue" && d < 1.6 && q.pierde < 0.4) return null; return tieso > 26 ? null : e;
    }
    // Hotel: lo oye detrás (la campanilla) o se lo topa, y le sostiene la mirada. El descuidado se cansa antes.
    let vig = 0, vigT = 0, vigR = 0.6;
    function vigila(e, q, d) {
      const suena = q.est === "persigue" && q.quien === k, topa = !q.fuera && q.est !== "lejos" && d < 11 && T.seVen(est, j.x, j.z, q.x, q.z) && Math.cos(Math.atan2(j.x - q.x, j.z - q.z) - j.giro) > 0.55;
      if (q.fuera || q.bobo > 0 || est.hotel.libre) { vig = 0; vigT = 0; return null; }
      if (vig <= 0) { vigT = suena || topa || vigT < 0 ? vigT + T.DT : 0; if (suena && vigT < 0) vigT = 0; if (vigT < vigR) return null; vigT = 0; vigR = 0.35 + r() * 0.5 + (1 - cuidado) * r() * 1.5; vig = lider >= 0 ? 1.3 : 1.2 + cuidado * 8; }
      vig -= T.DT; if (vig <= 0) { vigT = -1.2; return null; }
      if (!T.seVen(est, j.x, j.z, q.x, q.z)) { vig = Math.min(vig, 0.6); }
      const algo = !(lider >= 0) && est.hotel.pis[0] && (j.cua >= 0 || !est.hotel.pis[4]) && q.est !== "persigue"; // le falta verlo de cerca, o trae su retrato: se acerca
      if (algo && T.seVen(est, j.x, j.z, q.x, q.z)) { mira(q.x, q.z); e.giro = giro; vig = Math.max(vig, 0.4); e.linterna = !j.linterna && !j.linA && pulso % 20 === 0; if (d > 2.6) e.az = -1; else e.usa = !!j.mira && !!Hotel.DURA[j.mira.q]; return abre(e); }
      mira(q.x, q.z); e.giro = giro; e.linterna = !j.linterna && !j.linA && pulso % 20 === 0; if (d < 2.2 && cuidado > 0.4) e.az = 0.8; return e;
    }
    // Fiesta: en cuanto lo nota baja la vista y sigue de memoria, mirando el piso.
    let baja = 0, bajaT = 0;
    function esquiva(e, q, d) {
      const ve = !q.fuera && q.est !== "lejos" && d < 17 && T.seVen(est, j.x, j.z, q.x, q.z) && Math.cos(Math.atan2(j.x - q.x, j.z - q.z) - j.giro) > 0.6;
      if (baja > 0) baja -= T.DT; else { bajaT = ve ? bajaT + T.DT : 0; if (bajaT > 0.3 + (1 - cuidado) * 1.7) { bajaT = 0; baja = 1 + cuidado * 3; } }
      if (baja > 0) e.alza = -1.25;
    }
    // Fiesta, con la careta puesta: a la fila, y a hacer lo que hagan ellos. El descuidado tarda más en darse cuenta.
    let hace = "anda", rea = 0, vio = "anda";
    function imita(e, q) {
      const f = est.fila; if (!f || !(est.llevan > 0) || q.est === "persigue" || f.modo === "mira") return null;
      const s = f.sit[j.filaS || 0], d = Math.hypot(s.x - j.x, s.z - j.z), L = lider >= 0 && est.jug[lider]; if (L && !(L.fila >= 0) && !L.fuera && !(j.fila >= 0 && f.modo !== "espera")) return null;
      if (ciego && f.modo !== "sale" && d > 15 && !(d < 24 && T.seVen(est, j.x, j.z, s.x, s.z))) return null; if (f.modo === "sale" && !(j.fila >= 0) && !(d < 20)) return null;
      const ya = f.modo === "marcha" ? f.v > 0.2 ? "anda" : f.fase : "anda"; if (ya !== vio) { vio = ya; rea = 0.16 + r() * 0.22 + (1 - cuidado) * r() * 0.75; } if (rea > 0) rea -= T.DT; else hace = vio;
      e.linterna = !!j.linterna && !j.linA; const para = hace === "quieto" || hace === "agacha";
      if (para && d < 4) { e.agacha = hace === "agacha"; e.giro = giro; if (!q.fuera && Math.hypot(q.x - j.x, q.z - j.z) < 5) e.alza = cuidado > 0.3 ? -1.25 : e.alza; return e; }
      if (f.modo === "sale" && d < 2.5 && f.v > 0) { const o = m.salida; if (Math.hypot(o.x - j.x, o.z - j.z) < 1.6) { mira(o.x, o.z); e.giro = giro; e.az = -1; return e; } }
      if (d < 0.22) { e.giro = giro; return e; }
      if (d < 3 && T.seVen(est, j.x, j.z, s.x, s.z)) mira(s.x, s.z); else va(s.x, s.z); e.giro = giro; e.az = -1; return abre(e);
    }
    /* Hotel: sigue el rastro del libro a las maletas, y cuando cree saber quién es descuelga el retrato, vuelve
       al mesón y toca el timbre. El descuidado se la juega con dos posibles. Devuelve a dónde ir y qué usar. */
    let apuesta = -1;
    function investiga() {
      const h = est.hotel, H = m.hotel, p = h.pis, L = H.libro, van = Hotel.quedan(est), timbro = h.llama || -99, meson = { x: L.fx, z: L.fz, usa: [L.x, L.z] };
      if (!p[0]) return meson; if (j.cua >= 0) { if (van.includes(j.cua)) return est.t - timbro > 25 ? { ...meson, timbre: 1 } : { espera: 1 }; }
      if (van.length <= (cuidado > 0.4 ? 1 : 2)) { if (!van.includes(apuesta)) apuesta = van[(r() * van.length) | 0]; const o = H.cuadros[apuesta]; if (!Hotel.enMano(est, apuesta)) return { x: o.fx, z: o.fz, usa: [o.x, o.z] }; return { espera: 1 }; }
      for (const k of [3, 1, 2]) if (!p[k] && Hotel.sabe(est, k)) { const o = k === 3 ? m.casilleros[H.cas] : m.cajones[H.maletas[k - 1]]; return { x: o.fx, z: o.fz, usa: [o.x, o.z] }; }
      return est.t - timbro > 25 ? { ...meson, timbre: 1 } : { espera: 1 }; // falta mirarlo a él: que venga
    }
    const piensa = function () {
      const q = est.inq, e = { ax: 0, az: 0, giro, alza, agacha: false, corre: false, usa: false, aguanta: false, linterna: false };
      if (j.caido || !j.vivo || j.espera || j.fuera) { huye = 0; cand = null; return e; }
      if (j.preso) { pulso++; e.usa = pulso % 150 < 3; return e; }
      if (est.nivel === 3) mide3();
      const caza = q.est === "persigue", d = Math.hypot(q.x - j.x, q.z - j.z);
      pulso++;
      if (j.tras > 0) return e;
      // Con él cerca, el compañero apaga la luz en cuanto deja de apuntar.
      const oscuro = T.claridad(est, j.x, j.z) < 0.12 && !(lider >= 0 && !(apunta && apunta.t > est.t) && !q.fuera && dt < 9);
      const Fu = T.Fuego, carga = est.fue && Fu.lleva(est, k), viva = carga && !!est.fue.l; if (viva) tapa(e, Fu, caza);
      else if (!(est.nivel === 2 && (nota > 0.5 || sombraT > est.t)) && !!j.linterna !== (oscuro && !caza && j.dentro < 0) && pulso % 30 === 0) e.linterna = true;
      if (j.dentro >= 0) {
        dentroT += T.DT; e.aguanta = d < 4.5 && j.aliento > 0.05; e.linterna = false;
        if (dentroT > 9 && (d > 9 || q.fuera) || dentroT > 45) { e.usa = pulso % 2 === 0; }
        return e;
      }
      dentroT = 0;
      if (est.nivel === 4) { const v = vigila(e, q, d); if (v) return v; } if (est.nivel === 5) esquiva(e, q, d);
      if ((est.nivel === 2 || est.nivel === 3) && !(j.haz > 0 && !caza)) { if (est.nivel === 2) { if (!caza || (cuidado > 0.3 && d < 9)) { if (caza) { nota = 1; } const v = aOscuras(e, q, d); if (v) { v.corre = caza && v.az < 0; return v; } } } else { const v = quietud(e, q, d); if (v) { if (jefe) j.da = lider; return v; } } }
      if ((caza && cuidado > 0.15 && est.nivel !== 4) || (lider >= 0 && jefe.dentro >= 0 && !jefe.preso && !q.fuera && dt < 11)) { // te cazan, o el jefe ya se escondió
        if (candT-- <= 0 || cand === null) { // un casillero a mano y que no esté hacia él
          candT = 40; let mv = 1e9; cand = -1;
          m.casilleros.forEach((o, i) => { if (est.jug.some(p => p !== j && (p.dentro === i || p.tras > 0 && p.trasQ > 0 && p.trasI === i))) return; const v = llega(o.fx, o.fz)[M.cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5)] * CEL, w = Math.hypot(o.fx - q.x, o.fz - q.z); const p = v + (w < v ? 14 : 0) + (T.seVen(est, q.x, q.z, o.fx, o.fz) ? 7 : 0); if (p < mv) { mv = p; cand = i; } });
        }
        const o = m.casilleros[cand], f = o ? va(o.fx, o.fz) : 0;
        if (o) {
        if (f < 0.45) { mira(o.x, o.z); e.giro = giro; e.usa = pulso % 2 === 0; return e; }
        e.giro = giro; e.az = -1; e.corre = caza; e.suave = !caza; return abre(e);
        } // sin escondite a la vista sigue con lo suyo
      }
      cand = null; if (est.fila) { const v = imita(e, q); if (v) return v; }
      // Los que no se cuidan corren; los cuidadosos paran a oír.
      if (quieto > 0) { quieto -= T.DT; return e; }
      if (r() < T.DT * 0.12 * cuidado) quieto = 1.5;
      let x, z, usa = null;
      // Un compañero encerrado va primero: golpea la puerta y se le oye.
      if (est.varios) {
        const p = est.jug.find(p => p !== j && p.preso && p.vivo && p.presoT > 5);
        if (p && est.mapa.casilleros[p.dentro]) {
          const o = m.casilleros[p.dentro]; if (va(o.fx, o.fz) < 0.5 || j.haz) { mira(o.x, o.z); e.giro = giro; e.usa = j.haz ? true : pulso % 12 > 0; return e; }
          e.giro = giro; e.az = -1; e.suave = lider >= 0; e.corre = j.aire > 0.4 && (q.fuera || q.cerca > 16); return abre(e);
        }
      }
      const L = lider >= 0 && est.jug[lider]; if (L && L.vivo && !L.fuera) {
        j.da = lider; e.suave = true; quietoL = L.modo || L.haz > 0 ? 0 : quietoL + T.DT; const riesgo = !q.fuera && (dt < 12 || q.est === "investiga" || q.est === "busca");
        const sena = () => { if (apunta && apunta.t > est.t) giro = Math.atan2(j.x - apunta.x, j.z - apunta.z); else giro = L.giro + Math.sin(pulso / 170 + k) * 1.1; e.giro = giro; };
        if (L.orden) { sena(); e.agacha = true; return e; } // «espera aquí»
        // Los archivadores que le quedan a mano, si no hay peligro y tú sigues cerca. Mientras escuchas quieto, no hace ruido.
        if (cj2 >= 0 && (!est.caj[cj2] || riesgo || Math.hypot(m.cajones[cj2].fx - L.x, m.cajones[cj2].fz - L.z) > 13 || est.t > cjT)) cj2 = -1;
        if (cj2 < 0 && !riesgo && est.t > cjT && pulso % 20 === 0 && (quietoL < 0.3 || quietoL > 3)) {
          const a = M.cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5); let mv = 7;
          m.cajones.forEach((o, i) => { if (est.nivel === 3 /* los tapones los sacas tú: rebalsa todo */ || !est.caj[i] || Math.hypot(o.fx - j.x, o.fz - j.z) > 6 || Math.hypot(o.fx - L.x, o.fz - L.z) > 9 || est.jug.some(p => p !== j && p.haz > 0 && p.hazQ === "registra" && p.mira && p.mira.i === i)) return; const v = llega(o.fx, o.fz)[a] * CEL; if (v >= 0 && v < mv) { mv = v; cj2 = i; } });
          if (cj2 >= 0) { cjT = est.t + 9; di("archivador", 25, 5); }
        }
        if (cj2 >= 0) { const o = m.cajones[cj2]; if (va(o.fx, o.fz) < 0.5 || j.haz) { mira(o.x, o.z); e.giro = giro; e.usa = j.haz ? true : pulso % 12 > 0; if (!j.haz && est.t > cjT - 1) cj2 = -1; return e; } e.giro = giro; e.az = -1; return abre(e); }
        const c = M.cerca(libre, Math.floor(L.x / CEL), Math.floor(L.z / CEL), 7), dd = Math.hypot(L.x - j.x, L.z - j.z), nosVemos = T.seVen(est, j.x, j.z, L.x, L.z);
        if (c >= 0 && !(quietoL > 0.2 && dd < 6.5 && nosVemos) && (dd > (lejos ? 2.3 : 4) || !nosVemos)) {
          lejos = 1; if (pulso - guiaT > 20 || !guia) { guia = M.distancias(libre, c, 0, guia); guiaT = pulso; } campo.guia = guia;
          const f = vaCampo(guia); e.giro = giro; e.az = -1; e.agacha = !!L.agachado && f < 9; e.corre = (f > 8 || (L.modo === 3 && f > 5)) && j.aire > 0.3; return abre(e);
        }
        lejos = 0; sena(); e.agacha = !!L.agachado || L.dentro >= 0; return e;
      }
      j.da = -1; if (L && L.fuera) visto[3] = 1; // te vio salir
      const n = est.nivel > 1 && papel >= 0 && est.sueltos[papel] ? papel : notas.find(i => est.sueltos[i] && Math.hypot(m.sueltos[i].x - j.x, m.sueltos[i].z - j.z) < 5 && (est.nivel < 2 || T.seVen(est, j.x, j.z, m.sueltos[i].x, m.sueltos[i].z))); papel = n === undefined ? -1 : n;
      const ojo = (x, z) => !ciego || (Math.hypot(x - j.x, z - j.z) < (est.nivel === 3 ? 19 : 10) && T.seVen(est, j.x, j.z, x, z));
      m.tableros.forEach((o, i) => { if (ojo(o.fx, o.fz)) visto[i] = 1; });
      { const g = M.GIROS[m.salida.g]; if (ojo(m.salida.x + g[0] * 0.7, m.salida.z + g[1] * 0.7)) visto[3] = 1; }
      if (est.nivel === 3) m.cajones.forEach((o, i) => { if (ojo(o.x, o.z)) tapon[i] = 1; });
      const aqui = m.deSala[Math.min(M.NT - 1, Math.floor(j.z / 0.6)) * M.NT + Math.min(M.NT - 1, Math.floor(j.x / 0.6))];
      if (aqui >= 0) fue[aqui] = 1;
      // Sin fusible a mano, primero los archivadores que tenga a la vista.
      const f = [0, 1, 2].filter(i => !est.fila && !est.tab[i] && visto[i] && (est.fus[i] || est.llevan > 0)), urge = !est.hotel && est.fila ? est.llevan < 1 : est.fus.filter(v => !v).length > est.llevan; let cj = -1, cd = 1e9;
      if (j.haz && j.hazQ === "registra") cj = j.mira && j.mira.q === "registra" ? j.mira.i : -1; else if (est.nivel === 3) { if (est.lleno < 1 || !P3.abierta(est, 2)) { const a = M.cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5); let mv = 1e9; m.cajones.forEach((o, i) => { if (!est.caj[i] || !tapon[i] || malos[i] || !P3.llega(est, o.x, o.z) || est.lleno >= 1 && !m.rejas.some((p, n) => !est.rejas[n].ab && p.poza === o.poza)) return; const w = llega(o.fx, o.fz)[a]; if (w < 0) return; const v = w * CEL - (m.rejas.some((p, n) => !est.rejas[n].ab && p.poza === o.poza) ? 14 : 0) - m.pozas[o.poza].v * 0.06 - (fijo === i ? 3 : 0); if (v < mv) { mv = v; cj = i; } }); } }
      else if (est.nivel > 1 && urge && fijo >= 0 && est.caj[fijo] && !malos[fijo]) cj = fijo; else if (urge) m.cajones.forEach((o, i) => { const v = Math.hypot(o.fx - j.x, o.fz - j.z); if (est.caj[i] && !malos[i] && v < cd && v < 8 && T.seVen(est, j.x, j.z, o.fx, o.fz)) { cd = v; cj = i; } });
      fijo = cj; const listo = !est.fila && est.nivel === 3 ? !!est.nada : est.tab[0] + est.tab[1] + est.tab[2] === 3;
      const fg = est.fue && !listo ? conLaLlama(e, Fu, q, carga, viva) : null; if (fg && fg.e) return fg.e;
      if (fg) { x = fg.x; z = fg.z; usa = fg.usa; }
      else const pis = est.hotel && !listo && (n === undefined || j.haz) ? investiga() : null; if (est.hotel && est.hotel.libre) visto[3] = 1; // él lo lleva
      if (pis && pis.espera) { giro += T.DT * 1.6; e.giro = giro; e.linterna = !j.linterna && !j.linA && pulso % 20 === 0; return e; }
      if (pis) { x = pis.x; z = pis.z; usa = pis.usa; }
      else if (n !== undefined && !j.haz) { x = m.sueltos[n].x; z = m.sueltos[n].z; usa = [x, z]; }
      else if (cj >= 0 && !(j.haz && j.hazQ !== "registra")) { const o = m.cajones[cj]; x = o.fx; z = o.fz; usa = [o.x, o.z]; }
      else if (f.length) {
        const a = M.cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5);
        const i = j.haz && j.mira && (j.mira.q === "tablero" || j.mira.q === "fusible") ? j.mira.i : f.sort((p, s) => llega(m.tableros[p].fx, m.tableros[p].fz)[a] - llega(m.tableros[s].fx, m.tableros[s].fz)[a])[0];
        x = m.tableros[i].fx; z = m.tableros[i].fz; usa = [m.tableros[i].x, m.tableros[i].z];
      } else if (!listo || !visto[3]) { // a la sala sin conocer más cercana, a veces a otra
        if (sala < 0 || fue[sala]) {
          const a = M.cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5), d = M.distancias(libre, a); let mv = 1e9;
          if (fue.every((v, i) => v || est.nivel === 3 && d[m.salas[i].c] < 0)) fue.fill(0);
          m.salas.forEach(o => { if (fue[o.i] || o.c < 0 || est.nivel === 3 && d[o.c] < 0) return; const v = d[o.c] * CEL + r() * 14; if (v < mv) { mv = v; sala = o.i; } });
        }
        const o = m.salas[sala]; x = (o.c % N + 0.5) * CEL; z = ((o.c / N | 0) + 0.5) * CEL;
        if (va(x, z) < 0.5) fue[sala] = 1;
        e.giro = giro; e.az = -1; e.agacha = cuidado > 0.6 && !q.fuera && q.cerca < 9; e.corre = cuidado < 0.2 && j.aire > 0.3;
        return abre(e);
      } else if (est.varios && est.jug.some(p => p.preso)) return e; else { const g = est.nivel === 3 ? [0, 0] : M.GIROS[m.salida.g]; x = m.salida.x + g[0] * 0.7; z = m.salida.z + g[1] * 0.7; usa = [m.salida.x, m.salida.z]; }
      const falta = va(x, z), espera3 = est.nivel === 3 && cj >= 0 && !P3.cede(est);
      if (espera3 && falta < 3.5) return e; // rebalsa: el tapón todavía no cede
      if (falta < 0.5 && !j.haz) { if ((terco += T.DT) > 4) { terco = 0; if (cj >= 0) { malos[cj] = 1; fijo = -1; } else if (n !== undefined) { notas = notas.filter(i => i !== n); papel = -1; } } } else terco = 0;
      if (falta < 0.5 || j.haz) { mira(usa[0], usa[1]); e.giro = giro; e.usa = j.haz ? true : pulso % 12 > 0; return e; }
      e.giro = giro; e.az = -1;
      e.agacha = cuidado > 0.6 && !q.fuera && q.cerca < 9;
      e.corre = cuidado < 0.2 && j.aire > 0.3 && !viva;
      return abre(e);
    };
    /* --- túneles: traer la llama --- */
    // La tapa al cruzar una nube y mientras él anda cerca; si se está ahogando, la destapa igual. El descuidado se acuerda menos.
    let vioCaldera = 0, olvida = 0; function tapa(e, Fu, caza) {
      if (j.dentro >= 0) return; const v = est.fue.v, V = m.vapor; let nube = false; for (let i = 0; i < V.length; i++) if (Math.hypot(V[i].x - j.x, V[i].z - j.z) < 1.75 && T.nube(est, i) > 0.2) nube = true;
      if (!nube) olvida = -1; else if (olvida < 0) olvida = r() < 0.12 + cuidado * 0.85 ? 0 : 1;
      const quiere = v < 0.22 && !nube ? 1 : nube && !olvida || caza || nota > 0.5 || sombraT > est.t ? 0 : 1; if (quiere !== j.linterna && pulso % 10 === 0) e.linterna = !j.linA;
    }
    function conLaLlama(e, Fu, q, carga, viva) {
      const f = est.fue, F = m.fuego, a = M.cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5), queda = o => { const v = llega(o.fx, o.fz)[a]; return v < 0 ? 1e9 : v; }, ve = o => ({ x: o.fx, z: o.fz, usa: [o.x, o.z] }); if (j.haz && j.hazQ === "registra") return null;
      if (f.e === "caldera") { const c = F.caldera; if (Math.hypot(c.fx - j.x, c.fz - j.z) > 6) return ve(c); return { e }; } // sube la compuerta: espera cerca
      if (viva) { const i = F.mecheros.findIndex((o, i) => !Fu.prendido(est, i) && Math.hypot(o.fx - j.x, o.fz - j.z) < 1.6 && T.seVen(est, j.x, j.z, o.fx, o.fz)); if (i >= 0 && cuidado > 0.4 && (q.fuera || q.cerca > 14)) return ve(F.mecheros[i]); return ve(F.caldera); }
      if (carga) return ve([F.fogon, F.nido, ...F.mecheros.filter((_, i) => Fu.prendido(est, i))].sort((a, b) => queda(a) - queda(b))[0]);
      if (f.e === "mano" || f.e === "el") { const p = f.e === "mano" ? est.jug[f.k] : null; if (p && Math.hypot(p.x - j.x, p.z - j.z) > 4) return { x: p.x, z: p.z, usa: [p.x, p.z] }; return { e }; }
      if (f.e === "piso") { e.alza = -0.5; return { x: f.x, z: f.z, usa: [f.x, f.z] }; } if (f.e === "fogon" && !vioCaldera) { const c = F.caldera; if (Math.hypot(c.fx - j.x, c.fz - j.z) < 3) vioCaldera = 1; return ve(c); } return ve(F[f.e]);
    }
    return function () { atento(); const e = piensa(); if (voz.va) { e.di = voz.va; voz.va = null; } return e; };
    function abre(e) {
      if (Math.abs(j.x - vx) + Math.abs(j.z - vz) < 0.004) atasco++; else atasco = 0;
      vx = j.x; vz = j.z;
      if (j.mira && j.mira.q === "puerta" && !est.puertas[j.mira.i].ab && pulso % 8 === 0) e.usa = true;
      if (atasco > 25) { e.ax = atasco % 120 < 60 ? 1 : -1; e.az = 0.2; }
      return e;
    }
  };
  robot.FRASES = FRASES; return robot;
});
