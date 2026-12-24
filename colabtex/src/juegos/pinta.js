import * as fb from "../fb-juegos.js";
import { crearMalla } from "./malla.js";
import { crearDirecto, OK_MS } from "./yemas-red.js";
import { crearBarraVoz } from "./voz-barra.js";

/* La Pinta — el cartero entre la sala y el juego (`juegos/pinta/index.html`,
   en un iframe). No simula nada: el directo (dónde está cada tití y sus
   manos) va por la malla WebRTC de Yemas, y al registro solo llegan los
   toques (`pinta`) y el fin de cada ronda (`tiempo`); ver `redPinta`. */
const PADRE = "pinta-padre", HIJO = "pinta-hijo";
const SRC = "juegos/pinta/index.html?modo=online&v=pinta-1";

export function crearPinta({ uid, pid, jugar, terminar, mirando }) {
  let host, frame, redEl, esperaEl, muerto = false, listo = false, configurado = false, parado = false, borrado = false, sinMalla = false;
  let partida = null, est = null, malla = null, reloj = null, pendiente = null, roster = "";
  const directo = crearDirecto({ uid, sano: u => !!malla?.sano(u), conectados: () => malla?.conectados() || [] });
  const juego = () => !mirando && !!est?.jugadores?.some(j => j.uid === uid);
  const nombre = u => est?.jugadores?.find(j => j.uid === u)?.nombre || "Jugador";
  const otros = () => (est?.jugadores || []).map(j => j.uid).filter(u => u !== uid && !est.fuera?.[u]);
  const voz = crearBarraVoz({ uid, pid, clave: "pinta", nota: "Pillarse es mejor a gritos.", nombre });

  function enviar(tipo, datos = {}) {
    if (!muerto && frame?.contentWindow) frame.contentWindow.postMessage({ canal: PADRE, tipo, ...datos }, location.origin);
  }
  function reenvia() {
    if (!listo || !partida || !est || !est.listos) return;
    if (!configurado) {
      configurado = true;
      enviar("config", { yo: uid, mirando: !juego(), variante: est.variante, mapa: est.mapa, rondas: est.rondas, tiempo: est.tiempo,
        jugadores: est.jugadores.map((j, i) => ({ uid: j.uid, nombre: j.nombre || "Jugador", orden: i })) });
      programa();
    }
    enviar("marcador", { est: { ronda: est.ronda, pintados: est.pintados, puntos: est.puntos, fuera: Object.keys(est.fuera || {}), fin: est.fase === "fin", motivoAnterior: est.motivoAnterior } });
  }
  function mensaje(e) {
    if (muerto || e.source !== frame?.contentWindow || e.origin !== location.origin || e.data?.canal !== HIJO) return;
    const d = e.data;
    if (d.tipo === "listo") { listo = true; configurado = false; reenvia(); return; }
    if (partida?.fin || !est || est.fase === "fin" || !juego() || est.fuera?.[uid]) return;
    const anota = j => jugar(j).catch(err => console.warn("[pinta] no se pudo anotar", j.t, err));
    if (d.tipo === "estado" && d.e && typeof d.e === "object") malla?.envia(directo.sale(d.e));
    // Lo que ya no vale (otra ronda, alguien que ya está pintado) ni se escribe.
    else if (d.tipo === "pinta" && d.r === est.ronda && typeof d.a === "string" && est.pintados.includes(uid) && !est.pintados.includes(d.a)) anota({ t: "pinta", uid, a: d.a, r: d.r });
    else if (d.tipo === "tiempo" && d.r === est.ronda) anota({ t: "tiempo", uid, r: d.r });
  }

  // ---------- el directo ----------
  function programa() {
    if (pendiente || parado) return;
    pendiente = setTimeout(() => { pendiente = null; if (configurado && !parado) enviar("vivo", { v: directo.mapa(otros()) }); }, 16);
  }
  const anuncia = () => malla?.envia(directo.anuncio());
  function pintaRed() {
    if (!redEl) return;
    let txt = "";
    if (sinMalla) txt = "No se pudo entrar al directo de la partida: recarga la página.";
    else if (configurado && !parado) {
      const malos = directo.inalcanzables(otros());
      if (malos.length) txt = "Sin conexión con " + malos.map(nombre).join(", ") + ". Puede que cerrara la pestaña, o que sus redes no dejen una conexión directa (los datos del celular suelen bloquearla).";
    }
    redEl.hidden = !txt;
    if (redEl.textContent !== txt) redEl.textContent = txt;
  }
  function arrancaDirecto() {
    if (malla || parado) return;
    malla = crearMalla({
      uid, senal: fb.senalMalla(pid, uid), quiere: u => !!est?.jugadores?.some(j => j.uid === u) || juego(),
      alDatos: (u, d) => { const r = directo.recibe(u, d); if (r.reenvia) malla.envia(r.reenvia.d, r.reenvia.a); if (r.cambio) programa(); },
      alCambiar: () => { anuncia(); programa(); },
    });
    malla.entrar().then(ok => { if (!ok && !parado) { sinMalla = true; pintaRed(); } }, err => { console.warn("[pinta] malla", err); sinMalla = true; pintaRed(); });
    reloj = setInterval(() => { anuncia(); programa(); pintaRed(); }, OK_MS);
  }
  function paraDirecto() { parado = true; malla?.salir(); clearInterval(reloj); clearTimeout(pendiente); pintaRed(); }

  function pantallaCompleta() {
    const pide = frame?.requestFullscreen || frame?.webkitRequestFullscreen;
    if (!pide) return false;
    try { pide.call(frame, { navigationUI: "hide" })?.then?.(() => frame.contentWindow?.focus(), () => {}); } catch { return false; }
    return true;
  }
  function montar(el) {
    host = el; host.innerHTML = "";
    const p = c => { const x = document.createElement("p"); x.className = c; x.hidden = true; x.setAttribute("role", "status"); return x; };
    esperaEl = p("jg-yemas-aviso"); redEl = p("jg-yemas-aviso jg-yemas-red");
    const barra = document.createElement("div");
    frame = document.createElement("iframe");
    frame.title = "La Pinta — partida en línea";
    frame.className = "jg-yemas-marco jg-pinta-marco";
    frame.allow = "fullscreen; gamepad; xr-spatial-tracking";
    frame.setAttribute("allowfullscreen", "");
    window.addEventListener("message", mensaje);
    frame.src = SRC;
    host.append(esperaEl, redEl, barra, frame);
    voz.montar(barra);
  }
  function actualizar(p, estado) {
    partida = p; est = estado;
    const n = est.jugadores.length;
    esperaEl.hidden = est.listos || !!p.fin;
    if (!esperaEl.hidden) esperaEl.textContent = `Esperando titíes: ${n} de ${est.cupo}` + (n >= 2 ? " · el anfitrión puede empezar ya" : "");
    voz.actualizar(juego(), p.origen);
    if (!p.fin && est.listos) {
      arrancaDirecto();
      const f = est.jugadores.map(j => j.uid).join() + "|" + Object.keys(est.fuera || {}).join();
      if (f !== roster) { roster = f; malla?.revisa(); }
    }
    reenvia();
    if (est.fase === "fin" && !p.fin && juego()) terminar(est.ganador, est.motivo);
    if (p.fin && !parado) paraDirecto();
    if (p.fin && !borrado && juego()) { borrado = true; fb.borraYemasVivo(pid); }
  }
  function destruir() {
    muerto = true; paraDirecto(); voz.destruir();
    window.removeEventListener("message", mensaje);
    frame?.remove();
    if (host) host.innerHTML = "";
  }
  return { montar, actualizar, destruir, pantallaCompleta };
}
