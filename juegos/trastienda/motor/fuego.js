/* TRASTIENDA · nivel 2, lo que hay que hacer: traer la llama.
   La compuerta sube con vapor y su caldera está fría. Queda un solo fuego: el
   farol colgado del fogón viejo, al otro lado de los túneles. Hay que cargarlo
   hasta la caldera, y es justo lo que el Farolero anda buscando.

   - Destapado alumbra y él lo ve desde lejos. Tapado (la tecla de la linterna)
     no se ve, pero la llama se ahoga en `K.tapada` segundos.
   - El viento de correr y las nubes de vapor la apagan si va destapada.
   - Apagado, se vuelve a encender en el fogón, en el rincón del Farolero, en
     una bengala que arda o en un mechero del muro que hayas prendido al pasar.
   - Un farol encendido en el piso, o un mechero, lo tienta: va y se lo lleva (o
     lo apaga). Si te atrapa con él, también. Lo cuelga en su rincón, encendido:
     de ahí hay que robárselo.

   `est.fue`: { n, w, e, k, x, z, l, v, sube, mejor }
     e: "fogon" | "mano" (de k) | "piso" (x, z) | "el" | "nido" | "caldera"
     l: encendido; v: cuánta llama queda (0..1); sube: presión de la caldera.
   En grupo: `n` cuenta los cambios y `w` quién hizo el último. Manda el n más
   alto; en empate, el de menor número. Viaja entero en cada paquete (red.js).
   `est.mech[i]`: impar, encendido. Manda el número más alto. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./mapa.js"));
  else raiz.TrastiendaFuego = fabrica(raiz.TrastiendaMapa);
})(typeof self !== "undefined" ? self : this, function (M) {
  "use strict";
  const { CEL, GIROS } = M, DT = 1 / 60;
  const K = {
    tapada: 18, tapadaCorre: 12, guardada: 60, // segundos que aguanta tapada; corriendo; en el casillero
    corre: 3.2, vapor: 1.3, vuelve: 5, // destapada: cuánto dura al correr y en una nube, y en cuánto se repone
    apuro: 2, // cuánto más rápido vuelve cuando la llama salió del fogón
    presion: 20, // de encender la caldera a que se suelta la compuerta
    ve: 22, tienta: 2.4, // desde dónde ve un farol o un mechero, y cuánto se queda mirándolo
    toma: { farol: 0.7, fogon: 1.2, nido: 1.6, prende: 0.9, mechero: 0.8, caldera: 2.4, deja: 0.55 },
  };
  const h2 = (a, b) => Math.sqrt(a * a + b * b), lim = (v, a, b) => (v < a ? a : v > b ? b : v);

  function crea(est) {
    const F = est.mapa.fuego; if (!F) return;
    est.fue = { n: 0, w: 9, e: "fogon", k: -1, x: F.fogon.x, z: F.fogon.z, l: 1, v: 1, sube: 0, mejor: 0 };
    est.mech = F.mecheros.map(() => 0); est.dir.calma = 34; // el camino de ida tampoco es un paseo
  }
  const lleva = (est, k) => !!est.fue && est.fue.e === "mano" && est.fue.k === k; // va con el farol
  const llama = (est, k) => lleva(est, k) && !!est.fue.l; // y va encendido
  const prendido = (est, i) => (est.mech[i] & 1) === 1;
  // De 0 a 3, como los tableros de los otros niveles: cuánto se ha puesto difícil.
  const avance = est => { const f = est.fue; return f.e === "caldera" ? 3 : f.mejor > 0.5 ? 2 : f.n ? 1 : 0; };
  // Qué parte del camino a la caldera ha recorrido la llama, encendida o no.
  function camino(est, x, z) { const F = est.mapa.fuego, c = M.cerca(est.libreInq, Math.floor(x / CEL), Math.floor(z / CEL), 5); return c < 0 || !(F.dist[c] >= 0) ? 0 : lim(1 - F.dist[c] * CEL / F.largo, 0, 1); }

  /* ---------- todo cambio pasa por aquí: lo cuenta y avisa ---------- */
  function cambia(est, quien, q, que) {
    const f = est.fue, antes = f.e; Object.assign(f, q); f.n++; f.w = quien; efecto(est, antes, que, est.ev);
  }
  // `que`: toma, roba, deja, apaga, prende, quita, cuelga, caldera. Lo mismo para lo que hizo otro.
  function efecto(est, antes, que, ev) {
    const f = est.fue; ev.push(["farol", que, f.k, f.x, f.z]);
    if (est.rol === "sigue") return;
    const lo = p => { est.dir.corte = 3.4; est.dir.donde = { x: p.x, z: p.z }; };
    if (que === "roba") lo(est.mapa.fuego.nido); else if (que === "caldera") lo(est.mapa.fuego.caldera);
    else if (que === "toma" && antes === "fogon") est.dir.calma = Math.min(est.dir.calma, 9);
  }
  const pren = (est, i, si) => { if (prendido(est, i) !== !!si) { est.mech[i]++; est.ev.push(["mechero", i, si ? 1 : 0]); } };

  /* ---------- lo que se puede hacer con las manos ---------- */
  // `prueba` es la de motor.objetivo: (que, i, x, z, alcance, ventaja, objeto).
  function objetivo(est, k, j, prueba) {
    const f = est.fue, F = est.mapa.fuego, mio = f.e === "mano" && f.k === k, abajo = j.alza < -0.25 ? 0.35 : 0;
    if (f.e === "fogon") prueba("farol", 0, F.fogon.x, F.fogon.z, 1.75, 0.2, F.fogon);
    else if (f.e === "nido") prueba("farol", 1, F.nido.x, F.nido.z, 1.5, 0.2, F.nido);
    else if (f.e === "piso") prueba("farol", 2, f.x, f.z, 1.7, abajo, { t: "farol" });
    if (f.e !== "caldera") prueba(mio && f.l ? "caldera" : "fria", 0, F.caldera.x, F.caldera.z, 1.75, 0.1, F.caldera);
    if (!mio) return;
    if (f.l) F.mecheros.forEach((o, i) => { if (!prendido(est, i)) prueba("mechero", i, o.x, o.z, 1.5, 0, o); });
    else {
      prueba("prende", 0, F.fogon.x, F.fogon.z, 1.75, 0.2, F.fogon); prueba("prende", 1, F.nido.x, F.nido.z, 1.5, 0.2, F.nido);
      F.mecheros.forEach((o, i) => { if (prendido(est, i)) prueba("prende", 10 + i, o.x, o.z, 1.5, 0.2, o); });
      est.latas.forEach((l, i) => { if (l.fin && arde(est, l)) prueba("prende", 100 + i, l.x, l.z, 1.6, abajo + 0.2, { t: "bengala" }); });
    }
  }
  const arde = (est, l) => est.t - l.t0 < 21;
  // Sin nada más a mano y mirando al piso, se puede dejar ahí. `j.solto`: hay que haber soltado la tecla desde que lo tomó.
  const dejar = (est, k, j) => (lleva(est, k) && j.alza < -0.55 && j.solto ? { q: "deja", i: 0 } : null);
  const dura = (est, q, i) => (!est.fue ? 0 : q === "farol" ? K.toma[["fogon", "nido", "farol"][i]] : K.toma[q] || 0);
  function hecho(est, j, k, q, i) {
    const f = est.fue, F = est.mapa.fuego;
    if (q === "farol") {
      if (f.e === "mano" || f.e === "caldera" || f.e === "el") return; // se adelantó otro
      const que = f.e === "nido" ? "roba" : "toma"; cambia(est, k, { e: "mano", k, x: j.x, z: j.z }, que); j.linterna = f.l ? 1 : 0; j.solto = 0;
    } else if (q === "deja") {
      const s = -Math.sin(j.giro), c = -Math.cos(j.giro); let x = j.x, z = j.z; for (const d of [0.7, 0.45]) { const a = j.x + s * d, b = j.z + c * d; if (est.libreInq[Math.floor(b / CEL) * M.N + Math.floor(a / CEL)] && M.ve(est.mapa.s, j.x, j.z, a, b)) { x = a; z = b; break; } }
      cambia(est, k, { e: "piso", k: -1, x, z, v: 1 }, "deja"); j.linterna = 0;
    } else if (q === "prende") { cambia(est, k, { l: 1, v: 1 }, "prende"); j.linterna = 1; }
    else if (q === "mechero") pren(est, i, 1);
    else if (q === "caldera") { cambia(est, k, { e: "caldera", k: -1, x: F.caldera.x, z: F.caldera.z, l: 1, sube: 0, mejor: 1 }, "caldera"); j.linterna = 0; }
  }

  /* ---------- la llama, a cada paso: solo la cuenta quien la lleva ---------- */
  function enVapor(est, x, z, nube) { const V = est.mapa.vapor; for (let i = 0; i < V.length; i++) if (h2(V[i].x - x, V[i].z - z) < 1.15 && nube(est, i) > 0.4) return true; return false; }
  function cuida(est, j, k, e, nube) {
    if (!e.usa) j.solto = 1;
    if (!lleva(est, k)) return; const f = est.fue; f.x = j.x; f.z = j.z; if (est.paso % 10 === 0) f.mejor = Math.max(f.mejor, f.l ? camino(est, j.x, j.z) : 0);
    if (!f.l) return;
    let d, por = "ahoga";
    if (j.dentro >= 0 || j.tras > 0) { j.linterna = 0; d = -1 / K.guardada; }
    else if (!j.linterna) d = -1 / (j.modo === 3 ? K.tapadaCorre : K.tapada);
    else if (enVapor(est, j.x, j.z, nube)) { d = -1 / K.vapor; por = "vapor"; }
    else if (j.modo === 3) { d = -(0.4 + 0.6 * j.imp) / K.corre; por = "viento"; }
    else d = 1 / K.vuelve;
    f.v = lim(f.v + d * DT, 0, 1);
    if (!f.v) { cambia(est, k, { l: 0 }, "apaga"); est.ev[est.ev.length - 1].push(por); j.linterna = 0; }
  }

  function paso(est) {
    const f = est.fue; if (!f) return;
    if (f.e === "caldera") {
      if (f.sube < 1) { f.sube = Math.min(1, f.sube + DT / K.presion); if (f.sube >= 1) { est.tab = [1, 1, 1]; est.baja = [1, 1, 1]; est.ev.push(["suelta_puerta"]); } }
      return;
    }
    if (est.rol === "sigue") return;
    // Mientras la llama anda por los túneles, él descansa menos.
    if (f.n && f.e !== "nido" && f.e !== "el" && est.inq.est === "lejos") est.dir.calma -= DT * K.apuro;
    // Quien lo llevaba ya no está (dejó la sala, se le cayó internet): queda en el piso, encendido.
    if (f.e === "mano") { const j = est.jug[f.k]; if (!j || !j.vivo || j.fuera || j.preso) cambia(est, est.yo, { e: "piso", k: -1, x: j ? j.x : f.x, z: j ? j.z : f.z, v: 1 }, "deja"); }
    else if (f.e === "el" && est.inq.fuera) { const n = est.mapa.fuego.nido; cambia(est, est.yo, { e: "nido", k: -1, x: n.x, z: n.z, l: 1, v: 1 }, "cuelga"); }
  }
  // Te atrapó: si llevabas el farol, ahora es suyo.
  function cae(est, k) { if (lleva(est, k)) { est.jug[k].linterna = 0; cambia(est, est.yo, { e: "el", k: -1, l: 1, v: 1 }, "quita"); } }

  /* ---------- lo que tienta al Farolero ---------- */
  function tienta(est, q, claro) {
    const f = est.fue, F = est.mapa.fuego; let o = null, m = K.ve;
    if (f.e === "piso" && f.l) { const d = h2(f.x - q.x, f.z - q.z); if (d < 7 || d < K.ve && claro(f.x, f.z)) return { que: "farol", i: 0, x: f.x, z: f.z, fx: f.x, fz: f.z }; }
    F.mecheros.forEach((p, i) => { if (!prendido(est, i)) return; const d = h2(p.fx - q.x, p.fz - q.z); if (d < m && claro(p.fx, p.fz)) { m = d; o = { que: "mechero", i, x: p.x, z: p.z, fx: p.fx, fz: p.fz }; } });
    return o;
  }
  const sigueAhi = (est, s) => (s.que === "farol" ? est.fue.e === "piso" && !!est.fue.l && h2(est.fue.x - s.x, est.fue.z - s.z) < 0.4 : prendido(est, s.i));
  function toma(est, s) { if (s.que === "farol") { cambia(est, est.yo, { e: "el", k: -1, v: 1 }, "quita"); return true; } pren(est, s.i, 0); return false; }

  /* ---------- la red ---------- */
  const ES = ["fogon", "mano", "piso", "el", "nido", "caldera"], d2 = v => Math.round(v * 100) / 100;
  const cuenta = est => { const f = est.fue; return [f.n, f.w, ES.indexOf(f.e), f.k, d2(f.x), d2(f.z), f.l, d2(f.v), d2(f.sube), d2(f.mejor), est.mech.join(".")]; };
  function recibe(est, k, o, nuevos) {
    if (!est.fue || !Array.isArray(o) || o.length < 11 || !o.slice(0, 10).every(v => typeof v === "number" && isFinite(v)) || !ES[o[2]]) return;
    const f = est.fue, [n, w, e, quien, x, z, l, v, sube, mejor] = o;
    String(o[10]).split(".").slice(0, est.mech.length).forEach((a, i) => { a = a | 0; if (a > est.mech[i] && a < 1e6) { const cambio = (a & 1) !== (est.mech[i] & 1); est.mech[i] = a; if (cambio) nuevos.push(["mechero", i, a & 1]); } });
    f.mejor = Math.max(f.mejor, lim(mejor, 0, 1));
    if (n > f.n || n === f.n && w < f.w) {
      const antes = f.e, ahora = ES[e], era = f.l, yo = est.jug[est.yo], tenia = lleva(est, est.yo);
      Object.assign(f, { n, w, e: ahora, k: quien, x, z, l: l ? 1 : 0, v: lim(v, 0, 1), sube: lim(sube, 0, 1) });
      if (tenia && !lleva(est, est.yo)) yo.linterna = 0;
      const que = ahora === "mano" ? (antes === "nido" ? "roba" : antes !== "mano" ? "toma" : era && !l ? "apaga" : !era && l ? "prende" : "") : ahora === antes ? "" : { piso: "deja", el: "quita", nido: "cuelga", caldera: "caldera" }[ahora];
      if (que) efecto(est, antes, que, nuevos);
      if (ahora === "caldera" && f.sube >= 1) { est.tab = [1, 1, 1]; est.baja = [1, 1, 1]; }
    } else if (n === f.n && w === f.w && k === w && !(f.e === "mano" && f.k === est.yo)) { f.v = lim(v, 0, 1); f.l = l ? 1 : 0; if (f.e === "mano") { f.x = x; f.z = z; } }
  }

  return { K, crea, paso, cuida, objetivo, dejar, dura, hecho, lleva, llama, prendido, avance, camino, cae, tienta, sigueAhi, toma, cuenta, recibe, arde, enVapor, GIROS };
});
