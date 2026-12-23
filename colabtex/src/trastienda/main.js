/* TRASTIENDA · la pantalla. La partida la lleva motor.js; aquí se dibuja, se
   oye y se lee lo que aprietas. Orden de cada cuadro: control → partida →
   mundo → criatura → vista → sonido → salida. */
import * as THREE from "three";
import M from "../../../juegos/trastienda/motor/mapa.js";
import Motor from "../../../juegos/trastienda/motor/motor.js";
import { calcula } from "./luz.js";
import * as Mat from "./materiales.js";
import * as Mundo from "./mundo.js";
import * as Criatura from "./criatura.js";
import * as Vista from "./vista.js";
import * as Salida from "./salida.js";
import * as Control from "./control.js";
import * as Interfaz from "./interfaz.js";
import * as Sonido from "./sonido.js";

const K_AJ = "jg.trastienda.ajustes", par = new URLSearchParams(location.search), caja = document.getElementById("trastienda"), lienzo = document.getElementById("lienzo");
const ajustes = { sensibilidad: 1, calidad: "auto", tranquilo: false, destellos: true, movimiento: true, sustos: true, subtitulos: false, invertir: false };
try { Object.assign(ajustes, JSON.parse(localStorage.getItem(K_AJ) || "{}")); } catch (_) { /* sin guardado */ }
if (matchMedia("(prefers-reduced-motion: reduce)").matches && !localStorage.getItem(K_AJ)) { ajustes.movimiento = false; ajustes.destellos = false; }
const sello = (document.currentScript && document.currentScript.src || (document.querySelector("script[src*='trastienda.js']") || {}).src || "").split("?")[1] || "";
let estado = "carga", est = null, mundo = null, luz = null, cuenta = 0, T = 0, acum = 0, antes = 0, calidad = "alta", cargando = null, lento = [], alarmado = 0, neg = 1, negQ = 1, ex = 3;

const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: "high-performance", stencil: false });
render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap; render.toneMapping = THREE.NoToneMapping; render.outputColorSpace = THREE.LinearSRGBColorSpace; render.info.autoReset = false;
const escena = new THREE.Scene(); escena.background = new THREE.Color(0x000000);
const camara = new THREE.PerspectiveCamera(68, 16 / 9, 0.03, 75);
const ctx = {
  THREE, render, escena, camara, caja, lienzo, ajustes, alto: 700, tactil: matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches || par.has("dedos"),
  url: p => p + (sello ? "?" + sello : ""), estado: () => estado, accion, prueba: par.has("prueba"),
};
const mat = Mat.crea(ctx), sal = Salida.crea(ctx), ctl = Control.crea(ctx), son = Sonido.crea(ctx);
ctx.mando = () => ctl.conMando(); ctx.toque = () => son.despierta();
const ui = Interfaz.crea(ctx); let piezas, criatura, vista; const sec = [1, 1, 1, 1], U = mat.U; ctx.sub = (t, l) => ui.sub(t, l); ctx.sec = sec; ctx.negro = U.uNegro.value;

function calidades(c) { calidad = c; const p = c === "alta" ? 1.5 : c === "media" ? 1.15 : 0.85, dpr = +par.get("dpr") || Math.min(devicePixelRatio || 1, p); render.setPixelRatio(dpr); if (vista) { const t = c === "alta" ? 1536 : c === "media" ? 1024 : 512; if (vista.foco.shadow.mapSize.x !== t) { vista.foco.shadow.mapSize.set(t, t); if (vista.foco.shadow.map) { vista.foco.shadow.map.dispose(); vista.foco.shadow.map = null; } } } mide(true); }
function mide(f) { const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; render.setSize(w, h, false); const s = render.getDrawingBufferSize(new THREE.Vector2()); ctx.alto = s.y; camara.aspect = w / h; camara.updateProjectionMatrix(); sal.mide(s.x, s.y, calidad); void f; }

async function prepara(semilla) { // un lugar nuevo, con su luz
  const yo = ++cuenta; ui.carga(0.12, "Dibujando los pasillos"); await espera();
  const m = M.genera(semilla); ui.carga(0.2, "Encendiendo los tubos"); await espera();
  const l = await calcula(m, p => { if (yo === cuenta) ui.carga(0.2 + p * 0.6, "Encendiendo los tubos"); });
  if (yo !== cuenta) { l.suelta(); return; }
  if (mundo) mundo.suelta(); luz = l; ctx.mapa = m; ui.carga(0.84, "Colgando el papel mural"); await espera();
  mundo = Mundo.crea(ctx, m, l, mat, piezas); empieza(semilla);
  // Compilar todo antes de jugar: linterna prendida y el Inquilino a la vista.
  ctx.muestraInq = true; const j = est.jug[0]; j.linterna = 1; est.inq.x = j.x; est.inq.z = j.z - 3; for (let i = 0; i < 3; i++) { dibuja(0.05, 0); await espera(); } delete ctx.muestraInq; empieza(semilla);
  ui.carga(1);
}
const espera = () => new Promise(r => setTimeout(r, 0));
function empieza(s) { est = Motor.crea(s, { mapa: ctx.mapa, tranquilo: ajustes.tranquilo }); const j = est.jug[0]; ctl.pon(j.giro, 0); vista.reinicia(); acum = 0; sec.fill(1); est.usada = false; son.partida(ctx.mapa); }

async function arranca() {
  try {
    ui.carga(0.03, "Buscando la puerta"); calidades(ajustes.calidad === "auto" ? (ctx.tactil ? "baja" : "alta") : ajustes.calidad); if (par.get("c")) calidades(par.get("c"));
    [piezas] = await Promise.all([Mundo.bajaPiezas(ctx), mat.listo, son.listo]); criatura = await Criatura.crea(ctx, mat); vista = await Vista.crea(ctx, mat, piezas); calidades(calidad);
    cargando = prepara(+par.get("semilla") || (Math.random() * 1e9 | 0)); await cargando; estado = "portada"; negQ = 0; ui.ve("portada");
  } catch (e) { console.error(e); ui.carga(0.5, "No se pudo abrir: este navegador no permite gráficos 3D, o falló la descarga. Recarga la página."); }
}

function accion(a, d) {
  const j = est && est.jug[0];
  if (a === "juega") { if (estado === "carga" || estado === "nueva") return; son.despierta(); if (!est.usada && !est.fin) { entra(); return; } estado = "nueva"; negQ = 1; son.calla(true); ui.ve("portada"); cargando = prepara(Math.random() * 1e9 | 0).then(() => entra()); }
  else if (a === "pausa") { if (estado !== "juega") return; estado = "pausa"; ctl.deja(); son.calla(true); ui.pausa(j.notas, pista()); }
  else if (a === "sigue") { if (estado !== "pausa") return; estado = "juega"; ui.ve(null); ctl.toma(); son.calla(false); }
  else if (a === "notas") { if (estado !== "juega") return; estado = "pausa"; ctl.deja(); son.calla(true); ui.notas(j.notas, null); }
  else if (a === "llena") { const d = document, f = d.fullscreenElement || d.webkitFullscreenElement; try { const r = f ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen).call(d.documentElement); if (r && r.catch) r.catch(() => {}); } catch (_) { /* no se puede aquí */ } }
  else if (a === "mudo") { if (window.VolumenJuego) { VolumenJuego.silenciar(!VolumenJuego.silenciado()); ui.aviso(VolumenJuego.silenciado() ? "Sin sonido (M)" : "Con sonido (M)", 1.6); } }
  else if (a === "portada") { estado = "portada"; est.usada = true; son.calla(false); negQ = 0; ui.ve("portada"); }
  else if (a === "ajuste") { Object.assign(ajustes, d); try { localStorage.setItem(K_AJ, JSON.stringify(ajustes)); } catch (_) { /* sin guardado */ } if (d.calidad) calidades(d.calidad === "auto" ? (ctx.tactil ? "baja" : "alta") : d.calidad); if ("tranquilo" in d && est) est.op.tranquilo = d.tranquilo; }
}
function entra() { estado = "juega"; est.usada = true; neg = 1; negQ = 0; ui.ve(null); ctl.toma(); son.calla(false); const j = est.jug[0]; ctl.pon(j.giro, -0.15); ui.aviso("Busca los tres tableros. Hay un papel cerca, en el piso.", 7); }
function pista() { const n = est.tab[0] + est.tab[1] + est.tab[2]; return n === 3 ? "La puerta está suelta. Su letrero verde es la única luz fija que queda." : n ? `Bajaste ${n} de 3 tableros. Sigue los tubos de acero del cielo.` : "Los tubos de acero del cielo llevan a los tres tableros."; }

function sucesos() { // lo que pasó en este paso
  for (const e of est.ev) {
    son.evento(e, est);
    switch (e[0]) {
      case "nota": estado = "pausa"; ctl.deja(); ui.notas(est.jug[0].notas, e[2]); break;
      case "pila": ui.aviso("Pila nueva en la linterna.", 2.5); break;
      case "sinpila": ui.aviso("La linterna se agotó. Busca pilas.", 4); break;
      case "corte": { apaga[e[2]] = 0.0001; vista.sacude(0.7); const n = est.tab.reduce((a, b) => a + b); ui.aviso(n === 3 ? "La puerta se soltó. Busca la luz verde." : n === 1 ? "Un tablero menos. Algo lo escuchó: aléjate." : "Falta uno. Aléjate de aquí.", 5); break; }
      case "ve": alarmado = 1; if (ajustes.sustos) vista.sacude(0.8); break;
      case "portazo": vista.sacude(0.4); break;
      case "atrapa": if (ajustes.sustos) vista.sacude(1.4); else negQ = 1; break;
      case "despierta": neg = 1; negQ = 0; ctl.pon(est.jug[0].giro, -0.5); vista.reinicia(); ui.aviso(e[2] === 2 ? "Te soltó. No sabes por qué." : "Una vez más y no despiertas.", 5); break;
      case "ocupado": ui.aviso("Ya hay alguien adentro.", 2); break;
      case "lejos": ui.aviso("Acércate a un muro para pegar la cinta.", 2); break;
      case "cinta": if (est.jug[0].cintas === 3) ui.aviso("Te quedan 3 cintas.", 2); break;
      case "fin": estado = "fin"; negQ = 1; ctl.deja(); setTimeout(() => { if (estado !== "fin") return; const j = est.jug[0], s = Math.floor(est.t); ui.fin(e[1] === "sale", [["Tiempo", Math.floor(s / 60) + " min " + s % 60 + " s"], ["Tableros", est.tab.reduce((a, b) => a + b) + " de 3"], ["Notas", j.notas.length + " de 7"], ["Veces que te atrapó", String(3 - j.vidas)]]); }, e[1] === "sale" ? 2200 : 1400); break;
    }
  }
}
const apaga = [0, 0, 0], ruido = t => { const a = Math.sin(t * 12.9898) * 43758.5453; return a - Math.floor(a); };
function electricidad(dt) { // cuánta luz da cada circuito en este instante
  const des = ajustes.destellos;
  for (let i = 0; i < 3; i++) { if (est.tab[i]) { apaga[i] += dt; const t = apaga[i] || 9; sec[i] = t > 0.62 ? Math.max(0, sec[i] - dt * 9) : des ? (ruido(Math.floor(t * 22) + i) > 0.45 ? 0.9 : 0.15) : 1 - t / 0.62; } else { sec[i] = 1; apaga[i] = 0; } }
  const k = Math.floor(T * 14), b = ruido(Math.floor(T * 0.7) + 3) > 0.45; const n = est.tab[0] + est.tab[1] + est.tab[2]; let f = des ? (b ? (ruido(k) > 0.35 ? 1 : 0.12) : 0.95) : 0.7; if (n === 3) f = 0; sec[3] += (f - sec[3]) * Math.min(1, dt * 45);
  const q = est.inq, cer = q.fuera ? 0 : q.est === "asoma" ? 0.45 : q.est === "persigue" || q.est === "atrapa" ? 0.86 : 0.66, tem = des ? 0.86 + 0.24 * (ruido(Math.floor(T * 17) + 7) - 0.4) : 1; const o = U.uNegro.value; o.x = q.x; o.y = q.z; o.z = q.est === "persigue" ? 11 : 9; o.w += (Math.min(0.96, cer * tem) - o.w) * Math.min(1, dt * (des ? 18 : 2)); U.uSec.value.set(...sec); U.uInq.value.set(q.x, q.z, q.fuera ? 0 : 1, 0);
}

function dibuja(dt, a) {
  const j = est.jug[0]; T += dt; electricidad(dt); mundo.cuadro(est, T, dt, camara.position); vista.cuadro(est, j, a, dt, T, ctl.mira, ajustes, criatura); criatura.cuadro(est, a, dt, T, camara.position);
  if (estado === "portada") { const g = j.giro + Math.sin(T * 0.13) * 0.35; camara.rotation.set(-0.02 + Math.sin(T * 0.21) * 0.02, g, 0, "YXZ"); vista.mano.visible = false; camara.updateMatrixWorld(); } 
  if (ctx.libre) ctx.libre(camara, criatura);
  // Los ojos: rápidos para encandilarse, lentos para acostumbrarse a lo oscuro
  let d = 0; { const o = U.uNegro.value, r = Math.hypot(camara.position.x - o.x, camara.position.z - o.y), t = Math.max(0, Math.min(1, (o.z - r) / (o.z * 0.8))); d = 1 - o.w * t * t * (3 - 2 * t); }
  let l = 0; { const g = estado === "portada" ? camara.rotation.y : ctl.mira.giro, mx = -Math.sin(g), mz = -Math.cos(g), cx = camara.position.x, cz = camara.position.z, al = Math.min(3, M.rayo(ctx.mapa.s, cx, cz, mx, mz, 3) - 0.15); for (const [f, w, s] of [[0, 0.2, 0], [0.4, 0.2, 0], [0.8, 0.2, 0], [0.6, 0.2, 0.5], [0.6, 0.2, -0.5]]) l += w * luz.en(cx + (mx - mz * s) * al * f, cz + (mz + mx * s) * al * f, sec); }
  l = l * d + vista.s.on * 0.2, meta = Math.min(15, 2.5 / Math.pow(l + 0.05, 0.62)); ex += (meta - ex) * (1 - Math.exp(-dt / (meta > ex ? 2.6 : 0.35))); if (!isFinite(ex) || dt === 0) ex = meta;
  neg += (negQ - neg) * (1 - Math.exp(-dt / (negQ > neg ? 0.35 : 0.9))); const te = est.dir.tension; alarmado = Math.max(0, alarmado - dt * 0.8);
  const u = sal.u; u.ex.value = ex; u.T.value = T % 100; u.alr.value = Math.min(1, te * 0.8 + alarmado * 0.5) * (ajustes.movimiento ? 1 : 0.5); u.grano.value = 0.024 + Math.min(0.045, Math.max(0, ex - 2) * 0.005); u.rend.value = j.dentro >= 0 ? 1 : 0; u.mir.value.set(vista.s.dentroX || 0, -(vista.s.dentroY || 0)); u.neg.value = Math.min(1, neg + (j.caido > 0 && j.caido < 0.7 ? 1 - j.caido / 0.7 : 0)); u.rojo.value = j.caido > 0 ? Math.min(0.5, Math.max(0, 1.7 - j.caido) * 0.5) : 0;
  render.info.reset(); if (!api.ciego) sal.pinta(escena, camara);
}

function pasos(n, ent) { for (let i = 0; i < n; i++) { const j = est.jug[0], q = est.inq; j.xa = j.x; j.za = j.z; q.xa = q.x; q.za = q.z; Motor.paso(est, [ent]); if (Math.hypot(j.x - j.xa, j.z - j.za) > 0.5) { j.xa = j.x; j.za = j.z; } if (Math.hypot(q.x - q.xa, q.z - q.za) > 0.5) { q.xa = q.x; q.za = q.z; } sucesos(); if (estado !== "juega") break; } }
let nf = 0, tf = 0, fpsT = 0, mostrar = par.has("fps") || !!window.TRASTIENDA_SUELTA;
function cuadro(t) {
  requestAnimationFrame(cuadro); if (api.para || !est || !mundo) { antes = t; return; } const real = (t - antes) / 1000, dt = Math.min(0.1, real || 0.016); antes = t; if (estado === "carga" || estado === "nueva") return;
  if (estado === "juega") { const e = ctl.lee(dt); acum = Math.min(acum + dt, 0.12); const n = Math.floor(acum * 60 + 1e-6); acum -= n / 60; pasos(n, e); }
  if (estado === "pausa" && ui.actual() !== "hoja" && lento.quieto) return; lento.quieto = estado === "pausa";
  document.documentElement.classList.toggle("ts-jugando", estado === "juega"); if (ctl.tac) ctl.tac.classList.toggle("on", estado === "juega"); dibuja(dt, Math.min(1, acum * 60)); son.cuadro(est, est.jug[0], dt, T, camara); ui.cuadro(est, est.jug[0], dt, estado === "juega");
  // Calidad automática
  if (estado === "juega" && real < 0.5) { nf++; tf += real; if (mostrar && t - fpsT > 1000) { fpsT = t; ui.fps(Math.round(nf / tf) + " cuadros/s · " + calidad); } if (nf >= 150) { const m = tf / nf; if (ajustes.calidad === "auto" && !par.get("c") && m > 0.0225 && calidad !== "baja") calidades(calidad === "alta" ? "media" : "baja"); nf = tf = 0; } }
}
const api = window.__trastienda = { para: false, get est() { return est; }, get estado() { return estado; }, get calidad() { return calidad; }, ctl, ui, son, Motor, M, render, ctx, accion, get vista() { return vista; }, get criatura() { return criatura; }, camara,
  avanza(n, e = {}, dt = 1 / 60) { for (let i = 0; i < n && estado === "juega"; i++) pasos(1, typeof e === "function" ? e(est) : { giro: ctl.mira.giro, alza: ctl.mira.alza, ...e }); this.pinta(dt * Math.min(n, 6)); return { t: est.t, dib: render.info.render.calls, tri: render.info.render.triangles }; },
  pinta(dt = 0) { ex = NaN; dibuja(dt || 0.016, 1); ui.cuadro(est, est.jug[0], 0.016, estado === "juega"); }, pon(x, z, g, al) { const j = est.jug[0]; j.x = j.xa = x; j.z = j.za = z; j.dist = null; ctl.pon(g, al || 0); vista.reinicia(); }, sinNegro() { neg = negQ = 0; } };
caja.classList.toggle("sin-llena", !(document.fullscreenEnabled || document.webkitFullscreenEnabled)); new ResizeObserver(() => mide()).observe(caja); document.addEventListener("visibilitychange", () => { if (document.hidden && estado === "juega") accion("pausa"); });
requestAnimationFrame(cuadro); arranca();
