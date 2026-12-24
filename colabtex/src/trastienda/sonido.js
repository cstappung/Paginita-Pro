/* TRASTIENDA · el sonido. En este juego oír es ver: cada ruido sale de donde
   ocurre y dobla las esquinas (viene del pasillo por el que te llegaría, no
   a través del muro), más opaco mientras más lejos o si hay una puerta
   cerrada entremedio. Los tubos zumban solo si su circuito tiene corriente.
   Las muestras las fabrica juegos/trastienda/audio/fuente/sonidos.py. */
import { porDonde } from "./oido.js";
import M from "../../../juegos/trastienda/motor/mapa.js";

const { CEL, N } = M, mez = (a, b, t) => a + (b - a) * t, lim = (v, a, b) => Math.max(a, Math.min(b, v)), azar = (a, b) => a + Math.random() * (b - a);

export function crea(ctx) {
  let ac = null, tira = null, ix = null, bTubo = null, bSala = null, voces = null, iv = {}, mudo = true, mapa = null, est = null, yo = 0, G = {}, tubos = [], roto = false;
  const S = { aire: 0, fase: 0, lat: 0, edif: 20, gar: 3, ult: {}, cam: { x: 0, z: 0, g: 0 }, tT: 0, golpe: 0, tie: 3, sus: 0, pres: [] };
  const baja = async n => { const r = await fetch(ctx.url("audio/" + n)); if (!r.ok) throw new Error(n); return n.endsWith("json") ? r.json() : r.arrayBuffer(); };
  const Fuera = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const listo = (async () => { // sin sonido se puede jugar igual
    try { const [i, a, b, c] = await Promise.all(["efectos.json", "efectos.mp3", "tubo.mp3", "sala.mp3"].map(baja)); const o = new Fuera(1, 1, 44100), d = x => new Promise((s, n) => { const p = o.decodeAudioData(x, s, n); if (p && p.then) p.then(s, n); }); ix = i; [tira, bTubo, bSala] = await Promise.all([d(a), d(b), d(c)]); try { const [j, v] = await Promise.all(["voces.json", "voces.mp3"].map(baja)); voces = await d(v); iv = j; } catch (_) { /* sin voces quedan los textos */ } }
    catch (e) { roto = true; console.warn("Trastienda: sin sonido", e); }
  })();

  const gan = (v, a) => { const g = ac.createGain(); g.gain.value = v; if (a) g.connect(a); return g; };
  const filtro = (f, a, t = "lowpass") => { const q = ac.createBiquadFilter(); q.type = t; q.frequency.value = f; q.Q.value = 0.4; if (a) q.connect(a); return q; };
  function eco(d, tono, sem) { // pieza alfombrada: cola corta y opaca
    const n = Math.floor(d * ac.sampleRate), b = ac.createBuffer(2, n, ac.sampleRate); let s = sem;
    for (let c = 0; c < 2; c++) { const o = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const t = i / n, k = tono * Math.pow(1 - t, 1.6) + 0.02; y += (((s / 2147483647) * 2 - 1) - y) * k; o[i] = y * Math.exp(-t * 5.5) * Math.min(1, i / 200); } }
    const c = ac.createConvolver(); c.buffer = b; return c;
  }
  function despierta() {
    if (roto || !tira) return; if (ac) { if (!mudo && ac.state !== "running") ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) { roto = true; return; } ac = new A({ latencyHint: "interactive" });
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.22; G.fin = gan(0.84, ac.destination); comp.connect(G.fin);
    const bajo = filtro(115, gan(1.35, comp), "lowshelf"); bajo.gain.value = -7; G.todo = gan(1, bajo); G.ui = gan(0.9, comp); G.mundo = gan(0, null); G.casa = filtro(19000, G.todo); G.mundo.connect(G.casa); G.cuerpo = gan(1, G.todo);
    G.pieza = eco(0.75, 0.42, 77); G.pieza.connect(gan(1.5, G.casa)); G.pasillo = eco(2.4, 0.2, 991); G.pasillo.connect(gan(2.2, G.casa));
    const lazo = (b, v, r, a, dur) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.25; s.loopEnd = 0.25 + dur; s.playbackRate.value = r; const g = gan(v, a); s.connect(g); s.start(0, Math.random() * dur); return g; };
    G.sala = lazo(bSala, 0.3, 1, G.mundo, 16); const fo = filtro(210, G.mundo); G.fondo = lazo(bSala, 0, 0.42, fo, 16);
    tubos = [0.985, 1, 1.012, 1.004, 0.993].map(r => { const p = panea(G.mundo), f = filtro(9000, p), g = lazo(bTubo, 0, r, f, 10); g.connect(gan(0.12, G.pieza)); return { p, f, g, i: -1, v: 0 }; });
    G.mundo.gain.linearRampToValueAtTime(1, ac.currentTime + 0.8); if (ac.state !== "running") ac.resume();
  }
  function panea(a) { const p = ac.createPanner(); p.panningModel = "HRTF"; p.distanceModel = "linear"; p.rolloffFactor = 0; p.connect(a); return p; }
  const planta = (p, x, y, z) => { if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); }; // uno recién hecho nace en su sitio: si se desliza desde el origen, el ataque del golpe suena en otra parte
  const pon = (p, x, y, z) => { if (p.positionX) { const t = ac.currentTime; p.positionX.setTargetAtTime(x, t, 0.02); p.positionY.setTargetAtTime(y, t, 0.02); p.positionZ.setTargetAtTime(z, t, 0.02); } else p.setPosition(x, y, z); };

  const dobla = (x, z) => porDonde(est, mapa, est && est.jug[yo], S.cam, x, z);
  function suena(n, o = {}) { // o: v volumen, r velocidad, en [x,y,z], d alcance, t espera, bus, eco
    if (!ac || mudo && o.bus !== G.ui || !(ix[n] || iv[n])) return null; const s = ac.createBufferSource(), [a, l] = ix[n] || iv[n], t = ac.currentTime + (o.t || 0), g = gan(0, null); s.buffer = ix[n] ? tira : voces; s.playbackRate.value = o.r || 1; s.connect(g); let v = o.v == null ? 1 : o.v, D = null;
    if (o.en) {
      D = dobla(o.en[0], o.en[2]); const al = o.d || 3; v *= Math.pow(al / (al + D.d), 1.7) * (1 - D.tapa * 0.45); if (v < 0.0015) return D; const f = filtro(lim(15000 * Math.exp(-D.d / 15) * (1 - D.tapa * 0.72), 260, 16000), null), p = panea(G.mundo); planta(p, D.x, o.en[1], D.z); g.connect(f); f.connect(p);
      f.connect(gan(0.3 * (o.eco || 1) * lim(1 - D.d / 26, 0.1, 1), G.pieza)); f.connect(gan(lim(D.d / 14, 0.04, 1.3) * 0.45 * (o.eco || 1), G.pasillo)); setTimeout(() => { p.disconnect(); f.disconnect(); }, ((o.t || 0) + l / (o.r || 1) + 0.6) * 1000);
    } else { g.connect(o.bus || G.mundo); if (o.eco) g.connect(gan(o.eco, G.pieza)); if (o.largo) g.connect(gan(o.largo, G.pasillo)); }
    g.gain.value = v; s.start(t, a, l); return D || { d: 0 };
  }
  const elige = (n, k) => { let i; do i = Math.floor(Math.random() * k); while (k > 1 && i === S.ult[n]); S.ult[n] = i; return n + i; };
  function dice(t, D, x, z) { // subtítulo con el lado de donde vino
    if (!ctx.sub) return; if (x == null) { ctx.sub(t, ""); return; } if (D && D.d > 26) return; const c = S.cam, a = Math.atan2(-((D ? D.x : x) - c.x), -((D ? D.z : z) - c.z)) - c.g, s = Math.sin(a), k = Math.cos(a); ctx.sub(t, k < -0.55 ? "atras" : s > 0.38 ? "izq" : s < -0.38 ? "der" : "");
  }
  const moja = (x, z) => Math.sin(x * 0.41 + 1.3) * Math.sin(z * 0.37 + 0.6) + Math.sin(x * 0.17 - z * 0.23) * 0.5 > 0.62;

  // El peso de su pisada: un golpe grave que llega por el piso (sin lado, ese es el trabajo del paso) y el tubo de arriba que tintinea.
  function peso(e, ca) {
    const f = ctx.pisada || 0; if (!(f > 0.04)) return; suena("edificio1", { v: f * (ca ? 1 : 0.95), r: azar(0.5, 0.56), en: [e[1], 0, e[2]], d: 20, eco: 0.5 }); suena("latido", { v: f * f * 0.75, r: azar(0.52, 0.58), bus: G.casa });
    if (f > 0.35 && Math.random() < 0.6) suena("lata1", { v: 0.16 * f, r: azar(1.5, 1.8), en: [S.cam.x + azar(-1.5, 1.5), 2.6, S.cam.z + azar(-1.5, 1.5)], d: 3, t: 0.05 });
  }
  // Quien está encerrado golpea DESDE EL FRENTE de su casillero, y casi sin eco: el eco no tiene lado, y tapaba por dónde venía.
  function golpes(j, k, f) {
    const o = mapa.casilleros[j.dentro], mio = k === yo, en = mio || !o ? null : [o.fx, 1.3, o.fz], b = { en, d: 9, eco: 0.22 }; if (!mio && !o) return; S.pres[k] = azar(3.6, 4.8);
    for (let n = 0; n < 3; n++) suena("golpe", { ...b, v: (mio ? 0.65 : 1) * f * (n === 2 ? 1 : 0.8), r: azar(1.42, 1.52), t: n * 0.21 }); const D = suena("manilla", { ...b, v: 0.45 * f, r: 1.25, t: 0.1 });
    if (!mio) dice(D && D.d < 5 ? "golpes en un casillero, aquí al lado" : D && D.d < 12 ? "golpes en un casillero, cerca" : "golpes en un casillero, lejos", D, o.fx, o.fz);
  }
  function evento(e, es) {
    est = es; if (!ac || !mapa) return; const q = est.inq, k = e[1], mio = k === yo, j = est.jug[k] || est.jug[yo], en = mio ? null : [j.x, 0.1, j.z];
    switch (e[0]) {
      case "pie": { const m = e[2], ag = m === "agacha" || m === 1, co = m === "corre" || m === 3; const n = ag ? elige("agacha", 4) : co ? elige("corre", 4) : moja(e[3], e[4]) ? elige("charco", 4) : elige("pie", 6); suena(n, { v: (ag ? 0.16 : co ? 0.62 : 0.34) * azar(0.85, 1.1), r: azar(0.94, 1.07), en: mio ? null : [e[3], 0.05, e[4]], eco: mio ? co ? 0.5 : 0.28 : 1, d: 4, largo: mio && co ? 0.16 : 0 }); break; }
      case "linterna": suena("linterna", { v: 0.4, r: e[2] ? 1 : 0.88, en, eco: 0.2 }); break;
      case "sinpila": if (mio) suena("linterna", { v: 0.4, r: 0.7 }); break;
      case "nota": if (mio) { suena("nota", { v: 0.6, bus: G.ui }); suena("despliega", { v: 0.75, bus: G.ui, t: 0.22 }); } break;
      case "pila": if (mio) suena("pila", { v: 0.55, eco: 0.2 }); break;
      case "cinta": suena("cinta", { v: 0.4, en, eco: 0.2 }); break;
      case "ahogo": case "jadeo": suena("jadeo", { v: 0.75, bus: G.cuerpo, en }); S.fase = 1.9; break;
      case "entra": { const o = mapa.casilleros[e[2]], en2 = mio ? null : [o.fx, 1.1, o.fz], D = es.jug[e[1]] && es.jug[e[1]].trasD || 1.3; suena("manilla", { v: 0.6, en: en2, eco: 0.4 }); suena("tela", { v: 0.4, en: en2, t: D * 0.38, bus: mio ? G.cuerpo : null }); suena("casillero", { v: e[3] ? 0.95 : 0.42, r: e[3] ? 1.08 : 0.96, en: en2, eco: e[3] ? 0.9 : 0.5, largo: e[3] ? 0.3 : 0.08, t: D * 0.80, d: e[3] ? 7 : 4 }); break; }
      case "adentro": if (mio) S.fase = 0.35; break;
      case "sale": { const o = mapa.casilleros[e[2]], en2 = mio ? null : [o.fx, 1.1, o.fz]; suena("manilla", { v: 0.5, r: 1.08, en: en2, eco: 0.4 }); suena("tela", { v: 0.32, en: en2, t: 0.3, bus: mio ? G.cuerpo : null }); suena("casillero", { v: 0.34, r: 1.06, en: en2, eco: 0.5, t: 0.68 }); break; }
      case "registra": suena("cajon", { v: 0.32, r: 1.12, en, eco: 0.4 }); if (mio && e[3]) suena(e[3] === "lata" ? "toma" : "pila", { v: 0.55, t: 0.12 }); break;
      case "fusible": suena("encaja", { v: 0.8, en, eco: 0.5 }); break;
      case "falta": if (mio) suena("traba", { v: 0.4, r: 1.2, eco: 0.4 }); break;
      case "lata": suena("toma", { v: 0.6, en, eco: 0.3 }); break;
      case "lanza": suena("tela", { v: 0.4, r: 1.3, en, bus: mio ? G.cuerpo : null }); break;
      case "cae": { const v = lim(e[4] / 7, 0.06, 1); dice("una lata que rebota", suena(e[4] > 3 ? "lata0" : "lata1", { v: 0.95 * v, r: azar(0.94, 1.08), en: [e[1], e[2], e[3]], d: 9, eco: 1 }), e[1], e[3]); break; }
      case "deslumbra": dice("un quejido, enceguecido", suena("grito", { v: 0.6, r: 1.25, en: [e[2], 1.9, e[3]], d: 9, eco: 0.8 }), e[2], e[3]); S.gar = 1.4; break;
      case "toca": golpes(j, k, 1); break;
      case "rescata": suena("casillero", { v: 0.8, en, eco: 0.6, d: 8 }); break;
      case "preso": if (mio) { suena("casillero", { v: 0.9, eco: 0.5 }); suena("jadeo", { v: 0.7, bus: G.cuerpo, t: 0.8 }); S.fase = 3; } break;
      case "trabada": if (!mio) break; suena("traba", { v: 0.6, eco: 0.5 }); break;
      case "agarra": if (e[2] === "registra") { suena("cajon", { v: 0.6, eco: 0.5, en }); S.golpe = 0.1; break; } if (e[2] === "fusible") { suena("pila", { v: 0.4, en }); break; } suena("traba", { v: 0.42, eco: 0.4, en }); S.golpe = 0.3; break;
      case "corte": { const t = mapa.tableros[e[2]]; suena("palanca", { v: 0.95, eco: 0.7, largo: 0.4, en: mio ? null : [t.x, 1.3, t.z], d: 9 }); suena("corte", { v: 0.95, t: 0.12, eco: 0.3, largo: 0.8 }); suena("grave", { v: 0.4, t: 1.6 }); dice("se corta la corriente"); break; }
      case "escapa": suena("salida", { v: 0.9, eco: 0.6, largo: 0.6, en, d: 10 }); break;
      case "puerta": { const p = mapa.puertas[e[1]], D = suena(e[2] ? "abre" : "cierra", { v: e[4] ? 1 : 0.5, r: e[4] ? 1.18 : azar(0.95, 1.05), en: [p.x, 1, p.z], d: 6 }); if (e[4]) suena("golpe", { v: 0.6, en: [p.x, 1, p.z], d: 8 }); if (e[3] !== yo) dice("se abre una puerta", D, p.x, p.z); break; }
      case "golpe": { const p = mapa.puertas[e[1]]; dice("golpes en una puerta", suena("golpe", { v: 1, r: azar(0.9, 1.05), en: [p.x, 1.2, p.z], d: 9 }), p.x, p.z); break; }
      case "portazo": { const p = mapa.puertas[e[1]]; dice("revienta una puerta", suena("portazo", { v: 1, en: [p.x, 1.2, p.z], d: 13 }), p.x, p.z); break; }
      case "pisa": { const d = e[5], ca = e[4], v = ca ? 1.15 : e[3] > 1.6 ? 0.95 : 0.72, D = suena(elige("suyo", 5), { v: v * azar(0.85, 1.1), r: (ca ? 1.1 : 0.94) * azar(0.96, 1.05), en: [e[1], 0.1, e[2]], d: ca ? 9 : 7 }); peso(e, ca); if (d < 22) dice(ca ? "pasos corriendo" : "pasos pesados", D, e[1], e[2]); break; }
      case "demas": { const D = suena(elige("suyo", 5), { v: 0.85, r: 0.92, en: [e[1], 0.1, e[2]], d: 7 }); peso(e, 0); dice("un paso de más", D, e[1], e[2]); break; }
      case "oyo": dice("algo te escuchó", suena("garganta2", { v: 0.75, r: azar(0.9, 1), en: [e[1], 1.9, e[2]], d: 8 }), e[1], e[2]); break;
      case "llamado": dice("un quejido lejano", suena("grito", { v: 0.55, r: 0.62, en: [e[1], 1.9, e[2]], d: 12, eco: 1.4 }), e[1], e[2]); break;
      case "ve": dice("grito", suena("grito", { v: ctx.ajustes.sustos ? 1.15 : 0.4, en: [e[2], 2, e[3]], d: 16, eco: 1.2 }), e[2], e[3]); if (mio) suena("grave", { v: 0.7 }); S.gar = 1.5; break;
      case "visto": if (ctx.ajustes.sustos) suena("grave", { v: 0.6, r: 1.3 }); suena("roce", { v: 0.6, en: [e[1], 1.6, e[2]], d: 6, t: 0.1 }); break;
      case "asoma": suena("roce", { v: 0.4, en: [e[1], 1.6, e[2]], d: 5 }); break;
      case "perdio": suena("aliento", { v: 0.8, en: [e[1], 1.9, e[2]], d: 6 }); break;
      case "escucha": { const c = mapa.casilleros[e[1]], D = suena("aliento", { v: 1, r: 0.9, en: [c.fx, 1.8, c.fz], d: 7 }); dice("respira junto a un casillero", D, c.fx, c.fz); S.gar = 2.6; break; }
      case "desiste": { const c = mapa.casilleros[e[1]]; dice("un bufido: se da por vencido", suena("garganta2", { v: 0.55, r: 0.8, en: [c.fx, 1.9, c.fz], d: 6 }), c.fx, c.fz); S.gar = 5; break; }
      case "atrapa": suena("atrapa", { v: ctx.ajustes.sustos ? 1.1 : 0.45, en: mio ? null : [j.x, 1.4, j.z], d: 12, eco: 0.3 }); suena("migrito", { v: ctx.ajustes.sustos ? 1 : 0.5, r: 1 + (e[1] % 4) * 0.09 - (e[1] ? 0.1 : 0), en: mio ? null : [j.x, 1.5, j.z], d: 17, t: 0.12, eco: 0.7, largo: 0.35 }); dice(mio ? "gritas" : "un grito", mio ? null : dobla(j.x, j.z), mio ? null : j.x, j.z); if (mio) S.fase = 9; break;
      case "golpea": { const o = mapa.casilleros[e[1]], ad = es.jug[yo].dentro === e[1], D = suena("golpe", { v: ad ? 1 : 0.9, r: 1.12, en: ad ? null : [o.fx, 1.2, o.fz], d: 9, eco: 0.7 }); dice(ad ? "golpea tu casillero" : "él golpea un casillero", D, ad ? null : o.fx, o.fz); break; }
      case "dice": suena(e[2], { v: e[2] === "corre0" ? 1.15 : 0.95, en: [j.x, 1.55, j.z], d: 7, eco: 0.35 }); break;
      case "contesta": suena("manilla", { v: 0.35, r: 1.5, en }); suena("nora" + e[2], { v: mio ? 0.6 : 0.9, en: mio ? null : [mapa.fono.x, 1, mapa.fono.z], d: 3, t: 0.55 }); break;
      case "timbre": dice("suena un teléfono", suena("telefono", { v: 1, en: [mapa.fono.x, mapa.fono.y + 0.1, mapa.fono.z], d: 10 }), mapa.fono.x, mapa.fono.z); break;
      case "suceso": if (e[1] === "apagon") { suena("corte", { v: 0.6, eco: 0.3, largo: 0.5 }); dice("se va la luz"); } else if (e[1] === "sillas") suena("edificio2", { v: 0.5, r: 1.2, eco: 1 }); break;
      case "despierta": if (mio) { suena("zumbaoidos", { v: 0.5, bus: G.cuerpo }); suena("jadeo", { v: 0.7, bus: G.cuerpo, t: 0.7 }); S.fase = 2.8; } break;
    }
    void q;
  }

  function cuadro(es, j, dt, T, cam) {
    est = es; if (!ac || !mapa || mudo) return; const t = ac.currentTime, jug = ctx.estado() === "juega", q = est.inq, te = est.dir.tension, m = cam.matrixWorld.elements, x = m[12], y = m[13], z = m[14]; S.cam.x = x; S.cam.z = z; S.cam.g = Math.atan2(m[8], m[10]);
    const L = ac.listener, fx = -m[8], fy = -m[9], fz = -m[10]; if (L.positionX) { L.positionX.value = x; L.positionY.value = y; L.positionZ.value = z; L.forwardX.value = fx; L.forwardY.value = fy; L.forwardZ.value = fz; L.upX.value = m[4]; L.upY.value = m[5]; L.upZ.value = m[6]; } else { L.setPosition(x, y, z); L.setOrientation(fx, fy, fz, m[4], m[5], m[6]); }
    const dentro = jug && j.dentro >= 0, caido = jug && j.caido > 0, va = (p, v, s = 0.12) => p.setTargetAtTime(v, t, s);
    va(G.casa.frequency, caido ? 700 : dentro ? 3400 : 19000, 0.09); va(G.mundo.gain, ctx.estado() === "fin" ? 0.15 : 1, 0.6);
    const n3 = est.tab[0] + est.tab[1] + est.tab[2]; va(G.sala.gain, 0.2 + n3 * 0.05 + (dentro ? -0.06 : 0), 0.5); va(G.fondo.gain, jug ? 0.15 + te * te * 1.5 : 0.15, 0.8);
    // Los tubos más cercanos
    if ((S.tT -= dt) <= 0) {
      S.tT = 0.22; const c = []; mapa.tubos.forEach((u, i) => { if (!u.vive) return; const d = (u.x - x) ** 2 + (u.z - z) ** 2; if (d < 60) c.push([d, i]); }); c.sort((a, b) => a[0] - b[0]); const qui = c.slice(0, tubos.length).map(a => a[1]);
      for (const h of tubos) if (!qui.includes(h.i)) h.i = -1; for (const i of qui) if (!tubos.some(h => h.i === i)) { const h = tubos.find(w => w.i < 0); if (!h) break; const u = mapa.tubos[i]; h.i = i; h.g.gain.setTargetAtTime(0, t, 0.02); pon(h.p, u.x, 2.6, u.z); h.nuevo = 0.08; }
      for (const h of tubos) if (h.i >= 0) { const u = mapa.tubos[h.i]; h.ve = M.ve(mapa.s, x, z, u.x, u.z) ? 1 : 0; va(h.f.frequency, h.ve ? 9000 : 700, 0.15); }
    }
    const o = ctx.negro; for (const h of tubos) { if (h.nuevo > 0) { h.nuevo -= dt; continue; } let v = 0; if (h.i >= 0) { const u = mapa.tubos[h.i], d2 = (u.x - x) ** 2 + (u.z - z) ** 2 + 1.4, r = Math.hypot(u.x - o.x, u.z - o.y), k = lim((o.z - r) / (o.z * 0.8), 0, 1); v = 0.58 / d2 * (h.ve ? 1 : 0.45) * ctx.sec[u.sec] * (1 - 0.8 * o.w * k * k * (3 - 2 * k)); } va(h.g.gain, v, 0.025); }
    if (!jug) return;
    // Tu cuerpo
    const caza = q.est === "persigue" && !q.fuera ? 1 : 0, C = ctx.cuerpo, F = C.F, mi = C.miedo;
    if (S.fase > 0) S.fase -= dt; // después de un jadeo o de un grito, un rato sin otra respiración encima
    else if (C.sopla && !caido && !j.aguanta) { const v = (0.05 + F * 0.46) * (dentro ? 1.35 : 1); suena((C.entra ? "entra" : "sale") + (F > 0.38 ? 2 : 1), { v, r: azar(0.95, 1.06) * (1 + F * 0.12), bus: G.cuerpo }); }
    if (!caido && !j.aguanta && mi > 0.58 && j.modo < 3 && S.tie <= 0) { suena("tiembla", { v: 0.30 + mi * 0.35, r: azar(0.94, 1.08), bus: G.cuerpo }); S.tie = azar(3.2, 6.5); S.fase = 0.75; } else S.tie -= dt;
    if (mi > 0.5 && C.sube && S.sus <= 0 && !caido && !j.aguanta) { suena("susto", { v: 0.75, r: azar(0.96, 1.06), bus: G.cuerpo }); S.sus = 26; S.fase = 0.5; } else if (mi < 0.25) S.sus = Math.max(0, S.sus - dt);
    if (C.late) { const p = C.fuerza, v = Math.pow(lim((p - 0.22) / 0.78, 0, 1), 1.3) * (j.aguanta || dentro ? 1 : 0.72); if (v > 0.02) { suena("latido", { v, bus: G.cuerpo }); if (v > 0.35) dice("tu corazón"); } }
    if (j.hazQ === "registra" && j.haz > 0.5) { if ((S.golpe -= dt) <= 0) { suena("revuelve", { v: 0.4, r: azar(0.9, 1.15), eco: 0.3 }); S.golpe = 0.6; } }
    if (j.hazQ === "tablero" && j.haz > 0) { if ((S.golpe -= dt) <= 0) { suena("rechina", { v: 0.3 + j.haz * 0.25, r: 0.8 + j.haz * 0.35, eco: 0.5, largo: 0.15 }); S.golpe = 0.62; } }
    // Él
    if (!q.fuera && !caido && (S.gar -= dt) <= 0) { const en = [q.x, 1.9, q.z]; if (caza) { suena("garganta2", { v: 0.9, r: azar(1, 1.25), en, d: 8 }); S.gar = azar(0.9, 1.7); } else if (q.cerca < 16 && q.est !== "acecha" && q.est !== "asoma") { dice(q.est === "busca" ? "respira, buscándote" : "un ronquido como de papel", suena(q.est === "busca" ? "aliento" : "garganta", { v: 0.75, r: azar(0.88, 1.05), en, d: 6 }), q.x, q.z); S.gar = azar(3, 6.5); } else S.gar = 1; }
    // Los encerrados se oyen siempre, aunque no golpeen fuerte: es lo que hay que seguir. Esto no lo atrae a él.
    est.jug.forEach((p, k) => { if (!p.preso || p.dentro < 0 || !p.vivo || k === yo) return; if ((S.pres[k] = (S.pres[k] || 1.2) - dt) > 0) return; golpes(p, k, 0.5); const o = mapa.casilleros[p.dentro]; if (Math.random() < 0.6) suena("tiembla", { v: 0.5, r: azar(0.95, 1.1), en: [o.fx, 1.4, o.fz], d: 3, t: 0.9 }); });
    // El edificio. Nada que parezca un golpe con dirección: la gente seguía esos ruidos creyendo que era alguien encerrado.
    if ((S.edif -= dt) <= 0 && !caza) {
      S.edif = azar(16, 42) * (1 - te * 0.3); const a = S.cam.g + Math.PI + azar(-1.5, 1.5), r = azar(9, 20), en = [x - Math.sin(a) * r, 2, z - Math.cos(a) * r], d = Math.random();
      if (d < 0.12 && te < 0.5) suena("susurro", { v: 0.5, en: [x - Math.sin(a) * 2.5, 1.6, z - Math.cos(a) * 2.5], d: 2 });
      else if (d < 0.5) { if (!est.jug.some(p => p.preso)) suena("edificio0", { v: 0.13, r: azar(0.55, 0.7), eco: 0.35, largo: 0.5 }); } else suena(d < 0.75 ? "edificio2" : "gota", { v: 0.5, r: azar(0.85, 1.1), en, d: 10, eco: 1.3 });
    }
    void T;
  }
  return {
    listo, despierta, evento, cuadro, suena,
    partida(m, k) { mapa = m; yo = k || 0; S.pres = []; S.edif = 14; S.fase = 1; S.tie = 3; S.sus = 0; for (const h of tubos) h.i = -1; },
    calla(b) { mudo = b; if (!ac) { if (!b) despierta(); return; } clearTimeout(S.para); const t = ac.currentTime; G.todo.gain.cancelScheduledValues(t); G.todo.gain.setTargetAtTime(b ? 0 : 1, t, b ? 0.12 : 0.25); if (b) S.para = setTimeout(() => { if (mudo) ac.suspend(); }, 1300); else ac.resume(); },
    get ac() { return ac; }, get G() { return G; },
  };
}
