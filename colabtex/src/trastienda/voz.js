/* El chat de voz: solo en sala, y se oye a quien está cerca.

   La conexión es la de Yemas y Basta (juegos/voz.js: de navegador a navegador,
   con la sala de buzón, ver enlinea.js); aquí se decide de dónde suena cada
   voz y se la pasa por la radio (radio.js). Tiene su propio contexto de audio
   porque el del juego se duerme al abrir el menú, y ahí se sigue hablando. */
import { crearVoz } from "../juegos/voz.js";
import { porDonde } from "./oido.js";
import { alcance, boca, comoOye } from "./voz-reglas.js";
import { clic, radio } from "./radio.js";

const RECUERDA = "jg.trastienda.voz", HABLA = 0.01, SOSTIENE = 420;

export function crea(ctx, { senal, conf, est, ojos, ui, alMicro }) {
  const S = ctx.ajustes, gente = new Map(); // uid → { k, an, buf, r, corte, vol, pan, dir, hasta }
  let voz = null, estado = null, ac = null, G = null, reloj = 0, tecla = false, cerrado = false, error = "", entrando = false, sitio = 0, antes = 0, ritmo = 40, lento = false, dichos = "", cam = null;
  const puede = () => !!(conf() && !conf().mira && conf().jugadores.length > 1) && typeof RTCPeerConnection !== "undefined" && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), activa = () => !!(estado && estado.activo);
  const abierto = () => (S.micro === "pulsar" ? tecla : !cerrado), indice = u => conf().jugadores.findIndex(j => j.uid === u);

  function contexto() {
    if (ac) return; const A = window.AudioContext || window.webkitAudioContext; ac = new A({ latencyHint: "interactive" });
    const gan = v => { const g = ac.createGain(); g.gain.value = v; return g; }; G = { sale: gan(1), casa: ac.createBiquadFilter(), cuarto: ac.createConvolver(), eco: gan(0.32) };
    const tope = ac.createDynamicsCompressor(); tope.threshold.value = -10; tope.ratio.value = 8; tope.attack.value = 0.003;
    G.casa.type = "lowpass"; G.casa.frequency.value = 18000; G.casa.connect(G.sale).connect(tope).connect(ac.destination); G.cuarto.connect(G.eco).connect(G.casa);
    const n = Math.floor(ac.sampleRate * 0.9), b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const o = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * 0.4; o[i] = y * Math.exp(-i / n * 6); } } G.cuarto.buffer = b;
  }
  function pon(u, corriente) { // llegó (o se fue) la voz de alguien
    const v = gente.get(u); if (v) { v.r.suelta(); v.src.disconnect(); v.pan.disconnect(); v.dir.disconnect(); v.vol.disconnect(); gente.delete(u); } if (!corriente || !ac) return;
    const src = ac.createMediaStreamSource(corriente), an = ac.createAnalyser(); an.fftSize = 2048; src.connect(an); const r = radio(ac, src), corte = ac.createBiquadFilter(), vol = ac.createGain(), pan = ac.createPanner(), dir = ac.createGain();
    corte.type = "lowpass"; corte.frequency.value = 6500; vol.gain.value = 0; dir.gain.value = 0; pan.panningModel = "HRTF"; pan.distanceModel = "linear"; pan.rolloffFactor = 0;
    const esp = ac.createGain(); r.sale.connect(corte).connect(vol); vol.connect(esp).connect(pan).connect(G.casa); esp.connect(G.cuarto); vol.connect(dir).connect(G.casa); gente.set(u, { src, an, buf: new Float32Array(an.fftSize), r, corte, vol, esp, pan, dir, hasta: 0, gana: 0 });
  }
  const pega = (p, v, t = 0.06) => p.setTargetAtTime(v, ac.currentTime, t);
  function coloca() { // de dónde y con cuánto volumen se oye a cada uno
    const e = est(), vo = ojos(), L = ac.listener; if (!e || !cam) return; const m = cam.matrixWorld.elements, c = { x: m[12], z: m[14] };
    if (L.positionX) { L.positionX.value = m[12]; L.positionY.value = m[13]; L.positionZ.value = m[14]; L.forwardX.value = -m[8]; L.forwardY.value = -m[9]; L.forwardZ.value = -m[10]; L.upX.value = m[4]; L.upY.value = m[5]; L.upZ.value = m[6]; } else { L.setPosition(m[12], m[13], m[14]); L.setOrientation(-m[8], -m[9], -m[10], m[4], m[5], m[6]); }
    const yo = e.jug[vo]; pega(G.sale.gain, S.voces === undefined ? 1 : S.voces); pega(G.casa.frequency, e.fin ? 18000 : ctx.bajo ? 480 : yo.dentro >= 0 && e.nivel < 3 ? 3000 : 18000);
    for (const [u, v] of gente) {
      const k = indice(u), q = k < 0 ? "" : comoOye(e, e.yo, k); let g = 0, corte = 6500, ruido = 0.006, D = null;
      if (q === "directo") g = 0.8; else if (q === "cerca") { const b = boca(e, k); D = porDonde(e, e.mapa, yo, c, b.x, b.z); ({ gana: g, corte, ruido } = alcance(D.d, D.tapa, b.tapado)); if (D.d < 0.3) D = { x: m[12] - m[8] * 0.5, z: m[14] - m[10] * 0.5 }; const P = v.pan; if (P.positionX) { const t = v.q === q ? 0.04 : 0.001; pega(P.positionX, D.x, t); pega(P.positionY, b.y, t); pega(P.positionZ, D.z, t); } else P.setPosition(D.x, b.y, D.z); }
      v.q = q; v.k = k; v.gana = g; v.ruido = ruido; pega(v.vol.gain, g); pega(v.corte.frequency, corte); pega(v.esp.gain, q === "cerca" ? 1 : 0); pega(v.dir.gain, q === "directo" ? 1 : 0); v.r.fondo(ruido);
    }
  }
  function late() { // 25 veces por segundo, también con el menú abierto
    if (!ac) return; const t = performance.now(); ritmo += (Math.min(500, t - antes) - ritmo) * 0.1; antes = t; if (t - sitio > 90) { sitio = t; coloca(); }
    const oigo = []; for (const v of gente.values()) { v.an.getFloatTimeDomainData(v.buf); let s = 0; for (const x of v.buf) s += x * x; if (Math.sqrt(s / v.buf.length) > HABLA) v.hasta = t + SOSTIENE; if (ritmo > 90) lento = true; else if (ritmo < 60) lento = false; v.r.deja(lento); v.r.abre(v.hasta > t, v.ruido); if (v.r.abierta && v.gana > 0.02) oigo.push(v.k); }
    const q = oigo.join() + (abierto() ? "a" : "c") + (estado && estado.hablan.includes(conf().jugadores[conf().yo].uid) ? "h" : ""); if (q !== dichos) { dichos = q; ui.vozHabla(oigo, conf().jugadores.map(j => j.nombre), { abierto: abierto(), habla: q.endsWith("h") }); }
  }
  function micro() { if (!voz) return; voz.hablar(abierto()); if (alMicro) alMicro(activa(), abierto()); }
  function pinta() {
    const c = conf(); ui.voz({ puede: puede(), activa: activa(), entrando, error, abierto: abierto(), pulsar: S.micro === "pulsar", gente: c ? c.jugadores.map((j, k) => ({ j, k })).filter(o => o.k !== c.yo).map(({ j }) => { const p = activa() && estado.pares.find(x => x.uid === j.uid); return { nombre: j.nombre, e: !p ? "no" : p.estado === "connected" ? "si" : p.estado === "failed" ? "mal" : "espera" }; }) : [] }); if (alMicro) alMicro(activa(), abierto());
  }
  async function entra() {
    if (activa() || entrando || !puede()) return; entrando = true; error = ""; pinta(); contexto(); if (ac.state !== "running") ac.resume();
    if (!voz) voz = crearVoz({ uid: conf().jugadores[conf().yo].uid, senal, alCambiar: s => { estado = s; pinta(); }, alSonar: pon }); // el micrófono se abre y se cierra aquí: para voz.js siempre es «pulsar»
    try { await voz.entrar(); cerrado = false; recuerda(conf().sala); clearInterval(reloj); reloj = setInterval(late, 40); }
    catch (e) { console.warn("Trastienda: sin voz", e); voz.salir(); error = e && e.name === "NotAllowedError" ? "El navegador no dio permiso para usar el micrófono." : e && e.name === "NotFoundError" ? "No se encontró un micrófono." : "No se pudo entrar a la voz. Prueba de nuevo."; }
    entrando = false; micro(); pinta();
  }
  function sale() { recuerda(""); if (voz) voz.salir(); clearInterval(reloj); dichos = ""; ui.vozHabla([], [], null); pinta(); }
  const recuerda = v => { try { if (v) sessionStorage.setItem(RECUERDA, v); else sessionStorage.removeItem(RECUERDA); } catch (_) { /* sin guardado */ } };
  // La V, o el botón en el celular: con el micrófono abierto lo cierra y lo abre; en «mantener» habla mientras la aprietes.
  function aprieta(si) { if (!activa()) return; const antes = abierto(); if (S.micro === "pulsar") tecla = si; else if (si) cerrado = !cerrado; if (abierto() !== antes) { clic(ac, G.sale, abierto()); micro(); pinta(); } }
  addEventListener("keydown", e => { if (e.code === "KeyV" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) aprieta(true); });
  addEventListener("keyup", e => { if (e.code === "KeyV") aprieta(false); });
  addEventListener("blur", () => { if (S.micro === "pulsar") aprieta(false); });

  return {
    aprieta, entra, sale, alterna: () => (activa() ? sale() : entra()), activa,
    get ac() { return ac; }, gente, get estado() { return estado; },
    toque() { if (ac && ac.state !== "running") ac.resume(); }, // si volvió a entrar sola, suena desde el primer toque
    ajusta() { tecla = false; cerrado = false; micro(); },
    camara(c) { cam = c; },
    // Partida nueva con los mismos: el buzón es otro, así que se sale del viejo y se entra al nuevo sin pedir nada.
    muda() { if (!activa()) { pinta(); return; } for (const u of [...gente.keys()]) pon(u, null); voz.salir(); estado = null; voz = null; entra(); },
    // Al saber quiénes son. Quien ya estaba en la voz de esta sala, o de la que pidió la revancha, vuelve sin apretar nada.
    lista() { pinta(); let q = ""; try { q = sessionStorage.getItem(RECUERDA) || ""; } catch (_) { /* sin guardado */ } if (q && conf() && (q === conf().sala || q === conf().origen)) entra(); },
  };
}
