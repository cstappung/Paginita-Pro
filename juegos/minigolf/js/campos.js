/* ============================================================
   MINIGOLF PRO — los campos (6 mundos × 6 hoyos)

   Qué hace: describe cada hoyo con unos pocos datos. El motor los convierte
   en física y mundo.js en paisaje, así que un hoyo se diseña UNA vez y se ve
   y se juega igual.

   Cómo se lee un hoyo:
     n, par        nombre y golpes esperados
     nv, mec       dificultad del mapa (1 fácil, 2 normal, 3 experto) y su mecánica
                   principal: el sorteo evita dos iguales seguidas
     tee, hoyo     [x, y] de la salida y del hoyo (y crece hacia adelante)
     zonas         el suelo. Formas: r:[x0,y0,x1,y1] rectángulo, c:[x,y,r]
                   círculo, cam:[[x,y],…]+w camino, p:[…] polígono. `z` altura,
                   `sin` sin barandas, `puente` se puede pasar por debajo,
                   `abre:[lado]` (0 abajo, 1 derecha, 2 arriba, 3 izquierda) o
                   `abreEn:[[x0,y0,x1,y1]]` quitan baranda, `rel` relieve.
     sup           manchas de otra superficie: arena, hielo, barro, agua, lava
     bloques       obstáculos macizos con sus rebotes
     cosas         piezas que hacen algo (molinos, tubos, topes, cintas…)
     estrella      [x, y] de la estrella que desempata
   Las zonas que se enciman se funden solas: el motor bota las barandas que
   quedan adentro. Por eso siempre se traslapan un poco (0,2).
   Los tiempos (`P`) van en pasos de 1/240 s: `s(3)` son tres segundos.
   ============================================================ */
(function (raiz, fabrica) {
  const M = fabrica();
  if (typeof module === "object" && module.exports) module.exports = M; else raiz.MinigolfCampos = M;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const s = x => Math.round(x * 240);                      // segundos → pasos del motor
  const rampa = (a, b, h0, h1, recta) => ({ t: "rampa", a, b, h0, h1, recta: !!recta });
  const loma = (x, y, r, h) => ({ t: "loma", x, y, r, h }); // h negativa: cuenco

  const CAMPOS = {
    /* ---------- 1. pradera de cuento: molinos, topos y patos ---------- */
    jardin: { nombre: "Jardín del Molino", icono: "🌻", color: "#5fae3c", lema: "Molinos, topos y patos en una pradera de cuento", hoyos: [
  { n: "La flor", nv: 1, mec: "fijo", par: 2, tee: [-1.6, 0.9], hoyo: [0, 9.2], estrella: [-3.1, 3],
    zonas: [{ cam: [[-1.6, 0], [-1.6, 3.4, 1.6], [0, 6, 1], [0, 8]], w: 1.9, curva: 0.6 },
      { c: [-3, 2.9, 0.95], n: 20 },
      { c: [0, 9.2, 1.9], n: 36, rel: [loma(0, 9.2, 1.8, -0.18)] },
      { c: [1.8, 8.15, 0.95], n: 20 }, { c: [1.8, 10.25, 0.95], n: 20 }, { c: [0, 11.3, 0.95], n: 20 }, { c: [-1.8, 10.25, 0.95], n: 20 }, { c: [-1.8, 8.15, 0.95], n: 20 }],
    sup: [{ t: "arena", c: [0, 11.6, 0.55] }],
    bloques: [{ c: [0.1, 6.6, 0.34], n: 12, alto: 0.32, tipo: "flores" }],
    cosas: [] },
  { n: "El estanque", nv: 1, mec: "puente", par: 3, tee: [-2.7, 0.9], hoyo: [2.7, 4.6], estrella: [3.2, 9.4],
    zonas: [{ cam: [[-2.7, 0], [-2.7, 9, 2.4], [2.7, 9, 2.4], [2.7, 3]], w: 2.2, curva: 0.7, rel: [loma(0, 9, 1.4, 0.16)] },
      { r: [-1.7, 0.6, 1.7, 8], z: -0.2 },
      { cam: [[-1.95, 1.4], [1.95, 4.1]], w: 1.2, z: 0.012, sin: true, puente: true, sup: "madera", rel: [rampa([-1.7, 1.6], [-0.4, 2.5], 0, 0.3), rampa([0.4, 3.05], [1.7, 3.95], 0, -0.3)] }],
    sup: [{ t: "agua", r: [-1.7, 0.6, 1.7, 8] }],
    bloques: [{ c: [-2.2, 6.4, 0.3], n: 12, alto: 0.32, tipo: "flores" }],
    cosas: [{ t: "vaiven", piel: "pato", a: [2.1, 5.9], b: [3.3, 5.9], rr: 0.25, P: s(4.5) }] },
  { n: "El molinito", nv: 1, mec: "giro", par: 3, tee: [0, 1.2], hoyo: [-0.9, 11.9], estrella: [3.8, 6.6],
    zonas: [{ c: [0, 1.5, 1.75], n: 36 }, { r: [-1.2, 2.6, 1.2, 10.5] }, { c: [-0.2, 11.4, 2.2], n: 40, rel: [loma(-0.9, 11.9, 1.2, -0.1)] },
      { cam: [[0.5, 3.6], [3.8, 4.2, 1.5], [3.8, 8.6, 1.5], [1, 10.8]], w: 1.6, curva: 0.4, rel: [loma(3.8, 6.6, 1.1, 0.16)] }],
    sup: [{ t: "arena", c: [2.6, 9.7, 0.5] }],
    bloques: [{ c: [0, 9.8, 0.36], n: 12, alto: 0.32, tipo: "flores" }],
    cosas: [{ t: "molino", x: 0, y: 6.6, dir: [0, 1], w: 2.4, P: s(6.4) }] },
  { n: "Las terrazas", nv: 2, mec: "salto", par: 3, tee: [-2.4, 0.9], hoyo: [-2.5, 12.6], estrella: [3.2, 6],
    zonas: [{ cam: [[-2.4, 0], [-2.4, 6.4, 1], [3.6, 6.4]], w: 2.3, curva: 0.4, z: 1.2, abreEn: [[-3, 7.4, -1.8, 7.7]] },
      { r: [1.4, 7.3, 3.7, 11.2], rel: [rampa([2.5, 7.6], [2.5, 10.4], 1.2, 0)] },
      { p: [[-3.7, 10.2], [3.7, 11], [3.7, 14], [-3.7, 14]], curva: 0.8, rel: [loma(0.6, 12.4, 1.3, 0.16)] }],
    sup: [{ t: "arena", c: [-1.1, 11.2, 0.45] }],
    bloques: [{ c: [-1.3, 13, 0.32], n: 12, alto: 0.32, tipo: "flores" }, { c: [0.6, 6.9, 0.32], n: 12, alto: 0.32, tipo: "flores" }],
    cosas: [] },
  { n: "Los topos", nv: 2, mec: "asoma", par: 3, tee: [-2, 0.9], hoyo: [-1.7, 14.6], estrella: [-2.7, 8],
    zonas: [{ cam: [[-2, 0], [-2, 4.4, 1.8], [2.4, 6, 1.8], [2.4, 9.4, 1.8], [-1.8, 11, 1.8], [-1.8, 15.6]], w: 2.3, curva: 0.6, rel: [loma(0.2, 5.3, 1.2, 0.1)] },
      { cam: [[-2.4, 4], [-2.7, 7.9, 1], [-2.3, 12]], w: 1.3, curva: 0.4 }],
    sup: [{ t: "barro", p: [[-3.6, 6], [-1.8, 6], [-1.8, 10], [-3.6, 10]] }],
    bloques: [],
    cosas: [[-2.4, 3, 0], [-1.5, 3, 0.5], [2, 7.7, 0.25], [2.85, 7.7, 0.75], [-2.3, 12.9, 0], [-1.3, 12.9, 0.5]].map(([x, y, fase]) => ({ t: "asoma", piel: "topo", x, y, rr: 0.29, P: s(3), fase, abre: 0.5 })) },
  { n: "La granja alta", nv: 2, mec: "tubo", par: 3, tee: [0, 0.9], hoyo: [-1.2, 18], estrella: [-2.3, 13],
    zonas: [{ r: [-1.2, 0, 1.2, 6], rel: [rampa([0, 2.2], [0, 5.2], 0, 0.9)] },
      { c: [0, 8.2, 3], n: 44, z: 0.9 },
      { cam: [[-1.8, 9.6], [-2.3, 11.4], [-2.3, 16.6]], w: 1.9, curva: 0.3, rel: [rampa([-2.3, 11.2], [-2.3, 14.4], 0.9, 0)] },
      { p: [[-3.4, 16], [3.3, 16], [3.3, 19.4], [-3.4, 19.4]], curva: 1.3, rel: [loma(0.6, 17.8, 1.1, 0.1)] }],
    bloques: [{ c: [1.5, 6.4, 0.32], n: 12, alto: 0.32, tipo: "flores" }],
    cosas: [{ t: "barra", piel: "tronco", x: 0, y: 8.2, L: 1.15, rr: 0.1, P: s(5) },
      { t: "riel", piel: "tubo", x: 2, y: 9.5, re: 0.34, pts: [[2, 10, 0.6], [2.1, 11.2, 0.35], [2.2, 15.2, 0.25]], sal: { x: 2.2, y: 16.5, dir: [0, 1], v: 1.3 } }] },
  { n: "El caracol", nv: 3, mec: "espiral", par: 5, tee: [-3.5, 1.1], hoyo: [0.4, 6.8], estrella: [-3.2, 9.6],
    zonas: [{ cam: [[-4.4, 1.1], [3.4, 1.1, 1.8], [3.4, 6]], w: 1.8, curva: 0.7, rel: [loma(0, 1.1, 1, 0.12)] },
      { cam: [[3.4, 5.8], [3.4, 9.8, 1.8], [-2.8, 9.8, 1.8], [-2.8, 7]], w: 1.8, curva: 0.7 },
      { cam: [[-2.8, 7.2], [-2.8, 4, 1.6], [0.5, 4, 1.6], [0.5, 7.4]], w: 1.7, curva: 0.7 }],
    bloques: [{ c: [3, 5.4, 0.3], n: 12, alto: 0.32, tipo: "flores" }],
    cosas: [{ t: "vaiven", piel: "pato", a: [0, 9.2], b: [0, 10.4], rr: 0.25, P: s(4) }] },
  { n: "La acequia", nv: 3, mec: "cinta", par: 4, tee: [-1.8, 0.9], hoyo: [1.6, 16], estrella: [3.2, 7.2],
    zonas: [{ r: [-3, 0, 0, 5.2], curva: 0.6, z: 1 }], cosas: [] },
  { n: "El gran molino", nv: 3, mec: "giro", par: 4, tee: [0, 0.9], hoyo: [0, 12], estrella: [1, 6], zonas: [{ r: [-1.2, 0, 1.2, 13] }], cosas: [] }
] },

    /* ---------- 2. muelles, cañones y un kraken con mal genio ---------- */
    pirata: { nombre: "Isla Pirata", icono: "🏴‍☠️", color: "#2aa7b8", suelo: "madera", lema: "Muelles, cañones y un kraken con mal genio", hoyos: [
      { n: "El muelle", par: 2, tee: [-0.6, 1], hoyo: [0, 10.8], estrella: [1.1, 9.8],
        zonas: [{ r: [-1.2, 0, 1.2, 4], curva: 0.4 }, { r: [-0.62, 3.8, 0.62, 8.2], sin: true }, { r: [-1.7, 8, 1.7, 12], curva: 0.6 }],
        cosas: [{ t: "vaiven", piel: "barril", a: [-1.1, 9], b: [1.1, 9], rr: 0.24, P: s(4) }] },
      { n: "¡Cañonazo!", par: 3, tee: [-0.6, 0.9], hoyo: [2.5, 14.1], estrella: [-3.2, 8.5],
        zonas: [{ r: [-2, 0, 2, 5], curva: 0.6 }, { c: [1.5, 13, 2.3], sup: "pasto", rel: [loma(1.2, 12.6, 2, -0.14)] },
          { cam: [[-1.2, 4.4], [-3.2, 8.5, 1], [0.1, 12.2]], w: 1.3, curva: 0.4 }],
        sup: [{ t: "arena", c: [-0.3, 3.3, 0.5] }],
        cosas: [{ t: "riel", piel: "canon", x: 1.1, y: 3.8, re: 0.36, vel: 3.2, pts: [[1.12, 4.3, 0.5], [1.2, 5.2, 0.8]], sal: { x: 1.3, y: 6, z: 1.25, dir: [0.03, 1], v: 6, vz: 4.6 } }] },
      { n: "El kraken", par: 3, tee: [0, 1], hoyo: [0, 12.7], estrella: [1.05, 4.2],
        zonas: [{ r: [-1.5, 0, 1.5, 14], curva: 0.6 }],
        sup: [{ t: "agua", c: [-1, 9.7, 0.38] }, { t: "agua", c: [0.95, 7.4, 0.38] }, { t: "agua", c: [-1, 5.6, 0.38] }],
        cosas: [
          { t: "asoma", piel: "tentaculo", x: -0.6, y: 3.9, rr: 0.27, P: s(4), abre: 0.5, alto: 1.6 },
          { t: "asoma", piel: "tentaculo", x: 0.45, y: 5.9, rr: 0.27, P: s(4), fase: 0.25, abre: 0.5, alto: 1.6 },
          { t: "asoma", piel: "tentaculo", x: -0.4, y: 7.8, rr: 0.27, P: s(4), fase: 0.5, abre: 0.5, alto: 1.6 },
          { t: "asoma", piel: "tentaculo", x: 0.5, y: 9.8, rr: 0.27, P: s(4), fase: 0.75, abre: 0.5, alto: 1.6 }] },
      { n: "A bordo", par: 3, tee: [0, 1], hoyo: [0, 13], estrella: [-1.7, 9.4],
        zonas: [{ p: [[-1.4, 0], [1.4, 0], [2.2, 3], [2.2, 10], [0, 15], [-2.2, 10], [-2.2, 3]], curva: 0.5 }],
        cosas: [
          { t: "poste", piel: "mastil", x: 0, y: 6, r: 0.24 }, { t: "poste", piel: "mastil", x: 0, y: 10.4, r: 0.2 },
          { t: "vaiven", piel: "barril", a: [-1.8, 4.2], b: [1.8, 4.2], rr: 0.25, P: s(4.4) },
          { t: "vaiven", piel: "barril", a: [1.8, 8.2], b: [-1.8, 8.2], rr: 0.25, P: s(3.8) },
          { t: "viento", piel: "ola", zona: { r: [-2.2, 9, 2.2, 12] }, dir: [1, 0], f: 1, P: s(5), abre: 0.5 }] },
      { n: "La isla del tesoro", par: 3, tee: [0, 0.9], hoyo: [0, 8], estrella: [-3.4, 8],
        zonas: [{ r: [-1.3, 0, 1.3, 3.4], curva: 0.4 },
          { r: [-0.7, 3.2, 0.7, 5], abre: [2], rel: [rampa([0, 3.5], [0, 5], 0, 0.42, true)] },
          { c: [0, 8, 1.6], sup: "pasto", abreEn: [[-1.05, 6, 1.05, 7.2]], rel: [loma(0, 8, 1.5, -0.08)] },
          { cam: [[-0.8, 2.4], [-3.1, 4.6, 1], [-3.4, 8, 1], [-2.2, 11, 0.6], [0, 11, 0.6], [0, 9]], w: 1.25, curva: 0.4 }] },
      { n: "La cascada", par: 4, tee: [0, 0.9], hoyo: [4.9, 13.8], estrella: [-0.7, 9.8],
        zonas: [{ r: [-1.3, 0, 1.3, 6], z: 1.4, abre: [2] },
          { r: [-1.3, 6, 3.6, 10.5], z: 0.7, abreEn: [[3.5, 7.8, 3.7, 10.5]] },
          { r: [3.6, 6.5, 6.4, 15], rel: [loma(5, 11, 1.2, 0.14)] }],
        cosas: [{ t: "cinta", piel: "rio", zona: { r: [0.6, 7.8, 3.6, 10.2] }, dir: [1, 0], v: 1.7 },
          { t: "poste", piel: "roca", x: 0, y: 3.4, r: 0.34 },
          { t: "vaiven", piel: "cangrejo", a: [4, 12.4], b: [6, 12.4], rr: 0.24, P: s(3.6) }] }
    ] },

    /* ---------- 3. dinosaurios, géiseres y lava ---------- */
    volcan: { nombre: "Volcán Perdido", icono: "🦖", color: "#e2592b", lema: "Dinosaurios, géiseres y ríos de lava", hoyos: [
  { n: "La huella del gigante", par: 2, nv: 1, mec: "relieve", tee: [0, 0.9], hoyo: [0, 10], estrella: [-3.35, 8.6],
    zonas: [
      { r: [-1, 0, 1, 2.4], curva: 0.7 },
      { c: [0, 4, 2.5], n: 40, rel: [loma(-1.35, 3.1, 0.9, -0.16), loma(1.35, 3.1, 0.9, -0.16)] },
      { p: [[-2.2, 4.6], [-0.7, 6], [-2.6, 8.9], [-4.1, 9.9], [-4.2, 8.1]], curva: 0.3, rel: [loma(-3.3, 8.6, 1, -0.2)] },
      { p: [[-1.05, 5.8], [1.05, 5.8], [1.15, 9.6], [0, 11.6], [-1.15, 9.6]], curva: 0.3, rel: [loma(0.1, 7.9, 0.85, 0.2)] },
      { p: [[0.7, 6], [2.2, 4.6], [4.2, 8.1], [4.1, 9.9], [2.6, 8.9]], curva: 0.3, rel: [loma(3.3, 8.6, 1, -0.2)] }],
    sup: [{ t: "arena", c: [3.4, 8.7, 0.55] }],
    bloques: [{ c: [0, 5.7, 0.52], n: 7, alto: 0.6, tipo: "roca" }],
    cosas: [{ t: "barra", piel: "cola", x: 0, y: 3.9, L: 0.85, rr: 0.1, P: s(7) }] },
  { n: "Géiseres", par: 3, nv: 1, mec: "salto", tee: [0, 0.9], hoyo: [-1.2, 11.6], estrella: [3.9, 5.2],
    zonas: [
      { p: [[-1.3, 0], [1.3, 0], [1.9, 2.4], [1.5, 6], [-1.5, 6], [-1.9, 2.4]], curva: 0.6 },
      { c: [0, 9.6, 2.3], n: 40, z: 1.1, rel: [loma(0.7, 9.6, 1, 0.12)] },
      { c: [-1.2, 11.5, 1.5], z: 1.1 },
      { cam: [[1, 1.9], [3.9, 1.9, 1.2], [3.9, 9.8, 1.2], [1.6, 9.8]], w: 1.4, curva: 0.4, rel: [rampa([3.9, 3.4], [3.9, 8], 0, 1.1)] }],
    bloques: [{ c: [-0.9, 9.4, 0.36], n: 7, alto: 0.5, tipo: "roca" }],
    sup: [{ t: "arena", c: [1.5, 8.5, 0.5] }],
    cosas: [{ t: "salto", piel: "geiser", x: 0, y: 4.9, r: 0.45, vz: 6.3, dir: [0, 1], v: 3.4, P: s(3.2), abre: 0.55 }] },
  { n: "El cráter", par: 3, nv: 1, mec: "orbita", tee: [-2.9, 0.9], hoyo: [0, 9], estrella: [3.6, 12.4],
    zonas: [
      { cam: [[-2.9, 0], [-2.9, 3.6, 1.4], [-1.2, 6]], w: 2, curva: 0.5 },
      { c: [0, 9, 3.7], n: 44, rel: [loma(0, 9, 3.2, 1.15), loma(0, 9, 1.05, -0.62)] },
      { cam: [[2.55, 11.4], [4, 12.75]], w: 1.4, curva: 0.6 }],
    sup: [
      { t: "lava", p: [[1.15, 8.4], [1.5, 8.75], [3.2, 7.3], [2.7, 6.6]], curva: 0.15 },
      { t: "lava", p: [[-0.3, 10.2], [0.2, 10.3], [-0.1, 12.5], [-0.9, 12.4]], curva: 0.15 },
      { t: "lava", p: [[-1.3, 9.1], [-1.2, 9.5], [-3.4, 10], [-3.5, 9.4]], curva: 0.15 }],
    cosas: [0, 0.5].map(f => ({ t: "orbita", piel: "meteoro", x: 0, y: 9, ro: 1.65, rr: 0.26, P: s(6.5), fase: f, alto: 0.8 })) },
  { n: "El esqueleto", par: 4, nv: 2, mec: "rebote", tee: [5.6, 0.9], hoyo: [-5.6, 21.7], estrella: [-4.3, 5.6],
    zonas: [
      { cam: [[5.6, 0], [5.6, 2.2]], w: 1.9, z: 0.8, curva: 0.6 },
      { r: [4.65, 2, 6.55, 5], rel: [rampa([5.6, 2.2], [5.6, 4.8], 0.8, 0)] },
      { cam: [[5.6, 4.8], [5.6, 6.4, 1.4], [0.8, 8.8]], w: 1.9, curva: 0.4 },
      { c: [0, 9, 2.1], n: 40 },
      { cam: [[-1.2, 8], [-3.6, 7.2, 1], [-4.3, 4.6]], w: 1.4, curva: 0.6 },
      { p: [[-1.3, 10.4], [1.3, 10.4], [2.5, 12.2], [2.5, 16.4], [1.1, 18.6], [-1.1, 18.6], [-2.5, 16.4], [-2.5, 12.2]], curva: 0.5 },
      { r: [-1, 18.4, 1, 20.8], rel: [rampa([0, 18.6], [0, 20.6], 0, 0.8)] },
      { cam: [[0, 20.6], [0, 22.6, 1.6], [-3.6, 22.6]], w: 2, z: 0.8, curva: 0.4 },
      { p: [[-3.4, 20.6], [-3, 22.6], [-3.4, 24.5], [-5.4, 24.9], [-7.6, 23.6], [-8, 21.8], [-6.8, 20.4], [-5, 20]], z: 0.8, curva: 0.6 }],
    sup: [{ t: "barro", p: [[3, 6.6], [3.9, 8.2], [2, 9.2], [1.4, 7.6]], curva: 0.4 }],
    bloques: [
      { p: [[-2.5, 11.9], [-0.35, 12.7], [-0.4, 13], [-2.5, 12.3]], alto: 0.6, tipo: "hueso" },
      { p: [[2.5, 11.9], [2.5, 12.3], [1.25, 12.75], [1.3, 12.45]], alto: 0.6, tipo: "hueso" },
      { p: [[-2.5, 13.6], [-1.3, 14.1], [-1.35, 14.4], [-2.5, 14]], alto: 0.6, tipo: "hueso" },
      { p: [[2.5, 13.6], [2.5, 14], [0.4, 14.7], [0.35, 14.4]], alto: 0.6, tipo: "hueso" },
      { p: [[-2.5, 15.3], [-0.35, 16.1], [-0.4, 16.4], [-2.5, 15.7]], alto: 0.6, tipo: "hueso" },
      { p: [[2.5, 15.3], [2.5, 15.7], [1.25, 16.15], [1.3, 15.85]], alto: 0.6, tipo: "hueso" },
      { c: [-5.4, 23.4, 0.4], n: 8, alto: 0.5, tipo: "hueso" }],
    cosas: [
      { t: "vaiven", piel: "meteoro", a: [-0.9, 10.1], b: [0.9, 10.1], rr: 0.24, P: s(3.6) },
      { t: "salto", piel: "geiser", x: -1.2, y: 17.2, r: 0.36, vz: 6.6, dir: [-0.62, 0.78], v: 5.2, P: s(3.2), abre: 0.5 },
      { t: "barra", piel: "cola", x: -1.9, y: 22.6, L: 0.7, rr: 0.1, P: s(5) }] },
  { n: "Dos ríos de lava", par: 4, nv: 2, mec: "turbo", tee: [-2, 0.9], hoyo: [-2.6, 27], estrella: [3.6, 26],
    zonas: [
      { r: [-3.2, 0, -0.8, 6.2], abre: [2], rel: [rampa([-2, 4.5], [-2, 6.2], 0, 0.42, true)] },
      { r: [-1, 1.2, 3.9, 3.4], curva: 0.6 },
      { cam: [[3, 3.2], [3, 9]], w: 1.5, sin: true, sup: "madera" },
      { r: [-3.6, 8.5, 4.1, 12.2], curva: 0.4 },
      { r: [2, 12, 4.1, 15.4], rel: [rampa([3, 12.2], [3, 15.2], 0, 0.9)] },
      { c: [3, 17, 2.1], n: 40, z: 0.9 },
      { r: [1.9, 18.6, 4.1, 21], z: 0.9, abre: [2], rel: [rampa([3, 19.8], [3, 21], 0, 0.28, true)] },
      { cam: [[1.6, 17], [-3, 17, 1.4], [-3, 19.4]], w: 1.7, z: 0.9, curva: 0.4 },
      { cam: [[-3, 19.2], [-3, 24.4]], w: 1.5, z: 0.9, sin: true, sup: "madera", rel: [rampa([-3, 19.6], [-3, 23.8], 0, -0.9)] },
      { p: [[-4.6, 23.6], [4.4, 23.6], [4.4, 26], [1.4, 26.8], [-0.4, 28.8], [-4.6, 28.8]], curva: 0.6, rel: [loma(-2.6, 27, 1.7, 0.5), loma(-2.6, 27, 0.7, -0.35)] }],
    rios: [{ w: 1.9, pts: [[-16, 6.2], [-11, 8.6], [-6, 7.2], [-1.5, 7.5], [2.5, 7.1], [7, 8.6], [11, 7], [16, 8.4]] },
      { w: 1.9, pts: [[-16, 23.6], [-11, 21.4], [-6, 22.8], [-1.5, 22.1], [2.5, 22.6], [7, 21.4], [11, 23], [16, 21.8]] }],
    sup: [{ t: "barro", p: [[-1.6, 16.1], [0.4, 16.1], [0.4, 17.9], [-1.6, 17.9]], curva: 0.5 }, { t: "barro", r: [-3.4, 10.5, -0.9, 12], curva: 0.5 }, { t: "barro", r: [1.6, 24.7, 4.2, 26.1], curva: 0.5 }],
    bloques: [{ c: [-0.4, 11.3, 0.34], n: 7, alto: 0.6, tipo: "roca" }, { c: [1.3, 10, 0.34], n: 7, alto: 0.5, tipo: "roca" }],
    cosas: [
      { t: "turbo", zona: { r: [-2.7, 2.6, -1.3, 4.2] }, dir: [0, 1], v: 8.8 },
      { t: "vaiven", piel: "meteoro", a: [1.8, 16.4], b: [4.2, 16.4], rr: 0.25, P: s(3.6) },
      { t: "turbo", zona: { r: [2.3, 18.1, 3.7, 19.5] }, dir: [0, 1], v: 7.2 },
      { t: "viento", zona: { r: [-4, 19.6, -2, 23.4] }, dir: [1, 0], f: 1, P: s(3), abre: 0.45, alterna: true },
      { t: "orbita", piel: "meteoro", x: -2.6, y: 27, ro: 1.35, rr: 0.24, P: s(5.5), alto: 0.8 }] },
  { n: "Cuello largo", par: 5, nv: 2, mec: "puente", tee: [0, 0.9], hoyo: [3, 17.6], estrella: [3.4, 8.9],
    zonas: [
      { cam: [[0, 0], [0, 9, 1.8], [3.6, 9, 1.8], [3.6, 7.6]], w: 1.9, curva: 0.4, rel: [loma(0, 6.6, 0.9, 0.12)] },
      { r: [2.65, 5.8, 4.55, 7.8], rel: [rampa([3.6, 7.7], [3.6, 5.9], 0, 0.75)] },
      { cam: [[3.6, 6], [3.6, 4.2, 1.6], [0.95, 4.2]], w: 1.9, z: 0.75, curva: 0.4 },
      { r: [-1.15, 3.35, 1.15, 5.05], z: 0.75, puente: true, sin: true, sup: "madera" },
      { cam: [[-0.95, 4.2], [-3.4, 4.2, 1.6], [-3.4, 6.4]], w: 1.9, z: 0.75, curva: 0.4 },
      { r: [-4.35, 6.2, -2.45, 9.4], rel: [rampa([-3.4, 6.4], [-3.4, 9.2], 0.75, 0)] },
      { c: [-3.4, 10.6, 1.8] },
      { cam: [[-3.4, 11.8], [-3.4, 14.6, 1.8], [0.6, 16.6]], w: 1.8, curva: 0.4 },
      { p: [[0.2, 15.4], [2.4, 14.9], [4.9, 16.4], [5.1, 18.2], [3.2, 19.6], [0.6, 19], [-0.2, 17.4]], curva: 0.6 }],
    sup: [{ t: "barro", c: [-3.4, 13.3, 0.7] }],
    bloques: [{ c: [-3.4, 10.9, 0.32], n: 7, alto: 0.5, tipo: "roca" }, { c: [1.9, 16.9, 0.36], n: 8, alto: 0.5, tipo: "hueso" }],
    cosas: [
      { t: "salto", piel: "geiser", x: 0, y: 2.6, r: 0.36, vz: 5.4, dir: [0.82, 0.57], v: 3.4, P: s(3.4), abre: 0.45 },
      { t: "vaiven", piel: "meteoro", a: [1.3, 9.5], b: [1.3, 8.5], rr: 0.24, P: s(3.6) },
      { t: "viento", zona: { r: [-1.1, 3.4, 1.1, 5] }, dir: [0, 1], f: 1.2, P: s(3), abre: 0.45, alterna: true },
      { t: "barra", piel: "cola", x: -1.4, y: 15.6, L: 0.55, rr: 0.1, P: s(5) }] },
  { n: "Las fauces del rex", par: 7, nv: 3, mec: "giro", tee: [0, 0.9], hoyo: [-3.4, 29.6], estrella: [11, 11.6],
    zonas: [
      { cam: [[0, 0], [0, 6.6, 2], [6.4, 6.6]], w: 2.2, curva: 0.4, rel: [loma(0, 3.6, 1, 0.14)] },
      { c: [7.6, 6.8, 2.1], n: 40 },
      { r: [6.5, 8.4, 8.7, 15.2] },
      { cam: [[9, 7.4], [11, 8.6, 1], [11, 14.4, 1], [8.8, 16.4]], w: 1.6, curva: 0.4 },
      { c: [7.6, 16.8, 2.1], n: 40 },
      { r: [1.6, 15.8, 6, 17.8], rel: [rampa([5.8, 16.8], [2.2, 16.8], 0, 1)] },
      { c: [0, 16.8, 2.1], n: 40, z: 1 },
      { cam: [[-0.6, 18.4], [-0.6, 21.2]], w: 1.9, z: 1, sin: true, sup: "madera" },
      { cam: [[-0.6, 21], [-0.6, 22.6, 1.3], [3, 24]], w: 1.9, z: 1, curva: 0.4 },
      { c: [4.4, 24.4, 2.1], n: 40, z: 1 },
      { cam: [[3.2, 25.6], [-0.8, 28]], w: 2, rel: [rampa([2.6, 26], [-0.4, 27.8], 1, 0)] },
      { c: [-3.4, 29.6, 3.4], n: 44, rel: [loma(-3.4, 29.6, 2.9, 1), loma(-3.4, 29.6, 1, -0.55)] }],
    sup: [{ t: "barro", r: [10.1, 9.8, 11.9, 13.4], curva: 0.5 },
      { t: "lava", p: [[-3.7, 30.8], [-3.2, 30.9], [-3.5, 32.8], [-4.3, 32.7]], curva: 0.15 }],
    bloques: [{ c: [8.3, 17.6, 0.34], n: 7, alto: 0.5, tipo: "roca" }, { c: [5.1, 25.1, 0.34], n: 7, alto: 0.5, tipo: "roca" }],
    cosas: [
      { t: "barra", piel: "cola", x: 3.4, y: 6.6, L: 0.8, rr: 0.1, P: s(5) },
      { t: "molino", piel: "rex", x: 7.6, y: 11.8, dir: [0, 1], w: 2.2, P: s(9) },
      { t: "vaiven", piel: "meteoro", a: [5.2, 5.75], b: [5.2, 7.45], rr: 0.25, P: s(3.4) },
      { t: "salto", piel: "geiser", x: 1, y: 18, r: 0.34, vz: 6.6, dir: [0.47, 0.88], v: 6.1, P: s(3.4), abre: 0.45 },
      { t: "viento", zona: { r: [-1.7, 18.8, 0.5, 21] }, dir: [1, 0], f: 1, P: s(3), abre: 0.45, alterna: true },
      { t: "orbita", piel: "meteoro", x: -3.4, y: 29.6, ro: 1.6, rr: 0.26, P: s(6), alto: 0.8 },
      { t: "orbita", piel: "meteoro", x: -3.4, y: 29.6, ro: 1.6, rr: 0.26, P: s(6), fase: 0.5, alto: 0.8 }] },
  { n: "La espiral del volcán", par: 6, nv: 3, mec: "espiral", tee: [-6, -2.6], hoyo: [-1.2, 7.6], estrella: [0, 14.4],
    zonas: [
      { cam: [[-6, -3.5], [-6, 0, 1.8], [6, 0, 1.8], [6, 2]], w: 2, curva: 0.4, rel: [loma(-2.6, 0, 1, 0.14)] },
      { r: [5, 1.8, 7, 9.2], rel: [rampa([6, 3.6], [6, 7.2], 0, 0.6)] },
      { cam: [[6, 9], [6, 12, 1.8], [2.4, 12]], w: 2, z: 0.6, curva: 0.4 },
      { cam: [[2.6, 12], [-3, 12]], w: 1.4, z: 0.6, sin: true, sup: "madera" },
      { cam: [[4.3, 12.4], [3.2, 14.4, 0.8], [-3.4, 14.4, 0.8], [-4.5, 12.4]], w: 1.4, z: 0.6, curva: 0.4 },
      { cam: [[-2.8, 12], [-6, 12, 1.8], [-6, 9.2]], w: 2, z: 0.6, curva: 0.4 },
      { r: [-7, 5.4, -5, 9.4], rel: [rampa([-6, 9.2], [-6, 5.6], 0.6, 1.2)] },
      { cam: [[-6, 5.6], [-6, 3.2, 1.6], [3, 3.2, 1.6], [3, 4.6]], w: 1.7, z: 1.2, curva: 0.4 },
      { r: [2.15, 4.4, 3.85, 7.4], rel: [rampa([3, 4.6], [3, 7.2], 1.2, 1.9)] },
      { cam: [[3, 7.2], [3, 8.6, 0.9], [0.6, 8.2]], w: 1.7, z: 1.9, curva: 0.4 },
      { c: [-1, 7.6, 2.1], n: 40, z: 1.9, rel: [loma(-1.2, 7.6, 1.2, -0.2)] }],
    sup: [{ t: "lava", c: [0.4, -0.4, 0.34] }, { t: "lava", c: [2.6, 0.45, 0.34] }, { t: "barro", r: [-1.2, 13.7, 1.2, 15.1], curva: 0.4 }],
    bloques: [{ c: [6.4, 0.4, 0.3], n: 7, alto: 0.5, tipo: "roca" }, { c: [0.6, 2.8, 0.3], n: 7, alto: 0.5, tipo: "roca" }],
    cosas: [
      { t: "vaiven", piel: "meteoro", a: [5.3, 10], b: [6.7, 10], rr: 0.25, P: s(3.4) },
      { t: "viento", zona: { r: [-2.4, 11.3, 2.2, 12.7] }, dir: [0, 1], f: 1, P: s(3), abre: 0.45, alterna: true },
      { t: "salto", piel: "geiser", x: -6.3, y: 11.6, r: 0.36, vz: 7.4, dir: [0.78, -0.62], v: 5.8, P: s(3.4), abre: 0.4 },
      { t: "barra", piel: "cola", x: -3.4, y: 3.2, L: 0.58, rr: 0.1, P: s(5) },
      { t: "vaiven", piel: "meteoro", a: [1.5, 7.7], b: [1.5, 9.1], rr: 0.22, P: s(3.6) }] },
  { n: "La travesía de fuego", par: 8, nv: 3, mec: "salto", tee: [-2.6, 0.9], hoyo: [2.6, 38.2], estrella: [3.4, 9.3],
    zonas: [
      { p: [[-3.9, 0], [-1.3, 0], [-1, 3], [-1.5, 5.8], [-3.7, 5.8], [-4.2, 3]], curva: 0.5, abreEn: [[-3.6, 5.7, -1.6, 5.9]], rel: [rampa([-2.6, 4.3], [-2.6, 5.8], 0, 0.38, true)] },
      { c: [-2.2, 9.1, 2.2], n: 40, abreEn: [[-2.7, 6.7, -1.7, 7.1]] },
      { cam: [[-0.8, 9.8], [1.4, 9.8]], w: 1.7, sup: "madera" },
      { p: [[1.2, 8], [3.2, 7.6], [4.3, 9.4], [3.9, 12.4], [1.6, 12.6], [1, 10.6]], curva: 0.5 },
      { c: [2, 16.6, 2.1], n: 40, z: 0.9 },
      { cam: [[0.8, 17.2], [-1.4, 17.4]], w: 1.7, z: 0.9 },
      { c: [-2.4, 17.6, 1.7], z: 0.9 },
      { r: [-3.4, 18.8, -1.4, 21.4], rel: [rampa([-2.4, 19], [-2.4, 21.2], 0.9, 0)] },
      { p: [[-3.4, 21.2], [-1.4, 21.2], [2.8, 22.2], [3.2, 25.6], [1.8, 27.4], [-2.6, 26.4], [-3.8, 24.4]], curva: 0.6 },
      { r: [0.4, 26.6, 2.6, 29.6], abre: [2], rel: [rampa([1.5, 28], [1.5, 29.6], 0, 0.4, true)] },
      { cam: [[-2.4, 25.8], [-3.4, 27.8, 1], [-3.4, 29.6]], w: 1.7, curva: 0.4 },
      { cam: [[-3.4, 29.4], [-3.4, 32.2]], w: 1.7, sin: true, sup: "madera" },
      { cam: [[-3.4, 32], [-3.4, 33.8, 1.2], [-0.6, 34.4]], w: 1.7, curva: 0.4 },
      { c: [1.2, 34.2, 2.4], n: 40 },
      { p: [[-0.7, 35.2], [0.6, 36.3], [-0.7, 39], [-2, 39.8], [-2.1, 38.2]], curva: 0.3 },
      { p: [[0.8, 36.2], [2.5, 35.7], [3.4, 38.6], [3, 40.4], [1.9, 39.2]], curva: 0.3 },
      { p: [[2.6, 35.8], [3.5, 34.4], [5.9, 36.4], [6.6, 38], [5, 37.7]], curva: 0.3 }],
    rios: [{ w: 1.7, pts: [[-16, 7], [-11, 5.4], [-6, 6.8], [-1.5, 6.2], [2.5, 6.4], [7, 5], [11, 6.6], [16, 5]] }, { w: 1.7, pts: [[-16, 12.8], [-11, 14.4], [-6, 13], [-1.5, 14], [2.5, 13.8], [7, 15], [11, 13.6], [16, 14.8]] },
      { w: 1.8, pts: [[-16, 32], [-11, 30], [-6, 31.4], [-1.5, 30.6], [2.5, 31], [7, 29.6], [11, 31.4], [16, 30]] }],
    sup: [{ t: "arena", c: [5.6, 37.2, 0.5] }, { t: "barro", c: [-2.4, 10.5, 0.75] }, { t: "barro", c: [-1.3, 38.2, 0.55] }],
    bloques: [{ c: [0.7, 17.2, 0.3], n: 7, alto: 0.5, tipo: "roca" },
      { p: [[2.95, 23.9], [3.05, 24.3], [1, 24.3], [1, 24]], alto: 0.6, tipo: "hueso" },
      { c: [1.9, 36, 0.3], n: 7, alto: 0.6, tipo: "roca" }],
    cosas: [
      { t: "turbo", zona: { r: [-3.2, 2.5, -2, 4] }, dir: [0, 1], v: 8.2 },
      { t: "orbita", piel: "meteoro", x: -2.2, y: 9.1, ro: 1.05, rr: 0.26, P: s(6), alto: 0.8 },
      { t: "salto", piel: "geiser", x: 2.4, y: 11.6, r: 0.42, vz: 6.5, dir: [0, 1], v: 4, P: s(3.2), abre: 0.5 },
      { t: "turbo", zona: { r: [0.9, 26.2, 2.1, 27.7] }, dir: [0, 1], v: 8 },
      { t: "viento", zona: { r: [-4.25, 29.5, -2.55, 32.1] }, dir: [1, 0], f: 0.8, P: s(3.4), abre: 0.4, alterna: true },
      { t: "barra", piel: "cola", x: 1.2, y: 34, L: 0.85, rr: 0.1, P: s(7) }] }
] },

    /* ---------- 4. hielo, pingüinos y un salto de esquí ---------- */
    nieve: { nombre: "Cumbre Nevada", icono: "⛄", color: "#5aa9e6", lema: "Hielo, pingüinos y un salto de esquí", hoyos: [
      { n: "Pista de hielo", par: 2, tee: [0, 1], hoyo: [0.3, 9.8], estrella: [-1, 8],
        zonas: [{ r: [-1.4, 0, 1.4, 11], curva: 0.7 }], sup: [{ t: "hielo", r: [-1.4, 3, 1.4, 7.6] }],
        bloques: [{ c: [-0.45, 4.8, 0.3], n: 8, alto: 0.5, tipo: "hielo" }, { c: [0.6, 6.5, 0.3], n: 8, alto: 0.5, tipo: "hielo" }] },
      { n: "Salto de esquí", par: 3, tee: [0, 0.9], hoyo: [0, 16.6], estrella: [1.2, 13.4],
        zonas: [{ r: [-1.1, 0, 1.1, 9], abre: [2], rel: [rampa([0, 1.8], [0, 6.4], 2.2, 0.3), rampa([0, 7.4], [0, 9], 0, 0.35, true)] },
          { r: [-1.8, 11.4, 1.8, 18], abre: [0] }],
        sup: [{ t: "arena", caja: [-1.1, 15.2, 1, 0, 0.8, 0.6] }] },
      { n: "Paso de pingüinos", par: 3, tee: [0, 1], hoyo: [0, 11.8], estrella: [1.2, 10.6],
        zonas: [{ r: [-1.6, 0, 1.6, 13], curva: 0.7 }], sup: [{ t: "hielo", r: [-1.6, 3.6, 1.6, 9.8] }],
        cosas: [{ t: "vaiven", piel: "pinguino", a: [-1.25, 4.6], b: [1.25, 4.6], rr: 0.26, P: s(4.2) }, { t: "vaiven", piel: "pinguino", a: [1.25, 6.6], b: [-1.25, 6.6], rr: 0.26, P: s(3.6) }, { t: "vaiven", piel: "pinguino", a: [-1.25, 8.6], b: [1.25, 8.6], rr: 0.26, P: s(3.1) }] },
      { n: "El muñeco", par: 3, tee: [0, 0.8], hoyo: [0, 8.8], estrella: [1.25, 5.6],
        zonas: [{ c: [0, 2, 2.1] }, { c: [0, 5.5, 1.75], rel: [loma(0, 5.5, 1.6, 0.14)] }, { c: [0, 8.4, 1.45] }],
        cosas: [{ t: "poste", piel: "boton", x: 0, y: 3.2, r: 0.2 }, { t: "poste", piel: "boton", x: 0, y: 4.9, r: 0.2 }, { t: "poste", piel: "boton", x: 0, y: 6.3, r: 0.2 }] },
      { n: "Bobsled", par: 3, tee: [0, 0.8], hoyo: [-1, 20.5], estrella: [3.5, 9],
        zonas: [{ cam: [[0, 0], [0, 4, 1.4], [3, 7, 1.4], [3, 11, 1.4], [0, 14, 1.4], [0, 18]], w: 2.2, curva: 0.4, fin: true, sup: "hielo",
          rel: [{ t: "canal", pts: [[0, 0], [0, 4], [3, 7], [3, 11], [0, 14], [0, 18]], w: 2.2, h: 0.34 }, rampa([0, 1.8], [0, 16.5], 1.5, 0)] },
          { r: [-1.9, 17.8, 1.9, 21.6], curva: 0.5, rel: [loma(0.3, 20.1, 0.9, 0.12)] }] },
      { n: "El teleférico", par: 4, tee: [0, 0.9], hoyo: [5, 5.6], estrella: [-1.9, 13.2],
        zonas: [{ r: [-1.4, 0, 1.4, 6], curva: 0.6, rel: [loma(0, 4.7, 1.1, -0.12)] },
          { r: [-2.4, 8.4, 2.4, 14], z: 1.5 },
          { cam: [[1.8, 13], [5, 13, 0.8], [5, 8.2]], w: 1.7, curva: 0.4, rel: [rampa([5, 12.2], [5, 8.8], 1.5, 0)] },
          { r: [3.2, 4.3, 6.8, 8.6], curva: 0.5, rel: [loma(5, 5.6, 1.1, -0.06)] }],
        cosas: [{ t: "riel", piel: "teleferico", x: 0, y: 4.7, re: 0.36, vel: 3.4, pts: [[0, 5, 1.6], [0, 8.2, 2.7]], sal: { x: 0, y: 9.2, dir: [0, 1], v: 1.2 } },
          { t: "barra", piel: "copo", x: 0.4, y: 11.4, L: 1.1, rr: 0.1, P: s(5) }] }
    ] },

    /* ---------- 5. parque de diversiones de noche ---------- */
    feria: { nombre: "Feria Nocturna", icono: "🎡", color: "#e0449a", lema: "Neón, rizos y topes de pinball", hoyos: [
      { n: "Pinball", par: 2, tee: [0, 1], hoyo: [0, 9.2], estrella: [1.7, 8.2],
        zonas: [{ r: [-2.2, 0, 2.2, 10.5], curva: 1.1 }],
        cosas: [{ t: "tope", x: 0, y: 4.4, r: 0.36 }, { t: "tope", x: -1.15, y: 5.9, r: 0.32 }, { t: "tope", x: 1.15, y: 5.9, r: 0.32 }, { t: "tope", x: 0, y: 7.4, r: 0.3, v: 3.6 }] },
      { n: "El rizo", par: 3, tee: [0, 0.8], hoyo: [0.3, 13.6], estrella: [-0.7, 11.6],
        zonas: [{ r: [-1.1, 0, 1.1, 15], curva: 0.5 }],
        bloques: [{ r: [-1.1, 5, -0.36, 5.2], alto: 0.5, tipo: "neon" }, { r: [0.36, 5, 1.1, 5.2], alto: 0.5, tipo: "neon" }],
        cosas: [{ t: "turbo", zona: { r: [-0.4, 2.4, 0.4, 3.5] }, dir: [0, 1], v: 5.6 },
          { t: "riel", piel: "rizo", x: 0, y: 5, dir: [0, 1], re: 0.34, rizo: 0.9, corre: 0.6 },
          { t: "tope", x: 0.5, y: 10, r: 0.24, v: 3 }, { t: "tope", x: -0.45, y: 8.9, r: 0.24, v: 3 }] },
      { n: "El carrusel", par: 3, tee: [0, 0.8], hoyo: [6.4, 7], estrella: [-2.4, 7.6],
        zonas: [{ r: [-1.1, 0, 1.1, 4.6] }, { c: [0, 7, 3], n: 40 }, { r: [2.6, 6, 7.6, 8], curva: 0.4 }],
        cosas: [{ t: "plato", x: 0, y: 7, r: 2.4, P: s(6), al: -1 }, { t: "poste", piel: "carrusel", x: 0, y: 7, r: 0.45 },
          ...[0, 1 / 3, 2 / 3].map(f => ({ t: "orbita", piel: "caballo", x: 0, y: 7, ro: 1.6, rr: 0.2, P: s(6), fase: f, al: -1, alto: 0.8 }))] },
      { n: "Tiro al pato", par: 3, tee: [0, 1], hoyo: [0, 10.8], estrella: [-1.4, 9.6],
        zonas: [{ r: [-1.8, 0, 1.8, 12], curva: 0.6 }],
        cosas: [[4.4, 3.4, 0], [6.1, 3, 0.5], [7.8, 2.6, 0]].flatMap(([y, p, f]) => [
          { t: "vaiven", piel: "patito", a: [-1.45, y], b: [0.1, y], rr: 0.24, P: s(p), fase: f }, { t: "vaiven", piel: "patito", a: [-0.1, y], b: [1.45, y], rr: 0.24, P: s(p), fase: f }]) },
      { n: "Cintas locas", par: 3, tee: [0, 0.8], hoyo: [5, 11.2], estrella: [-0.4, 6.4],
        zonas: [{ cam: [[0, 0], [0, 6, 1.4], [5, 6, 1.4], [5, 12.4]], w: 2.4, curva: 0.5 }],
        cosas: [{ t: "cinta", zona: { r: [-1.2, 2.2, 1.2, 4.2] }, dir: [0, -1], v: 1.5 }, { t: "cinta", zona: { r: [1.5, 4.8, 3.5, 7.2] }, dir: [1, 0], v: 2.4 },
          { t: "cinta", zona: { r: [3.8, 7.8, 5, 9.8] }, dir: [0, 1], v: 2 }, { t: "cinta", zona: { r: [5, 7.8, 6.2, 9.8] }, dir: [0, -1], v: 2 }] },
      { n: "La gran tragabolas", par: 3, tee: [0, 0.8], hoyo: [0, 14], estrella: [0, 10.6],
        zonas: [{ r: [-2.4, 0, 2.4, 8], curva: 0.8 }, { r: [-2.4, 9.5, 2.4, 15.2], curva: 0.8, rel: [loma(0, 14, 1.3, -0.08)] }],
        cosas: [{ t: "tope", x: -1, y: 3.8, r: 0.3 }, { t: "tope", x: 1, y: 3.8, r: 0.3 }, { t: "vaiven", piel: "payaso", a: [-0.9, 5.6], b: [0.9, 5.6], rr: 0.3, P: s(3.4) },
          { t: "riel", piel: "tubo", x: 0, y: 7, re: 0.36, pts: [[0, 7.4, -0.3], [0, 11.8, -0.3]], sal: { x: 0, y: 12.4, dir: [0, 1], v: 1.5 } },
          { t: "riel", piel: "tubo", x: -1.6, y: 6.9, re: 0.36, pts: [[-1.6, 7.3, -0.3], [-1.8, 9.9, -0.3]], sal: { x: -1.8, y: 10.4, dir: [0, 1], v: 2 } },
          { t: "riel", piel: "tubo", x: 1.6, y: 6.9, re: 0.36, pts: [[1.6, 7.3, -0.3], [1.8, 9.9, -0.3]], sal: { x: 1.8, y: 10.4, dir: [0, 1], v: 2 } }] }
    ] },

    /* ---------- 6. poca gravedad, portales y un agujero negro ---------- */
    espacio: { nombre: "Estación Orbital", icono: "🪐", color: "#7a5cff", suelo: "metal", g: 6.5, caida: -2.4, lema: "Portales, láseres y poca gravedad", hoyos: [
      { n: "Órbita baja", par: 3, tee: [0, 0.8], hoyo: [4.4, 1.2], estrella: [2.2, 7.2],
        zonas: [{ cam: [[0, 0], [0, 6.4, 2], [4.4, 6.4, 2], [4.4, 0]], w: 2.6, curva: 0.6 }],
        cosas: [{ t: "iman", piel: "planeta", x: 2.2, y: 3.6, r: 3.6, f: 2.4 }] },
      { n: "Portales", par: 3, tee: [0, 0.8], hoyo: [0, 12], estrella: [6.2, 1],
        zonas: [{ r: [-1.3, 0, 1.3, 4.6], curva: 0.5 }, { r: [4, 0, 6.8, 5.2], curva: 0.5 }, { r: [-1.6, 8, 1.6, 13.4], curva: 0.6, rel: [loma(0, 10.2, 1, 0.12)] }],
        cosas: [{ t: "riel", piel: "portal", tono: 0, x: 0, y: 3.8, re: 0.36, vel: 26, sal: { x: 5.4, y: 0.9, dir: [0, 1] } },
          { t: "riel", piel: "portal", tono: 1, x: 6.1, y: 4.4, re: 0.36, vel: 26, sal: { x: 0, y: 8.7, dir: [0, 1] } },
          { t: "riel", piel: "portal", tono: 2, x: 4.8, y: 4.4, re: 0.32, vel: 26, sal: { x: -0.8, y: 0.8, dir: [0, 1] } }] },
      { n: "Láseres", par: 3, tee: [0, 1], hoyo: [0, 11.8], estrella: [0.95, 7.3],
        zonas: [{ r: [-1.3, 0, 1.3, 13.2], curva: 0.6 }],
        cosas: [0, 1, 2].map(i => ({ t: "asoma", piel: "laser", x: 0, y: 4 + i * 2.2, L: 1.3, rr: 0.05, P: s(3), fase: i / 3, abre: 0.5 })) },
      { n: "Asteroides", par: 3, tee: [0, 0.8], hoyo: [0, 12], estrella: [2, 6.5],
        zonas: [{ r: [-1.6, 0, 1.6, 3.6], curva: 0.4 }, { r: [-0.9, 3.3, 0.9, 5], sin: true }, { c: [0, 6.6, 2.6], n: 40, sin: true }, { r: [-0.9, 8.6, 0.9, 10.4], sin: true }, { c: [0, 11.7, 1.9] }],
        cosas: [0, 1 / 3, 2 / 3].map(f => ({ t: "orbita", piel: "asteroide", x: 0, y: 6.6, ro: 1.5, rr: 0.3, P: s(7), fase: f, alto: 0.9 })) },
      { n: "El interruptor", par: 4, tee: [0, 0.8], hoyo: [0, 11], estrella: [-0.8, 5.8],
        zonas: [{ r: [-1.2, 0, 1.2, 12.4], curva: 0.5 }, { r: [1, 3, 4.4, 5.6], curva: 0.5 }],
        cosas: [{ t: "boton", id: "a", x: 3.4, y: 4.3, r: 0.45 }, { t: "puerta", id: "a", a: [-1.2, 7.4], b: [1.2, 7.4] }] },
      { n: "Agujero negro", par: 3, tee: [0, 0.8], hoyo: [0, 12.6], estrella: [4.6, 6.4],
        zonas: [{ r: [-1.2, 0, 1.2, 5], abre: [2], rel: [rampa([0, 3.4], [0, 5], 0, 0.4, true)] },
          { c: [0, 10, 3.5], n: 44, abreEn: [[-1.3, 6, 1.3, 7.2]], rel: [loma(0, 10, 2.4, -0.3)] },
          { cam: [[0.8, 1.5], [4.4, 2.6, 0.9], [4.8, 7.4, 0.9], [2.7, 9]], w: 1.3, curva: 0.4 }],
        sup: [{ t: "lava", c: [0, 10, 0.34] }],
        cosas: [{ t: "iman", piel: "negro", x: 0, y: 10, r: 2.7, f: 2.6 },
          ...[0, 1 / 3, 2 / 3].map(f => ({ t: "orbita", piel: "asteroide", x: 0, y: 10, ro: 2, rr: 0.24, P: s(6), fase: f, alto: 0.9 }))] }
    ] }
  };
  return { CAMPOS };
});
