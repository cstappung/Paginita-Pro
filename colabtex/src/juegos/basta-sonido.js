/* ============================================================
   Basta — todo lo que se oye: papel, lápiz, madera y campanitas.

   Los efectos vienen en una tira (`juegos/basta/audio/efectos.mp3`) y el
   mapa de sus tomas en `basta-sonidos.js`, generado; la fuente de los dos
   está en `juegos/basta/audio/fuente/`. Se tocan por el bus de efectos de
   `sonido.js`, así que obedecen al 🔊 y al deslizador «Efectos» de la sala.
   Mientras la tira no llega (o si no llega), suena el sintetizado.
   ============================================================ */
import { cargaTira, suena, tocaTira } from "./sonido.js";
import { BA_SONIDOS } from "./basta-sonidos.js";

const TIRA = "juegos/basta/audio/efectos.mp3";
/* La mezcla: cuánto se oye cada uno. En la tira todos vienen parejos. Lo que
   se repite mucho (el lápiz al escribir, el rodillo) va al fondo; solo el
   ¡BASTA! va a todo volumen. */
export const BA_MEZCLA = {
  toque: 0.35, nota: 0.5, despega: 0.38, hoja: 0.5, ideas: 0.4, baraja: 0.5, rueda: 0.32, sello: 0.85, letra: 0.13, renglon: 0.22, titulo: 0.3,
  visto: 0.42, tacha: 0.5, borra: 0.34, reclamo: 0.38, punto: 0.32, estrella: 0.5, listo: 0.4, completo: 0.6, mano: 0.5, basta: 1, reloj: 0.5, tiempo: 0.6,
  empieza: 0.65, yaEsta: 0.5, cuenta: 0.3, desliza: 0.4, escalon: 0.7, corona: 0.55, fiesta: 0.6, premio: 0.4
};
/* El de consola que lo reemplaza si la tira no está. Los que no figuran se callan. */
export const BA_SUPLENTE = {
  toque: "clic", nota: "baPega", hoja: "baHoja", ideas: "baHoja", baraja: "reparte", rueda: "baTic", sello: "baSello", titulo: "baLapiz", visto: "ficha", tacha: "golpe",
  borra: "clic", reclamo: "madera", estrella: "capta", listo: "ficha", completo: "hito", basta: "explota", reloj: "baTic", tiempo: "ficha", empieza: "entra", yaEsta: "pierde", fiesta: "cobra"
};

export const cargaSonBa = () => cargaTira(TIRA);

const ultima = {};
/** Toca un efecto. op: {i (qué toma), v (0–1, para los que crecen), vol, vel, pan}. */
export function sonBa(n, op = {}) {
  const L = BA_SONIDOS[n];
  if (!L) return;
  let k = Number.isInteger(op.i) ? op.i % L.length : Math.floor(Math.random() * L.length);
  if (!Number.isInteger(op.i) && L.length > 1 && k === ultima[n]) k = (k + 1) % L.length;   // dos veces la misma toma seguida es lo que delata a una máquina
  ultima[n] = k;
  /* Lo afinado (marimba, campanas) no se mueve de tono; el resto varía apenas. */
  const vel = (op.vel || 1) * (AFINADOS.has(n) ? 1 : 0.97 + Math.random() * 0.06);
  if (!tocaTira(TIRA, L[k], { vol: BA_MEZCLA[n] * (op.vol ?? 1), vel, pan: op.pan || 0 }) && BA_SUPLENTE[n]) suena(BA_SUPLENTE[n], op.v);
}
const AFINADOS = new Set(["estrella", "completo", "basta", "tiempo", "empieza", "escalon", "corona", "premio"]);

/* El lápiz mientras escribes: un trazo por tecla, sin atropellarse. */
let trazo = 0;
export function sonTecla(borrando) {
  const t = performance.now();
  if (t - trazo < 55) return;
  trazo = t;
  if (borrando) sonBa("borra", { vol: 0.4 }); else sonBa("letra", { vol: 0.8 + Math.random() * 0.4 });
}

/* ---------- las escenas ----------
   Cuándo suena qué, en ms desde que aparece la hoja: [ms, nombre, op]. Son
   los mismos tiempos de las animaciones (`basta-animo.js` y `.jg-ba-*` en
   juegos.html): si allá se mueve un golpe, se mueve aquí. */
const lado = (i, n) => n > 1 ? (i / (n - 1) - 0.5) * 0.5 : 0;
/** Empieza la partida: la marimba, y los temas se van pegando en la hoja. */
export const guionIntro = n => [[120, "empieza"]].concat(Array.from({ length: n }, (_, i) => [330 + i * 110, "nota", { pan: lado(i % 4, 4), vol: 0.9 }]));
/** Revisar un tema: se subraya, cada respuesta se escribe y se timbran los puntos.
    `filas`: [{ escribe, puntos }] en el orden de la pantalla; `paso`, el de su CSS. */
export function guionRevisar(filas, paso, nuevaHoja) {
  const g = nuevaHoja ? [] : [[0, "ideas", { vol: 0.8 }], [120, "titulo"]];
  const vol = 1 / Math.sqrt(Math.max(1, filas.length / 3));     // con doce respuestas a la vez no puede sonar doce veces más fuerte
  filas.forEach((f, i) => {
    if (f.escribe) g.push([250 + i * paso, "renglon", { vol, pan: -0.1 }]);
    if (f.puntos) g.push([860 + i * paso, "punto", { vol, pan: 0.25, i }]);
  });
  return g;
}
/** Entre rondas: se anotan los puntos, suben los totales y las filas cambian de puesto. */
export function guionPlanilla(filas, seMueven) {
  const g = Array.from({ length: filas }, (_, i) => [480 + i * 90, "punto", { i, pan: 0.2 }]);
  g.push([700, "cuenta"]);
  if (seMueven) g.push([1750, "desliza"]);
  return g;
}
/** El final: suben los escalones (3.º, 2.º, 1.º), cae la corona y salta el papel picado. */
export function guionPodio(puestos, premios, hayGanador) {
  const g = [];
  if (puestos > 2) g.push([100, "escalon", { i: 0, pan: 0.3 }]);
  if (puestos > 1) g.push([600, "escalon", { i: 1, pan: -0.3 }]);
  g.push([1200, "escalon", { i: 2 }]);
  if (hayGanador) g.push([1700, "fiesta"], [1950, "corona"]);
  for (let i = 0; i < Math.min(premios, 6); i++) g.push([2080 + i * 160, "premio", { i, vol: 0.8 }]);
  return g;
}

let relojes = [];
/** Toca un guion; el siguiente (o `callaBa`) corta lo que faltara del anterior. */
export function tocaGuion(g) {
  callaBa();
  const t0 = Date.now();
  relojes = g.map(([ms, n, op]) => setTimeout(() => {
    if (Date.now() - t0 - ms < 300 && !document.hidden) sonBa(n, op);   // al volver a la pestaña no suena todo junto
  }, ms));
}
export function callaBa() { relojes.forEach(clearTimeout); relojes = []; }
