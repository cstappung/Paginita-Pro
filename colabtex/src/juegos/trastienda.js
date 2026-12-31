import * as fb from "../fb-juegos.js";
import { crearMalla } from "./malla.js";
import { candado } from "./candado.js";
import { crearDirecto, OK_MS } from "./yemas-red.js";
import { varianteTrastienda } from "./motor.js";
import { avanceTrastienda } from "./trastienda-avance.js";

/* Trastienda — el cartero entre la sala y el juego, hermano del de Boxhead.

   El juego vive entero en `juegos/trastienda/` y entra aquí en un iframe.
   Este módulo no simula nada: traduce.

   - **El directo va de navegador a navegador** (`malla.js` + `yemas-red.js`):
     dónde está cada uno, lo que hizo y, de quien dirige, el Inquilino.
   - **La voz también** (`voz.js`, dentro del marco: el micrófono y las
     conexiones viven ahí, porque es el juego quien sabe a qué distancia está
     cada uno). De aquí sale solo el buzón, `fb.senalVoz`, con `voz`.
   - **Al registro va solo cómo le fue a cada uno** (`hecho`, una vez, lo
     escribe su dueño) y el `cierra` de quien ve que ya no queda nadie
     adentro, por si a alguien se le cerró la pestaña.
   - **La configuración espera a que la sala arranque**: cuántos son decide
     dónde parte cada uno.
   - **«Volver a jugar» es una sala nueva, pero el marco es el mismo**: el
     anfitrión lo aprieta adentro del juego, la página abre la revancha y lleva
     a todos sin preguntar, y `pasa` cambia este cartero de sala. Sacar el
     marco de la página lo recargaría y se perdería la pantalla completa. */
const PADRE = "trastienda-padre", HIJO = "trastienda-hijo";

export function crearTrastienda({ uid, pid, jugar, terminar, mirando, otra, empezar, salir }) {
  let host, frame, aviso, redEl, muerto = false, listo = false, configurado = false;
  let partida = null, est = null, borrado = false;
  let malla = null, reloj = null, pendiente = null, parado = false, rosterFirma = "", sinMalla = false;
  const nuevoDirecto = () => crearDirecto({ uid, sano: u => !!malla?.sano(u), conectados: () => malla?.conectados() || [] });
  let directo = nuevoDirecto();
  // `vivo`: la vio andando (una sala vieja, abierta ya terminada, muestra el cartel de la página). `previos`: con quiénes se jugó la anterior.
  let vivo = false, previos = null, desde = Date.now(), partiendo = 0, relojSala = 0, apuntado = false;

  let buzon = null, offMensajes = null, offPresentes = null;   // el de la voz

  const esJugador = u => !!est?.jugadores?.some(j => j.uid === u);
  const juego = () => esJugador(uid) && !mirando;
  const nombre = u => est?.jugadores?.find(j => j.uid === u)?.nombre || "Jugador";
  const ent = (x, max) => Number.isInteger(x) && x >= 0 && x <= max ? x : 0;

  function enviar(tipo, datos = {}) {
    if (muerto || !frame?.contentWindow) return;
    frame.contentWindow.postMessage({ canal: PADRE, tipo, ...datos }, location.origin);
  }

  function reenvia() {
    if (!listo || !partida || !est) return;
    if (!configurado) {
      if (!est.listos) return;
      configurado = true;
      enviar("config", {
        yo: uid, sala: pid, origen: partida.origen || "", mirando: !juego(), semilla: (partida.semilla >>> 0) || 1, nivel: est.nivel, anfitrion: partida.anfitrion || "",
        jugadores: est.jugadores.map(j => ({ uid: j.uid, nombre: j.nombre || "Jugador" }))
      });
      programa();
    }
    enviar("marcador", { fuera: Object.keys(est.fuera || {}), hechos: est.hechos || {}, nivel: est.nivel, fin: est.fase === "fin" });
  }

  function mensaje(e) {
    if (muerto || e.source !== frame?.contentWindow || e.origin !== location.origin || e.data?.canal !== HIJO) return;
    const d = e.data;
    if (d.tipo === "listo") { if (listo) configurado = false; listo = true; reenvia(); return; } // otra vez: el marco se recargó solo, y sin su configuración se quedaba esperando a la sala
    if (d.tipo === "voz" && juego()) { vozDe(d); return; }   // se sigue hablando después del final
    if (d.tipo === "salir") { salir?.(); return; }
    if (d.tipo === "otra" && juego()) { // vuelve a partir, con el nivel que se acaba de jugar o por la antesala
      Promise.resolve(otra?.({ variante: varianteTrastienda(ent(d.nivel, 7)) })).then(ok => { if (!ok) enviar("falla", { que: "otra" }); });
      return;
    }
    if (partida?.fin || !juego()) return;   // un mirón no escribe
    const anota = j => jugar(j).catch(err => console.warn("[trastienda] no se pudo anotar", j.t, err));
    if (d.tipo === "estado" && d.e && typeof d.e === "object") malla?.envia(directo.sale(d.e));
    else if (d.tipo === "hecho" && (d.q === "sale" || d.q === "muere")) anota({ t: "hecho", uid, q: d.q, s: ent(d.s, 86400), n: ent(d.n, 7), b: ent(d.b, 3), r: ent(d.r, 99), v: ent(d.v, 99) });
    else if (d.tipo === "nivel" && ent(d.n, 7)) jugar({ t: "nivel", uid, n: ent(d.n, 7) }).catch(() => false).then(ok => { if (!ok) enviar("falla", { que: "nivel" }); });
    else if (d.tipo === "cierra") anota({ t: "cierra", uid });
  }

  // ---------- el buzón de la voz ----------
  function cuelga() {
    offMensajes?.(); offPresentes?.();
    offMensajes = offPresentes = null;
    buzon?.sale();
    buzon = null;
  }
  function vozDe(d) {
    if (d.q === "sale") cuelga();
    else if (d.q === "envia") { if (buzon && d.para !== uid && esJugador(d.para) && d.m && typeof d.m === "object") buzon.envia(d.para, d.m); }
    else if (d.q === "entra" && typeof d.s === "string" && /^[a-z0-9]{1,16}$/.test(d.s)) {
      cuelga();
      const b = buzon = fb.senalVoz(pid, uid);
      offMensajes = b.alMensajes((de, m) => enviar("voz", { q: "mensaje", de, m }));
      b.entra(d.s).then(() => {
        if (buzon !== b) return;
        enviar("voz", { q: "dentro" });
        offPresentes = b.alPresentes(v => enviar("voz", { q: "presentes", v }));
      }, err => { console.warn("[trastienda] voz", err); if (buzon === b) { cuelga(); enviar("voz", { q: "falla" }); } });
    }
  }

  // ---------- el directo ----------
  const otros = () => (est?.jugadores || []).map(j => j.uid).filter(u => u !== uid && !est.fuera?.[u]);
  function programa() {
    if (pendiente || parado) return;
    pendiente = setTimeout(() => {
      pendiente = null;
      if (configurado && !parado) enviar("vivo", { v: directo.mapa(otros()) });
    }, 16);
  }
  const anuncia = () => malla?.envia(directo.anuncio());

  function pintaRed() {
    if (!redEl) return;
    let txt = "";
    if (sinMalla) txt = "No se pudo entrar al directo de la partida: recarga la página.";
    else if (configurado && !parado) {
      const malos = directo.inalcanzables(otros()), estan = new Set(malla?.presentes() || []);
      const idos = malos.filter(u => !estan.has(u)), red = malos.filter(u => estan.has(u));
      const lista = us => us.map(nombre).join(", "), partes = [];
      if (idos.length) partes.push(lista(idos) + (idos.length > 1 ? " no están" : " no está") + " en la partida ahora.");
      if (red.length) partes.push("Sin conexión con " + lista(red) + ". Prueben otra red: los datos del celular suelen bloquearla.");
      txt = partes.join(" ");
    }
    redEl.hidden = !txt;
    if (redEl.textContent !== txt) redEl.textContent = txt;
  }

  function arrancaDirecto() {
    if (malla || parado) return;
    malla = crearMalla({
      uid, senal: fb.senalMalla(pid, uid),
      quiere: u => juego() || esJugador(u),
      alDatos: (u, d) => {
        const r = directo.recibe(u, d);
        if (r.reenvia) malla.envia(r.reenvia.d, r.reenvia.a);
        if (r.cambio) programa();
      },
      alCambiar: () => { anuncia(); programa(); },
    });
    const falla = err => { if (err) console.warn("[trastienda] malla", err); if (!parado) { sinMalla = true; pintaRed(); } };
    malla.entrar().then(ok => { if (!ok) falla(); }, falla);
    reloj = setInterval(() => { anuncia(); programa(); pintaRed(); }, OK_MS);
  }
  function paraDirecto() {
    parado = true;
    malla?.salir();
    clearInterval(reloj);
    clearTimeout(pendiente);
    pintaRed();
  }

  function pantallaCompleta() {
    const pide = frame?.requestFullscreen || frame?.webkitRequestFullscreen;
    if (!pide) return false;
    try { pide.call(frame, { navigationUI: "hide" })?.then?.(() => frame.contentWindow?.focus(), () => {}); } catch { return false; }
    frame.contentWindow?.focus();
    return true;
  }

  let quitaCandado = null;
  function montar(el) {
    host = el; host.innerHTML = "";
    const parrafo = clase => { const p = document.createElement("p"); p.className = clase; p.setAttribute("role", "status"); p.hidden = true; return p; };
    aviso = parrafo("jg-yemas-aviso");
    redEl = parrafo("jg-yemas-aviso jg-yemas-red");
    redEl.setAttribute("translate", "no");   // lleva nombres de personas
    frame = document.createElement("iframe");
    frame.title = "Trastienda, partida en línea";
    frame.className = "jg-yemas-marco jg-trastienda-marco";
    frame.allow = "fullscreen; autoplay; microphone";   // el micrófono, para la voz
    window.addEventListener("message", mensaje);
    frame.src = "juegos/trastienda/index.html?modo=online&v=trastienda-8";
    host.append(aviso, redEl, frame);
    quitaCandado = candado(e => e === frame);
  }

  /* La sala que sigue parte sola: apenas estén los de antes, o a los diez segundos
     con los que haya. La abre quien la creó, así que solo su pestaña lo hace. */
  function esperaGente() {
    if (muerto || !partida?.origen || !est || est.listos || partida.fin) { clearInterval(relojSala); relojSala = 0; return; }
    if (!relojSala) relojSala = setInterval(esperaGente, 500);
    const faltan = (previos || []).filter(j => !esJugador(j.uid)), n = est.jugadores.length, tarde = Date.now() - desde > 10000;
    enviar("espera", { t: n < 2 && tarde ? "Nadie más llegó todavía. Apenas entre alguien, parten." : faltan.length ? "Esperando a " + faltan.map(j => j.nombre || "Jugador").join(", ") + "…" : "Partiendo…" });
    if (partida.anfitrion !== uid || partiendo || n < 2 || !(tarde || (previos && !faltan.length))) return;
    partiendo = 1; Promise.resolve(empezar?.()).catch(() => { partiendo = 0; });
  }

  function actualizar(p, estado) {
    partida = p; est = estado;
    if (!p.fin && est.fase !== "fin") vivo = true;
    esperaGente();
    if (!apuntado && est.hechos?.[uid]?.q === "sale" && est.nivel) { apuntado = true; avanceTrastienda(uid, est.nivel); }
    const n = est.jugadores.length, cupo = est.cupo || n;
    aviso.hidden = !!est.listos;
    aviso.textContent = est.listos ? "" : `Esperando jugadores… ${n} de ${cupo}${n >= 2 ? " · el anfitrión puede empezar ya" : ""}`;
    if (!p.fin) {
      arrancaDirecto();
      const firma = est.jugadores.map(j => j.uid).join() + "|" + Object.keys(est.fuera || {}).join();
      if (firma !== rosterFirma) { rosterFirma = firma; malla?.revisa(); }
    }
    reenvia();
    if (est.fase === "fin" && !p.fin && juego()) terminar(est.ganador, est.motivo);
    if (p.fin && !parado) {
      paraDirecto();
      // El resultado y la revancha los pinta la página: a pantalla completa quedarían detrás del marco.
      if (!terminaAdentro()) setTimeout(() => { if (!muerto && document.fullscreenElement === frame) document.exitFullscreen?.().catch(() => {}); }, 5000);
    }
    if (p.fin && !borrado && juego()) { borrado = true; fb.borraYemasVivo(pid); }
  }

  // Quien jugó hasta el final lo ve adentro, con sus botones; los demás, en el cartel de la página.
  const terminaAdentro = () => vivo && juego() && !!est?.hechos?.[uid];

  // La misma pantalla, otra sala (ver arriba). La página ya entró en ella.
  function pasa(otroPid) {
    cuelga();
    paraDirecto();
    previos = (est?.jugadores || []).filter(j => !est.fuera?.[j.uid]).map(j => ({ uid: j.uid, nombre: j.nombre }));
    pid = otroPid; malla = null; directo = nuevoDirecto(); partida = est = null; pendiente = null;
    configurado = parado = borrado = sinMalla = vivo = apuntado = false; rosterFirma = ""; partiendo = 0; desde = Date.now();
  }

  function destruir() {
    muerto = true;
    cuelga();
    clearInterval(relojSala);
    quitaCandado?.();
    paraDirecto();
    window.removeEventListener("message", mensaje);
    frame?.remove();
    if (host) host.innerHTML = "";
  }

  return { montar, actualizar, destruir, pantallaCompleta, pasa,
    /* El cartel de la página y su «Pedir revancha» no salen encima del final del juego. */
    ocupado: terminaAdentro,
    /* ¿Seguir al anfitrión a la partida nueva sin preguntar? */
    sigue: () => vivo && juego() };
}
