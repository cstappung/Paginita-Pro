/* ¡Canta, Pollo! — el motor, compartido.

   Lo usan tres sitios, como el de Clue: la práctica contra bots de este
   directorio, la sala de Juegos (esbuild lo mete en el paquete a través de
   `motor.js` de colabtex) y las pruebas de Node. Por eso es UMD, no toca el
   DOM y no usa azar propio: todo sale de la semilla de la sala o del secreto
   de cada jugador.

   Cómo se juega. Uno es el pollo y los demás, detectives. El pollo sabe tres
   cosas (qué robó, dónde lo escondió y quién lo ayudó) y los detectives las
   sacan con preguntas de sí o no. A cada pregunta el pollo dice la verdad,
   miente («chamulla») o se hace el loco, y después aguanta la cara de palo en
   un minijuego: lo mal que le vaya (`m`, 0 a 3) lo ven todos. Los detectives
   le pegan, le gritan «¡chamullo!» cuando no le creen, y acusan. Todos pasan
   una vez por la silla y gana quien suma más puntos.

   Reglas del registro, como en toda la sala:
   - `reducir` rehace la partida entera desde las jugadas. Ninguna pantalla
     escribe un marcador.
   - Cada jugada trae `at` (hora del servidor, que las reglas de la base
     obligan a que sea la de verdad). Lo que vence por reloj lo cierra
     cualquiera con `{t:"cierra", r, k, e}` a partir de `plazo`.
   - El secreto del pollo sale de su semilla privada (`secretoDe`), así que
     nadie más lo puede calcular. Lo que solo él sabe (si mintió, cuánto le
     achuntaron) lo contesta su pantalla sola, y al final, con las semillas a
     la vista, `auditar` comprueba que no hizo trampa.
   - `hechos` es la lista de lo que hay que mostrar: cada pantalla anima los
     que no ha visto. `ocupado` es hasta cuándo dura el último. */
(function (raiz, fabrica) {
  const casos = typeof module === "object" && module.exports ? require("./casos.js") : raiz.CantaPolloCasos;
  const M = fabrica(casos);
  if (typeof module === "object" && module.exports) module.exports = M;
  else raiz.CantaPolloMotor = M;
})(typeof globalThis !== "undefined" ? globalThis : this, function (CASOS) {
  "use strict";

  const NF = 6, NQ = 5, NC = 3;
  const TOPE = 100;            // las dos barras llegan a cien
  const CHARCHAZOS = 3;        // por detective y turno
  const CHAMULLOS = 3;         // gritos de «¡chamullo!» por ronda
  const LOCOS = 3;             // veces que el pollo se hace el loco por ronda
  const INTENTOS = 2;          // acusaciones por ronda
  const PREGUNTAS = { 1: 11, 2: 10, 3: 9 };   // turnos por ronda según cuántos detectives hay
  const RITMOS = { tranquilo: 1.7, normal: 1, rapido: 0.65 };
  const T = { intro: 8500, pregunta: 38000, respuesta: 21000, duda: 12000, espera: 12000, cierre: 15000 };

  /* Las herramientas. `a` ablanda, `l` acerca al abogado, `ms` es lo que dura
     la escena (la animación de gags.js está hecha a esa medida) y `ef`, lo que
     le pasa al pollo en la respuesta que viene. */
  const GOLPES = {
    merluza:  { n: "Merluzazo", i: "🐟", a: 34, l: 14, ms: 4200, ef: "", d: "Una cachetada con pescado fresco. Fresco de ayer." },
    chancla:  { n: "La chancla de la mamá", i: "🩴", a: 14, l: 10, ms: 5600, ef: "verdad", d: "Teledirigida. A la mamá no se le miente: la próxima respuesta es verdad sí o sí." },
    plumero:  { n: "Cosquillas en las patas", i: "🪶", a: 20, l: 4, ms: 4600, ef: "cuerdo", d: "Muerto de la risa no se puede hacer el loco en la próxima." },
    silla:    { n: "La centrífuga", i: "🌀", a: 24, l: 12, ms: 5200, ef: "mareo", d: "Queda viendo pollitos: los botones se le mueven." },
    torta:    { n: "Tortazo", i: "🎂", a: 22, l: 8, ms: 4000, ef: "crema", d: "Le queda la pantalla llena de crema. A él, no a ti." },
    piano:    { n: "Se cayó el piano", i: "🎹", a: 52, l: 34, ms: 5200, ef: "", d: "Del quinto piso. Con el pianista tocando." },
    micro:    { n: "Pasó la micro", i: "🚌", a: 58, l: 42, ms: 5400, ef: "", d: "Atraviesa la pieza, no para y no lleva sencillo." },
    temblor:  { n: "Temblorcito", i: "🫨", a: 24, l: 0, ms: 5600, ef: "pulso", d: "Grado nueve. Los detectives siguen tomando té. A él le tiembla el pulso." },
    guater:   { n: "Tirar la cadena", i: "🚽", a: 42, l: 26, ms: 5600, ef: "", d: "Se va entero y vuelve por la cañería del techo." },
    tia:      { n: "La tía de los cachetes", i: "💋", a: 30, l: 0, ms: 5600, ef: "pulso", d: "«¡Qué está grande, mijito! ¿Y la polola?»" },
    porotos:  { n: "Porotos con riendas", i: "🫘", a: 16, l: -45, ms: 5600, ef: "", d: "Un arma química. Se desmaya hasta el abogado." },
    completo: { n: "Completo con todo", i: "🌭", a: 40, l: 22, ms: 4600, ef: "crema", d: "A cañonazos, con palta, tomate y harta mayo." },
    cinta:    { n: "Depilación con cinta", i: "🩹", a: 32, l: 16, ms: 5000, ef: "pulso", d: "De un tirón. Duele más escucharlo." },
    volador:  { n: "Viaje al espacio", i: "🎆", a: 48, l: 30, ms: 6000, ef: "mareo", d: "Amarrado a un volador. Saluda a los de la estación." }
  };
  const IDS = Object.keys(GOLPES);
  const CHARCHAZO = { a: 3, l: 2, ms: 650 };

  /* Las maniobras del pollo: una de cada una por ronda. */
  const MANAS = {
    llanto: { n: "Llorar a mares", i: "😭", ms: 5200, d: "Inunda la pieza y se endurece: baja el ablande." },
    peo:    { n: "El silencioso", i: "💨", ms: 5000, d: "Nadie puede pegar hasta la próxima pregunta." },
    muerto: { n: "Hacerse el muerto", i: "⚰️", ms: 5200, d: "El abogado se pone contento." }
  };
  const ESCENAS = {
    abogado: 5600, casete: 4600, chirlito: 5400, pasado: 3200, pista: 3600, fallo: 3400, gana: 8000, zafa: 8000, mudo: 2400
  };

  /* ---------- azar con semilla ---------- */
  function hash(s) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    s = String(s);
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 ^ h1) >>> 0;
  }
  function rng(s) {
    let a = hash(s);
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function baraja(l, r) {
    const a = l.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* ---------- el caso ---------- */
  const vale = (caso, c, i, q) => CASOS[caso].cat[c].fichas[i].si[q] === "1";
  /* Lo que el pollo sabe en la ronda `r`: tres índices, uno por categoría. */
  function secretoDe(sec, r) {
    const a = rng("pollo:" + sec.sem + ":" + sec.sal + ":" + r);
    return [0, 1, 2].map(() => Math.floor(a() * NF));
  }
  /* Qué fichas siguen en pie si todo lo que se respondió fuera cierto. */
  function posibles(caso, c, resp) {
    const l = [];
    for (let i = 0; i < NF; i++) if (resp[c].every((x, q) => !x || vale(caso, c, i, q) === x.v)) l.push(i);
    return l;
  }
  /* Las que quedan contando solo lo que es seguro. */
  function seguras(caso, c, resp) {
    return posibles(caso, c, resp.map(f => f.map(x => x && x.firme ? x : null)));
  }

  function ajustes(p) {
    /* `rondas` corta la partida antes de que pasen todos por la silla: solo lo
       usa la práctica (en una sala sería injusto). */
    const n = Number(p && p.rondas);
    return { ritmo: Object.prototype.hasOwnProperty.call(RITMOS, p && p.ritmo) ? p.ritmo : "normal", rondas: n >= 1 ? Math.floor(n) : 99 };
  }

  /* `p`: {semilla, ritmo}. `jugadores`: [{uid}] por asiento. `lista`: jugadas en orden. */
  function reducir(lista, jugadores, p) {
    const sem = (Number(p && p.semilla) || 0) >>> 0, A = ajustes(p), f = RITMOS[A.ritmo];
    const ids = jugadores.map(j => j.uid), n = ids.length;
    const orden = baraja(ids, rng("orden:" + sem)).slice(0, A.rondas);
    const mazoCasos = baraja(CASOS.map((_, i) => i), rng("casos:" + sem));
    const fuera = {}, puntos = {}, stats = {}, semillas = {};
    for (const u of ids) { puntos[u] = 0; stats[u] = { chamullos: 0, golpes: 0, charchazos: 0, mentiras: 0, preguntas: 0, casetes: 0, zafo: 0, resolvio: 0 }; }
    const hechos = [], rondas = [];
    let etapa = "arranque", desde = 0, plazo = 0, ocupado = 0, ganador = null, motivo = "";
    let R = null, k = 0;      // k: contador de etapas, para que un `cierra` atrasado no cierre la siguiente

    const activos = () => ids.filter(u => !fuera[u]);
    const pasa = (e, at, ms) => { etapa = e; desde = at; k++; plazo = Math.max(at, ocupado) + ms; };
    const anota = (at, tipo, ms, extra) => {
      const ini = Math.max(at, ocupado);
      hechos.push(Object.assign({ n: hechos.length, tipo, at, ini, ms, r: R ? R.r : 0 }, extra));
      ocupado = ini + ms;
    };

    function abreRonda(at, r) {
      while (r < orden.length && fuera[orden[r]]) r++;
      if (r >= orden.length || activos().length < 2) return acaba();
      const pollo = orden[r], dets = ids.filter(u => u !== pollo && !fuera[u]);
      const caben = Math.min(IDS.length, { 1: 7, 2: 8, 3: 9 }[Math.min(3, dets.length)]);
      const mazo = baraja(IDS, rng("golpes:" + sem + ":" + r)).slice(0, caben);
      const manos = {};
      dets.forEach(u => { manos[u] = []; });
      mazo.forEach((g, i) => manos[dets[i % dets.length]].push(g));
      R = {
        r, pollo, dets, caso: mazoCasos[r % mazoCasos.length], turno: 0, max: PREGUNTAS[Math.min(3, dets.length)] || 9,
        manos, usados: {}, resp: [0, 1, 2].map(() => Array(NQ).fill(null)), ablande: 0, abogado: 0,
        chamullos: CHAMULLOS, locos: LOCOS, intentos: INTENTOS, manas: { llanto: 1, peo: 1, muerto: 1 },
        ch: {}, ef: {}, veto: -1, preg: null, ult: null, acusa: null, fallos: [], pide: null, luego: "", res: null, confiesa: null, sigue: {}
      };
      anota(at, "intro", T.intro);
      pasa("intro", at, 0);
    }
    const asker = () => {
      const v = R.dets.filter(u => !fuera[u]);
      return v.length ? v[R.turno % v.length] : "";
    };
    function turno(at) {
      R.preg = null; R.ch = {};
      pasa("pregunta", at, T.pregunta * f);
    }
    function sigueTurno(at) {
      R.turno++; R.ef = {};
      if (R.turno > R.max) return cierra(at, false);
      turno(at);
    }
    /* Después de cada cosa: primero lo que el pollo debe soltar, después el turno. */
    function revisa(at, luego) {
      if (R.abogado >= TOPE) {
        R.abogado = 25; R.ablande = Math.max(0, R.ablande - 25); R.veto = luego === "turno" ? R.turno + 1 : R.turno;
        anota(at, "abogado", ESCENAS.abogado);
      }
      for (let c = 0; c < NC; c++) {
        if (posibles(R.caso, c, R.resp).length) continue;
        if (!R.resp[c].some(x => x && !x.firme)) continue;
        if (!R.pide) { stats[R.pollo].casetes++; anota(at, "casete", ESCENAS.casete, { c }); }
        R.pide = { que: "casete", c }; R.luego = luego;
        return pasa("suelta", at, T.espera);
      }
      if (R.ablande >= TOPE) {
        const libres = [];
        for (let c = 0; c < NC; c++) for (let q = 0; q < NQ; q++) {
          const x = R.resp[c][q];
          if (x && x.firme) continue;
          if (seguras(R.caso, c, R.resp).length < 2) continue;
          const s = seguras(R.caso, c, R.resp), si = s.filter(i => vale(R.caso, c, i, q)).length;
          if (si && si < s.length) libres.push([c, q]);
        }
        R.ablande = Math.max(0, R.ablande - TOPE);
        if (libres.length) {
          const x = libres[hash("pista:" + sem + ":" + R.r + ":" + hechos.length) % libres.length];
          R.pide = { que: "pista", c: x[0], q: x[1] }; R.luego = luego;
          return pasa("suelta", at, T.espera);
        }
      }
      R.pide = null;
      if (luego === "turno") return sigueTurno(at);
      if (luego === "cierre") return cierra(at, false);
      /* Volver a lo que se estaba haciendo (una herramienta usada en plena
         pregunta), con tiempo para decidir después de la escena. */
      etapa = luego; k++; plazo = Math.max(R.plazoAntes || 0, ocupado + 14000 * f);
    }
    function cierra(at, gano, por) {
      const u = R.pollo, vivos = R.dets.filter(d => !fuera[d]);
      const usadas = Math.min(R.turno, R.max);
      const pp = gano ? Math.min(9, Math.round(9 * usadas / R.max)) : 12;
      const pts = { [u]: pp };
      if (gano) for (const d of vivos) pts[d] = 5 + Math.round(3 * (R.max - usadas) / R.max) + (d === por ? 2 : 0);
      else for (const d of vivos) pts[d] = R.fallos.length ? Math.max(0, ...R.fallos.map(x => x.n)) : 0;
      for (const d of R.dets) if (!fuera[d]) pts[d] = Math.max(0, (pts[d] || 0) + (R.bien && R.bien[d] || 0) - (R.mal && R.mal[d] || 0));
      for (const x in pts) puntos[x] += pts[x];
      if (gano) { if (stats[por]) stats[por].resolvio++; } else stats[u].zafo++;
      R.res = { gano, por: por || "", pts, usadas };
      anota(at, gano ? "gana" : "zafa", gano ? ESCENAS.gana : ESCENAS.zafa, { por: por || "" });
      pasa("cierre", at, T.cierre);
    }
    function guarda() {
      if (R) { rondas.push({ r: R.r, pollo: R.pollo, caso: R.caso, res: R.res, confiesa: R.confiesa, resp: R.resp, fallos: R.fallos, veredictos: R.veredictos || [], dichos: R.dichos || [] }); }
    }
    function acaba() {
      const v = activos();
      const o = v.slice().sort((a, b) => puntos[b] - puntos[a] || stats[b].chamullos - stats[a].chamullos || stats[a].casetes - stats[b].casetes);
      etapa = "fin"; k++;
      if (o.length < 2) { ganador = o[0] || ""; motivo = "abandono"; return; }
      const [a, b] = o;
      const igual = puntos[a] === puntos[b] && stats[a].chamullos === stats[b].chamullos && stats[a].casetes === stats[b].casetes;
      ganador = igual ? "" : a; motivo = igual ? "empate" : "canto";
    }
    const tiene = (o, x) => typeof x === "string" && Object.prototype.hasOwnProperty.call(o, x);
    const entero = (x, max) => Number.isInteger(x) && x >= 0 && x < max;
    const dicho = (u, tipo, x) => { (R.dichos = R.dichos || []).push(Object.assign({ u, tipo }, x)); };

    for (const j of lista) {
      const u = j.uid;
      if (!(u in puntos)) continue;
      if (j.t === "s") { if (!semillas[u]) semillas[u] = { sem: Number(j.sem), sal: String(j.sal || "") }; continue; }
      if (ganador !== null) continue;
      const at = Number(j.at) > 0 ? Number(j.at) : desde;
      if (j.t === "abandona") {
        if (fuera[u]) continue;
        fuera[u] = true;
        if (activos().length < 2) { guarda(); R = null; acaba(); continue; }
        if (!R || etapa === "arranque" || etapa === "cierre") continue;
        /* Se fue el pollo: la ronda se corta sin puntos. Se fue un detective: el
           turno pasa al siguiente, y sus golpes sin usar, también. */
        if (u === R.pollo) { R.res = { gano: true, por: "", pts: {}, usadas: R.turno, corta: true }; pasa("cierre", at, 6000); }
        else {
          const v = R.dets.filter(d => !fuera[d]);
          (R.manos[u] || []).filter(g => !R.usados[g]).forEach((g, i) => R.manos[v[i % v.length]].push(g));
          R.manos[u] = [];
          plazo = Math.max(plazo, at + 12000);
        }
        continue;
      }
      if (fuera[u]) continue;
      if (etapa === "arranque") { if (j.t === "arranca") abreRonda(at, 0); continue; }
      if (!R || Number(j.r) !== R.r) continue;
      const esPollo = u === R.pollo, esDet = !esPollo && R.dets.includes(u);

      if (j.t === "cierra") {
        if (Number(j.k) !== k || at < plazo) continue;
        if (etapa === "intro") turno(at);
        else if (etapa === "pregunta") {
          /* Se quedó dormido quien preguntaba: se pierde el turno. */
          anota(at, "dormido", 1800, { u: asker() });
          sigueTurno(at);
        } else if (etapa === "respuesta") {
          R.ult = Object.assign({}, R.preg, { v: null, m: 3, mudo: true });
          R.ablande += 45; R.preg = null;
          anota(at, "mudo", ESCENAS.mudo);
          revisa(at, "turno");
        } else if (etapa === "duda") { R.ult.creida = true; revisa(at, "turno"); }
        else if (etapa === "verifica") veredictoChamullo(at, true);
        else if (etapa === "suelta") { R.pide = null; const l = R.luego; if (l === "turno") sigueTurno(at); else { etapa = l; k++; plazo = Math.max(at, ocupado) + 14000 * f; } }
        else if (etapa === "veredicto") cierra(at, true, R.acusa.u);
        else if (etapa === "cierre") { guarda(); abreRonda(at, R.r + 1); }
        continue;
      }

      if (j.t === "charchazo") {
        if (!esDet || (etapa !== "pregunta" && etapa !== "respuesta") || at < ocupado - 400 || R.veto === R.turno) continue;
        if ((R.ch[u] || 0) >= CHARCHAZOS) continue;
        R.ch[u] = (R.ch[u] || 0) + 1; stats[u].charchazos++;
        R.ablande = Math.min(TOPE, R.ablande + CHARCHAZO.a); R.abogado = Math.min(TOPE - 1, R.abogado + CHARCHAZO.l);
        hechos.push({ n: hechos.length, tipo: "charchazo", at, ini: at, ms: CHARCHAZO.ms, r: R.r, u });
        continue;
      }
      if (j.t === "gesto") {   // burlas y poses: no cambian nada, solo se ven
        if (!entero(j.g, 8)) continue;
        hechos.push({ n: hechos.length, tipo: "gesto", at, ini: at, ms: 1600, r: R.r, u, g: j.g });
        continue;
      }
      if (j.t === "mana") {
        if (!esPollo || !tiene(MANAS, j.g) || !R.manas[j.g] || at < ocupado - 400) continue;
        if (etapa !== "pregunta" && etapa !== "respuesta") continue;
        R.manas[j.g] = 0;
        if (j.g === "llanto") R.ablande = Math.max(0, R.ablande - 50);
        if (j.g === "peo") R.veto = etapa === "pregunta" ? R.turno : R.turno + 1;
        if (j.g === "muerto") R.abogado += 40;
        anota(at, "mana", MANAS[j.g].ms, { g: j.g });
        const antes = etapa;
        plazo = Math.max(plazo, ocupado + (antes === "respuesta" ? 15000 : 14000) * f);
        if (R.abogado >= TOPE) { R.plazoAntes = plazo; revisa(at, antes); }
        continue;
      }

      if (etapa === "pregunta" && esDet) {
        if (j.t === "golpe") {
          const g = j.g;
          if (!tiene(GOLPES, g) || !(R.manos[u] || []).includes(g) || R.usados[g] || at < ocupado - 400 || R.veto === R.turno) continue;
          const G = GOLPES[g];
          R.usados[g] = u; stats[u].golpes++;
          R.ablande += G.a; R.abogado = Math.max(0, R.abogado + G.l);
          if (G.ef) R.ef[G.ef] = true;
          anota(at, "golpe", G.ms, { g, u, turno: R.turno });
          R.plazoAntes = plazo;
          revisa(at, "pregunta");
          continue;
        }
        if (u !== asker()) continue;
        if (j.t === "pregunta" && entero(j.c, NC) && entero(j.q, NQ)) {
          if (R.turno >= R.max) continue;   // en la última palabra solo se acusa
          if (R.resp[j.c][j.q]) continue;
          R.preg = { c: j.c, q: j.q, u, turno: R.turno };
          stats[u].preguntas++;
          anota(at, "pregunta", 1900, { c: j.c, q: j.q, u });
          pasa("respuesta", at, T.respuesta * Math.max(1, f));
          continue;
        }
        if (j.t === "acusa") {
          const x = [j.a, j.b, j.c];
          if (!x.every(i => entero(i, NF)) || R.fallos.some(y => y.x.every((v, i) => v === x[i]))) continue;
          R.acusa = { u, x };
          anota(at, "acusa", 3600, { u, x });
          pasa("veredicto", at, T.espera);
        }
        continue;
      }

      if (etapa === "respuesta" && esPollo && j.t === "resp") {
        const { c, q } = R.preg, m = entero(j.m, 4) ? j.m : 3;
        if (j.v === "l") {
          if (R.locos <= 0 || R.ef.cuerdo) continue;
          R.locos--; R.ablande += 12;
          R.ult = Object.assign({}, R.preg, { v: null, m, loco: true });
          dicho(u, "loco", { c, q });
          anota(at, "responde", 3400, { c, q, v: "l", m });
          revisa(at, "turno");
          continue;
        }
        if (j.v !== "s" && j.v !== "n") continue;
        const v = j.v === "s";
        R.resp[c][q] = { v, firme: !!R.ef.verdad, m, turno: R.turno, por: "dicho" };
        R.ult = Object.assign({}, R.preg, { v, m });
        dicho(u, "resp", { c, q, v, jurada: !!R.ef.verdad });
        anota(at, "responde", 3400, { c, q, v: j.v, m });
        /* Con la chancla encima ya se sabe que es verdad: no hay nada que dudar. */
        if (R.ef.verdad || R.chamullos <= 0) revisa(at, "turno");
        else pasa("duda", at, T.duda * f);
        continue;
      }
      if (etapa === "duda" && u === asker()) {
        if (j.t === "cree") { R.ult.creida = true; revisa(at, "turno"); }
        else if (j.t === "chamullo" && R.chamullos > 0) { R.chamullos--; R.ult.cacha = u; anota(at, "chamullo", 1500, { u }); pasa("verifica", at, T.espera); }
        continue;
      }
      if (etapa === "verifica" && esPollo && j.t === "fue") { veredictoChamullo(at, !!j.m); continue; }
      if (etapa === "suelta" && esPollo && j.t === "pista") {
        const P = R.pide;
        if (P.que === "pista") {
          if (j.q !== P.q || j.c !== P.c) continue;
          R.resp[P.c][P.q] = { v: !!j.v, firme: true, m: 0, turno: R.turno, por: "pista" };
        } else {
          /* El casete: corrige una de las respuestas que no cuadran. */
          const x = j.c === P.c && entero(j.q, NQ) ? R.resp[P.c][j.q] : null;
          if (!x || x.firme) continue;
          x.v = !x.v; x.firme = true; x.por = "casete";
        }
        dicho(u, "pista", { c: P.c, q: j.q, v: R.resp[P.c][j.q].v });
        anota(at, "pista", ESCENAS.pista, { c: P.c, q: j.q, v: R.resp[P.c][j.q].v, que: P.que });
        const l = R.luego; R.pide = null;
        revisa(at, l);
        continue;
      }
      if (etapa === "veredicto" && esPollo && j.t === "veredicto" && entero(j.n, NC + 1)) {
        const A2 = R.acusa;
        (R.veredictos = R.veredictos || []).push({ x: A2.x, n: j.n });
        if (j.n === NC) { cierra(at, true, A2.u); continue; }
        R.intentos--; R.fallos.push({ x: A2.x, n: j.n, u: A2.u }); R.acusa = null;
        R.abogado += 20;
        anota(at, "fallo", ESCENAS.fallo, { x: A2.x, aciertos: j.n, u: A2.u });
        if (R.intentos <= 0) cierra(at, false);
        else revisa(at, "turno");
        continue;
      }
      if (etapa === "cierre") {
        if (esPollo && j.t === "confiesa" && !R.confiesa) {
          const x = [j.a, j.b, j.c];
          if (x.every(i => entero(i, NF))) R.confiesa = x;
        } else if (j.t === "sigue" && at >= ocupado - 3000) {
          R.sigue[u] = true;
          if (activos().every(v => R.sigue[v])) { guarda(); abreRonda(at, R.r + 1); }
        }
      }
    }

    function veredictoChamullo(at, mintio) {
      const { c, q, cacha } = R.ult, x = R.resp[c][q];
      R.ult.mintio = mintio; x.firme = true;
      if (mintio) {
        x.v = !x.v; x.por = "chamullo"; stats[cacha].chamullos++; stats[R.pollo].mentiras++;
        R.bien = R.bien || {}; R.bien[cacha] = (R.bien[cacha] || 0) + 1;
        R.ablande += 25;
        anota(at, "chirlito", ESCENAS.chirlito, { c, q, v: x.v, u: cacha });
      } else {
        R.mal = R.mal || {}; R.mal[cacha] = (R.mal[cacha] || 0) + 1;
        R.abogado += 40;
        anota(at, "pasado", ESCENAS.pasado, { c, q, v: x.v, u: cacha });
      }
      dicho(R.pollo, "fue", { c, q, mintio });
      revisa(at, "turno");
    }

    if (ganador === null && n >= 2 && activos().length < 2) { ganador = activos()[0] || ""; motivo = "abandono"; etapa = "fin"; }
    const fin = ganador !== null;
    const turnoDe = !R || fin ? "" : etapa === "pregunta" || etapa === "duda" ? asker()
      : etapa === "respuesta" || etapa === "verifica" || etapa === "suelta" || etapa === "veredicto" ? R.pollo : "";
    const debe = fin || !R ? [] : etapa === "cierre" ? activos().filter(v => !R.sigue[v]) : etapa === "pregunta" || etapa === "duda" || etapa === "respuesta" ? [turnoDe].filter(Boolean) : [];
    return {
      fase: fin ? "fin" : "jugando", etapa, turno: turnoDe, debe, desde, plazo, ocupado, k, orden, rondasTotal: orden.length,
      R: R ? Object.assign({}, R, { asker: fin ? "" : asker() }) : null, hechos, rondas, puntos, stats, fuera, semillas, ganador, motivo, aj: A
    };
  }

  /* Lo que la pantalla del pollo contesta sola. `s` es su secreto de la ronda.
     Devuelve la jugada que falta, o null. */
  function autoPollo(est, s) {
    const R = est.R;
    if (!R || est.fase === "fin") return null;
    const base = { r: R.r };
    if (est.etapa === "verifica") {
      const { c, q } = R.ult;
      return Object.assign(base, { t: "fue", m: vale(R.caso, c, s[c], q) !== R.resp[c][q].v });
    }
    if (est.etapa === "suelta") {
      const P = R.pide;
      if (P.que === "pista") return Object.assign(base, { t: "pista", c: P.c, q: P.q, v: vale(R.caso, P.c, s[P.c], P.q) });
      const q = R.resp[P.c].findIndex((x, i) => x && !x.firme && x.v !== vale(R.caso, P.c, s[P.c], i));
      return q < 0 ? null : Object.assign(base, { t: "pista", c: P.c, q });
    }
    if (est.etapa === "veredicto") return Object.assign(base, { t: "veredicto", n: R.acusa.x.filter((v, i) => v === s[i]).length });
    if (est.etapa === "cierre" && !R.confiesa) return Object.assign(base, { t: "confiesa", a: s[0], b: s[1], c: s[2] });
    return null;
  }

  /* Con las semillas a la vista: ¿alguien contestó lo que no era? Devuelve
     [{uid, r, que}]. `hmazo` es la promesa de la ficha y `compromiso`, la
     función de la sala que la rehace. */
  function auditar(est, jugadores, compromiso) {
    const mal = [];
    for (const j of jugadores) {
      const s = est.semillas[j.uid];
      if (s && compromiso && j.hmazo && compromiso(s.sem, s.sal) !== j.hmazo) mal.push({ uid: j.uid, r: -1, que: "semilla" });
    }
    for (const R of est.rondas) {
      const s = est.semillas[R.pollo];
      if (!s) continue;
      const x = secretoDe(s, R.r), raro = que => mal.push({ uid: R.pollo, r: R.r, que });
      if (R.confiesa && R.confiesa.some((v, i) => v !== x[i])) raro("confesion");
      for (const v of R.veredictos) if (v.x.filter((y, i) => y === x[i]).length !== v.n) raro("veredicto");
      const dijo = {};
      for (const d of R.dichos) {
        const id = d.c + ":" + d.q, real = vale(R.caso, d.c, x[d.c], d.q);
        if (d.tipo === "resp") { dijo[id] = d.v; if (d.jurada && d.v !== real) raro("juramento"); }
        else if (d.tipo === "fue" && d.mintio !== (dijo[id] !== real)) raro("chamullo");
        else if (d.tipo === "pista" && d.v !== real) raro("pista");
      }
    }
    return mal;
  }

  const progreso = est => est && est.R && est.rondasTotal ? (est.R.r + Math.min(1, est.R.turno / est.R.max)) / est.rondasTotal : 0;

  return {
    CASOS, NF, NQ, NC, TOPE, CHARCHAZOS, CHAMULLOS, LOCOS, INTENTOS, PREGUNTAS, RITMOS, T, GOLPES, IDS, CHARCHAZO, MANAS, ESCENAS,
    hash, rng, baraja, vale, secretoDe, posibles, seguras, ajustes, reducir, autoPollo, auditar, progreso
  };
});
