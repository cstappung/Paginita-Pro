/* ============================================================
   Type Race — la sala. Todos escriben el mismo texto y su tecla con ruedas
   avanza por Chile con lo que llevan escrito: una carrera única de punta a
   punta, o una copa de 3 o 5 etapas con puntos por puesto y podio.

   Lo que se ve lo arman piezas compartidas con el modo de un jugador
   (`juegos/typerace/`): `tablero.js` (torre de puestos, escudo, semáforo,
   ruta), `pista.js` (la escena) y `vista.js` (la caja de escribir). Aquí
   está lo de la sala: el reloj, la red y las pantallas entre etapas.

   El tecleo es de cada navegador. Cómo va cada uno viaja por
   `vivo/<pid>/t/<uid>` (`fb.tetrisVivo`, el mismo nodo desechable del
   Tetris), unas dos veces por segundo y solo si cambió: `{k, d, w, tb, r}`
   (etapa, distancia, ppm, turbos y racha). Al registro van `arranca`, mi
   `meta`, `corta` y `lista` (ver `redTyperace` en motor.js); los de reloj,
   en relevo, para que una sala de diez no escriba diez veces lo mismo.

   Se escribe en un <input> (vista.js), así que en el celular sale su
   teclado; el lector de controles no lo ve por sí solo:
   @controles: tactil teclado
   ============================================================ */
import TRM from "../../../juegos/typerace/motor.js";
import TRV from "../../../juegos/typerace/vista.js";
import TRT from "../../../juegos/typerace/tablero.js";
import { TR_HOLGURA_MS, TR_TEXTOS, TR_PUNTOS, ppmTyperace } from "./motor.js";
import { salidaFx } from "./sonido.js";
import * as fb from "../fb-juegos.js";

const RELEVO_MS = 1800;
const VIVO_MS = 450;
const PODIO_MS = 1500;          // lo que se ve la llegada antes de subir al podio
const { esc, estiloDe, mmss, segs } = TRT;
const ZONA = Object.fromEntries(TRM.CAMINO.ZONAS.map(z => [z.id, z.n]));

export function crearTyperace(ctx) {
  const { uid, pid, jugar, terminar, ahora } = ctx;
  let raiz = null, p = null, est = null, muerto = false;
  let s = null, clave = "", vista = null, tab = null, tick = 0, vivoT = 0, vivoFirma = "";
  let vivos = {}, desVivo = null, finPedido = false, finVisto = 0, finPrevio = false, enPodio = false, cuentaVista = null;
  let metaEnVuelo = false, metaOtra = 0, relevoT = 0, relevoClave = "", sonFin = false;
  let orden = [], lugar = 0, cambioT = 0, zonaVista = -1, turbosDe = {}, llegaron = {}, avisoHasta = 0, avisoTxt = "", listaMia = -1, corredoresFirma = "";

  /* ---------- sonido: el bus de efectos de la página ---------- */
  let son = null;
  const sonar = (k, a, b) => {
    const o = salidaFx();
    if (!o || document.hidden) return;
    if (!son || son.ctx !== o.ctx) son = TRV.crearSonido(o.ctx, o.destino);
    son[k](a, b);
  };

  const jugador = u => (est && est.jugadores.find(x => x.uid === u)) || null;
  const nombre = u => u === uid && !ctx.mirando ? "Tú" : ((jugador(u) || {}).nombre || "alguien");
  const nomHtml = u => `<i translate="no" style="font-style:normal">${esc(nombre(u))}</i>`;
  const juego = () => !ctx.mirando && !!jugador(uid) && est && est.fase === "jugando" && !est.fuera[uid];
  const corriendo = () => est && (est.etapa === "carrera" || est.etapa === "cierre");
  const activos = () => est ? est.jugadores.map(j => j.uid).filter(u => !est.fuera[u]) : [];
  const libre = () => est && est.aj.largo === 0;
  const corteLocal = () => est ? (est.corte || est.plazo || 0) : 0;
  /* Se puede escribir entre la largada y el corte, y mientras no haya
     mandado mi meta. */
  const puede = () => {
    if (!juego() || !corriendo() || !s || s.fin || est.metas[uid] || !est.salida) return false;
    const t = ahora();
    if (t < est.salida) return false;
    const c = corteLocal();
    return !(c && t >= c);
  };

  function montar(host) {
    raiz = document.createElement("div");
    raiz.className = "jg-tr";
    host.appendChild(raiz);
    tab = TRT.crear(raiz, { tu: "Tú" });
    vista = TRV.crear(tab.caja, {
      M: TRM, ahora, puede,
      aviso: matchMedia("(pointer:coarse)").matches ? "Toca aquí para abrir el teclado" : "Haz clic aquí o pulsa una tecla para escribir",
      alarga: st => { if (st.pal.length - st.i < 60) TRM.alarga(st, TRM.textoCarrera(est.aj, p.semilla, est.k, st.pal.length + 100)); },
      fuerza: () => TRM.fuerzaTurbo(lugar || 1, activos().length),
      alTurbo: n => {
        sonar("turbo"); tab.pista.efecto(uid, "turbo"); turbosDe[uid] = s.turbos;
        tab.aviso(libre() || !n ? "⚡ ¡Turbo!" : n === 1 ? "⚡ ¡Turbo! 1 palabra menos" : `⚡ ¡Turbo! ${n} palabras menos`, "turbo");
      },
      alTecla: ev => {
        sonar("tecla", ev, s.racha);
        if (ev === "mal" || ev === "repite") tab.pista.efecto(uid, "mal");
        if (ev === "repite") { avisoTxt = "Quedó mal: escríbela de nuevo desde el principio."; avisoHasta = Date.now() + 1800; }
        if (ev === "fin") mandaMeta();
        pintaPuestos(); pintaDatos();
      }
    });
    tab.extra.addEventListener("click", e => { if (e.target.closest("[data-lista]")) mandaLista(); });
    desVivo = fb.watchTetrisVivo(pid, v => { vivos = v || {}; if (est && s) pintaPuestos(); });
    tick = setInterval(paso, 100);
    tab.pista.corre();
    const vv = window.visualViewport;
    if (vv) vv.addEventListener("resize", teclado);
  }
  /* El teclado del celular tapa media pantalla: la escena se encoge y el
     tablero sube hasta arriba, para que el texto quede a la vista. */
  function teclado() {
    const vv = window.visualViewport;
    if (!tab || !vv || !matchMedia("(pointer:coarse)").matches) return;
    const abierto = vv.height < window.innerHeight * 0.8 || (vv.height < 480 && document.activeElement && tab.caja.contains(document.activeElement));
    tab.aprieta(abierto && tab.caja.contains(document.activeElement) ? Math.round(vv.height) : 0);
    if (abierto) tab.el.scrollIntoView({ block: "start" });
  }

  /* El texto y la pista de esta etapa. */
  function arma() {
    const k = (p.semilla >>> 0) + "|" + est.k + "|" + JSON.stringify(est.aj);
    if (k !== clave || !s) {
      clave = k;
      s = TRM.crear(TRM.textoCarrera(est.aj, p.semilla, est.k), libre(), { estricto: true, turbos: est.aj.turbos, semilla: (p.semilla >>> 0) + est.k });
      vista.pon(s);
      orden = []; lugar = 0; zonaVista = -1; turbosDe = {}; llegaron = {}; sonFin = false; vivoFirma = ""; metaOtra = 0; corredoresFirma = "";
      tab.semaforo(null); tab.pista.parte();
    }
    const f = est.jugadores.map(j => j.uid + j.nombre + j.color + (j.foto || "").length).join() + "|" + ctx.mirando;
    if (f !== corredoresFirma) {
      corredoresFirma = f;
      tab.pista.pon(est.jugadores.map((j, i) => ({ id: j.uid, nombre: j.nombre || "", color: j.color || "#e2b714", tipo: i, foto: /^(https:|data:image\/)/.test(j.foto || "") ? j.foto : "" })),
        { yo: !ctx.mirando && jugador(uid) ? uid : null, zonas: TRM.rutaDe(est.aj, p.semilla, est.k), total: TRM.cuentas(s, 0).total, libre: libre() });
    }
  }

  /* ---------- el reloj de la pantalla ---------- */
  function paso() {
    if (muerto || !est || !s) return;
    const t = ahora();
    if (corriendo()) {
      /* La cuenta atrás: tres luces rojas y verde. */
      const falta = est.salida - t, n = falta > 0 ? Math.min(3, Math.ceil(falta / 1000)) : falta > -900 ? 0 : null;
      if (n !== cuentaVista) {
        cuentaVista = n; tab.semaforo(n);
        if (n != null && juego()) sonar("cuenta", n);
        /* Que la carrera entre entera en la ventana antes de partir. */
        if (n === 3) tab.el.scrollIntoView({ block: "nearest", behavior: "smooth" });
        if (n === 3 && juego() && !matchMedia("(pointer:coarse)").matches) vista.enfoca();
        if (n === 0 && juego()) vista.enfoca();
      }
      tab.pista.marcha(falta <= 0);
      if (juego() && falta <= 0 && !s.t0) s.t0 = est.salida;
      /* El corte: se acabó el tiempo o alguien ya ganó. Lo que llevo escrito
         sale como mi meta, sin llegar. */
      const c = corteLocal();
      if (juego() && !est.metas[uid] && c && t >= c) {
        if (!s.fin) { s.fin = true; s.tFin = Math.min(t, c); }
        mandaMeta();
      }
      if (juego() && !est.metas[uid] && s.fin) mandaMeta();
      if (t - vivoT > VIVO_MS && juego() && falta <= 0) {
        vivoT = t;
        const q = TRM.cuentas(s, s.fin ? s.tFin : t);
        const d = { k: est.k, d: q.d, w: q.ppm, tb: q.turbos, r: q.racha };
        const f = JSON.stringify(d);
        if (f !== vivoFirma) { vivoFirma = f; fb.tetrisVivo(pid, uid, d); }
      }
    } else if (cuentaVista !== null) { cuentaVista = null; tab.semaforo(null); }
    vista.quieta(!puede());
    tab.el.classList.toggle("quieta", !juego() || !corriendo() || !!est.metas[uid] || s.fin);
    pintaPuestos();
    pintaDatos();
    pintaReloj();
    pintaPanel();
    relevo();
  }

  /* Mi meta se insiste hasta que el reductor la cuente (un `jugar` que se
     rinde devuelve false sin lanzar). */
  function mandaMeta() {
    if (!juego() || !corriendo() || est.metas[uid]) return;
    const llegue = s.fin && !libre() && s.i >= TRM.hasta(s);
    if (llegue && !sonFin) { sonFin = true; tab.pista.efecto(uid, "llega"); vista.suelta(); }
    if (metaEnVuelo || Date.now() < metaOtra) return;
    const fin = s.fin ? s.tFin : ahora(), q = TRM.cuentas(s, fin);
    metaEnVuelo = true;
    Promise.resolve(jugar({ t: "meta", uid, k: est.k, at: ahora(), ok: llegue ? 1 : 0, c: q.c, e: q.e, p: q.p, d: q.d, tb: q.turbos, r: q.rachaMax, ms: Math.max(1, Math.round(fin - est.salida)) }))
      .then(r => { metaOtra = Date.now() + (r ? 2500 : 1200); }, () => { metaOtra = Date.now() + 1200; })
      .then(() => { metaEnVuelo = false; });
  }
  function mandaLista() {
    if (!juego() || est.etapa !== "resumen" || est.listas[uid] || listaMia === est.k) return;
    const k = listaMia = est.k;
    pintaPanel();
    Promise.resolve(jugar({ t: "lista", uid, k, at: ahora() })).then(r => { if (!r) listaMia = -1; }, () => { listaMia = -1; });
  }

  /* Las jugadas de reloj, en relevo: el primer asiento activo escribe en
     cuanto toca y cada uno de los demás espera 1,8 s más. */
  function relevo() {
    if (!juego()) return;
    const slot = activos().indexOf(uid);
    if (slot < 0) return;
    let k, jug, cuando;
    if (est.etapa === "arranque") { k = "arranca"; jug = { t: "arranca", k: 0 }; cuando = 0; }
    else if (est.etapa === "resumen") {
      const ya = activos().every(u => est.listas[u]);
      k = "sigue" + est.k + (ya ? "!" : ""); jug = { t: "arranca", k: est.k + 1 }; cuando = ya ? 0 : est.resumenHasta + 200;
    } else {
      const c = corteLocal();
      if (!c) return;
      k = "corta" + c; jug = { t: "corta", k: est.k }; cuando = c + TR_HOLGURA_MS + 300;
    }
    if (relevoClave === k) return;
    relevoClave = k;
    clearTimeout(relevoT);
    relevoT = setTimeout(async () => {
      if (muerto || !est || est.fase !== "jugando") return;
      try { await jugar({ ...jug, uid, at: ahora() }); } catch (e) { /* lo reintenta otro asiento */ }
      setTimeout(() => { if (!muerto) relevoClave = ""; }, 4000);
    }, Math.max(0, cuando - ahora()) + slot * RELEVO_MS);
  }

  /* ---------- los puestos ---------- */
  function lecturas() {
    const T = Math.max(1, TRM.cuentas(s, 0).total);
    const lista = est.jugadores.map(j => {
      const u = j.uid, m = est.metas[u], base = { id: u, nombre: j.nombre || "", color: j.color || "#e2b714", fuera: !!est.fuera[u] };
      if (u === uid && juego() && !m) {
        const q = TRM.cuentas(s, s.fin ? s.tFin : ahora()), ya = s.fin && !libre() && s.i >= TRM.hasta(s);
        return { ...base, d: q.d, w: s.t0 ? q.ppm : 0, tb: q.turbos, r: q.racha, ms: ya ? Math.max(1, s.tFin - est.salida) : 0 };
      }
      if (m) return { ...base, d: m.ok && !libre() ? T : m.d, w: ppmTyperace(m), tb: m.tb, r: 0, ms: m.ok ? m.ms : 0 };
      const v = vivos[u] && vivos[u].k === est.k ? vivos[u] : {};
      return { ...base, d: Math.min(libre() ? 1e9 : T, v.d || 0), w: v.w || 0, tb: v.tb || 0, r: v.r || 0, ms: 0 };
    });
    const punta = Math.max(1, ...lista.map(x => x.d));
    for (const x of lista) x.a = libre() ? x.d / punta * 0.92 : x.ms ? 1 : Math.min(0.995, x.d / T);
    return lista;
  }
  function pintaPuestos() {
    if (!tab || !est || enPodio) return;
    const L = lecturas(), t = ahora(), hay = est.etapa !== "arranque" && est.fase !== "espera" && est.salida && t >= est.salida + 400;
    const sigue = L.filter(x => !x.fuera), se = L.filter(x => x.fuera);
    const nuevo = hay ? TRM.puestos(sigue, orden) : sigue.map(x => x.id);
    const por = Object.fromEntries(L.map(x => [x.id, x]));
    for (const x of L) {
      tab.pista.mueve(x.id, x.d); tab.pista.marca(x.id, { racha: x.r || 0 });
      if (x.id !== uid && (x.tb || 0) > (turbosDe[x.id] || 0)) { if (corriendo()) tab.pista.efecto(x.id, "turbo"); turbosDe[x.id] = x.tb; }
      if (x.ms && !llegaron[x.id]) { llegaron[x.id] = 1; if (x.id !== uid && corriendo()) { tab.pista.efecto(x.id, "llega"); tab.aviso(`🏁 ${nomHtml(x.id)} llegó ${nuevo.indexOf(x.id) + 1}.º`, "llega"); } }
    }
    /* Quién me pasó y a quién pasé: se dice, que en el texto no se ve. */
    if (hay && corriendo() && juego() && !s.fin && orden.length && t > est.salida + 2500 && Date.now() - cambioT > 700) {
      const antes = orden.indexOf(uid), ya = nuevo.indexOf(uid);
      if (antes >= 0 && ya >= 0 && antes !== ya) {
        cambioT = Date.now();
        const sube = ya < antes, otro = sube ? orden.slice(0, antes).filter(u => nuevo.indexOf(u) > ya).pop() : nuevo.slice(0, ya).find(u => orden.indexOf(u) > antes);
        if (otro) { tab.aviso(sube ? `▲ Pasaste a ${nomHtml(otro)}` : `▼ Te pasó ${nomHtml(otro)}`, sube ? "sube" : "baja"); sonar("puesto", sube); }
      }
    }
    orden = nuevo;
    lugar = tab.puestos([...nuevo.map(u => por[u]), ...se].map(x => ({ id: x.id, nombre: x.nombre, color: x.color, fuera: x.fuera, a: x.a, dato: x.fuera ? "" : x.ms ? segs(x.ms) : hay ? x.w + " ppm" : "" })), ctx.mirando ? null : uid, hay);
    /* Las zonas que se van cruzando, cuando la carrera va de punta a punta. */
    const zs = TRM.rutaDe(est.aj, p.semilla, est.k);
    if (corriendo() && t >= est.salida) {
      const mia = por[uid] && !ctx.mirando ? por[uid] : por[nuevo[0]], i = zs.length > 1 && !libre() && mia ? Math.min(zs.length - 1, Math.floor(mia.a * zs.length)) : 0;
      if (i !== zonaVista) { zonaVista = i; if (i || zs.length === 1) tab.aviso(esc(ZONA[zs[i]]), "zona"); }
    }
  }

  function pintaDatos() {
    if (!s || !est) return;
    const q = TRM.cuentas(s, s.fin ? s.tFin : ahora()), quedan = Math.max(0, TRM.hasta(s) - s.i);
    tab.datos([
      { v: s.t0 ? q.ppm : 0, t: "ppm" }, { v: q.prec + "%", t: "precisión", k: "prec" },
      { v: q.racha, t: "de racha", k: "racha" + (q.racha >= 10 ? " arde" : "") },
      libre() ? { v: q.p, t: "palabras", k: "der" } : { v: quedan, t: "para la meta", k: "der" }
    ]);
    if (Date.now() < avisoHasta) { tab.consejo(avisoTxt, true); return; }
    const obj = TRM.objetivo(s), va = s.esc && !obj.startsWith(s.esc);
    if (va) tab.consejo("Hay un error: borra, o pulsa espacio para empezar la palabra otra vez.", true);
    else if (s.marcas && s.marcas[s.i] && s.limpia && corriendo()) {
      const f = TRM.fuerzaTurbo(lugar || 1, activos().length);
      tab.consejo(libre() ? "⚡ Palabra turbo: escríbela sin errores y sales disparado." : f === 1 ? "⚡ Palabra turbo: sin errores te ahorra 1 palabra del final." : `⚡ Palabra turbo: sin errores te ahorra ${f} palabras del final.`);
    } else tab.consejo("");
  }

  function pintaReloj() {
    const t = ahora();
    let txt = "", urge = false;
    if (est.etapa === "resumen") txt = mmss(Math.max(0, est.resumenHasta - t) + 999);
    else if (corriendo()) {
      if (est.plazo) { txt = mmss(Math.max(0, est.plazo - Math.max(t, est.salida)) + 999); urge = est.gracia || est.plazo - t < 10000; }
      else if (t >= est.salida) txt = mmss(t - est.salida);
    }
    tab.reloj(txt, urge);
  }

  function pintaCabecera() {
    const a = est.aj, zs = TRM.rutaDe(a, p.semilla, est.k);
    const lugarTxt = zs.length > 1 ? "De Arica a la Patagonia" : ZONA[zs[0]];
    const titulo = est.fase === "fin" ? (est.etapas > 1 ? "Final de la copa" : "Fin de la carrera") : est.etapa === "resumen" ? `Resultados de la etapa ${est.k + 1}` : lugarTxt;
    const partes = [a.idioma === "en" ? "inglés" : a.acentos ? "español" : "español sin tildes", TR_TEXTOS[a.texto].toLowerCase()];
    if (!a.largo) partes.push("gana quien llegue más lejos");
    tab.cabecera(est.etapas, est.fase === "fin" ? est.etapas : est.k, titulo, est.fase === "fin" || est.etapa === "resumen" ? "" : partes.join(", "));
  }

  /* ---------- el panel de abajo ---------- */
  const hueco = (u, i) => `<span class="n${i < 3 ? " p" + (i + 1) : ""}" style="${estiloDe((jugador(u) || {}).color)}">${i + 1}</span>`;
  const quien = u => `<span class="pt2" style="${estiloDe((jugador(u) || {}).color)}"></span><span translate="no">${esc(nombre(u))}</span>`;
  const filaClase = u => (u === uid && !ctx.mirando ? "yo" : "") + (est.fuera[u] ? " fuera" : "");
  const prec = m => m.c + m.e ? Math.round(100 * m.c / (m.c + m.e)) : 0;

  /* Contra el reloj no hay meta: en vez del tiempo va cuánto avanzó cada uno. */
  const llegada = m => !m ? "–" : libre() ? `${m.d} ${m.d === 1 ? "letra" : "letras"}` : m.ok ? segs(m.ms) : "no llegó";
  function htmlEspera() {
    const turbos = est.aj.turbos;
    return `<h3>${est.fase === "espera" ? (est.jugadores.length > 1 ? "Todos a la línea de partida" : "Tu tecla ya está en la partida") : "¡Preparados!"}<small>${est.fase === "espera" ? "El anfitrión da la partida." : ""}</small></h3>
      <ul class="trc-consejos">
        <li><b>Escribe para avanzar</b>Cada letra buena mueve tu tecla. Si una palabra queda mal, la escribes de nuevo.</li>
        <li><b>${turbos ? "Caza los turbos" : "Sin turbos"}</b>${turbos ? `Una palabra <kbd translate="no">así</kbd> sin errores te ahorra palabras del final. Mientras más atrás vas, más ahorra.` : "En esta sala gana el que escribe más rápido y nada más."}</li>
        <li><b>${est.etapas > 1 ? `${est.etapas} etapas, puntos por puesto` : "Pelea tu puesto"}</b>${est.etapas > 1 ? `${TR_PUNTOS.slice(0, 5).join(", ")}…${libre() ? "" : " y 2 más si llegas sin un solo error"}.` : "Arriba a la derecha va tu lugar en la carrera, en vivo."}</li>
      </ul>`;
  }
  function htmlLlegada() {
    const m = est.metas[uid], i = est.orden.indexOf(uid), faltan = est.debe.length;
    return `<div class="trc-llegada"><span class="gran">${m.ok ? `¡Llegaste ${i + 1}.º!` : libre() ? `¡Tiempo! Vas ${i + 1}.º` : "Hasta aquí llegaste"}</span>
      ${m.ok ? `<p><b>${segs(m.ms)}</b>tiempo</p>` : ""}<p><b>${ppmTyperace(m)}</b>ppm</p><p><b>${prec(m)}%</b>precisión</p>${est.aj.turbos ? `<p><b>${m.tb}</b>${m.tb === 1 ? "turbo" : "turbos"}</p>` : ""}<p><b>${m.r}</b>mejor racha</p></div>
      ${faltan ? `<div class="trc-btns"><small>${faltan === 1 ? `Falta que llegue ${nomHtml(est.debe[0])}.` : `Faltan ${faltan} por llegar.`}${est.gracia ? " La carrera se cierra cuando el reloj llegue a cero." : ""}</small></div>` : ""}`;
  }
  /* La tabla de una etapa: cómo llegaron y qué ganaron; en una copa, además,
     cómo queda cada uno en la general y si subió o bajó. */
  function htmlEtapa() {
    const h = est.historial[est.historial.length - 1], G = est.general;
    const mov = u => { if (!h.antes) return ""; const d = h.antes.indexOf(u) - G.indexOf(u); return d > 0 ? `<span class="mov s">▲${d}</span>` : d < 0 ? `<span class="mov b">▼${-d}</span>` : ""; };
    const filas = h.orden.map((u, i) => { const m = h.metas[u]; return `<tr class="${filaClase(u)}"><td>${hueco(u, i)}</td><td>${quien(u)}</td><td>${llegada(m)}</td><td class="op">${m ? ppmTyperace(m) : "–"}</td><td class="op">${m ? prec(m) + "%" : "–"}</td><td class="pts">+${h.pts[u] || 0}${m && m.ok && !m.e ? `<span class="lim" title="Llegó sin un solo error: 2 puntos más">limpia</span>` : ""}</td><td class="pts">${est.total[u]}</td><td>${G.indexOf(u) + 1}.º${mov(u)}</td></tr>`; }).join("");
    const L = activos(), ya = L.filter(u => est.listas[u]).length, mia = est.listas[uid] || listaMia === est.k;
    return `<table class="trc-tabla"><thead><tr><th>Etapa</th><th></th><th>${libre() ? "Avance" : "Tiempo"}</th><th class="op">ppm</th><th class="op">Precisión</th><th>Puntos</th><th>Total</th><th>General</th></tr></thead><tbody>${filas}</tbody></table>
      <div class="trc-btns">${juego() ? `<button class="trc-btn" type="button" data-lista ${mia ? "disabled" : ""}>${mia ? "Esperando a los demás" : `Vamos a la etapa ${est.k + 2}`}</button>` : ""}<small>${ya} de ${L.length} listos. Si no, parte sola cuando el reloj llegue a cero.</small></div>`;
  }
  function htmlFinal() {
    const copa = est.etapas > 1 && est.historial.length > 0, G = copa ? est.general : est.orden;
    const filas = G.map((u, i) => {
      const m = est.metas[u] || (est.historial.length ? est.historial[est.historial.length - 1].metas[u] : null), S = est.stats[u];
      return copa
        ? `<tr class="${filaClase(u)}"><td>${hueco(u, i)}</td><td>${quien(u)}</td><td class="op">${est.historial.map(h => h.orden.indexOf(u) + 1 + ".º").join("  ")}</td><td class="op">${est.ppm[u]}</td><td>${S.ganadas}</td><td class="pts">${est.total[u]}</td></tr>`
        : `<tr class="${filaClase(u)}"><td>${hueco(u, i)}</td><td>${quien(u)}</td><td>${llegada(m)}</td><td class="pts">${m ? ppmTyperace(m) : "–"}</td><td>${m ? prec(m) + "%" : "–"}</td><td class="op">${m ? m.r : "–"}</td></tr>`;
    }).join("");
    const cab = copa ? `<th>Lugar</th><th></th><th class="op">Puestos por etapa</th><th class="op">Mejor ppm</th><th>Ganadas</th><th>Puntos</th>` : `<th>Lugar</th><th></th><th>${libre() ? "Avance" : "Tiempo"}</th><th>ppm</th><th>Precisión</th><th class="op">Mejor racha</th>`;
    return `<table class="trc-tabla"><thead><tr>${cab}</tr></thead><tbody>${filas}</tbody></table>${htmlPremios(G)}`;
  }
  /* Los premios que no son el puesto: así no solo celebra el más rápido. */
  function htmlPremios(G) {
    const S = est.stats, va = G.filter(u => S[u].letras >= 20);
    if (va.length < 2) return "";
    const mejor = (f, min) => { const o = va.map(u => [u, f(u)]).sort((a, b) => b[1] - a[1]); return o[0][1] >= min && o[0][1] > o[1][1] ? o[0] : null; };
    const P = [["🎯 Mejor puntería", mejor(u => Math.round(1000 * S[u].letras / (S[u].letras + S[u].errores)) / 10, 50), v => String(v).replace(".", ",") + "%"],
      ["🔥 Mejor racha", mejor(u => S[u].racha, 5), v => v + " palabras seguidas"], ["⚡ Más turbos", mejor(u => S[u].turbos, 1), v => v === 1 ? "1 turbo" : v + " turbos"], ["🚀 Más veloz", mejor(u => est.ppm[u], 10), v => v + " ppm"]];
    const h = P.filter(x => x[1]).map(([t, [u, v], f]) => `<li>${t}<b>${nomHtml(u)}</b>${f(v)}</li>`).join("");
    return h ? `<ul class="trc-premios">${h}</ul>` : "";
  }

  function pintaPanel() {
    if (!est || !tab) return;
    if (est.fase === "fin") {
      /* Primero se ve la llegada; después, el podio y la tabla. */
      if (!finVisto) finVisto = Date.now();
      if (!enPodio && Date.now() - finVisto >= (finPrevio ? 0 : PODIO_MS)) {
        enPodio = true;
        const copa = est.etapas > 1 && est.historial.length > 0, hizo = u => est.stats[u].letras > 0 && !est.fuera[u];
        const G = (copa ? est.general : est.orden).filter(hizo);
        if (G.length) { tab.pista.podio(G.slice(0, 3)); if (!finPrevio) sonar("podio", G[0] === uid ? 1 : 2); }
        tab.puestos(est.jugadores.map(j => ({ id: j.uid, nombre: j.nombre, color: j.color, a: 1 })), null, false);
        tab.el.classList.add("en-podio");
        tab.panel(htmlFinal());
      }
      return;
    }
    if (est.fase === "espera" || est.etapa === "arranque") tab.panel(htmlEspera());
    else if (est.etapa === "resumen") tab.panel(htmlEtapa());
    else if (!ctx.mirando && est.metas[uid]) tab.panel(htmlLlegada());
    else tab.panel(null);
  }

  function actualizar(partida, estado) {
    const primera = !est;
    p = partida; est = estado;
    if (!raiz) return;
    if (primera && est.fase === "fin") finPrevio = true;    // se entra a mirar una sala ya terminada
    arma();
    pintaCabecera();
    raiz.classList.toggle("mirando", !juego());
    paso();
    if (est.fase === "fin") {
      vista.quieta(true); vista.suelta();
      if (!finPedido && !ctx.mirando && jugador(uid) && !(p.fin && p.fin.at)) {
        finPedido = true;
        Promise.resolve(terminar(est.ganador, est.motivo)).catch(() => { finPedido = false; })
          .then(() => fb.borraVivo(pid));
      }
      if (ctx.listo) ctx.listo();
    }
  }

  function destruir() {
    muerto = true;
    clearInterval(tick); clearTimeout(relevoT);
    if (window.visualViewport) window.visualViewport.removeEventListener("resize", teclado);
    if (desVivo) desVivo();
    if (vista) vista.destruir();
    if (tab) tab.destruir();
    if (raiz) raiz.remove();
  }

  return { montar, actualizar, destruir, ocupado: () => false };
}
