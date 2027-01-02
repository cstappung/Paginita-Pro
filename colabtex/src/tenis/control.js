/* La página del celular: se abre desde el código QR, lee los sensores y manda los golpes. No sabe nada del partido. */
import { ref, update, onValue, goOffline } from "firebase/database";
import { db } from "../firebase.js";
import { ladoCelular } from "./enlace.js";
import { creaGesto } from "./gesto.js";

const $ = q => document.querySelector(q), cod = location.hash.slice(1), caja = document.body, CL = "tenis.control", AJ = { sensible: 1, vibra: true, suena: true }; try { Object.assign(AJ, JSON.parse(localStorage.getItem(CL) || "{}")); } catch {} const guarda = () => { try { localStorage.setItem(CL, JSON.stringify(AJ)); } catch {} };
const ve = (v, t, s) => { caja.dataset.ve = v; if (t !== undefined) $("#titulo").textContent = t; if (s !== undefined) $("#sub").textContent = s; };
let enlace = null, C = null, sensores = false, vistos = 0, luz = null, retraso = 0;

/* el «poc» en la mano, como el parlante del control de Wii */
function toca(f) { if (AJ.vibra) navigator.vibrate?.(f > 1 ? [28, 30, 40] : 26); if (!AJ.suena || !C) return; const t = C.currentTime, o = C.createOscillator(), g = C.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(f > 1 ? 620 : 480, t); o.frequency.exponentialRampToValueAtTime(250, t + .08); g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + .11); o.connect(g).connect(C.destination); o.start(t); o.stop(t + .12); }
const destello = () => { caja.classList.remove("pega"); void caja.offsetWidth; caja.classList.add("pega"); };
const gesto = creaGesto(g => { enlace?.golpe({ y: "golpe", ...g }); $("#fuerza").style.setProperty("--f", g.v); destello(); if (AJ.vibra) navigator.vibrate?.(12); }, { sensible: AJ.sensible, alInicio: () => enlace?.rapido({ y: "ini" }) });

function mueve(ev) {
  const g = ev.accelerationIncludingGravity, r = ev.rotationRate; if (!g || g.x == null) return; if (!vistos++) ve("listo"); let a = ev.acceleration; if (!a || a.x == null) a = { x: 0, y: 0, z: 0 };
  // Safari en iPhone entrega la gravedad al revés que Android; el giro llega como alpha (z), beta (x), gamma (y)
  const s = /iPad|iPhone|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1 ? -1 : 1;
  gesto.lee({ t: performance.now(), a: [a.x * s, a.y * s, a.z * s], g: [g.x * s, g.y * s, g.z * s], r: [r?.beta || 0, r?.gamma || 0, r?.alpha || 0] });
  enlace?.postura({ y: "pos", ...gesto.postura() });   // cada lectura (unas 60 por segundo): la raqueta de la pantalla sigue a la mano sin saltos
}
async function despierta() { try { luz = await navigator.wakeLock?.request("screen"); } catch {} }
async function empieza() {
  try { C ||= new (window.AudioContext || window.webkitAudioContext)(); C.resume(); } catch {}
  try { if (typeof DeviceMotionEvent !== "undefined" && DeviceMotionEvent.requestPermission) { const p = await DeviceMotionEvent.requestPermission(); if (p !== "granted") { ve("sin", "Falta el permiso de movimiento", "Cierra esta pestaña por completo, escanea el código otra vez y toca «Permitir». Mientras tanto puedes pegarle tocando la pantalla."); } } } catch {}
  if (!sensores) { sensores = true; addEventListener("devicemotion", mueve); } despierta(); try { await document.documentElement.requestFullscreen?.(); await screen.orientation?.lock?.("portrait"); } catch {}
  if (caja.dataset.ve !== "sin") ve("uniendo", "Conectando…", "Deja esta página abierta"); conecta(); setTimeout(() => { if (!vistos && caja.dataset.ve !== "sin") ve("sin", "Este celular no entrega sus sensores", "Puedes jugar igual: toca la pantalla para pegarle. En algunos navegadores hay que activar «Sensores de movimiento» en los ajustes del sitio."); }, 2500);
}
/* el retraso medido, a la vista: si algo anda lento se sabe que es la red y no el juego */
function pintaRetraso() { const el = $("#red"), v = enlace?.vivo ? enlace.ms : null; el.hidden = v == null; if (v != null) { el.textContent = `Conexión directa · ${Math.max(1, Math.round(v / 2))} ms`; el.dataset.n = v < 40 ? "bien" : v < 120 ? "regular" : "mal"; } }
retraso = setInterval(pintaRetraso, 700);
function conecta() {
  if (enlace) { enlace.pide(); return; } const r = ref(db, "mandos/" + cod), buzon = { pon: d => { update(r, d).catch(() => {}); }, escucha(f) { return onValue(r, s => f(s.val()), () => ve("mal", "Este código ya no sirve", "Vuelve al computador y escanea el código nuevo.")); } };
  const T = { uniendo: ["uniendo", "Conectando…", "Deja esta página abierta"], listo: ["listo", "¡Listo para jugar!", "Agárralo firme, con la pantalla hacia ti, y muévelo como una raqueta"], lento: ["listo", "Conectado por internet", "Funciona, pero responde más lento. Con los dos en la misma red wifi va directo"], "sin-respuesta": ["mal", "El computador no responde", "Revisa que el juego siga abierto y toca «Reintentar»."], fallo: ["mal", "No se pudo conectar", "Pon el celular y el computador en la misma red wifi y toca «Reintentar»."], cerrado: ["mal", "El juego se cerró", "Abre el juego en el computador y escanea el código nuevo."] };
  enlace = ladoCelular({ buzon, alEstado(s) { const t = T[s]; if (!t) return; const sin = caja.dataset.ve === "sin" && t[0] === "listo"; if (sin) return; ve(...t); }, alDato(d) { if (d.y === "toque") toca(d.f); else if (d.y === "hola") { $("#quien").textContent = d.j ? "Jugador 2" : "Jugador 1"; toca(1); } } });
}
if (!/^[A-Za-z0-9_-]{22}$/.test(cod)) ve("mal0", "Falta el código", "Abre PRO TENIS en el computador, toca «Conectar celular» y escanea el código que aparece."); else if (!window.isSecureContext) ve("mal0", "Hace falta https", "El navegador solo entrega los sensores en páginas seguras."); else ve("inicio", "Tu celular es la raqueta", "Ponte a un par de metros de la pantalla, con espacio a los lados, y agárralo bien firme.");
$("#empezar").onclick = empieza; $("#reintentar").onclick = () => { ve("uniendo", "Conectando…", ""); conecta(); }; $("#pausa").onclick = () => enlace?.seguro({ y: "pausa" });
$("#toca").addEventListener("pointerdown", ev => { if (caja.dataset.ve !== "sin") return; enlace?.golpe({ y: "golpe", v: .6, e: 0, l: ev.clientX / innerWidth * 2 - 1, a: 1 }); destello(); });
const sen = $("#sens"); sen.value = AJ.sensible; sen.oninput = () => { AJ.sensible = +sen.value; gesto.sensible(AJ.sensible); guarda(); }; for (const k of ["vibra", "suena"]) { const c = $("#" + k); c.checked = AJ[k]; c.onchange = () => { AJ[k] = c.checked; guarda(); }; }
document.addEventListener("visibilitychange", () => { if (!document.hidden && sensores) { despierta(); if (enlace && !enlace.vivo) enlace.pide(); } });
