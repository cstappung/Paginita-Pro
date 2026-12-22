/* ============================================================
   El Topo — todo lo que se oye.

   Los efectos vienen en una tira (`juegos/topo/audio/efectos.mp3`) y el
   mapa de cada uno en `topo-sonidos.js`, generado; la fuente de los dos
   está en `juegos/topo/audio/fuente/`. Se tocan por el bus de efectos de
   `sonido.js`, así que obedecen al 🔊 y al deslizador «Efectos» de la sala.
   Mientras la tira no llega (o si no llega), suena el sintetizado de antes.

   LO QUE NO PUEDE PASAR: que el oído delate lo que la vista no ve. A los
   demás solo se les oye si están dibujados en tu pantalla: `oye` recibe la
   misma lista que se pinta (con niebla, paredes y túneles ya aplicados).
   Nada de pasos detrás de un muro ni ruidos de madriguera a ciegas.
   ============================================================ */
import { cargaTira, suena, tocaTira, variarMusica } from "./sonido.js";
import { TP_SONIDOS } from "./topo-sonidos.js";

const TIRA = "juegos/topo/audio/efectos.mp3";
/* El de consola que lo reemplaza si la tira no está. Los que no figuran se callan. */
const SUPLENTE = {
  clic: "clic", ataque: "revienta", muere: "pierde", campana: "entra", voto: "ficha", otroVoto: "ficha", mazo: "golpe", caida: "cae",
  disfraz: "salta", risa: "turno", lombriz: "explota", traga: "cae", eructo: "revienta", grunido: "golpe", festejo: "gana",
  saluda: "salta", baila: "salta", acusa: "golpe", llora: "pierde", apagon: "explota", radio: "explota", derrumbe: "explota", alarma: "turno", reparado: "hito",
  tunelBaja: "cae", tunelSale: "salta", tunelCambia: "clic", exito: "hito", fallo: "golpe", nota: "capta", ganaChampis: "victoria", ganaTopos: "derrota",
  madera: "madera", bola: "bola", carta: "carta", cosecha: "cosecha", cruje: "cruje", pone: "pone", revienta: "revienta", salta: "salta",
  aterriza: "aterriza", chapuzon: "chapuzon", lanza: "lanza", sirena: "sirena", tic: "ficha"
};

export const cargaSonTp = () => cargaTira(TIRA);

/** Toca un efecto. op: {vol, vel, pan, en (s de espera), i (qué toma)}. */
export function sonTp(n, op = {}) {
  const L = TP_SONIDOS[n];
  if (!L) return;
  const k = Number.isInteger(op.i) ? op.i % L.length : Math.floor(Math.random() * L.length);
  if (!tocaTira(TIRA, L[k], op) && SUPLENTE[n] && !op.en) suena(SUPLENTE[n], op.v);
}

/* ---------- las misiones ---------- */
const ESCALA = [0, 3, 5, 7, 10, 12, 15, 17];      // pentatónica menor: cualquier orden suena bien
const nota = (v = 1) => 2 ** (ESCALA[Math.max(0, Math.min(ESCALA.length - 1, Math.round(v) - 1))] / 12);
const azar = (a, b) => a + Math.random() * (b - a);
/** Lo que un minijuego llama `M.son(nombre, valor)`: los nombres son los de siempre. */
export function sonMini(n, v) {
  if (n === "capta") sonTp("nota", { vel: nota(v), v });
  else if (n === "hito") { sonTp("cosecha"); sonTp("nota", { vel: nota((v || 1) + 2), en: 0.07 }); }
  else if (n === "bola") sonTp("bola", { vel: 0.85 + 0.4 * (v || 0.5) + azar(-0.06, 0.06), vol: 0.8, v });
  else if (n === "ficha") sonTp("tic", { vel: azar(1, 1.2) });
  else sonTp(TP_SONIDOS[n] ? n : "clic", { vel: azar(0.95, 1.06), v });
}

/* ---------- las escenas ----------
   Cuándo suena qué, en ms desde que empieza la escena: los mismos tiempos
   que `topo-escenas.js`. Si allá se mueve un golpe, se mueve aquí. */
export const TP_GUION = {
  tecnico: [[160, "paso"], [390, "paso"], [500, "caida"], [620, "paso"], [850, "paso"], [1560, "saluda"], [2720, "risa", 0.35], [3080, "festejo", 0.8]],
  topo: [[260, "paso"], [490, "paso"], [720, "paso"], [950, "paso"], [1420, "disfraz"], [2320, "risa"]],
  muerte: [[220, "paso"], [450, "paso"], [680, "paso"], [1220, "ataque"], [1360, "muere"]],
  expulsa: [[420, "lombriz"], [2500, "traga"], [3480, "eructo"]],
  nadie: [[280, "lombriz", 0.8], [2440, "grunido"]],
  finChampis: [[120, "ganaChampis"], [1500, "festejo", 0.7]],
  finTopos: [[120, "ganaTopos"], [3900, "risa"]]
};
/** Un apuntador: se llama en cada cuadro con la escena y sus ms, y toca lo que acaba de cumplirse. */
export function apuntador() {
  let cual = "", van = 0;
  return (tipo, ms, id = tipo) => {
    const G = TP_GUION[tipo];
    if (!G) return;
    if (id !== cual) { cual = id; van = 0; }
    for (; van < G.length && ms >= G[van][0]; van++) {
      if (ms - G[van][0] < (G[van][1].startsWith("gana") ? 1500 : 260) && !document.hidden) sonTp(G[van][1], { vol: G[van][2] || 1 });   // al volver a la pestaña no suena todo junto; la cortina del final sí se espera
    }
  };
}

/* ---------- la huerta viva ---------- */
const PASO_MS = 230;                 // `camina` dura 460 ms y da dos pasos
const OIDO = 300;                    // hasta dónde se oye a otro, en px de mundo
const AL_EMPEZAR = { ataca: "ataque", baja: "tunelBaja", sube: "tunelSale", saluda: "saluda", baila: "baila", acusa: "acusa", llora: "llora" };
const AMBIENTE = [["ambHuerta", 0], ["ambAgua", 260], ["ambFuego", 260]];

export function crearOidoTp(fuentes) {
  /* fuentes: { ambAgua: [{x, y}], ambFuego: [{x, y}] } en px de mundo. */
  const quien = new Map();
  const amb = {}, cerca0 = {};
  let ultAmb = 0;
  function calla() { for (const k in amb) { amb[k].para(); delete amb[k]; } }
  return {
    /* `lista` es lo que se pintó este cuadro; `yo`, dónde estoy. Los míos (`m.yo`) suenan siempre
       salvo sus animaciones de una vez, que ya las toca el botón que las lanza. */
    oye(lista, yo, t) {
      const vistos = new Set();
      for (const m of lista) {
        const k = m.color;
        if (m.anim === "cuerpo" || m.anim === "cae") continue;
        vistos.add(k);
        const d = m.yo ? 0 : Math.hypot(m.x - yo.x, m.y - yo.y), v = Math.max(0, 1 - d / OIDO), pan = Math.max(-0.7, Math.min(0.7, (m.x - yo.x) / OIDO));
        let q = quien.get(k);
        if (!q) quien.set(k, q = { anim: m.anim, desde: m.desde, paso: Math.floor(t / PASO_MS) });
        if (m.anim !== q.anim || m.desde !== q.desde) {
          if (!m.yo && AL_EMPEZAR[m.anim] && v > 0.05 && m.anim !== q.anim) sonTp(AL_EMPEZAR[m.anim], { vol: 0.35 + 0.65 * v, pan });
          q.anim = m.anim; q.desde = m.desde;
        }
        const p = Math.floor((t + k * 37) / PASO_MS);
        if (p !== q.paso) {
          q.paso = p;
          if (m.anim === "camina" && v > 0.05) sonTp("paso", { vol: (m.yo ? 0.75 : 0.5) * v * v, pan, vel: azar(0.9, 1.12) + (k % 5) * 0.02 });
        }
      }
      for (const k of quien.keys()) if (!vistos.has(k)) quien.delete(k);
    },
    /* El fondo: la huerta siempre, el agua y la sopa según lo cerca que estés. `n` 0–1 baja todo. */
    ambiente(yo, n, t) {
      if (t - ultAmb < 300) return;
      ultAmb = t;
      if (!n || document.hidden) { calla(); return; }
      for (const [k, R] of AMBIENTE) {
        const cerca = !R ? 1 : Math.max(0, ...(fuentes[k] || []).map(f => 1 - Math.hypot(f.x - yo.x, f.y - yo.y) / R));
        const v = n * cerca;
        /* Al alejarse queda corriendo mudo un rato: quien ronda el borde no lo oye empezar una y otra vez. */
        if (amb[k]) { if (v > 0) cerca0[k] = t; if (t - cerca0[k] < 6000) amb[k].vol(v); else { amb[k].para(); delete amb[k]; } }
        else if (v > 0.02) { const s = tocaTira(TIRA, TP_SONIDOS[k][0], { vol: v, bucle: true }); if (s) { amb[k] = s; cerca0[k] = t; } }
      }
    },
    calla
  };
}

/** Qué tema toca ahora. Al final calla: suena la cortina de quien ganó. */
export function musicaTp(est) {
  variarMusica(!est ? "" : est.fase === "fin" ? "callada" : est.fase !== "jugando" ? "" : est.etapa === "reunion" || est.etapa === "expulsion" ? "reunion"
    : est.sabotaje && est.sabotaje.tipo === "gen" ? "peligro" : "");
}
