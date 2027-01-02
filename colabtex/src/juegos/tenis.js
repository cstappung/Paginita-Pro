import * as fb from "../fb-juegos.js";
import { crearMalla } from "./malla.js";
import { crearReloj } from "./hero-sala.js";
import { crearMandoCelular } from "./mando-celular.js";
import { lookVisible } from "./rock-datos.js";

/* PRO TENIS en línea — el cartero entre la sala y el partido (`juegos/club/tenis/?modo=online`).

   - **Los golpes van de navegador a navegador** por la malla (`malla.js`, buzón en `vivo/<pid>/rtc`): cada uno simula
     el partido completo y se corrige con lo que llega (colabtex/src/tenis/rollback.js). Nada de eso toca la base.
   - **Al registro van cuatro cosas** (`redTenis` en motor.js): listo, go, el juego que uno perdió y el abandono.
   - **Parten a la vez**: el asiento 0 anota `go` con su hora, y el otro mide el desfase entre los dos relojes por la
     malla (`crearReloj`, como PRO HERO). */
const PADRE = "tenis-padre", HIJO = "tenis-hijo", SRC = "juegos/club/tenis/index.html?modo=online&v=tenis-1";

/* El marco del tenis (sala y Solo Club) pide el rockero de alguien: el que se viste en la Batalla de Rock. `propias`
   (promesa) son las piezas que la cuenta tiene; sin ellas se ve lo inicial. */
let propiasDe = async () => null;
export const fijaPropiasTenis = f => { propiasDe = f; };
export async function rockeroDe(uid) { if (!uid) return null; const crudo = await fb.leeRockLook(uid).catch(() => null); if (!crudo) return null; try { return lookVisible(crudo, (await propiasDe(uid)) || []); } catch { return null; } }

export function crearTenis({ uid, pid, jugar, terminar, mirando }) {
  let host, frame, redEl, muerto = false, listo = false, partida = null, est = null, malla = null, reloj = null, parado = false, borrado = false, goEnv = false, goMio = false, firma = "", roster = "", sinMalla = false;
  const looks = {}, hora = crearReloj(), anotados = new Set();
  const js = () => est?.jugadores || [], asiento = u => js().findIndex(j => j.uid === u), juego = () => asiento(uid) >= 0 && !mirando, otro = () => js().find(j => j.uid !== uid)?.uid || "", nombre = u => js().find(j => j.uid === u)?.nombre || "Jugador";
  const enviar = (tipo, d = {}) => { if (!muerto) frame?.contentWindow?.postMessage({ canal: PADRE, tipo, ...d }, location.origin); };
  const mando = crearMandoCelular({ uid, enviar: d => { if (!muerto) frame?.contentWindow?.postMessage({ canal: PADRE, ...d }, location.origin); } });
  const anota = j => jugar({ ...j, uid }).catch(e => console.warn("[tenis] no se pudo anotar", j.t, e));
  const ahora = () => { const d = js()[0]?.uid; if (!d || d === uid) return fb.ahora(); const o = hora.desfase(d); return o === null ? fb.ahora() : Date.now() + o; }, mandaHora = () => enviar("hora", { off: ahora() - Date.now() });

  function reenvia() {
    if (!listo || !est || js().length < 2) return;
    const c = { yo: mirando || asiento(uid) < 0 ? 0 : asiento(uid), mirando: !juego(), nombres: js().map(j => j.nombre || "Jugador"), listos: js().map(j => !!est.preparados?.[j.uid]), looks: js().map(j => looks[j.uid] || null), op: { semilla: (partida.semilla | 0) || 1, piso: est.piso, juegos: est.meta, ia: [null, null], saca: 0, dobles: est.dobles } }, f = JSON.stringify(c);
    if (f !== firma) { firma = f; enviar("config", c); }
    if (!est.go && juego() && asiento(uid) === 0 && !goEnv && js().every(j => est.preparados?.[j.uid])) { goEnv = true; anota({ t: "go", at: Math.round(fb.ahora()) }); }
    if (est.go && !goMio) { goMio = true; mandaHora(); enviar("go", { at: est.go }); }
    if (est.fase === "fin") enviar("acabo", { texto: est.motivo === "abandono" ? "Tu rival dejó el partido" : "" });
  }
  function mensaje(e) {
    if (muerto || e.source !== frame?.contentWindow || e.origin !== location.origin || e.data?.canal !== HIJO) return; const d = e.data;
    if (d.tipo === "listo") { listo = true; firma = ""; goMio = false; reenvia(); return; }
    if (d.tipo === "mando") { mando.atiende(d); return; } if (partida?.fin || !juego()) return;
    if (d.tipo === "preparado" && !est.preparados?.[uid]) anota({ t: "listo" });
    else if (d.tipo === "estado" && d.e && typeof d.e === "object") malla?.envia({ y: "j", e: d.e });
    else if (d.tipo === "juego" && Number.isInteger(d.n) && !anotados.has(d.n)) { anotados.add(d.n); anota({ t: "juego", n: d.n }); }
  }
  function alDatos(u, d) {
    if (d?.y === "tic") { if (asiento(uid) === 0 && Number.isFinite(d.a)) malla.envia(hora.tac(d, fb.ahora()), [u]); return; }
    if (d?.y === "tac") { if (asiento(u) === 0) { hora.recibe(u, d); mandaHora(); } return; }
    if (d?.y === "j" && asiento(u) >= 0 && d.e && typeof d.e === "object" && (juego() ? u === otro() : asiento(u) === 0)) enviar("vivo", { e: d.e });
  }
  function pintaRed() {
    if (!redEl) return; let t = ""; const o = otro();
    if (sinMalla) t = "No se pudo entrar al directo de la sala: recarga la página."; else if (est && !parado && juego() && o && !est.fuera?.[o] && malla && !malla.sano(o)) t = (malla.presentes() || []).includes(o) ? "Conectando con " + nombre(o) + "… Si no avanza, una de las dos redes no deja la conexión directa (los datos del celular suelen bloquearla)." : nombre(o) + " todavía no abre la partida, o cerró la pestaña.";
    redEl.hidden = !t; if (redEl.textContent !== t) redEl.textContent = t;
  }
  function arranca() {
    if (malla || parado) return; malla = crearMalla({ uid, senal: fb.senalMalla(pid, uid), quiere: u => juego() || asiento(u) >= 0, alDatos, alCambiar: pintaRed });
    malla.entrar().then(ok => { if (!ok && !parado) { sinMalla = true; pintaRed(); } }, e => { console.warn("[tenis] malla", e); sinMalla = true; pintaRed(); });
    reloj = setInterval(() => { const d = js()[0]?.uid; if (d && d !== uid && malla.sano(d)) malla.envia(hora.tic(), [d]); pintaRed(); }, 1000);
  }
  function para() { parado = true; malla?.salir(); clearInterval(reloj); pintaRed(); }
  return {
    montar(el) {
      host = el; host.innerHTML = ""; redEl = document.createElement("p"); redEl.className = "jg-yemas-aviso jg-yemas-red"; redEl.setAttribute("role", "status"); redEl.hidden = true;
      frame = document.createElement("iframe"); frame.title = "PRO TENIS — partido en línea"; frame.className = "jg-yemas-marco jg-tenis-marco"; frame.allow = "autoplay; fullscreen"; frame.setAttribute("allowfullscreen", ""); window.addEventListener("message", mensaje); frame.src = SRC; host.append(redEl, frame);
    },
    actualizar(p, estado) {
      partida = p; est = estado; const f = js().map(j => j.uid).join() + Object.keys(est.fuera || {}).join();
      if (!p.fin && js().length > 1) { arranca(); if (f !== roster) { roster = f; malla?.revisa(); for (const j of js()) if (!(j.uid in looks)) { looks[j.uid] = null; rockeroDe(j.uid).then(l => { if (l && !muerto) { looks[j.uid] = l; reenvia(); } }); } } }
      reenvia(); if (est.fase === "fin" && !p.fin && juego()) terminar(est.ganador, est.motivo); if (p.fin && !parado) setTimeout(para, 4000); if (p.fin && !borrado && juego()) { borrado = true; setTimeout(() => fb.borraYemasVivo(pid), 4500); }
    },
    destruir() { muerto = true; mando.destruir(); para(); window.removeEventListener("message", mensaje); frame?.remove(); if (host) host.innerHTML = ""; },
    pantallaCompleta() { const q = frame?.requestFullscreen || frame?.webkitRequestFullscreen; if (!q) return false; try { q.call(frame, { navigationUI: "hide" })?.then?.(() => frame.contentWindow?.focus(), () => {}); } catch { return false; } return true; },
  };
}
