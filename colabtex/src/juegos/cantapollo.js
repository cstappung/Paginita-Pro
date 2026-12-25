import { votacion, jugadasDe } from "./motor.js";
import CPM from "../../../juegos/cantapollo/js/motor.js";

/* El reductor de la sala (`redCantapollo` en motor.js) lo busca aquí. */
globalThis.CantaPolloMotor = globalThis.CantaPolloMotor || CPM;

/* ¡Canta, Pollo!: el cartero entre la sala y el juego.

   El juego vive entero en `juegos/cantapollo/` como documento propio (la
   sala de interrogatorio en 3D, la práctica contra bots) y entra aquí en un
   iframe, igual que Clue. Este módulo no decide nada: traduce.

   - **De la base hacia el marco**: una vez, `config` con quién soy, los
     jugadores y su promesa (`hmazo`), la semilla, el ritmo y mi secreto de
     `misPartidas`; después, en cada cambio, el registro entero ya pasado
     por `votacion`, para que una expulsión llegue como el abandono que es.
     Los dos llevan `desfase`: los plazos se miden con la hora del servidor.
   - **Del marco hacia la base**: cada jugada, que aquí se limpia, se firma
     con el uid y se fecha con `ahora()` (las reglas exigen un `at` de ahora).
   - **El final espera a las semillas**, como en Clue: con `fin` escrito ya
     no entra ninguna jugada, y sin ellas nadie puede revisar si el pollo
     contestó lo que no era.
   - **El cartel del final espera a la escena**: mientras el marco avisa que
     está animando, `ocupado()` es verdad; si nunca avisa que terminó,
     `OCUPADO_MAX` lo suelta igual. */
const PADRE = "cantapollo-padre", HIJO = "cantapollo-hijo";
const ESPERA_SEMILLAS = 12000;
const OCUPADO_MAX = 20000;

/* Lo que se deja pasar de cada jugada: el tipo, sus campos con su rango y
   nada más. Devuelve null si no es una jugada del juego. */
const entre = (v, max) => Number.isInteger(v) && v >= 0 && v < max;
const CAMPOS = {
  arranca: () => ({}),
  cierra: j => Number.isInteger(j.k) && typeof j.e === "string" ? { k: j.k, e: j.e.slice(0, 12) } : null,
  golpe: j => CPM.IDS.includes(j.g) ? { g: j.g } : null,
  charchazo: () => ({}),
  gesto: j => entre(j.g, 8) ? { g: j.g } : null,
  mana: j => Object.keys(CPM.MANAS).includes(j.g) ? { g: j.g } : null,
  pregunta: j => entre(j.c, CPM.NC) && entre(j.q, CPM.NQ) ? { c: j.c, q: j.q } : null,
  acusa: j => tres(j),
  confiesa: j => tres(j),
  resp: j => ["s", "n", "l"].includes(j.v) && entre(j.m, 4) ? { v: j.v, m: j.m } : null,
  cree: () => ({}),
  chamullo: () => ({}),
  fue: j => ({ m: !!j.m }),
  pista: j => entre(j.c, CPM.NC) && entre(j.q, CPM.NQ) ? Object.assign({ c: j.c, q: j.q }, typeof j.v === "boolean" ? { v: j.v } : {}) : null,
  veredicto: j => entre(j.n, CPM.NC + 1) ? { n: j.n } : null,
  sigue: () => ({}),
  s: j => Number.isFinite(Number(j.sem)) && typeof j.sal === "string" && j.sal.length <= 40 ? { sem: Number(j.sem), sal: j.sal } : null
};
const tres = j => [j.a, j.b, j.c].every(x => entre(x, CPM.NF)) ? { a: j.a, b: j.b, c: j.c } : null;
export function limpia(j) {
  if (!j || !Object.prototype.hasOwnProperty.call(CAMPOS, j.t)) return null;
  const x = CAMPOS[j.t](j);
  if (!x) return null;
  return Object.assign({ t: j.t }, Number.isInteger(j.r) ? { r: j.r } : {}, x);
}

export function crearCantapollo({ uid, jugar, terminar, mirando, secreto, ahora, listo: alListo }) {
  let host, frame, aviso, muerto = false, listo = false, configurado = false;
  let partida = null, est = null, ultimo = "", finDesde = 0, relojFin = null;
  let animando = false, relojAnima = null;
  function ocupa(v) {
    clearTimeout(relojAnima);
    const antes = animando;
    animando = !!v;
    if (animando) relojAnima = setTimeout(() => ocupa(false), OCUPADO_MAX);
    else if (antes && alListo) alListo();
  }

  const juego = () => !!est?.jugadores?.some(j => j.uid === uid) && !mirando;
  const desfase = () => ahora() - Date.now();

  function enviar(tipo, datos = {}) {
    if (muerto || !frame?.contentWindow) return;
    frame.contentWindow.postMessage({ canal: PADRE, tipo, ...datos }, location.origin);
  }

  async function configura() {
    configurado = true;
    const sec = juego() ? await secreto().catch(() => null) : null;
    if (muerto) return;
    enviar("config", {
      yo: uid, mirando: !juego(), semilla: partida.semilla >>> 0, ritmo: partida.ritmo || "normal", desfase: desfase(),
      sec: sec ? { sem: sec.sem, sal: sec.sal } : null,
      jugadores: est.jugadores.map(j => ({ uid: j.uid, nombre: j.nombre || "Jugador", hmazo: j.hmazo || "" }))
    });
    ultimo = "";
    reenvia();
  }

  /* La configuración espera a que la sala arranque: antes no se sabe quiénes
     van a estar, y de los asientos sale el orden de la silla. */
  function reenvia() {
    if (!listo || !partida || !est || muerto) return;
    if (!configurado) {
      if (est.listos) configura();
      return;
    }
    const lista = jugadasDe(votacion(partida).p);
    const firma = lista.length + ":" + (lista.length ? lista[lista.length - 1].k : "");
    if (firma === ultimo) return;
    ultimo = firma;
    enviar("jugadas", { lista, desfase: desfase() });
  }

  function mensaje(e) {
    if (muerto || e.source !== frame?.contentWindow || e.origin !== location.origin || e.data?.canal !== HIJO) return;
    const d = e.data;
    if (d.tipo === "listo") { listo = true; reenvia(); return; }
    if (d.tipo === "ocupado") { if (est?.fase === "fin" || !d.v) ocupa(d.v); return; }
    if (!juego() || d.tipo !== "jugar") return;
    const j = limpia(d.j);
    /* Tras el final solo se escribe la semilla (`jugar` deja pasar `s`). */
    if (!j || (partida?.fin && j.t !== "s")) return;
    Promise.resolve(jugar(Object.assign(j, { uid, at: ahora() })))
      .catch(err => console.warn("[cantapollo] no se pudo escribir la jugada", j.t, err));
  }

  function pintaAviso() {
    if (!aviso || !est) return;
    const n = est.jugadores.length, cupo = est.cupo || n;
    aviso.hidden = !!est.listos;
    aviso.textContent = est.listos ? "" : "Esperando gente para el interrogatorio… " + n + " de " + cupo +
      (cupo > 2 && n >= 2 ? " · el anfitrión puede empezar ya" : "");
  }

  function montar(el) {
    host = el; host.innerHTML = "";
    aviso = document.createElement("p");
    aviso.className = "jg-cantapollo-aviso";
    aviso.setAttribute("role", "status");
    aviso.hidden = true;
    frame = document.createElement("iframe");
    frame.title = "¡Canta, Pollo!: partida en línea";
    frame.className = "jg-yemas-marco jg-cantapollo-marco";
    frame.allow = "autoplay; fullscreen";
    window.addEventListener("message", mensaje);
    frame.src = "juegos/cantapollo/index.html?modo=online&v=cp-1";
    host.append(aviso, frame);
  }

  function actualizar(p, estado) {
    /* La última escena todavía no se ha visto: el cartel del final espera a
       que el marco avise (o a `OCUPADO_MAX`). Al entrar a una partida ya
       terminada no hay nada que esperar. */
    if (est && est.fase !== "fin" && estado.fase === "fin" && configurado) ocupa(true);
    partida = p; est = estado;
    pintaAviso();
    reenvia();
    cierre();
  }

  function cierre() {
    clearTimeout(relojFin);
    if (muerto || !est || est.fase !== "fin" || partida?.fin || !juego()) return;
    if (!finDesde) finDesde = Date.now();
    const faltan = est.jugadores.filter(j => !(est.fuera || {})[j.uid] && !(est.semillas || {})[j.uid]);
    if (!faltan.length || Date.now() - finDesde > ESPERA_SEMILLAS) {
      Promise.resolve(terminar(est.ganador || "", est.motivo || "")).catch(() => {});
    }
    relojFin = setTimeout(cierre, 1000);
  }

  function destruir() {
    muerto = true;
    clearTimeout(relojFin);
    clearTimeout(relojAnima);
    window.removeEventListener("message", mensaje);
    frame?.remove();
    if (host) host.innerHTML = "";
  }

  return { montar, actualizar, destruir, ocupado: () => animando };
}
