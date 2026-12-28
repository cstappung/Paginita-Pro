import * as fb from "../fb-juegos.js";
import { crearMalla } from "./malla.js";
import { candado } from "./candado.js";
import { crearBarraVoz } from "./voz-barra.js";
import { mapaYemas2 } from "./motor.js";
import { crearDirecto, OK_MS } from "./yemas-red.js";

/* Yemas 2 — el cartero entre la sala y el juego, hermano del de Yemas.

   El juego vive entero en `juegos/yemas2/` y entra aquí en un iframe. Este
   módulo no simula nada: traduce.

   - **El directo va de navegador a navegador** (`malla.js` + `yemas-red.js`):
     dónde está cada huevo, sus golpes y, de quien dirige, la horda entera y
     lo comprado del mapa. Nunca pasa por la base.
   - **Al registro va solo lo que decide el final**: cada `ronda` nueva (la
     escribe quien dirige), cada `muere` (su dueño) y el `alba`.
     `vuelve` es quien regresa en una etapa de la misión del Balneario (ahí no
     hay rondas), `cuenta` guarda los puntos de quien llega vivo a su final y `marea` la cierra: con ella la partida termina para todos.
   - **La configuración espera a que la sala arranque**: el asiento decide el
     aspecto y quién dirige.
   - La barra de voz es la de la sala (`voz-barra.js`); el marco avisa cuándo
     se aprieta la V y recibe quién habla para pintarlo. */
const PADRE = "yemas2-padre", HIJO = "yemas2-hijo";

export function crearYemas2({ uid, pid, jugar, terminar, mirando }) {
  let host, frame, aviso, redEl, muerto = false, listo = false, configurado = false;
  let partida = null, est = null, borrado = false;
  let malla = null, reloj = null, pendiente = null, parado = false, rosterFirma = "", sinMalla = false;
  const directo = crearDirecto({ uid, sano: u => !!malla?.sano(u), conectados: () => malla?.conectados() || [] });

  const esJugador = u => !!est?.jugadores?.some(j => j.uid === u);
  const juego = () => esJugador(uid) && !mirando;
  const nombre = u => est?.jugadores?.find(j => j.uid === u)?.nombre || "Huevo";
  const ent = (x, max) => Number.isInteger(x) && x >= 0 && x <= max ? x : 0;
  const voz = crearBarraVoz({
    uid, pid, clave: "yemas2", nombre, nota: "Habla con la sala mientras juegan.",
    alCambiar: s => enviar("voces", { en: s.activo ? [uid, ...s.pares.map(x => x.uid)] : [], hablan: s.hablan }),
  });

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
        yo: uid, mirando: !juego(), semilla: (partida.semilla >>> 0) || 1,
        jugadores: est.jugadores.map((j, i) => ({ uid: j.uid, nombre: j.nombre || "Huevo", orden: i }))
      });
      programa();
    }
    enviar("marcador", { fuera: Object.keys(est.fuera || {}), caidos: est.caidos || [], ronda: est.ronda || 1, fin: est.fase === "fin" });
  }

  function mensaje(e) {
    if (muerto || e.source !== frame?.contentWindow || e.origin !== location.origin || e.data?.canal !== HIJO) return;
    const d = e.data;
    if (d.tipo === "listo") { listo = true; reenvia(); return; }
    if (d.tipo === "hablar") { voz.hablar(!!d.on); return; }
    if (partida?.fin || !juego()) return;   // un mirón no escribe
    const anota = j => jugar(j).catch(err => console.warn("[yemas2] no se pudo anotar", j.t, err));
    if (d.tipo === "estado" && d.e && typeof d.e === "object") malla?.envia(directo.sale(d.e));
    else if (d.tipo === "muere") anota({ t: "muere", uid, pts: ent(d.pts, 1e8), zk: ent(d.zk, 1e6), r: ent(d.r, 1e4) });
    else if (d.tipo === "ronda" && Number.isInteger(d.r) && d.r === (est?.ronda || 1) + 1) anota({ t: "ronda", uid, r: d.r });
    else if (d.tipo === "alba" && !est?.alba) anota({ t: "alba", uid });
    else if (d.tipo === "vuelve") anota({ t: "vuelve", uid });
    else if (d.tipo === "cuenta") anota({ t: "cuenta", uid, pts: ent(d.pts, 1e8), zk: ent(d.zk, 1e6) });
    else if (d.tipo === "marea" && est?.fase === "jugando") anota({ t: "marea", uid });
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
    const falla = err => { if (err) console.warn("[yemas2] malla", err); if (!parado) { sinMalla = true; pintaRed(); } };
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
    const barra = document.createElement("div");
    frame = document.createElement("iframe");
    frame.title = "Yemas 2, partida en línea";
    frame.className = "jg-yemas-marco jg-yemas2-marco";
    frame.allow = "fullscreen; autoplay; gamepad";
    window.addEventListener("message", mensaje);
    host.append(aviso, redEl, barra, frame);
    voz.montar(barra);
    quitaCandado = candado(e => e === frame);
  }

  function actualizar(p, estado) {
    partida = p; est = estado;
    // El mapa lo dice la partida: el marco se carga recién cuando se sabe cuál es.
    if (!frame.src) frame.src = `juegos/yemas2/index.html?modo=online&mapa=${mapaYemas2(p)}&v=yemas2-2`;
    const n = est.jugadores.length, cupo = est.cupo || n;
    aviso.hidden = !!est.listos;
    aviso.textContent = est.listos ? "" : `Esperando huevos… ${n} de ${cupo} · el anfitrión puede empezar ya`;
    voz.actualizar(juego(), p.origen);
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
      setTimeout(() => { if (!muerto && document.fullscreenElement === frame) document.exitFullscreen?.().catch(() => {}); }, 6000);
    }
    if (p.fin && !borrado && juego()) { borrado = true; fb.borraYemasVivo(pid); }
  }

  function destruir() {
    muerto = true;
    voz.destruir();
    quitaCandado?.();
    paraDirecto();
    window.removeEventListener("message", mensaje);
    frame?.remove();
    if (host) host.innerHTML = "";
  }

  return { montar, actualizar, destruir, pantallaCompleta };
}
