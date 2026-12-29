import { votacion, jugadasDe } from "./motor.js";
import MGM from "../../../juegos/minigolf/js/motor.js";

/* El reductor de la sala (`redMinigolf` en motor.js) lo busca aquí. */
globalThis.MinigolfMotor = globalThis.MinigolfMotor || MGM;

/* PRO GOLFITO: el cartero entre la sala y el juego.

   El juego vive en `juegos/minigolf/` como documento propio (también se
   juega ahí solo contra bots) y entra aquí en un iframe, igual que Clue.
   Este módulo no decide nada, traduce:

   - **De la base hacia el marco**: una vez `config` (quién soy, jugadores,
     opciones) y después, en cada cambio, el registro entero ya pasado por
     `votacion`. Los dos llevan `desfase`, porque el molino y el reloj se
     mueven con la hora del servidor.
   - **Del marco hacia la base**: cada golpe, que aquí se limpia, se firma
     con el uid y se fecha con `ahora()`. Solo viaja dirección, fuerza e
     instante: la bola la simula cada pantalla.
   - **El cartel del final espera a la bola**: mientras el último golpe
     rueda, `ocupado()` es verdad (como mucho `OCUPADO_MAX`). */
const PADRE = "minigolf-padre", HIJO = "minigolf-hijo";
const OCUPADO_MAX = 26000;

/* Lo que se deja pasar de cada jugada; null si no es una jugada del juego. */
const CAMPOS = {
  arranca: () => ({}),
  tiro: j => MGM.tiroValido(j) ? { dx: j.dx, dy: j.dy, f: j.f, r: j.r, ...(j.p ? { p: j.p } : {}) } : null,
  trampa: j => !MGM.trampaValida(j) ? null : MGM.TRAMPAS[j.p].pone ? { p: j.p, x: j.x, y: j.y, h: j.h } : { p: j.p, a: j.a },
  tarde: j => Number.isInteger(j.n) && j.n >= 0 ? { n: j.n } : null,
  piel: j => Number.isInteger(j.n) && j.n >= 0 && j.n < 32 ? { n: j.n } : null
};
export function limpia(j) {
  if (!j || !Object.prototype.hasOwnProperty.call(CAMPOS, j.t)) return null;
  const x = CAMPOS[j.t](j);
  return x && Object.assign({ t: j.t }, x);
}

export function crearMinigolf({ uid, jugar, terminar, mirando, ahora, inmersivo, listo: alListo }) {
  let host, frame, aviso, muerto = false, listo = false, configurado = false, cerrado = false;
  let partida = null, est = null, ultimo = "", animando = false, relojAnima = null;
  const juego = () => !!est?.jugadores?.some(j => j.uid === uid) && !mirando;
  const desfase = () => ahora() - Date.now();
  function ocupa(v) {
    clearTimeout(relojAnima);
    const antes = animando; animando = !!v;
    if (animando) relojAnima = setTimeout(() => ocupa(false), OCUPADO_MAX);
    else if (antes && alListo) alListo();
  }
  function enviar(tipo, datos = {}) {
    if (!muerto && frame?.contentWindow) frame.contentWindow.postMessage({ canal: PADRE, tipo, ...datos }, location.origin);
  }
  /* La configuración espera a que la sala arranque: de los asientos salen el orden y los equipos. */
  function reenvia() {
    if (!listo || !partida || !est || muerto || !est.listos) return;
    const lista = jugadasDe(votacion(partida).p);
    const firma = lista.length + ":" + JSON.stringify(lista[lista.length - 1] || 0);
    if (configurado && firma === ultimo) return;
    ultimo = firma;
    if (configurado) { enviar("jugadas", { lista, desfase: desfase() }); return; }
    configurado = true;
    enviar("config", { yo: uid, mirando: !juego(), desfase: desfase(), lista,
      o: { semilla: partida.semilla >>> 0, campo: partida.campo, hoyos: partida.hoyos, variante: partida.variante, dificultad: partida.dificultad, enLinea: true },
      jugadores: est.jugadores.map(j => ({ uid: j.uid, nombre: j.nombre || "Jugador" })) });
  }
  function mensaje(e) {
    if (muerto || e.source !== frame?.contentWindow || e.origin !== location.origin || e.data?.canal !== HIJO) return;
    const d = e.data;
    if (d.tipo === "listo") { listo = true; configurado = false; reenvia(); return; }     // (si el marco se recarga, se configura otra vez)
    if (d.tipo === "ocupado") { if (est?.fase === "fin" || !d.v) ocupa(d.v); return; }
    if (d.tipo === "pleno") { if (inmersivo) inmersivo(!enPleno()); return; }
    if (!juego() || d.tipo !== "jugar" || partida?.fin) return;
    const j = limpia(d.j);
    if (!j) return;
    /* Si la jugada no llegó a la base, el marco tiene que saberlo: si no, se queda esperando un golpe que nadie anotó. */
    const falla = err => { console.warn("[minigolf] no se pudo escribir la jugada", j.t, err || ""); enviar("rechazada", { t: j.t }); };
    Promise.resolve(jugar(Object.assign(j, { uid, at: ahora() }))).then(ok => { if (ok === false) falla(); }, falla);
  }
  function pintaAviso() {
    if (!aviso || !est) return;
    const n = est.jugadores.length, cupo = est.cupo || n;
    aviso.hidden = !!est.listos;
    aviso.textContent = est.listos ? "" : "Esperando jugadores en la salida… " + n + " de " + cupo;
  }
  /* Le cuenta al marco si la sala está a pantalla completa, para que su botón ⛶ lo diga. */
  const enPleno = () => document.documentElement.classList.contains("jg-inm");
  const avisaPleno = () => enviar("pleno", { v: enPleno() });
  function montar(el) {
    host = el; host.innerHTML = "";
    aviso = document.createElement("p");
    aviso.className = "jg-minigolf-aviso"; aviso.setAttribute("role", "status"); aviso.hidden = true;
    frame = document.createElement("iframe");
    frame.title = "PRO GOLFITO: partida en línea";
    frame.className = "jg-yemas-marco jg-minigolf-marco";
    frame.allow = "autoplay; fullscreen; gamepad";
    window.addEventListener("message", mensaje); window.addEventListener("resize", avisaPleno);
    frame.src = "juegos/minigolf/index.html?modo=online&v=mg-1";
    host.append(aviso, frame);
  }
  function actualizar(p, estado) {
    if (est && est.fase !== "fin" && estado.fase === "fin" && configurado) ocupa(true);
    partida = p; est = estado;
    pintaAviso(); reenvia();
    if (est.fase === "fin" && !partida.fin && juego() && !cerrado) {
      cerrado = true;
      Promise.resolve(terminar(est.ganador || "", est.motivo || "")).catch(() => { cerrado = false; });
    }
  }
  function destruir() {
    muerto = true; clearTimeout(relojAnima);
    window.removeEventListener("message", mensaje); window.removeEventListener("resize", avisaPleno);
    frame?.remove(); if (host) host.innerHTML = "";
  }
  return { montar, actualizar, destruir, ocupado: () => animando };
}
