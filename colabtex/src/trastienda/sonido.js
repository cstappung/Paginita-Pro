/* TRASTIENDA · el sonido. En este juego oír es ver: cada ruido sale de donde
   ocurre y dobla las esquinas (viene del pasillo por el que te llegaría, no
   a través del muro), más opaco mientras más lejos o si hay una puerta
   cerrada entremedio. Los tubos zumban solo si su circuito tiene corriente.
   Las muestras las fabrica juegos/trastienda/audio/fuente/sonidos.py. */
import { porDonde } from "./oido.js";
import { baja as pide } from "./baja.js";
import * as Fondo from "./fondo/sonido.js"; // lo de los niveles 6 y 8
import * as Nieve from "./nieve/sonido.js"; // y lo del 7
import M from "../../../juegos/trastienda/motor/mapa.js";
import Motor from "../../../juegos/trastienda/motor/motor.js";
import * as Cajita from "./sonido-fila.js";

const { CEL, N } = M, mez = (a, b, t) => a + (b - a) * t, lim = (v, a, b) => Math.max(a, Math.min(b, v)), azar = (a, b) => a + Math.random() * (b - a);

// Del nivel 2 en adelante el mismo suceso suena a otra cosa: aquí está el cambio. `[nombre, cuántos]` cuando
// hay varias tomas. Lo que no aparece suena igual que arriba. Las muestras: audio/fuente/sonidos_hondo.py (2 y 3) y sonidos_alto.py (4 y 5).
export const OTRO = [null, null, {
  pie: ["t_pie", 6], charco: ["t_charco", 4], agacha: ["t_agacha", 4], corre: ["t_corre", 4], suyo: ["faro", 5], gira: ["gira", 3], hurga: ["hurga", 2],
  garganta: "vgarganta", garganta2: "vgarganta2", aliento: "valiento", grito: "vgrito", roce: "tintineo", atrapa: "vatrapa",
  cajon: "caja", palanca: "llave", corte: "callan", encaja: "volante", lata0: "bengala0", lata1: "bengala1", salida: "compuerta", casillero: "casilleroT", edificio2: "edificio0",
}, {
  pie: ["p_pie", 4], charco: ["p_pie", 4], agacha: ["p_pie", 4], corre: ["p_corre", 4], suyo: ["ola", 4], hurga: ["busca", 2],
  garganta: "bgarganta", garganta2: "bgarganta2", aliento: "bgarganta", grito: "bgrito", roce: "dientes", atrapa: "batrapa",
  cajon: "reja", palanca: "bomba", corte: "sube", encaja: "conecta", lata0: "boya0", lata1: "boya1", salida: "flotador", casillero: "silla", manilla: "", edificio2: "bombeo",
}, { // el hotel. El Botones no tiene voz: cruje como tela cosida, y toca su campanilla
  charco: ["pie", 6], suyo: ["charol", 5], gira: ["cuerda", 3], hurga: ["ropa", 2],
  garganta: "costura0", garganta2: "costura1", aliento: "costura0", grito: "campanilla", roce: "costura1", atrapa: "hatrapa",
  cajon: "maleta", palanca: "engrana", corte: "arranca", encaja: "mariposa", lata0: "espejo0", lata1: "espejo1", salida: "ascensor", casillero: "ropero", manilla: "pomo", edificio2: "vigas",
}, { // la fiesta. El Animador tararea sin boca; todo lo demás lo dice el globo
  charco: ["pie", 6], suyo: ["zapaton", 5], hurga: ["papel", 2],
  garganta: "goma0", garganta2: "goma1", aliento: "goma0", grito: "chillido", roce: "goma1", atrapa: "revienta",
  cajon: "regalo", palanca: "sopla", corte: "seapagan", encaja: "clava", lata0: "cajita0", lata1: "cajita1", casillero: "mantel", manilla: "", edificio2: "corneta",
}, Fondo.OTRO[0], Nieve.OTRO[0], Fondo.OTRO[1]], tiraDe = nv => (nv === 7 ? "nieve" : nv > 5 ? "fondo" : nv > 3 ? "alto" : "hondo");
// Lo que se lee en pantalla cuando algo suena
const DICE = [null, { cae: "una lata que rebota", pasos: ["pasos pesados", "pasos corriendo"], oyo: "algo te escuchó", llamado: "un quejido lejano", perdio: "", corte: "se corta la corriente", escucha: "respira junto a un casillero", desiste: "un bufido: se da por vencido", busca: "respira, buscándote", ronca: "un ronquido como de papel", ciego: "un quejido, enceguecido" },
  { cae: "una bengala que rueda", pasos: ["pasos, y linternas que chocan", "pasos corriendo, vidrio que choca"], oyo: "las linternas se dan vuelta", llamado: "un quejido de vidrio, lejos", corte: "el vapor se calla", escucha: "vidrio que roza un casillero", desiste: "las linternas se alejan", busca: "respira, buscándote", ronca: "un ronquido dentro de un vidrio", ciego: "un quejido de vidrio" },
  { cae: "una boya cae al agua", pasos: ["el agua se mueve sola", "algo corre por el agua"], oyo: "una ola cambia de rumbo", llamado: "una voz bajo el agua, lejos", corte: "", escucha: "algo se agarra de la silla", desiste: "el agua se calma", busca: "algo gira bajo el agua", ronca: "una voz bajo el agua", ciego: "" },
  { cae: "un espejo cae en la alfombra", pasos: ["zapatos de charol", "zapatos que corren"], oyo: "unos zapatos cambian de rumbo", llamado: "cruje una costura, lejos", corte: "un reloj echa a andar", escucha: "una tela que roza el ropero", desiste: "los zapatos se alejan", busca: "cruje una costura", ronca: "un hilo que se estira", ciego: "" },
  { cae: "una caja de plástico que rebota", pasos: ["zapatones", "zapatones que corren"], oyo: "los zapatones cambian de rumbo", llamado: "un globo que se frota, lejos", corte: "se apagan las velas", escucha: "alguien se agacha junto a la mesa", desiste: "los zapatones se alejan", busca: "un globo roza el mantel", ronca: "tararea", ciego: "" }, Fondo.DICE[0], Nieve.DICE[0], Fondo.DICE[1]];

export function crea(ctx) {
  let ac = null, tira = null, ix = null, bTubo = null, bSala = null, voces = null, iv = {}, tiraH = null, ih = {}, tHotel = null, bHotel = null, iw = {}, nv = 1, abajo = {}, mudo = true, mapa = null, est = null, yo = 0, G = {}, tubos = [], roto = false;
  const S = { aire: 0, fase: 0, lat: 0, edif: 20, gar: 3, ult: {}, cam: { x: 0, z: 0, g: 0 }, tT: 0, golpe: 0, tie: 3, sus: 0, pres: [] };
  const baja = n => pide(ctx.url("audio/" + n), n.endsWith("json") ? "json" : "arrayBuffer");
  const Fuera = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  // Los sonidos de abajo se bajan recién cuando se elige un nivel de abajo.
  const bajaHondo = () => { if (nv === 4 && !tHotel) tHotel = Promise.all(["hotel.json", "hotel.mp3"].map(baja)).then(async ([j, b]) => { const o = new Fuera(1, 1, 44100); bHotel = await new Promise((s, n) => { const p = o.decodeAudioData(b, s, n); if (p && p.then) p.then(s, n); }); iw = j; }).catch(() => { tHotel = null; }); // lo que Tomás dice solo en el hotel
    // "hondo" para el 2 y el 3, "alto" para el 4 y el 5, "fondo" para el 6 y el 8, "nieve" para el 7: una tira por pareja, y suena la del nivel en que estás
    const cual = tiraDe(nv), usa = t => { if (tiraDe(nv) === cual) { tiraH = t.b; ih = t.j; } }; if (abajo[cual] && abajo[cual].t) usa(abajo[cual].t); else { tiraH = null; ih = {}; }
    return (abajo[cual] || (abajo[cual] = { p: (async () => { await listo; if (roto) return; try { const [j, b] = await Promise.all([cual + ".json", cual + ".mp3"].map(baja)), o = new Fuera(1, 1, 44100); abajo[cual].t = { j, b: await new Promise((s, n) => { const p = o.decodeAudioData(b, s, n); if (p && p.then) p.then(s, n); }) }; usa(abajo[cual].t); } catch (e) { delete abajo[cual]; console.warn("Trastienda: sin los sonidos de este nivel", e); } })() })).p;
  };
  const listo = (async () => { // sin sonido se puede jugar igual
    try { const [i, a, b, c] = await Promise.all(["efectos.json", "efectos.mp3", "tubo.mp3", "sala.mp3"].map(baja)); const o = new Fuera(1, 1, 44100), d = x => new Promise((s, n) => { const p = o.decodeAudioData(x, s, n); if (p && p.then) p.then(s, n); }); ix = i; [tira, bTubo, bSala] = await Promise.all([d(a), d(b), d(c)]); try { const [j, v] = await Promise.all(["voces.json", "voces.mp3"].map(baja)); voces = await d(v); iv = j; } catch (_) { /* sin voces quedan los textos */ } }
    catch (e) { roto = true; console.warn("Trastienda: sin sonido", e); }
  })();

  const gan = (v, a) => { const g = ac.createGain(); g.gain.value = v; if (a) g.connect(a); return g; };
  const filtro = (f, a, t = "lowpass") => { const q = ac.createBiquadFilter(); q.type = t; q.frequency.value = f; q.Q.value = 0.4; if (a) q.connect(a); return q; };
  // La pieza y el pasillo de cada nivel [largo, brillo]: alfombra, hormigón, azulejo con agua
  const CUARTO = [null, [[0.75, 0.42], [2.4, 0.2]], [[1.5, 0.34], [3.6, 0.22]], [[2.6, 0.62], [4.2, 0.4]], [[0.9, 0.24], [2.8, 0.18]], [[1.1, 0.46], [2.6, 0.26]], Fondo.CUARTO[0], Nieve.CUARTO[0], Fondo.CUARTO[1]], ecos = {};
  function cuarto() { if (!ac || G.cual === nv) return; G.cual = nv; const e = ecos[nv] || (ecos[nv] = [rebote(...CUARTO[nv][0], 77), rebote(...CUARTO[nv][1], 991)]); G.pieza.buffer = e[0]; G.pasillo.buffer = e[1]; G.vPieza.gain.value = [0, 1.5, 1.7, 2.1, 1.3, 1.6, Fondo.VPIEZA[0], Nieve.VPIEZA[0], Fondo.VPIEZA[1]][nv]; }
  function rebote(d, tono, sem) { // cola que se apaga y se va poniendo opaca
    const n = Math.floor(d * ac.sampleRate), b = ac.createBuffer(2, n, ac.sampleRate); let s = sem;
    for (let c = 0; c < 2; c++) { const o = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const t = i / n, k = tono * Math.pow(1 - t, 1.6) + 0.02; y += (((s / 2147483647) * 2 - 1) - y) * k; o[i] = y * Math.exp(-t * 5.5) * Math.min(1, i / 200); } }
    return b;
  }
  function despierta() {
    if (roto || !tira) return; if (ac) { if (!mudo && ac.state !== "running") ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) { roto = true; return; } ac = new A({ latencyHint: "interactive" });
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.22; G.fin = gan(0.84, ac.destination); comp.connect(G.fin);
    const bajo = filtro(115, gan(1.35, comp), "lowshelf"); bajo.gain.value = -7; G.todo = gan(1, bajo); G.ui = gan(0.9, comp); G.mundo = gan(0, null); G.casa = filtro(19000, G.todo); G.mundo.connect(G.casa); G.cuerpo = gan(1, G.todo);
    G.pieza = ac.createConvolver(); G.pieza.connect(G.vPieza = gan(1.5, G.casa)); G.pasillo = ac.createConvolver(); G.pasillo.connect(gan(2.2, G.casa)); cuarto();
    const lazo = (b, v, r, a, dur) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.25; s.loopEnd = 0.25 + dur; s.playbackRate.value = r; const g = gan(v, a); s.connect(g); s.start(0, Math.random() * dur); return g; };
    G.sala = lazo(bSala, 0.3, 1, G.mundo, 16); const fo = filtro(210, G.mundo); G.fondo = lazo(bSala, 0, 0.42, fo, 16);
    tubos = [0.985, 1, 1.012, 1.004, 0.993].map(r => { const p = panea(G.mundo), f = filtro(9000, p), g = lazo(bTubo, 0, r, f, 10); g.connect(gan(0.12, G.pieza)); return { p, f, g, i: -1, v: 0 }; });
    G.lazo = lazo; bucles();
    G.mundo.gain.linearRampToValueAtTime(1, ac.currentTime + 0.8); if (ac.state !== "running") ac.resume();
  }
  // Lo que suena sin parar abajo: la corriente de aire o el agua, y las tres fugas (o bombas) que tienes más cerca.
  // Arriba: los relojes que andan, el tarareo (sale de él) y las cajas de aplausos.
  function bucles() {
    if (!ac || !tiraH || nv < 6 && G[nv > 3 ? "tarareo" : "fuga"]) return; const l = (n, v, a, de, t) => { // `de` y `t`: desde qué segundo y en qué instante parte (dos copias de lo mismo tienen que ir juntas)
      const [i, d] = ih[n], s = ac.createBufferSource(); s.buffer = tiraH; s.loop = true; s.loopStart = i + 0.25; s.loopEnd = i + d - 0.75; const g = gan(v, a); g.src = s; s.connect(g); s.start(t || 0, i + 0.25 + (de === undefined ? Math.random() * (d - 1.2) : de)); return g; };
    const fijo = (n, de, t) => { const p = panea(G.mundo), f = filtro(9000, p), g = l(n, 0, f, de, t); g.connect(gan(0.3, G.pieza)); return { p, f, g, s: g.src }; };
    if (nv > 5) { G.fijo = fijo; G.bucle = l; abajito().bucles(); return; }
    if (nv > 3) { G.tictac = [0, 1, 2].map(() => fijo("l_reloj")); G.aplauso = [0, 1, 2].map(() => fijo("l_aplausos")); G.tarareo = fijo("l_tarareo"); const p = panea(G.mundo), f = filtro(9000, p), g = gan(0, f); g.connect(gan(0.35, G.pieza)); G.cajita = { p, f, g, m: Cajita.crea(ac, g, gan) }; return; }
    G.corriente = l("l_corriente", 0, G.mundo); G.agua = l("l_agua", 0, G.mundo); G.hondo = l("l_hondo", 0, G.todo);
    G.fuga = [0, 1, 2].map(() => fijo("l_vapor")); G.motor = [0, 1, 2].map(() => fijo("l_bomba")); G.fuego = [0, 1, 2].map(() => fijo("l_bengala"));
  }
  const alli = (h, x, y, z, v, al) => { const t = ac.currentTime; if (v <= 0.001) { h.g.gain.setTargetAtTime(0, t, 0.12); h.de = null; return; } const D = dobla(x, z); h.g.gain.setTargetAtTime(v * Math.pow(al / (al + D.d), 1.7) * (1 - D.tapa * 0.45), t, h.de ? 0.12 : 0.03); h.f.frequency.setTargetAtTime(lim(14000 * Math.exp(-D.d / 13) * (1 - D.tapa * 0.7), 260, 14000), t, 0.1); if (h.de) pon(h.p, D.x, y, D.z); else planta(h.p, D.x, y, D.z); h.de = 1; };
  function panea(a) { const p = ac.createPanner(); p.panningModel = "HRTF"; p.distanceModel = "linear"; p.rolloffFactor = 0; p.connect(a); return p; }
  const planta = (p, x, y, z) => { if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); }; // uno recién hecho nace en su sitio: si se desliza desde el origen, el ataque del golpe suena en otra parte
  const pon = (p, x, y, z) => { if (p.positionX) { const t = ac.currentTime; p.positionX.setTargetAtTime(x, t, 0.02); p.positionY.setTargetAtTime(y, t, 0.02); p.positionZ.setTargetAtTime(z, t, 0.02); } else p.setPosition(x, y, z); };

  const dobla = (x, z) => porDonde(est, mapa, est && est.jug[yo], S.cam, x, z);
  function suena(n, o = {}) { // o: v volumen, r velocidad, en [x,y,z], d alcance, t espera, bus, eco
    if (nv > 1 && tiraH && !o.igual) { const T = OTRO[nv]; let q = T[n]; if (q === "") return null; if (q === undefined) { const m = /^([a-z]+)(\d)$/.exec(n); q = m && Array.isArray(T[m[1]]) ? T[m[1]] : null; if (q) q = q[0] + (+m[2] % q[1]); } if (q) n = q; }
    if (!ac || mudo && o.bus !== G.ui || !(ix[n] || iv[n] || ih[n] || iw[n])) return null; const s = ac.createBufferSource(), [a, l] = ix[n] || iv[n] || ih[n] || iw[n], t = ac.currentTime + (o.t || 0), g = gan(0, null); s.buffer = ix[n] ? tira : iv[n] ? voces : ih[n] ? tiraH : bHotel; s.playbackRate.value = o.r || 1; s.connect(g); let v = o.v == null ? 1 : o.v, D = null;
    if (o.en) {
      D = dobla(o.en[0], o.en[2]); const al = o.d || 3; v *= Math.pow(al / (al + D.d), 1.7) * (1 - D.tapa * 0.45); if (v < 0.0015) return D; const f = filtro(lim(15000 * Math.exp(-D.d / 15) * (1 - D.tapa * 0.72), 260, 16000), null), p = panea(G.mundo); planta(p, D.x, o.en[1], D.z); g.connect(f); f.connect(p);
      f.connect(gan(0.3 * (o.eco || 1) * lim(1 - D.d / 26, 0.1, 1), G.pieza)); f.connect(gan(lim(D.d / 14, 0.04, 1.3) * 0.45 * (o.eco || 1), G.pasillo)); setTimeout(() => { p.disconnect(); f.disconnect(); }, ((o.t || 0) + l / (o.r || 1) + 0.6) * 1000);
    } else { g.connect(o.bus || G.mundo); if (o.eco) g.connect(gan(o.eco, G.pieza)); if (o.largo) g.connect(gan(o.largo, G.pasillo)); }
    g.gain.value = v; s.start(t, a, l); return D || { d: 0 };
  }
  const elige = (n, k) => { let i; do i = Math.floor(Math.random() * k); while (k > 1 && i === S.ult[n]); S.ult[n] = i; return n + i; };
  function dice(t, D, x, z) { // subtítulo con el lado de donde vino
    if (!ctx.sub || !t) return; if (x == null) { ctx.sub(t, ""); return; } if (D && D.d > 26) return; const c = S.cam, a = Math.atan2(-((D ? D.x : x) - c.x), -((D ? D.z : z) - c.z)) - c.g, s = Math.sin(a), k = Math.cos(a); ctx.sub(t, k < -0.55 ? "atras" : s > 0.38 ? "izq" : s < -0.38 ? "der" : "");
  }
  const moja = (x, z) => Math.sin(x * 0.41 + 1.3) * Math.sin(z * 0.37 + 0.6) + Math.sin(x * 0.17 - z * 0.23) * 0.5 > 0.62;

  // El peso de su pisada: un golpe grave que llega por el piso (sin lado, ese es el trabajo del paso) y el tubo de arriba que tintinea.
  function peso(e, ca) {
    const f = ctx.pisada || 0; if (!(f > 0.04)) return; if (nv === 3) { suena("latido", { v: f * f * 0.6, r: 0.5, bus: G.casa }); return; } suena("edificio1", { v: f * (ca ? 1 : 0.95), r: azar(0.5, 0.56), en: [e[1], 0, e[2]], d: 20, eco: 0.5 }); suena("latido", { v: f * f * 0.75, r: azar(0.52, 0.58), bus: G.casa });
    if (f > 0.35 && Math.random() < 0.6) suena("lata1", { igual: 1, v: 0.16 * f, r: azar(1.5, 1.8), en: [S.cam.x + azar(-1.5, 1.5), 2.6, S.cam.z + azar(-1.5, 1.5)], d: 3, t: 0.05 });
  }
  // Quien está encerrado golpea DESDE EL FRENTE de su casillero, y casi sin eco: el eco no tiene lado, y tapaba por dónde venía.
  function golpes(j, k, f) {
    const o = mapa.casilleros[j.dentro], mio = k === yo, en = mio || !o ? null : [o.fx, 1.3, o.fz], b = { en, d: 9, eco: 0.22 }; if (!mio && !o) return; S.pres[k] = azar(3.6, 4.8);
    for (let n = 0; n < 3; n++) suena("golpe", { ...b, v: (mio ? 0.65 : 1) * f * (n === 2 ? 1 : 0.8), r: azar(1.42, 1.52), t: n * 0.21 }); const D = suena("manilla", { ...b, v: 0.45 * f, r: 1.25, t: 0.1 });
    const Q = ["", "golpes en un casillero", "golpes en un casillero", "golpes en una silla alta", "golpes en un ropero", "golpes bajo una mesa"][nv], D2 = D || dobla(o ? o.fx : 0, o ? o.fz : 0); if (!mio) dice(Q + (D2.d < 5 ? ", aquí al lado" : D2.d < 12 ? ", cerca" : ", lejos"), D2, o.fx, o.fz);
  }
  const util = { suena, elige, azar, dice, alli: (...a) => alli(...a), fijo: (...a) => G.fijo(...a), hay: n => !!ih[n], bucle: (...a) => G.bucle(...a), G, S, ctx }, deFondo = Fondo.crea(util), deNieve = Nieve.crea(util), abajito = () => (nv === 7 ? deNieve : deFondo);
  function evento(e, es) {
    est = es; if (!ac || !mapa) return; if (abajito().evento(e, es, yo)) return; const q = est.inq, k = e[1], mio = k === yo, j = est.jug[k] || est.jug[yo], en = mio ? null : [j.x, 0.1, j.z];
    const X = DICE[nv]; if (nv === 2) delFarol(e, es);
    switch (e[0]) {
      case "pie": { if (nv === 3 && Motor.cuantaAgua(es, e[3], e[4]) > 0.02 && j.dentro < 0) { const m = e[2], h = Math.min(1, j.hasta || 0.3); suena(m === 1 ? elige("aguaq", 3) : m === 3 ? elige("aguac", 3) : elige("agua", 5), { v: (m === 1 ? 0.2 : m === 3 ? 0.85 : 0.46) * (0.6 + 0.6 * h) * azar(0.88, 1.08), r: azar(0.92, 1.08) * (1.1 - 0.2 * h), en: mio ? null : [e[3], 0.05, e[4]], eco: mio ? 0.45 : 1, d: 6, largo: mio && m === 3 ? 0.3 : 0 }); break; } const m = e[2], ag = m === "agacha" || m === 1, co = m === "corre" || m === 3; const n = ag ? elige("agacha", 4) : co ? elige("corre", 4) : moja(e[3], e[4]) ? elige("charco", 4) : elige("pie", 6); suena(n, { v: (ag ? 0.16 : co ? 0.62 : 0.34) * azar(0.85, 1.1), r: azar(0.94, 1.07), en: mio ? null : [e[3], 0.05, e[4]], eco: mio ? co ? 0.5 : 0.28 : 1, d: 4, largo: mio && co ? 0.16 : 0 }); break; }
      case "linterna": suena("linterna", { v: 0.4, r: e[2] ? 1 : 0.88, en, eco: 0.2 }); break;
      case "sinpila": if (mio) suena("linterna", { v: 0.4, r: 0.7 }); break;
      case "nota": if (mio) { suena("nota", { v: 0.6, bus: G.ui }); suena("despliega", { v: 0.75, bus: G.ui, t: 0.22 }); } break;
      case "pila": if (mio) suena("pila", { v: 0.55, eco: 0.2 }); break;
      case "cinta": suena("cinta", { v: 0.4, en, eco: 0.2 }); break;
      case "ahogo": case "jadeo": suena("jadeo", { v: 0.75, bus: G.cuerpo, en }); S.fase = 1.9; break;
      case "entra": { const o = mapa.casilleros[e[2]], en2 = mio ? null : [o.fx, 1.1, o.fz], D = es.jug[e[1]] && es.jug[e[1]].trasD || 1.3; suena("manilla", { v: 0.6, en: en2, eco: 0.4 }); suena("tela", { v: 0.4, en: en2, t: D * 0.38, bus: mio ? G.cuerpo : null }); suena("casillero", { v: e[3] ? 0.95 : 0.42, r: e[3] ? 1.08 : 0.96, en: en2, eco: e[3] ? 0.9 : 0.5, largo: e[3] ? 0.3 : 0.08, t: D * 0.80, d: e[3] ? 7 : 4 }); break; }
      case "adentro": if (mio) S.fase = 0.35; break;
      case "sale": { const o = mapa.casilleros[e[2]], en2 = mio ? null : [o.fx, 1.1, o.fz]; suena("manilla", { v: 0.5, r: 1.08, en: en2, eco: 0.4 }); suena("tela", { v: 0.32, en: en2, t: 0.3, bus: mio ? G.cuerpo : null }); suena("casillero", { v: 0.34, r: 1.06, en: en2, eco: 0.5, t: 0.68 }); break; }
      case "registra": if (nv === 3) { // un tapón: el agua se va por el desagüe y los caños empiezan a llenarse
        const o = mapa.cajones[e[2]], P = [o.x, -0.6, o.z]; suena("cajon", { v: 0.6, r: 0.9, en: P, eco: 0.5, d: 8 }); suena("burbujas", { v: 0.9, r: 0.72, en: P, eco: 0.6, d: 11, t: 0.15 }); suena("burbujas", { v: 0.7, r: 0.55, en: P, eco: 0.8, d: 12, t: 1.5 }); suena("bombeo", { v: 0.7, r: 0.85, t: 1.2, eco: 0.6 }); dice("el agua se va por un desagüe", mio ? null : dobla(o.x, o.z), mio ? null : o.x, o.z); break;
      } suena("cajon", { v: 0.32, r: 1.12, en, eco: 0.4 }); if (mio && e[3]) suena(e[3] === "lata" ? "toma" : "pila", { v: 0.55, t: 0.12 }); break;
      case "fusible": suena("encaja", { v: 0.8, en, eco: 0.5 }); break;
      case "falta": if (mio) suena("traba", { v: 0.4, r: 1.2, eco: 0.4 }); break;
      case "lata": suena("toma", { v: 0.6, en, eco: 0.3 }); break;
      case "lanza": suena("tela", { v: 0.4, r: 1.3, en, bus: mio ? G.cuerpo : null }); if (nv === 2) suena("prendeb", { v: 0.6, en, eco: 0.4 }); break;
      case "cae": { const v = lim(e[4] / 7, 0.06, 1); dice(X.cae, suena(e[4] > 3 ? "lata0" : "lata1", { v: 0.95 * v, r: azar(0.94, 1.08), en: [e[1], e[2], e[3]], d: 9, eco: 1 }), e[1], e[3]); break; }
      case "deslumbra": dice(X.ciego, suena("grito", { v: 0.6, r: 1.25, en: [e[2], 1.9, e[3]], d: 9, eco: 0.8 }), e[2], e[3]); S.gar = 1.4; break;
      case "toca": golpes(j, k, 1); break;
      case "rescata": suena("casillero", { v: 0.8, en, eco: 0.6, d: 8 }); break;
      case "preso": if (mio) { suena("casillero", { v: 0.9, eco: 0.5 }); suena("jadeo", { v: 0.7, bus: G.cuerpo, t: 0.8 }); S.fase = 3; } break;
      case "trabada": if (!mio) break; suena("traba", { v: 0.6, eco: 0.5 }); break;
      case "agarra": if (e[2] === "registra") { suena("cajon", { v: 0.6, eco: 0.5, en }); S.golpe = nv === 3 ? 0.55 : 0.1; if (nv === 3 && mio) suena("zambulle", { v: 0.55, eco: 0.4, t: 0.12 }); break; } if (e[2] === "fusible") { suena("pila", { v: 0.4, en }); break; } suena("traba", { v: 0.42, eco: 0.4, en }); S.golpe = 0.3; break;
      case "corte": { const t = mapa.tableros[e[2]]; suena("palanca", { v: 0.95, eco: 0.7, largo: 0.4, en: mio ? null : [t.x, 1.3, t.z], d: 9 }); suena("corte", { v: 0.95, t: 0.12, eco: 0.3, largo: 0.8 }); suena("grave", { v: 0.4, t: 1.6 }); dice(X.corte); break; }
      // El hotel: las pistas, los retratos y el timbre del mostrador
      case "pista": if (mio) { suena("nota", { v: 0.6, bus: G.ui }); suena("grave", { v: 0.3, r: 1.5, t: 0.1 }); } else suena("despliega", { v: 0.6, en }); break;
      case "descuelga": suena("encaja", { igual: 1, v: 0.5, r: 0.8, en, eco: 0.4 }); suena("tela", { v: 0.3, en, t: 0.12 }); break;
      case "llama": { const o = mapa.hotel.libro; dice("el timbre de recepción", suena("gong", { v: 0.75, r: 3.4, en: [o.x, 1.1, o.z], d: 16, eco: 1 }), o.x, o.z); break; }
      case "muestra": if (e[3]) { dice("un hilo que se suelta", suena("costura0", { v: 0.8, r: 0.7, en: [q.x, 1.9, q.z], d: 9 }), q.x, q.z); suena("gong", { v: 0.6, r: 0.75, t: 0.5, eco: 1 }); } else { dice("se corta la luz", suena("costura1", { v: 1, r: 0.8, en: [q.x, 1.9, q.z], d: 9 }), q.x, q.z); suena("corte", { igual: 1, v: 0.8, eco: 0.4, largo: 0.6 }); if (ctx.ajustes.sustos) suena("grave", { v: 0.8 }); } break;
      case "rebalsa": suena("sube", { v: 0.95, eco: 0.5, largo: 0.8 }); suena("grave", { v: 0.4 }); dice("los caños devuelven el agua"); break;
      case "escurre": suena("burbujas", { v: 0.45, r: 0.6, eco: 1 }); dice("el agua escurre"); break;
      case "reja": { const o = mapa.rejas[e[1]], P = [o.x, 0.5, o.z]; suena("compuerta", { v: 0.95, r: 0.92, en: P, d: 13, eco: 0.9 }); dice("una reja se hunde en el piso", dobla(o.x, o.z), o.x, o.z); break; }
      case "honda": suena("salida", { v: 0.9, eco: 0.8 }); dice("el agua llega a la escalera"); break;
      case "nocede": if (mio) suena("traba", { v: 0.45, r: 0.85, eco: 0.3 }); break;
      case "escapa": suena("salida", { v: 0.9, eco: 0.6, largo: 0.6, en, d: 10 }); break;
      case "puerta": { const p = mapa.puertas[e[1]], D = suena(e[2] ? "abre" : "cierra", { v: e[4] ? 1 : 0.5, r: e[4] ? 1.18 : azar(0.95, 1.05), en: [p.x, 1, p.z], d: 6 }); if (e[4]) suena("golpe", { v: 0.6, en: [p.x, 1, p.z], d: 8 }); if (e[3] !== yo) dice("se abre una puerta", D, p.x, p.z); break; }
      case "golpe": { const p = mapa.puertas[e[1]]; dice("golpes en una puerta", suena("golpe", { v: 1, r: azar(0.9, 1.05), en: [p.x, 1.2, p.z], d: 9 }), p.x, p.z); break; }
      case "portazo": { const p = mapa.puertas[e[1]]; dice("revienta una puerta", suena("portazo", { v: 1, en: [p.x, 1.2, p.z], d: 13 }), p.x, p.z); break; }
      case "pisa": { const d = e[5], ca = e[4], v = ca ? 1.15 : e[3] > 1.6 ? 0.95 : 0.72, D = suena(elige("suyo", 5), { v: v * azar(0.85, 1.1), r: (ca ? 1.1 : 0.94) * azar(0.96, 1.05), en: [e[1], 0.1, e[2]], d: ca ? 9 : 7 }); peso(e, ca); if (d < 22) dice(X.pasos[ca ? 1 : 0], D, e[1], e[2]); break; }
      case "demas": { const D = suena(elige("suyo", 5), { v: 0.85, r: 0.92, en: [e[1], 0.1, e[2]], d: 7 }); peso(e, 0); dice("un paso de más", D, e[1], e[2]); break; }
      case "oyo": dice(X.oyo, suena("garganta2", { v: 0.75, r: azar(0.9, 1), en: [e[1], 1.9, e[2]], d: 8 }), e[1], e[2]); break;
      case "llamado": dice(X.llamado, suena("grito", { v: 0.55, r: 0.62, en: [e[1], 1.9, e[2]], d: 12, eco: 1.4 }), e[1], e[2]); break;
      // El hotel y la fiesta
      // La fila de invitados
      case "sopla": suena("sopla", { v: 0.9, en: [e[2], 1.3, e[3]], d: 10, eco: 0.7 }); suena("corte", { v: 0.8, t: 0.5, eco: 0.3, largo: 0.8 }); suena("grave", { v: 0.4, t: 1.6 }); dice(X.corte); break;
      case "musica": if (!e[1]) dice("se corta la música"); break;
      case "para": for (const g of es.fila.inv) if (g.vivo && !g.sale) suena(e[1] ? "tela" : elige("agacha", 4), { v: 0.4, r: azar(0.85, 1.1), en: [g.x, 0.2, g.z], d: 3, t: azar(0, 0.18) }); break;
      case "revienta": if (G.cajita) { const D = dobla(e[2], e[3]); if (D.d < 26) G.cajita.m.revienta(); dice("revienta un globo", D, e[2], e[3]); } break;
      case "senala": suena("goma1", { v: 0.9, eco: 0.6 }); suena("edificio1", { v: 0.5, r: 0.6 }); dice("la música se corta y todos se dan vuelta"); break;
      case "puertaF": { const s = mapa.salida; suena("salida", { v: 0.8, en: [s.x, 1.2, s.z], d: 10, eco: 0.8 }); break; }
      case "campanadas": for (let n = 0; n < e[1]; n++) mapa.tableros.forEach((o, i) => { if (est.tab[i]) suena("gong", { v: 0.75, r: 1 + i * 0.012, en: [o.x, 1.7, o.z], d: 15, eco: 1.3, t: n * 0.62 + i * 0.05 }); }); dice("los relojes dan la hora"); break;
      case "cede": dice("cruje una costura", suena("costura1", { v: 0.7, en: [e[1], 1.9, e[2]], d: 7 }), e[1], e[2]); break;
      case "infla": dice("se infla un globo", suena(elige("infla", 3), { v: 0.5 + e[3] * 0.1, r: 0.9 + e[3] * 0.07, en: [e[1], 2.3, e[2]], d: 8 }), e[1], e[2]); break;
      case "aburrido": dice("los zapatones se alejan", suena("goma0", { v: 0.5, r: 0.85, en: [e[1], 2, e[2]], d: 7 }), e[1], e[2]); S.gar = 5; break;
      case "ve": if (nv === 4 || nv === 5) { dice(nv === 4 ? "una campanilla, justo detrás" : "el globo no da más", suena("grito", { v: nv === 4 ? 1.1 : ctx.ajustes.sustos ? 1.1 : 0.45, en: [e[2], nv === 4 ? 1.2 : 2.3, e[3]], d: 16, eco: 0.9 }), e[2], e[3]); if (mio && ctx.ajustes.sustos) suena("grave", { v: 0.55 }); S.gar = 2; break; } dice("grito", suena("grito", { v: ctx.ajustes.sustos ? 1.15 : 0.4, en: [e[2], 2, e[3]], d: 16, eco: 1.2 }), e[2], e[3]); if (mio) suena("grave", { v: 0.7 }); S.gar = 1.5; break;
      case "visto": if (ctx.ajustes.sustos) suena("grave", { v: 0.6, r: 1.3 }); suena("roce", { v: 0.6, en: [e[1], 1.6, e[2]], d: 6, t: 0.1 }); break;
      case "asoma": suena("roce", { v: 0.4, en: [e[1], 1.6, e[2]], d: 5 }); break;
      case "perdio": if (nv === 5) { dice("se desinfla", suena("desinfla", { v: 0.9, en: [e[1], 2, e[2]], d: 9 }), e[1], e[2]); S.gar = 4; break; } suena("aliento", { v: 0.8, en: [e[1], 1.9, e[2]], d: 6 }); break;
      case "escucha": { const c = mapa.casilleros[e[1]], D = suena("aliento", { v: 1, r: 0.9, en: [c.fx, 1.8, c.fz], d: 7 }); dice(X.escucha, D, c.fx, c.fz); S.gar = 2.6; break; }
      case "desiste": { const c = e[1] >= 0 ? mapa.casilleros[e[1]] : { fx: q.x, fz: q.z }; dice(X.desiste, suena("garganta2", { v: nv === 3 ? 0.35 : 0.55, r: 0.8, en: [c.fx, nv === 3 ? 0 : 1.9, c.fz], d: 6 }), c.fx, c.fz); S.gar = 5; break; }
      // Los túneles: su lámpara
      case "apaga": dice("se apaga una lámpara", suena("lapaga", { v: 1, en: [e[1], 2, e[2]], d: 14, eco: 1.2 }), e[1], e[2]); if (ctx.ajustes.sustos && Math.hypot(e[1] - S.cam.x, e[2] - S.cam.z) < 26) suena("grave", { v: 0.55, r: 1.2 }); S.gar = 3; break;
      case "prende": dice("se enciende una lámpara", suena("lprende", { v: 0.7, en: [e[1], 2, e[2]], d: 9 }), e[1], e[2]); break;
      case "embobado": if (nv > 5) break; if (nv > 3) { dice(nv === 4 ? "se encontró en el espejo" : "le da las gracias a su público", suena(nv === 4 ? "costura0" : "goma0", { v: 0.6, en: [q.x, 1.9, q.z], d: 7 }), q.x, q.z); S.gar = 4; break; } dice("arrulla a la bengala", suena("arrullo", { v: 0.8, en: [q.x, 1.9, q.z], d: 7 }), q.x, q.z); S.gar = 3; break;
      // Las piscinas: planta con planta, y la silla que se mueve
      case "debajo": { const p = es.jug[e[1]]; dice("dientes, bajo el agua", suena("dientes", { v: mio ? 0.75 : 0.9, en: [p.x, -0.6, p.z], d: 4 }), p.x, p.z); if (mio) suena("latido", { v: 0.7, r: 0.6, bus: G.casa }); S.gar = 1.6; break; }
      case "sacude": { const c = mapa.casilleros[e[1]], ad = es.jug[yo].dentro === e[1]; dice(ad ? "sacude tu silla" : "sacuden una silla", suena("sacude", { v: ad ? 0.9 : 1, r: azar(0.92, 1.08), en: ad ? null : [c.fx, 0.6, c.fz], d: 9, eco: 0.7 }), ad ? null : c.fx, c.fz); break; }
      case "atrapa": suena("atrapa", { v: ctx.ajustes.sustos ? 1.1 : 0.45, en: mio ? null : [j.x, 1.4, j.z], d: 12, eco: 0.3 }); suena("migrito", { v: ctx.ajustes.sustos ? 1 : 0.5, r: 1 + (e[1] % 4) * 0.09 - (e[1] ? 0.1 : 0), en: mio ? null : [j.x, 1.5, j.z], d: 17, t: 0.12, eco: 0.7, largo: 0.35 }); dice(mio ? "gritas" : "un grito", mio ? null : dobla(j.x, j.z), mio ? null : j.x, j.z); if (mio) S.fase = 9; break;
      case "golpea": { const o = mapa.casilleros[e[1]], ad = es.jug[yo].dentro === e[1], D = suena("golpe", { v: ad ? 1 : 0.9, r: 1.12, en: ad ? null : [o.fx, 1.2, o.fz], d: 9, eco: 0.7 }); dice(nv === 3 ? ad ? "golpea tu silla" : "golpean una silla" : nv === 4 ? ad ? "golpea tu ropero" : "él golpea un ropero" : nv === 5 ? ad ? "golpea tu mesa" : "él golpea una mesa" : ad ? "golpea tu casillero" : "él golpea un casillero", D, ad ? null : o.fx, o.fz); break; }
      case "dice": suena(e[2], { v: e[2] === "corre0" ? 1.15 : 0.95, en: [j.x, 1.55, j.z], d: 7, eco: 0.35 }); break;
      case "contesta": suena("manilla", { v: 0.35, r: 1.5, en }); suena("nora" + (e[2] + (nv === 4 ? 6 : (nv - 1) * 3)), { v: mio ? 0.6 : 0.9, en: mio ? null : [mapa.fono.x, 1, mapa.fono.z], d: 3, t: 0.55 }); break;
      case "timbre": dice("suena un teléfono", suena("telefono", { v: 1, en: [mapa.fono.x, mapa.fono.y + 0.1, mapa.fono.z], d: 10 }), mapa.fono.x, mapa.fono.z); break;
      case "suceso": if (e[1] === "apagon") { suena("corte", { v: 0.6, eco: 0.3, largo: 0.5 }); dice("se va la luz"); } else if (e[1] === "sillas") suena("edificio2", { v: 0.5, r: 1.2, eco: 1 }); break;
      case "despierta": if (mio) { suena("zumbaoidos", { v: 0.5, bus: G.cuerpo }); suena("jadeo", { v: 0.7, bus: G.cuerpo, t: 0.7 }); S.fase = 2.8; } break;
    }
    void q;
  }
  // Los túneles: la llama que hay que traer (motor/fuego.js)
  function delFarol(e, es) {
    const F = mapa.fuego, f = es.fue; if (!F || !f) return;
    if (e[0] === "tapa") { const mio = e[1] === yo, j = es.jug[e[1]]; suena("cajon", { v: 0.20, r: e[2] ? 2.1 : 1.8, en: mio ? null : [j.x, 0.9, j.z], eco: 0.2, largo: 0.12 }); return; }
    if (e[0] === "tentado") { dice("arrulla a la llama", suena("arrullo", { v: 0.8, en: [es.inq.x, 1.9, es.inq.z], d: 8 }), es.inq.x, es.inq.z); S.gar = 3; return; }
    if (e[0] === "mechero") { const o = F.mecheros[e[1]], en = [o.x, 1.6, o.z]; if (e[2]) suena("bocanada", { v: 0.35, r: 1.9, en, d: 4, eco: 0.3 }); else dice("sopla un mechero", suena("seapaga", { v: 0.7, r: 1.3, en, d: 9, eco: 0.6 }), o.x, o.z); return; }
    if (e[0] === "suelta_puerta") { const o = F.caldera; dice("se suelta la compuerta", suena("callan", { v: 1, r: 0.9, en: [mapa.salida.x, 1.4, mapa.salida.z], d: 22, eco: 1.2 }), o.x, o.z); suena("llave", { v: 0.8, r: 0.7, en: [mapa.salida.x, 1.2, mapa.salida.z], d: 18, t: 0.3 }); return; }
    if (e[0] !== "farol") return; const mio = e[2] === yo, x = e[3], z = e[4], en = mio ? null : [x, 0.9, z], q = es.inq;
    switch (e[1]) {
      case "toma": case "roba": suena("tintineo", { v: 0.55, r: 1.15, en, eco: 0.5 }); suena("toma", { v: 0.5, en }); if (e[1] === "toma" && f.n === 1) { suena("corte", { v: 0.7, t: 0.5, eco: 0.5, largo: 0.8 }); suena("grave", { v: 0.4, t: 1.4 }); dice("se apagan las lámparas"); } break;
      case "deja": suena("tintineo", { v: 0.4, r: 0.95, en: [x, 0.1, z], d: 4 }); suena("pila", { v: 0.4, r: 0.7, en: [x, 0.1, z] }); break;
      case "apaga": dice("se apaga la llama", suena("seapaga", { v: 0.6, r: 1.6, en, eco: 0.3, d: 5 }), mio ? null : x, z); if (mio) suena("grave", { v: 0.35, r: 1.3 }); break;
      case "prende": suena("bocanada", { v: 0.5, r: 1.6, en, eco: 0.3 }); break;
      case "quita": dice("se lleva el farol", suena("arrullo", { v: 0.7, r: 1.1, en: [q.x, 1.7, q.z], d: 9 }), q.x, q.z); suena("tintineo", { v: 0.8, en: [q.x, 1, q.z], d: 9, t: 0.2 }); break;
      case "cuelga": dice("cuelgan un farol, lejos", suena("tintineo", { v: 1, r: 0.9, en: [F.nido.x, 1.5, F.nido.z], d: 14, eco: 1.2 }), F.nido.x, F.nido.z); break;
      case "caldera": { const o = F.caldera, p = [o.x, 1.1, o.z]; suena("bocanada", { v: 1.1, r: 0.8, en: p, d: 14, eco: 1 }); suena("sube", { v: 0.8, en: p, d: 14, t: 0.6 }); suena("tren", { v: 0.5, r: 0.7, en: p, d: 14, t: 1.2 }); dice("prende la caldera", null, o.x, o.z); break; }
    }
  }

  function cuadro(es, j, dt, T, cam) {
    est = es; if (!ac || !mapa || mudo) return; const t = ac.currentTime, jug = ctx.estado() === "juega", q = est.inq, te = est.dir.tension, m = cam.matrixWorld.elements, x = m[12], y = m[13], z = m[14]; S.cam.x = x; S.cam.z = z; S.cam.g = Math.atan2(m[8], m[10]);
    const L = ac.listener, fx = -m[8], fy = -m[9], fz = -m[10]; if (L.positionX) { L.positionX.value = x; L.positionY.value = y; L.positionZ.value = z; L.forwardX.value = fx; L.forwardY.value = fy; L.forwardZ.value = fz; L.upX.value = m[4]; L.upY.value = m[5]; L.upZ.value = m[6]; } else { L.setPosition(x, y, z); L.setOrientation(fx, fy, fz, m[4], m[5], m[6]); }
    const dentro = jug && j.dentro >= 0, caido = jug && j.caido > 0, va = (p, v, s = 0.12) => p.setTargetAtTime(v, t, s);
    const buzo = nv === 3 && jug && ctx.bajo ? 1 : 0; va(G.casa.frequency, caido ? 700 : buzo ? 420 : dentro && nv !== 3 ? 3400 : 19000, buzo ? 0.04 : 0.09); va(G.mundo.gain, ctx.estado() === "fin" ? 0.15 : 1, 0.6);
    const n3 = est.tab[0] + est.tab[1] + est.tab[2]; va(G.sala.gain, nv === 7 ? 0 : nv > 5 ? 0.16 : nv === 1 ? 0.2 + n3 * 0.05 + (dentro ? -0.06 : 0) : 0.10, 0.5);
    if (G.fuga) {
      va(G.corriente.gain, nv === 2 ? 0.34 : 0, 0.6); va(G.agua.gain, nv === 3 ? 0.20 + 0.05 * n3 + (est.agua > 0 ? 0.16 : 0) + (jug && j.hasta > 0.02 ? 0.10 : 0) : 0, 0.5); va(G.hondo.gain, buzo ? 0.8 : 0, buzo ? 0.05 : 0.15);
      if ((S.tF = (S.tF || 0) - dt) <= 0) { // de dónde sopla el vapor, qué bomba anda, qué bengala arde
        S.tF = 0.12; const cerca = (l, f) => l.map((o, i) => [Math.hypot(o.x - x, o.z - z), i]).filter(a => a[0] < 26 && f(a[1]) > 0).sort((a, b) => a[0] - b[0]).slice(0, 3).map(a => a[1]);
        const sitio = (h, l, vivo, y, al, k) => { for (const u of h) if (u.i >= 0 && !vivo.includes(u.i)) { alli(u, 0, 0, 0, 0); u.i = -1; } for (const i of vivo) { let u = h.find(w => w.i === i); if (!u) { u = h.find(w => !(w.i >= 0)); if (!u) continue; u.i = i; } alli(u, l[i].x, y, l[i].z, k(i), al); } };
        sitio(G.fuga, mapa.vapor || [], nv === 2 ? cerca(mapa.vapor, i => Motor.nube(est, i)) : [], 0.5, 3.4, i => 0.95 * Motor.nube(est, i));
        if (nv === 3) { // gorgotea la piscina que se está vaciando, y suena el agua que cae en la honda
          const P = S.pozas, va = P.map((p, i) => mapa.pozas[i].honda ? est.poz[i] < est.agua - 0.4 && est.vacias && (est.rebalsa > 0 || est.tab[2]) ? 0.9 : 0 : !est.caj[mapa.pozas[i].tapon] && est.poz[i] > -0.76 ? 0.8 : 0); sitio(G.motor, P, cerca(P, i => va[i]), -0.4, 5, i => va[i]); }
        const ar = mapa.fuego ? [...[["fogon", 0.55], ["caldera", est.fue && est.fue.e === "caldera" ? 1 : 0]].map(([n, v]) => ({ x: mapa.fuego[n].x, z: mapa.fuego[n].z, v })), ...est.latas] : est.latas; sitio(G.fuego, ar, nv === 2 ? cerca(ar, i => ar[i].v !== undefined ? ar[i].v : est.t - ar[i].t0 < Motor.K.bengala ? 1 : 0) : [], 0.1, 4, i => ar[i].v !== undefined ? ar[i].v : 0.9 * lim((Motor.K.bengala - est.t + ar[i].t0) / 2, 0, 1));
      }
    }
    if (nv > 5) abajito().cuadro(est, j, dt, x, z);
    if (G.tarareo) {
      if ((S.tA = (S.tA || 0) - dt) <= 0) {
        S.tA = 0.12; const en = (h, l, si, y, al, v) => h.forEach((u, i) => { const o = l[l.length > h.length ? l.length - 1 - i : i]; alli(u, o ? o.x : 0, y, o ? o.z : 0, o && si(o, i) ? v : 0, al); });
        en(G.tictac, mapa.tableros, (_, i) => nv === 4 && est.tab[i] && !est.negro, 1.5, 2.6, 0.55); en(G.aplauso, est.latas, l => nv === 5 && l.fin && est.t - l.t0 < Motor.K.bengala, 0.1, 5, 0.7);
        const tara = nv === 5 && jug && !q.fuera && !(est.mudo > 0) && q.est !== "persigue" && q.est !== "atrapa"; alli(G.tarareo, q.x, 2.3, q.z, tara ? 0.85 : 0, 4.5);
        if (nv === 5 && est.fila) { let c = null, m = 1e9; for (const g of est.fila.inv) if (g.vivo && !g.sale) { const d = (g.x - x) ** 2 + (g.z - z) ** 2; if (d < m) { m = d; c = g; } } alli(G.cajita, c ? c.x : 0, 1.7, c ? c.z : 0, c && ctx.estado() !== "fin" ? 0.8 : 0, 6.5); } else alli(G.cajita, 0, 0, 0, 0);
      }
      if (nv === 5 && est.fila && ctx.estado() !== "pausa") G.cajita.m.cuadro(jug || est.varios ? est.fila.mus : 1, est.fila.fase === "canta");
    } va(G.fondo.gain, nv === 7 ? 0.1 + 0.5 * ctx.cuerpo.miedo : jug ? 0.15 + te * te * 1.5 : 0.15, 0.8);
    // Los tubos más cercanos
    if ((S.tT -= dt) <= 0) {
      S.tT = 0.22; const c = []; mapa.tubos.forEach((u, i) => { if (!u.vive) return; const d = (u.x - x) ** 2 + (u.z - z) ** 2; if (d < 60) c.push([d, i]); }); c.sort((a, b) => a[0] - b[0]); const qui = c.slice(0, tubos.length).map(a => a[1]);
      for (const h of tubos) if (!qui.includes(h.i)) h.i = -1; for (const i of qui) if (!tubos.some(h => h.i === i)) { const h = tubos.find(w => w.i < 0); if (!h) break; const u = mapa.tubos[i]; h.i = i; h.g.gain.setTargetAtTime(0, t, 0.02); pon(h.p, u.x, 2.6, u.z); h.nuevo = 0.08; }
      for (const h of tubos) if (h.i >= 0) { const u = mapa.tubos[h.i]; h.ve = M.ve(mapa.s, x, z, u.x, u.z) ? 1 : 0; va(h.f.frequency, h.ve ? 9000 : 700, 0.15); }
    }
    const o = ctx.negro; for (const h of tubos) { if (h.nuevo > 0) { h.nuevo -= dt; continue; } let v = 0; if (h.i >= 0) { const u = mapa.tubos[h.i], d2 = (u.x - x) ** 2 + (u.z - z) ** 2 + 1.4, r = Math.hypot(u.x - o.x, u.z - o.y), k = lim((o.z - r) / (o.z * 0.8), 0, 1); v = 0.58 / d2 * (h.ve ? 1 : 0.45) * ctx.sec[u.sec] * (1 - 0.8 * o.w * k * k * (3 - 2 * k)); } va(h.g.gain, v, 0.025); }
    if (!jug) return;
    // Entrar al agua y salir de ella
    if (nv === 3 && !caido) { const moj = j.hasta > 0.12 && j.dentro < 0 ? 1 : 0; if (S.moj !== undefined && moj !== S.moj && Math.abs((S.tM || 0) - T) > 0.8) { suena(moj ? "zambulle" : "asoma", { v: moj ? 0.42 : 0.38, r: azar(0.98, 1.1), eco: 0.5, largo: 0.2 }); S.tM = T; } S.moj = moj; if (buzo !== S.buzo) { if (S.buzo !== undefined) suena(buzo ? "burbujas" : "asoma", { v: 0.6, bus: G.cuerpo }); S.buzo = buzo; if (!buzo) S.fase = 0.1; } }
    // Tu cuerpo
    const caza = q.est === "persigue" && !q.fuera ? 1 : 0, C = ctx.cuerpo, F = C.F, mi = C.miedo;
    if (S.fase > 0) S.fase -= dt; // después de un jadeo o de un grito, un rato sin otra respiración encima
    else if (C.sopla && !caido && !(j.aguanta && nv === 1) && !buzo) { const v = (0.05 + F * 0.46) * (dentro ? 1.35 : 1); suena((C.entra ? "entra" : "sale") + (F > 0.38 ? 2 : 1), { v, r: azar(0.95, 1.06) * (1 + F * 0.12), bus: G.cuerpo }); }
    if (!caido && !j.aguanta && mi > 0.58 && j.modo < 3 && S.tie <= 0) { suena("tiembla", { v: 0.30 + mi * 0.35, r: azar(0.94, 1.08), bus: G.cuerpo }); S.tie = azar(3.2, 6.5); S.fase = 0.75; } else S.tie -= dt;
    if (mi > 0.5 && C.sube && S.sus <= 0 && !caido && !j.aguanta) { suena("susto", { v: 0.75, r: azar(0.96, 1.06), bus: G.cuerpo }); S.sus = 26; S.fase = 0.5; } else if (mi < 0.25) S.sus = Math.max(0, S.sus - dt);
    if (C.late) { const p = C.fuerza, v = Math.pow(lim((p - 0.22) / 0.78, 0, 1), 1.3) * (j.aguanta || dentro ? 1 : 0.72); if (v > 0.02) { suena("latido", { v, bus: G.cuerpo }); if (v > 0.35) dice("tu corazón"); } }
    if (j.hazQ === "registra" && j.haz > 0.5) { if ((S.golpe -= dt) <= 0) { suena(nv > 1 ? elige("hurga", 2) : "revuelve", { v: nv === 3 ? 0.7 : 0.4, r: azar(0.9, 1.15), eco: 0.3, bus: nv === 3 ? G.cuerpo : null }); S.golpe = nv === 3 ? 0.75 : 0.6; } }
    if (j.hazQ === "tablero" && j.haz > 0) { if ((S.golpe -= dt) <= 0) { suena(nv === 2 || nv === 4 ? elige("gira", 3) : nv === 5 ? "soplido" : "rechina", { v: 0.3 + j.haz * 0.25, r: 0.8 + j.haz * 0.35, eco: 0.5, largo: 0.15 }); S.golpe = nv === 2 || nv === 4 ? 0.8 : nv === 5 ? 0.95 : 0.62; } }
    if (nv === 3 && j.hazQ === "salida" && j.haz > 0 && (S.golpe -= dt) <= 0) { suena("silla", { v: 0.4, r: azar(1.15, 1.3), eco: 0.6, largo: 0.2 }); S.golpe = 0.62; } // los peldaños
    // Él
    if (!q.fuera && !caido && (S.gar -= dt) <= 0) { const en = [q.x, nv === 3 ? 0 : nv === 8 ? 0.5 : 1.9, q.z]; if (caza) { suena("garganta2", { v: 0.9, r: azar(1, 1.25), en, d: 8 }); S.gar = azar(0.9, 1.7); } else if (q.cerca < 16 && (nv === 5 || q.est !== "acecha") && q.est !== "asoma" && q.est !== "encerrada" && q.est !== "come" && !(nv === 4 && !(q.anda > 0.02))) { dice(q.est === "busca" ? DICE[nv].busca : DICE[nv].ronca, suena(q.est === "busca" ? "aliento" : "garganta", { v: 0.75, r: azar(0.88, 1.05), en, d: 6 }), q.x, q.z); S.gar = azar(3, 6.5); } else S.gar = 1; }
    // Los encerrados se oyen siempre, aunque no golpeen fuerte: es lo que hay que seguir. Esto no lo atrae a él.
    est.jug.forEach((p, k) => { if (!p.preso || p.dentro < 0 || !p.vivo || k === yo) return; if ((S.pres[k] = (S.pres[k] || 1.2) - dt) > 0) return; golpes(p, k, 0.5); const o = mapa.casilleros[p.dentro]; if (Math.random() < 0.6) suena("tiembla", { v: 0.5, r: azar(0.95, 1.1), en: [o.fx, 1.4, o.fz], d: 3, t: 0.9 }); });
    // El edificio. Nada que parezca un golpe con dirección: la gente seguía esos ruidos creyendo que era alguien encerrado.
    if (nv !== 7 && (S.edif -= dt) <= 0 && !caza) {
      S.edif = azar(16, 42) * (1 - te * 0.3); const a = S.cam.g + Math.PI + azar(-1.5, 1.5), r = azar(9, 20), en = [x - Math.sin(a) * r, 2, z - Math.cos(a) * r], d = Math.random();
      if (nv === 2 && d > 0.55 && d < 0.72) suena("tren", { v: 0.42, r: azar(0.9, 1.1), largo: 0.6 });
      else if (d < 0.12 && te < 0.5) suena("susurro", { v: 0.5, en: [x - Math.sin(a) * 2.5, 1.6, z - Math.cos(a) * 2.5], d: 2 });
      else if (d < 0.5) { if (!est.jug.some(p => p.preso)) suena("edificio0", { v: 0.13, r: azar(0.55, 0.7), eco: 0.35, largo: 0.5 }); } else suena(d < 0.75 ? "edificio2" : "gota", { v: 0.5, r: azar(0.85, 1.1), en, d: 10, eco: 1.3 });
    }
    void T;
  }
  return {
    listo, despierta, evento, cuadro, suena, get abajo() { return !!tiraH; },
    nivel(n) { nv = n || 1; if (ac) { deFondo.calla(); deNieve.calla(); for (const h of [...(G.fuga || []), ...(G.motor || []), ...(G.fuego || []), ...(G.tictac || []), ...(G.aplauso || []), G.tarareo]) if (h) { alli(h, 0, 0, 0, 0); h.i = -1; } for (const g of [G.corriente, G.agua, G.hondo]) if (g) g.gain.setTargetAtTime(0, ac.currentTime, 0.3); } cuarto(); return nv > 1 ? bajaHondo().then(bucles) : listo; }, // antes de `partida`; se puede jugar sin esperarla
    partida(m, k) { mapa = m; yo = k || 0; S.moj = S.buzo = undefined; S.pozas = (m.pozas || []).map(p => ({ x: (p.x + p.w / 2) * 0.6, z: (p.z + p.h / 2) * 0.6 })); S.pres = []; S.edif = 14; S.fase = 1; S.tie = 3; S.sus = 0; for (const h of tubos) h.i = -1; },
    calla(b) { mudo = b; if (!ac) { if (!b) despierta(); return; } clearTimeout(S.para); const t = ac.currentTime; G.todo.gain.cancelScheduledValues(t); G.todo.gain.setTargetAtTime(b ? 0 : 1, t, b ? 0.12 : 0.25); if (b) S.para = setTimeout(() => { if (mudo) ac.suspend(); }, 1300); else ac.resume(); },
    get ac() { return ac; }, get G() { return G; },
  };
}
