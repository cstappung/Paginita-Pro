/* El sonido de un video de la pestaña «Videos»: los efectos del juego, tal
   como suenan al jugarlo, y música. Todo se sintetiza o viene de archivos
   que ya son del sitio (docs/claude/juegos/admin.md, «Videos»), así que el
   video se puede publicar tal cual.

   La partida se vuelve a jugar aparte, sin dibujar, mientras se graba lo que
   suena (shorts-cinta.js):
     - los que se muestran a sí mismos abren otro marco y suenan solos
       (`suena` y `oye`, juegos/club/CLAUDE.md, «Repeticiones»);
     - los siete de repeticion.js avisan lo que pasa por `op.oye` y aquí se
       le pone el sonido de cada juego (`TOCADORES`).
   Después `mezcla` deja efectos y música parejos, baja la música en el golpe
   del récord y agrega el remate. */
import Chip from "../../../juegos/audio/chip.js";
import Temas from "../../../juegos/audio/temas.js";
import TetrisFX from "../../../juegos/club/tetris/fx.js";
import AleteoLore from "../../../juegos/club/aleteo/lore.js";
import { HZ, crearCinta, abreCabina, sePuedeGrabar } from "./shorts-cinta.js";
import { crearRepro } from "./repeticion.js";
import { abreEnJuego } from "./shorts-juegos.js";
import { instante } from "./shorts-datos.js";

/* ---------- la música ---------- */
/* Los juegos que componen la suya mientras se juega; los demás llevan un
   tema del cancionero. PRO TILES no lleva: la canción la toca el jugador. */
const PROPIA = new Set(["bbtan", "aleteo", "propac", "snaketd", "trigon", "boxhead", "filo", "prodefender"]);
const TEMA = { tetris: "neon", snake: "snake", minas: "minas", sortem: "pulso", dosmil: "lofi", "tetris-elo": "tetris-batalla", typerace: "turbo" };
export const conMusica = juego => juego !== "protiles";
export const MUSICAS = [["juego", "La del juego"], ["neon", "Neón 84 (synthwave)"], ["pulso", "Pulso de datos (techno)"], ["sobrecarga", "Sobrecarga (rápida)"],
  ["tormenta", "Tormenta (épica)"], ["turbo", "Carrera turbo (eurobeat)"], ["surf", "Ola de 8 bits (surf)"], ["lofi", "Turno de noche (tranquila)"], ["cumbia", "Cumbia de la mesa"], ["no", "Sin música"]];
/* Qué suena de fondo: {propia} si la pone el juego, {tema} si es del cancionero. */
export function musicaDe(juego, eleccion) {
  if (!conMusica(juego) || eleccion === "no") return { propia: false, tema: "" };
  if (eleccion && eleccion !== "juego" && Temas.temas[eleccion]) return { propia: false, tema: eleccion };
  return PROPIA.has(juego) ? { propia: true, tema: "" } : { propia: false, tema: TEMA[juego] || "neon" };
}

/* ---------- los siete que dibuja el panel ---------- */
/* Cada uno: (ctx, w, musica) → {oye(evento, s), cuadro(repro, ms)}. `w` es la
   cabina con sus archivos de sonido (`CABINA`). Los que no tienen un módulo
   de sonido aparte van copiados de su juego: si allá cambian, acá también. */
const CABINA = {
  aleteo: ["juegos/club/aleteo/lore.js", "juegos/club/aleteo/musica.js"],
  bbtan: ["juegos/audio/chip.js", "juegos/club/bbtan/descenso.js", "juegos/club/bbtan/musica.js", "juegos/club/bbtan/audio.js"]
};
const notas = (ctx, dest) => (f, en, dur, tipo, vol, f1) => {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + en;
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
};
const chip = (ctx, dest) => {
  const H = Chip.hz, P = (m, dur, o = {}) => Chip.voz(ctx, dest, Object.assign({ t: ctx.currentTime + 0.005 + (o.en || 0), f: H(m), dur, vol: 0.1, onda: "p25", sus: 0.8 }, o));
  return { H, P, N: (dur, o = {}) => Chip.ruido(ctx, dest, Object.assign({ t: ctx.currentTime + 0.005 + (o.en || 0), dur, vol: 0.16 }, o)),
    corre: (ms, paso, o = {}) => ms.forEach((m, i) => P(m, paso * 0.95, Object.assign({}, o, { en: (o.en || 0) + i * paso }))) };
};

/* Los sonidos de una partida de Tetris (tetris/game.js, `eventos`). */
function suenaTetris(ctx) {
  const son = TetrisFX.crearSonido(ctx, ctx.destination);
  let seco = -9, antes = null;
  return {
    oye(ev, s) {
      const alto = Math.min(1, TetrisFX.altura(s) / 20);
      if (ev.e === "gira") son.gira(s.p && s.p.t, s.p && s.p.x);
      else if (ev.e === "guarda") son.guarda();
      else if (ev.e === "seco") { seco = ctx.currentTime; son.seco(ev.a - ev.de, ev.celdas[0][0]); }
      else if (ev.e === "nivel") son.nivel();
      else if (ev.e === "fija") {
        if (ev.n || ev.ts) son.linea(ev.n, ev.combo, ev.ts, ev.pc, ev.b2b);
        else if (ctx.currentTime - seco > 0.03) son.fija(alto, ev.bloq && ev.bloq[0] && ev.bloq[0][0]);
      }
    },
    cuadro(r) {
      const p = r.pieza();
      if (p && antes && p.t === antes.t && p.y >= antes.y && p.x !== antes.x) son.mueve(p.x);
      antes = p && { t: p.t, x: p.x, y: p.y };
    }
  };
}
function suenaSnake(ctx) {
  const { P, N, H, corre } = chip(ctx, ctx.destination);
  return {
    oye(e) {
      if (e.k === "come") { const q = 76 + Math.min(12, e.combo || 0); P(q, 0.05, { onda: "p12", vol: 0.09 }); P(q + 7, 0.08, { en: 0.045, onda: "p12", vol: 0.08 }); }
      else if (e.k === "dorada") { P(83, 0.07, { onda: "p50" }); P(88, 0.3, { en: 0.07, onda: "p50", sus: 0.6 }); corre([91, 95, 98], 0.04, { en: 0.12, onda: "p12", vol: 0.05 }); }
      else if (e.k === "poder" || e.k === "nivel") { corre([72, 76, 79, 84, 88, 91], 0.04, { vol: 0.09 }); P(96, 0.25, { en: 0.24, onda: "p12", vol: 0.06, vib: 0.01 }); }
      else if (e.k === "escudo") { P(88, 0.12, { onda: "p50", f1: H(76) }); P(76, 0.2, { en: 0.12, onda: "tri", vol: 0.16, sus: 1 }); N(0.12, { vol: 0.1, corto: true, tono: 1.6 }); }
      else if (e.k === "portal" || e.k === "espejo") { P(55, 0.22, { onda: "p12", f1: H(91), vol: 0.08 }); P(91, 0.2, { en: 0.12, onda: "tri", f1: H(67), vol: 0.12, sus: 1 }); }
      else if (e.k === "fin" && !e.win) { N(0.45, { vol: 0.2, tono: 0.9, tono1: 0.2 }); P(45, 0.5, { onda: "tri", f1: H(28), vol: 0.2, sus: 1 }); corre([67, 63, 60, 55], 0.12, { en: 0.12, vol: 0.08 }); }
    }
  };
}
function suenaMinas(ctx) {
  const { P, H, corre } = chip(ctx, ctx.destination);
  let fin = false, ult = -1;
  return { oye(e) {
    if (e.k === "abre" && ctx.currentTime - ult >= 0.04) { ult = ctx.currentTime; P(84 + Math.min(7, Math.floor(Math.log2(Math.max(1, e.n)))), 0.05, { vol: 0.09, onda: "p12", sus: 0.75 }); }
    if (e.k === "bandera") P(79, 0.09, { vol: 0.08, onda: "p50", f1: H(86), sus: 0.75 });
    if (e.k === "quita") P(74, 0.08, { vol: 0.07, onda: "p50", f1: H(67), sus: 0.75 });
    if (e.estado === "won" && !fin) { fin = true; corre([67, 71, 74, 79, 83, 86, 83, 86], 0.12); P(91, 1.2, { en: 0.98, vib: 0.008 }); [55, 62, 67, 71].forEach(n => P(n, 1.4, { en: 0.98, vol: 0.07, onda: "p12", sus: 0.5 })); P(43, 1.4, { en: 0.98, vol: 0.2, onda: "tri", sus: 1 }); }
  } };
}
function suenaDosmil(ctx) {
  const tono = notas(ctx, ctx.destination), { N } = chip(ctx, ctx.destination), ESCALA = [0, 2, 4, 7, 9];
  const nota = e => 261.63 * 2 ** ((Math.floor((e - 1) / 5) * 12 + ESCALA[(e - 1) % 5]) / 12);
  return { oye(e) {
    if (!e.n) return N(0.07, { vol: 0.05, tono: 1.2 });
    tono(nota(e.alto), 0, 0.18, "triangle", 0.13); tono(nota(e.alto) * 2, 0.02, 0.12, "sine", 0.05);
  } };
}
function suenaSortem(ctx) {
  const tono = notas(ctx, ctx.destination), { N } = chip(ctx, ctx.destination);
  let combo = 0, ult = -9;
  return { oye(e) {
    if (e.k === "agarra") tono(660, 0, 0.08, "square", 0.1);
    else if (e.k === "mueve" || e.k === "suelta") tono(440, 0, 0.05, "square", 0.05);
    else if (e.k === "junta") {
      combo = ctx.currentTime - ult < 2.5 ? combo + 1 : 0; ult = ctx.currentTime;
      tono(120, 0, 0.12, "sine", 0.5, 50); N(0.08, { vol: 0.16 }); tono(440 * (1 + Math.min(12, combo) * 0.15), 0, 0.12, "square", 0.12);
      if (e.ganado) [523, 659, 784, 1047, 1319].forEach((f, i) => tono(f, 0.1 + i * 0.08, 0.5, "sine", 0.22));
    }
  } };
}
function suenaAleteo(ctx, w, musica) {
  const m = w.AleteoMusica.crear();
  m.arranca(musica);
  return {
    oye(e) { if (e.k === "aletea") m.aleteo(); else if (e.k === "punto") m.punto(e.n); else if (e.k === "muere") { m.golpe(e.suelo ? "suelo" : "tubo"); m.caida(); } },
    cuadro(r) { m.mood(AleteoLore.corrupcion(r.marcador().puntos), !r.fin); }
  };
}
function suenaBbtan(ctx, w, musica) {
  const a = w.BBTANAudio;
  let antes = -999, fin = false;
  a.setEnabled(true);
  return {
    oye(e) { if (e.k === "lanza") a.launch(); else if (e.k === "golpe") a.hit(e.hp); else if (e.k === "rompe") { a.broken(e.combo); if (e.sube) a.combo(e.sube); } else if (e.k === "recoge") a.pickup(e.que); },
    cuadro(r, ms) {
      if (musica && ms - antes >= 200) { const o = r.animo(); if (antes < 0) { a.music(true, 2); } antes = ms; a.mood(o); }
      if (r.fin && !fin) { fin = true; a.gameOver(); a.music(false); }
    }
  };
}
const TOCADORES = { tetris: suenaTetris, snake: suenaSnake, minas: suenaMinas, dosmil: suenaDosmil, sortem: suenaSortem, aleteo: suenaAleteo, bbtan: suenaBbtan };

/* ---------- grabar ---------- */
/* Los efectos (y la música, si la pone el juego) de lo que dura el video. */
async function grabaJuego({ tabla, prueba, fila, guion: g, musica, vivo, avance }) {
  const seg = g.total / 1000;
  if (tabla.dentro) {
    const r = await abreEnJuego(tabla.juego, prueba, fila, vivo, true);
    try {
      if (!r.suena || !await r.prepara(g.ini, p => avance(p * 0.4), vivo)) return null;
      const cinta = crearCinta(r.ventana, seg), cargando = await r.suena({ musica });
      return await cinta.graba(ms => { r.en(instante(g, ms).juego); r.oye(1000 / 60); }, { vivo, espera: cargando || null, avance: p => avance(0.4 + p * 0.6) });
    } finally { r.destruir(); }
  }
  const cabina = CABINA[tabla.juego] ? await abreCabina(CABINA[tabla.juego]) : null;
  try {
    let toca = null;
    const r = crearRepro(tabla.juego, prueba, { oye: (e, s) => { if (toca) toca.oye(e, s); } });
    r.en(g.ini);
    const cinta = crearCinta(cabina && cabina.w, seg);
    toca = TOCADORES[tabla.juego](cinta.ctx, cabina && cabina.w, musica);
    return await cinta.graba(ms => { r.en(instante(g, ms).juego); if (toca.cuadro) toca.cuadro(r, ms); }, { vivo, avance });
  } finally { if (cabina) cabina.cierra(); }
}
async function grabaTema(id, seg, vivo) {
  const cinta = crearCinta(null, seg), sal = cinta.ctx.createGain(), rep = new Chip.Reproductor(cinta.ctx, sal, Temas.temas[id]);
  sal.gain.value = 0.5; sal.connect(cinta.ctx.destination);
  return cinta.graba(() => rep.tick(0.2), { vivo });
}
/* El remate: el golpe de la marca, un acorde que sube y el soplido con que
   entra la tarjeta del cierre. Los tiempos son los de `golpe` y `tarjeta`. */
function grabaRemate(g) {
  const ctx = new OfflineAudioContext(2, Math.ceil(g.total / 1000 * HZ), HZ), { P, N } = chip(ctx, ctx.destination), tono = notas(ctx, ctx.destination);
  const fin = g.jugado / 1000, cae = fin + 0.2, cierre = (g.jugado + g.quieto) / 1000;
  if (g.quieto) {
    N(0.2, { en: fin, vol: 0.05, tono: 0.4, tono1: 2.2 });
    tono(150, cae, 0.7, "sine", 0.75, 36); tono(75, cae, 0.9, "triangle", 0.35, 30); N(0.35, { en: cae, vol: 0.26, tono: 1.1, tono1: 0.25 });
    [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => P(m, 0.16 + (i === 6 ? 0.9 : 0), { en: cae + 0.1 + i * 0.065, vol: 0.11, onda: i % 2 ? "p25" : "p50", sus: 0.6 }));
    [48, 55, 64].forEach(m => P(m, 1.2, { en: cae + 0.1, vol: 0.1, onda: "tri", sus: 0.7 }));
  }
  N(0.45, { en: cierre, vol: 0.09, tono: 0.35, tono1: 2.6 });
  [72, 79, 84].forEach((m, i) => P(m, i === 2 ? 0.7 : 0.12, { en: cierre + 0.42 + i * 0.09, vol: 0.09, onda: "p25", sus: 0.5 }));
  [53, 60, 65, 69].forEach(m => P(m, 1.7, { en: cierre + 0.42, vol: 0.05, onda: "tri", sus: 0.6 }));
  return ctx.startRendering();
}

/* ---------- la mezcla ---------- */
/* Qué tan fuerte suena algo: el RMS de ventanas de 0,4 s, y de esas la que
   está sobre el 95 % (no el promedio: un juego con silencios no es más bajo).
   `media`: cuánto pesa además la ventana del medio, para subir algo más lo
   que tiene pocos momentos fuertes. */
export function fuerza(canales, hz, hasta = canales[0].length, media = 0) {
  const n = Math.max(1, Math.round(hz * 0.4)), L = [];
  for (let i = 0; i + n <= Math.min(hasta, canales[0].length); i += n) {
    let s = 0;
    for (const c of canales) for (let j = i; j < i + n; j += 4) s += c[j] * c[j];
    L.push(Math.sqrt(s * 4 / n / canales.length));
  }
  L.sort((a, b) => a - b);
  if (!L.length) return 0;
  const alta = Math.max(L[Math.min(L.length - 1, Math.floor(L.length * 0.95))], L[L.length - 1] * 0.35);
  return alta * (1 - media) + L[L.length >> 1] * media;
}
/* Cuánto se oye la música en el segundo `t`: entera mientras se juega, abajo
   en el golpe del récord y apagándose al terminar. */
export function agacha(g, t) {
  const ms = t * 1000, tras = ms - g.jugado, queda = g.total - ms;
  const baja = tras < 0 ? 1 : g.quieto ? (tras < 160 ? 1 - 0.75 * tras / 160 : Math.min(0.7, 0.25 + 0.45 * Math.max(0, tras - 700) / 900)) : Math.max(0.6, 1 - 0.4 * tras / 300);
  return baja * Math.max(0, Math.min(1, queda / 700));
}
const blando = x => { const m = Math.abs(x); return m < 0.7 ? x : Math.sign(x) * (0.7 + 0.22 * Math.tanh((m - 0.7) / 0.22)); };
/* El freno: cuánto bajar cada tramo de 50 ms (los dos canales por igual)
   para que una explosión o una fanfarria no tape todo lo demás. */
function freno(canales, hz, f, tope) {
  const n = Math.round(hz / 20), out = [];
  for (let i = 0; i < canales[0].length; i += n) {
    let s = 0;
    const z = Math.min(canales[0].length, i + n);
    for (const c of canales) for (let j = i; j < z; j += 4) s += c[j] * c[j];
    out.push(Math.min(1, tope / Math.max(1e-9, Math.sqrt(s * 4 / (z - i) / canales.length) * f)));
  }
  const cerca = out.map((x, i) => Math.min(x, out[i - 1] ?? 1, out[i + 1] ?? 1));
  return i => { const q = i / n - 0.5, k = Math.max(0, Math.floor(q)), a = cerca[k] ?? 1, b = cerca[k + 1] ?? a; return a + (b - a) * Math.max(0, Math.min(1, q - k)); };
}
const canalesDe = b => [b.getChannelData(0), b.numberOfChannels > 1 ? b.getChannelData(1) : b.getChannelData(0)];
/* `pistas`: [{canales, nivel, musica, tope}], que se emparejan entre ellas, o
   {canales, gana}: el remate, que va encima tal cual para que resalte siempre
   lo mismo. Devuelve los dos canales. */
export function mezcla(g, pistas, largo, hz = HZ) {
  const sale = [new Float32Array(largo), new Float32Array(largo)], paso = Math.round(hz / 100), jugado = Math.round(g.jugado / 1000 * hz);
  const suma = p => {
    const f = p.gana || Math.min(p.tope || 40, p.nivel / Math.max(1e-6, fuerza(p.canales, hz, jugado)))
    if (!(f > 0) || !Number.isFinite(f)) return;
    const pisa = p.gana ? () => 1 : freno(p.canales, hz, f, p.nivel * 1.5), va = i => (p.musica ? agacha(g, i / hz) : p.gana || i < jugado ? 1 : 0.55) * pisa(i);
    let a = va(0);
    for (let i = 0; i < largo; i += paso) {
      const z = Math.min(largo, i + paso), b = va(z);
      for (let c = 0; c < 2; c++) { const de = p.canales[c], s = sale[c]; for (let j = i; j < z; j++) s[j] += (de[j] || 0) * f * (a + (b - a) * (j - i) / paso); }
      a = b;
    }
  };
  for (const p of pistas) if (!p.gana) suma(p);
  // El volumen final, el de los videos de las redes, sin que nada recorte.
  const sube = Math.min(6, 0.2 / Math.max(1e-6, fuerza(sale, hz, jugado, 0.45)));
  for (const s of sale) for (let i = 0; i < largo; i++) s[i] *= sube;
  for (const p of pistas) if (p.gana) suma(p);
  for (const s of sale) for (let i = 0; i < largo; i++) s[i] = blando(s[i]);
  return sale;
}

/* Quien hace el sonido de los videos de un récord. Guarda lo ya grabado: al
   cambiar solo la música no se vuelve a jugar la partida. */
export function crearSonidista() {
  let juego = null, tema = null;
  const recuerda = async (g, k, f) => g && g.k === k ? g : (b => b && { k, b })(await f());
  return {
    /* null si se abandonó; si algo falla, lanza. */
    async haz({ tabla, prueba, fila, guion: g, musica, vivo, avance }) {
      if (!sePuedeGrabar()) throw new Error("este navegador no puede grabarlo");
      const que = musicaDe(tabla.juego, musica), tramo = [fila.uid, fila.partida, tabla.cat, g.ini, g.jugado, g.vel].join("|");
      juego = await recuerda(juego, tramo + "|" + que.propia, () => grabaJuego({ tabla, prueba, fila, guion: g, musica: que.propia, vivo, avance: p => avance(p * 0.85) }));
      if (!juego || !vivo()) return null;
      if (que.tema) { tema = await recuerda(tema, que.tema + "|" + g.total, () => grabaTema(que.tema, g.total / 1000, vivo)); if (!tema || !vivo()) return null; }
      const remate = await grabaRemate(g);
      if (!vivo()) return null;
      avance(0.97);
      const largo = remate.length, pistas = [{ canales: canalesDe(juego.b), nivel: que.propia ? 0.14 : 0.12, musica: que.propia, tope: 30 }, { canales: canalesDe(remate), gana: 0.75 }];
      if (que.tema) pistas.push({ canales: canalesDe(tema.b), nivel: 0.075, musica: true });
      const [a, b] = mezcla(g, pistas, largo), sale = new AudioBuffer({ length: largo, numberOfChannels: 2, sampleRate: HZ });
      sale.copyToChannel(a, 0); sale.copyToChannel(b, 1);
      return sale;
    }
  };
}
