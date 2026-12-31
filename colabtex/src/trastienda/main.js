/* TRASTIENDA · la pantalla. La partida la lleva motor.js; aquí se dibuja, se
   oye y se lee lo que aprietas. Orden de cada cuadro: control → partida →
   mundo → criatura → vista → sonido → salida. */
import * as THREE from "three";
import M from "../../../juegos/trastienda/motor/mapa.js";
import Motor from "../../../juegos/trastienda/motor/motor.js";
import { calcula } from "./luz.js";
import * as Mat from "./materiales.js";
import * as Mundo from "./mundo.js";
import * as Pozas from "./piscinas-juego.js";
import Red from "../../../juegos/trastienda/motor/red.js";
import robot from "../../../juegos/trastienda/motor/robot.js";
import * as Criatura from "./criatura.js";
import * as Compas from "./companeros.js";
import * as EnLinea from "./enlinea.js";
import * as Vista from "./vista.js";
import * as Cuerpo from "./cuerpo.js";
import * as Cercania from "./cercania.js";
import { hoja, lista as letraLista } from "./hojas.js";
import * as Salida from "./salida.js";
import * as Control from "./control.js";
import * as Interfaz from "./interfaz.js";
import * as Sonido from "./sonido.js";
import { candado } from "../juegos/candado.js";
import * as Voz from "./voz.js";
import * as Marcas from "./marcas.js";
import * as Llama from "./fuego.js";
import Hotel from "../../../juegos/trastienda/motor/hotel.js";
import * as Libreta from "./libreta.js";
import { AVISOS as AH, PISTAS as PH } from "./textos-hotel.js";
import * as Fondo from "./fondo/partida.js";
import * as Nieve from "./nieve/partida.js";
import * as Cumbre from "./nieve/mundo.js";
import { esNota, FRASES, llamada, NIVELES, ORDEN, TOTAL, porque as porQue } from "./textos.js";

const K_AJ = "jg.trastienda.ajustes", par = new URLSearchParams(location.search), caja = document.getElementById("trastienda"), lienzo = document.getElementById("lienzo");
const ajustes = { sensibilidad: 1, calidad: "auto", tranquilo: false, destellos: true, movimiento: true, sustos: true, subtitulos: false, invertir: false, micro: "abierto", voces: 1 };
try { Object.assign(ajustes, JSON.parse(localStorage.getItem(K_AJ) || "{}")); } catch (_) { /* sin guardado */ }
if (matchMedia("(prefers-reduced-motion: reduce)").matches && !localStorage.getItem(K_AJ)) { ajustes.movimiento = false; ajustes.destellos = false; }
const sello = (document.currentScript && document.currentScript.src || (document.querySelector("script[src*='trastienda.js']") || {}).src || "").split("?")[1] || "";
let estado = "carga", est = null, mundo = null, luz = null, cuenta = 0, T = 0, acum = 0, antes = 0, calidad = "alta", cargando = null, lento = [], alarmado = 0, neg = 1, negQ = 1, ex = 3;
let mios = { b: 0, r: 0, v: 0 }, red = null, bots = [], grupo = null, compas = null, nombres = ["Tú"], envio = 0, leer = null, porque = "", ordenVista = false, nivel = 1, dichos = {}, sinFusible = [], avance = { k: "", t: 0 }; const marcas = Marcas.crea(); const cuerpo = Cuerpo.crea(); // grupo: null | "robot" | "linea"
const Ni = () => NIVELES[nivel], una = (q, n) => (dichos[q] = (dichos[q] || 0) + 1) <= n; // `una`: los avisos que enseñan se dan pocas veces por partida
const yo = () => est.jug[est.yo], varios = () => est.varios, quien = k => nombres[k] || "Tu compañero";
// Por qué ojos miras: los tuyos, o los de quien siga adentro si tú ya no.
function ojos() { const j = yo(); if (!varios() || (j.vivo && !j.fuera) || est.fin) return est.yo; const k = est.jug.findIndex(p => p.vivo && !p.fuera); return k < 0 ? est.yo : k; }

const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: "high-performance", stencil: false });
render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap; render.toneMapping = THREE.NoToneMapping; render.outputColorSpace = THREE.LinearSRGBColorSpace; render.info.autoReset = false;
const escena = new THREE.Scene(); escena.background = new THREE.Color(0x000000);
const camara = new THREE.PerspectiveCamera(68, 16 / 9, 0.03, 75);
const ctx = {
  THREE, render, escena, camara, caja, lienzo, ajustes, alto: 700, tactil: matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches || par.has("dedos"),
  get calidad() { return calidad; }, url: p => p + (sello ? "?" + sello : ""), estado: () => estado, accion, prueba: par.has("prueba"),
};
const mat = Mat.crea(ctx), sal = Salida.crea(ctx), ctl = Control.crea(ctx), son = Sonido.crea(ctx);
ctx.mando = () => ctl.conMando(); ctx.toque = () => { son.despierta(); voz.toque(); };
const ui = Interfaz.crea(ctx), linea = EnLinea.crea(ctx, { empieza(c) { grupo = "linea"; confLinea = c; }, reempieza, baja: n => baja(n), espera(t) { ui.turno(t); }, falla }); let confLinea = null;
const voz = Voz.crea(ctx, { senal: linea.senal, conf: () => confLinea, est: () => est, ojos, ui, alMicro: (activa, abierto) => ctl.micro(activa, abierto) }); voz.camara(camara); let piezas, criatura, vista; const sec = [1, 1, 1, 1], U = mat.U; ctx.sub = (t, l) => ui.sub(t, l); ctx.sec = sec; ctx.cuerpo = cuerpo.c; ctx.hoja = n => hoja(n, ctx.mapa); ctx.negro = U.uNegro.value; ctx.parpa = 1; ctx.lugar = Cercania.crea(ctx, U); ctx.coleccion = () => marcas.notas(); ctx.nivel = () => nivel; ctx.caraAve = v => mundo.cara(v); ctx.huesos = () => nivel === 4 && criatura && criatura.H.pecho; ctx.nombreDe = k => quien(k);
const misHojas = () => [ORDEN, ...yo().notas], portada = () => ui.portada(marcas.linea(nivel || 1), marcas.notas().length, marcas.salio, grupo !== "linea" ? marcas.hasta() : confLinea.yo === confLinea.anfitrion ? marcas.hasta() : 0, grupo === "linea" ? nivel : 0);

function calidades(c) { calidad = c; const p = c === "alta" ? 1.5 : c === "media" ? 1.15 : 0.85, dpr = +par.get("dpr") || Math.min(devicePixelRatio || 1, p); render.setPixelRatio(dpr); if (vista) { const t = c === "alta" ? 1536 : c === "media" ? 1024 : 512; if (vista.foco.shadow.mapSize.x !== t) { vista.foco.shadow.mapSize.set(t, t); if (vista.foco.shadow.map) { vista.foco.shadow.map.dispose(); vista.foco.shadow.map = null; } } } mide(true); }
function mide(f) { const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; render.setSize(w, h, false); const s = render.getDrawingBufferSize(new THREE.Vector2()); ctx.alto = s.y; camara.aspect = w / h; camara.updateProjectionMatrix(); sal.mide(s.x, s.y, calidad); void f; }

async function prepara(semilla, nv = nivel) { // un lugar nuevo, con su luz. `nv`: 0 la antesala, 1 oficinas, 2 túneles, 3 piscinas, 4 hotel, 5 fiesta, 6 hospital, 7 la cumbre, 8 supermercado
  const turno = ++cuenta, D = NIVELES[nv].carga; nivel = nv; ui.nivel(nv); ui.carga(0.12, D[0]); await espera();
  const bicho = criatura.pon(nv || 1), mas = nv === 7 ? Cumbre.baja(ctx) : nv > 3 ? altas(nv) : null, m = nv ? M.genera(semilla, nv) : M.sala(semilla); ui.carga(0.2, D[1]); await espera();
  const l = nv === 7 ? Cumbre.luzPareja() : await calcula(m, p => { if (turno === cuenta) ui.carga(0.2 + p * 0.6, D[1]); }); await bicho;
  if (turno !== cuenta) { l.suelta(); return false; } await criatura.pon(nv || 1); const mo = await mas;
  if (mundo) { mundo.suelta(); mundo = null; } luz = l; ctx.mapa = m; ui.carga(0.84, D[2]); await letraLista(); await espera(); if (turno !== cuenta) return false;
  camara.far = nv === 7 ? 1500 : 75; camara.updateProjectionMatrix(); // afuera se ve hasta la cordillera
  U.uCielo.value = 0; mundo = nv === 7 ? Cumbre.crea(ctx, m, l, mat, mo) : Mundo.crea(ctx, m, l, mat, piezas); empieza(semilla);
  // Compilar todo antes de jugar: linterna prendida y el Inquilino a la vista.
  ctx.muestraInq = true; const j = yo(); j.linterna = 1; est.inq.x = j.x; est.inq.z = j.z - 3; for (let i = 0; i < 3; i++) { dibuja(0.05, 0); await espera(); } delete ctx.muestraInq; empieza(semilla);
  ui.carga(1); return true;
}
// Los muebles del hotel y de la fiesta pesan lo suyo: se bajan recién cuando se elige uno de esos niveles.
const subidas = {}, altas = nv => { const a = nv > 5 ? "piezas_fondo" : "piezas_alto"; return subidas[a] || (subidas[a] = Mundo.bajaPiezas(ctx, piezas, a).catch(e => { delete subidas[a]; throw e; })); };
// Quién juega, para el letrero de la fiesta. En solitario lo deja anotado el salón (juegos-main.js).
ctx.minombre = () => { if (grupo === "linea" && confLinea) return (confLinea.jugadores[confLinea.yo] || {}).nombre || ""; try { return sessionStorage.getItem("jg.nombre") || sessionStorage.getItem("jg.invitado.nombre") || ""; } catch (_) { return ""; } };
const espera = () => new Promise(r => setTimeout(r, 0));
function empieza(s) {
  const c = confLinea, mira = grupo === "linea" && c.mira, n = grupo === "linea" ? c.jugadores.length + (mira ? 1 : 0) : // quien mira es uno más que ya no está
    grupo === "robot" ? 2 : 1; red = null; bots = []; envio = 0;
  est = Motor.crea(s, { mapa: ctx.mapa, tranquilo: ajustes.tranquilo && grupo !== "linea", evita: grupo === "linea" ? "" : marcas.sucesos(), n, yo: mira ? n - 1 : grupo === "linea" ? c.yo : 0, anfitrion: grupo === "linea" ? c.anfitrion : 0, hasta: marcas.hasta() }); if (mira) Object.assign(est.jug[n - 1], { vivo: false, ido: true }); mios = { b: 0, r: 0, v: 0 }; nombres = grupo === "linea" ? c.jugadores.map(j => j.nombre) : ["Tú", "Tomás"];
  if (grupo === "linea") { red = Red(est, 1 + Math.random() * 1e6 | 0, c.sala.slice(-6) + nivel); linea.une(red, est); } else if (grupo === "robot") bots[1] = nivel === 7 ? Nieve.compañero(est, 1, 0.75, 0) : nivel > 5 ? Fondo.compañero(est, 1, 0.75, 0) : robot(est, 1, 0.75, true, 0);
  compas.arma(est); cuerpo.reinicia(); ctx.lugar.reinicia(); leer = null; porque = ""; sinFusible = []; dichos = {}; avance = { k: "", t: 0 }; vista.traje(Compas.COLORES[grupo === "linea" ? est.yo % 4 : 1]); const j = yo(); ctl.pon(j.giro, 0); vista.reinicia(); acum = 0; sec.fill(1); deFondo.visto = {}; est.usada = false; son.nivel(nivel || 1); son.partida(ctx.mapa, est.yo); ui.grupo(grupo); ui.nivel(nivel);
}

async function arranca() {
  try {
    ui.carga(0.03, "Buscando la puerta"); calidades(ajustes.calidad === "auto" ? (ctx.tactil ? "baja" : "alta") : ajustes.calidad); if (par.get("c")) calidades(par.get("c"));
    [piezas] = await Promise.all([Mundo.bajaPiezas(ctx), mat.listo, son.listo]); criatura = await Criatura.crea(ctx, mat, piezas); vista = await Vista.crea(ctx, mat, piezas); compas = await Compas.crea(ctx, mat, piezas); calidades(calidad);
    if (linea.activa) { ui.carga(0.1, "Esperando a la sala"); await linea.lista; }
    cargando = prepara(confLinea ? confLinea.semilla : +par.get("semilla") || (Math.random() * 1e9 | 0), confLinea ? confLinea.nivel : par.has("nivel") ? +par.get("nivel") : comienzo()); await cargando; estado = "portada"; negQ = 0; portada(); ui.ve("portada"); if (grupo === "linea") { voz.lista(); alDia(); }
  } catch (e) { console.error(e); ui.carga(0.5, "No se pudo abrir: falló la descarga, o este navegador no permite gráficos 3D."); otraVez = () => location.reload(); ui.reintenta(true); }
}

let otraVez = null; // qué hace «Probar de nuevo» cuando una carga falla
// Por dónde se parte: quien no ha salido nunca, directo a las oficinas; después, por la antesala.
const comienzo = () => (marcas.hasta() > 1 ? 0 : 1);
/* A otro lugar sin pasar por la portada (de la antesala a un nivel, o a jugar de nuevo). El ratón sigue capturado. `sigue`: entrar apenas esté. */
async function viaja(semilla, nv, sigue) {
  son.calla(true); if (sigue) son.despierta(); estado = "nueva"; negQ = 1; ui.meta(""); ui.aviso(""); ui.destino(NIVELES[nv].nombre); ui.nivel(nv); ui.carga(0.05, ""); ui.ve("portada");
  let v; const turno = cuenta + 1; try { v = await (cargando = prepara(semilla, nv)); } catch (e) { // se cortó internet a medio camino: antes quedaba la barra quieta para siempre
    if (turno !== cuenta) return; console.error(e); ui.carga(0.5, "Se cortó la descarga. Revisa tu conexión."); ctl.deja(); otraVez = () => viaja(semilla, nv, sigue); ui.reintenta(true); return;
  }
  if (!v) return; ui.destino("");
  if (sigue) entra(); else { estado = "portada"; negQ = 0; portada(); ui.ve("portada"); } alDia();
}
const alDia = () => { if (grupo === "linea" && nivel === 0 && linea.elegido()) baja(linea.elegido()); };
const azarSem = () => Math.random() * 1e9 | 0;
// Se abrió una puerta de la antesala: se funde a negro y se baja. En la sala lo dicen todos a la vez, cuando el registro lo confirma.
let bajando = 0;
function baja(n) {
  if (bajando || !est || !est.sala || estado === "carga" || estado === "nueva") return; // si carga, lo mira `alDia` al terminar
  bajando = 1; const jugaba = estado === "juega" || estado === "pausa"; est.elige = n; negQ = 1;
  if (jugaba && grupo === "linea" && Motor.quienAbre(est) !== est.yo) ui.aviso(`${quien(Motor.quienAbre(est))} ${Ni().pistas.abierta} ${NIVELES[n].nombre.toLowerCase()}.`, 3);
  setTimeout(() => { bajando = 0; viaja(grupo === "linea" ? confLinea.semilla : azarSem(), n, jugaba); }, jugaba ? 900 : 0);
}
// La sala partió de nuevo (el anfitrión apretó «Volver a jugar»): los mismos, otra partida, sin salir de aquí.
async function reempieza(c) {
  const dentro = estado !== "portada" && estado !== "carga"; try { await cargando; } catch (_) { /* se prepara otra */ }
  confLinea = c; grupo = "linea"; clearTimeout(relevo); voz.muda(); viaja(c.semilla, c.nivel, dentro);
}
function falla(que) { clearTimeout(sinRespuesta); ui.ocupa(false); if (que === "nivel") { if (est) est.elige = 0; negQ = 0; ui.aviso("No se pudo abrir la puerta. Prueba otra vez.", 4); } else ui.turno("No se pudo partir de nuevo. Prueba otra vez."); }
let relevo = 0, sinRespuesta = 0;
// Lo que se le pide a la sala (abrir una puerta, partir de nuevo) puede no contestarse nunca si se cayó internet: a los 15 s se devuelve el control.
const plazo = (que, sigue) => { clearTimeout(sinRespuesta); sinRespuesta = setTimeout(() => { if (sigue()) falla(que); }, 15000); };
const lugarDe = n => NIVELES[n].nombre.toLowerCase();
ctx.puerta = i => { // lo que se lee al mirar una puerta de la antesala
  const P = Ni().pistas, n = i + 1, k = Motor.quienAbre(est); if (n > Motor.hastaDe(est)) return `${P.falta} ${lugarDe(Motor.hastaDe(est))}`.replace(" de el ", " del ");
  return k === est.yo ? `Mantén para ${n > 3 ? "subir" : "bajar"} a ${lugarDe(n)}`.replace(" a el ", " al ") : `${P.ajeno} ${quien(k)}`;
};
function accion(a, d) {
  const j = est && yo();
  if (a === "reintenta") { const f = otraVez; otraVez = null; ui.reintenta(false); if (f) f(); return; }
  if (a === "solo" || a === "juntos") { const g = grupo === "linea" ? grupo : a === "juntos" ? "robot" : null; if (estado === "carga" || estado === "nueva") return; if (g !== grupo) { grupo = g; if (est) empieza(est.semilla); } if (g !== "linea" && (est.usada || est.fin)) { viaja(azarSem(), comienzo(), true); return; } a = "juega"; }
  if (a === "juega") {
    if (grupo === "linea" && est.usada) return; if (estado === "carga" || estado === "nueva") return; son.despierta(); if (!est.usada && !est.fin) { if (grupo !== "linea" && nivel === 1 && !ordenVista && !marcas.sabe()) { ordenVista = true; ui.notas([ORDEN], ORDEN, "entra"); return; } entra(); } }
  else if (a === "otra" || a === "puertas") { // desde el final: el mismo nivel de nuevo, o volver a elegir
    if (estado !== "fin") return; if (grupo !== "linea") { viaja(azarSem(), a === "otra" ? nivel : 0, true); return; }
    son.despierta(); ui.ocupa(true); ui.turno("Preparando la partida…"); linea.otra(a === "otra" ? nivel : 0); plazo("otra", () => estado === "fin");
  }
  else if (a === "sale") linea.sale();
  else if (a === "adentro") { if (estado === "portada" && !est.usada) entra(); }
  else if (a === "pausa") { if (estado !== "juega") return; estado = "pausa"; ctl.deja(); son.calla(true); ui.pausa(misHojas(), pista(), est); }
  else if (a === "sigue") { if (estado !== "pausa") return; if (ui.actual() === "hoja" && d !== undefined) vista.gesto("guarda", 0, 0, 0, 0.45, mundo.hojaMalla(d, true)); estado = "juega"; ui.ve(null); ctl.toma(); son.calla(false); }
  else if (a === "notas") { if (estado !== "juega") return; estado = "pausa"; ctl.deja(); son.calla(true); if (est.hotel && est.hotel.pis[0]) ui.libreta(est, misHojas()); else ui.notas(misHojas(), null); }
  else if (a === "llena") { const d = document, f = d.fullscreenElement || d.webkitFullscreenElement; try { const r = f ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen).call(d.documentElement); if (r && r.catch) r.catch(() => {}); } catch (_) { /* no se puede aquí */ } }
  else if (a === "voz") voz.alterna();
  else if (a === "micro") voz.aprieta(d);
  else if (a === "ctrl") { if (una("ctrl", 2)) ui.aviso("Para agacharte usa la C. Ctrl con otra tecla puede cerrar la pestaña.", 4); }
  else if (a === "mudo") { if (window.VolumenJuego) { VolumenJuego.silenciar(!VolumenJuego.silenciado()); ui.aviso(VolumenJuego.silenciado() ? "Sin sonido (M)" : "Con sonido (M)", 1.6); } }
  else if (a === "portada") { if (grupo === "linea") { estado = "portada"; est.usada = false; son.calla(true); ui.ve("portada"); return; } estado = "portada"; est.usada = true; son.calla(false); negQ = 0; portada(); ui.ve("portada"); }
  else if (a === "ajuste") { Object.assign(ajustes, d); try { localStorage.setItem(K_AJ, JSON.stringify(ajustes)); } catch (_) { /* sin guardado */ } if (d.calidad) calidades(d.calidad === "auto" ? (ctx.tactil ? "baja" : "alta") : d.calidad); if (d.micro) voz.ajusta(); if ("tranquilo" in d && est) est.op.tranquilo = d.tranquilo; }
}
function entra() { estado = "juega"; est.usada = true; neg = 1; negQ = 0; ui.ve(null); ctl.toma(); son.calla(false); if (nivel) marcas.entro(est.suc.join("+")); const j = yo(); ctl.pon(j.giro, nivel ? -0.5 : 0); ui.aviso(grupo === "linea" && nivel === 1 ? "Nora no volvió de su turno. Búsquenla: hay un papel en el piso." : Ni().entrada ? Ni().entrada : ctx.tactil ? "Hay un papel en el piso. Tómalo con el botón de la mano." : "Hay un papel en el piso. Léelo con E.", 6); }
const logro = () => (est.hotel ? Hotel.cuantas(est) : est.fue ? Math.round(est.fue.mejor * 100) : cuantos()); // lo que se cuenta al final
const cuantos = () => (Ni().hechos ? Ni().hechos(est) : est.tab[0] + est.tab[1] + est.tab[2]), deTotal = () => Ni().de || Ni().total || 3;
// Lo que los niveles 6 y 8 (fondo/partida.js) necesitan de aquí para avisar.
const deFondo = { una, visto: {}, get ojos() { return ojos(); }, get mundo() { return mundo; }, get criatura() { return criatura; }, get sustos() { return ajustes.sustos; }, get lanza() { return `Lánzala con ${ctx.tactil ? "su botón" : ctx.mando() ? "X" : "G"}: ${Ni().avisos.lata[1]}.`; }, aviso: (t, s) => ui.aviso(t, s), quien, sacude: v => vista.sacude(v), pista: () => pista(), apaga: Fondo.apaga, vuelve: g => { neg = 1; negQ = 0; ctl.pon(g, 0); vista.reinicia(); } };
function pista() { // una sola frase: lo que falta hacer ahora
  if (nivel === 3) return Pozas.pista(est);
  if (!nivel) { const k = Motor.quienAbre(est); return k === est.yo ? Ni().pistas.abre : `${quien(k)} ${Ni().pistas.espera}`; }
  if (est.fila) { const P = Ni().pistas, f = est.fila, j = yo(); return !(est.llevan > 0) ? P.careta : f.modo === "sale" ? P.puerta : j.fila >= 0 ? P.dentro : j.filaD < 9 ? P.hueco : P.fila; }
  if (est.fue) return Llama.pista(est, Ni().pistas, quien);
  if (est.hotel) return pistaHotel();
  if (Ni().pista) return Ni().pista(est);
  const n = cuantos(), P = Ni().pistas, f = [0, 1, 2].some(i => sinFusible[i] && !est.fus[i] && !est.tab[i]);
  if (n === 3) return P.todo;
  if (est.llevan > 0 && est.fus.some((v, i) => !v && !est.tab[i])) return P.llevas;
  if (f) return P.falta;
  return n ? `${Ni().hizo} ${n} de 3 ${Ni().cosa[1]}. ${P.sigue}` : P.inicio;
}
// En el hotel: la siguiente huella del rastro, o qué hacer con el retrato que llevas.
const apellido = i => est.mapa.hotel.cuadros[i].ap;
function pistaHotel() {
  const h = est.hotel, p = h.pis, L = k => Libreta.lugar(est.mapa, k), llevo = yo().cua; if (h.libre) return PH.libre; if (!p[0]) return PH.libro; if (llevo >= 0) return PH.lleva(apellido(llevo));
  if (Hotel.cuantas(est) > 3) return PH.sabes; if (!p[3]) return PH.ropero(L(3)[0]); if (!p[1]) return PH.maleta(...L(1)); if (!p[2]) return PH.maleta(...L(2)); return p[4] ? PH.sabes : PH.el;
}
function rumbo(dt) { // siempre a la vista hasta el primer tablero; después vuelve si pasa un minuto sin avanzar
  const j = yo(), n = cuantos(), k = [Ni().avance ? Ni().avance(est) : n, est.llevan, est.fus.join(""), est.caj.join(""), j.notas.length, est.fue ? Llama.clave(est) : "", est.hotel ? est.hotel.pis.join("") + j.cua + est.hotel.libre : ""].join(), H = est.hotel; if (k !== avance.k) avance = { k, t: 0 }; else avance.t += dt;
  const libre = j.vivo && !j.fuera && !j.preso && !(j.caido > 0) && est.inq.est !== "persigue", ve = est.fila ? est.t > 7 && !(yo().fila >= 0 && est.fila.t > 12) : est.fue ? Llama.recuerda(est, avance.t) : H ? !H.pis[0] ? est.t > 7 : avance.t < 9 && avance.t > 1.5 || avance.t % 60 > 45 : nivel === 3 && est.nada ? true : n === 0 ? est.t > (nivel ? 7 : 4) : avance.t > 60 && avance.t % 60 < 15; ui.meta(libre && ve ? pista() : ""); if (nivel === 3 && libre) { const b = Pozas.borde(est, j); if (b && una("honda", 2)) ui.aviso(b, 6); }
}

function sucesos() { // lo que pasó en este paso
  const A = Ni().avisos, ag = mundo.agua;
  for (const e of est.ev.slice()) try { suceso(e, A, ag); } catch (x) { queja(x); }
}
function suceso(e, A, ag) {
  do { // `continue`: ese suceso ya se contó
    // En las piscinas todo lo que toca el agua hace un anillo; los de él, aunque no se le vea, lo delatan.
    if (ag) { const q = e[0]; if (q === "pie" && Motor.cuantaAgua(est, e[3], e[4]) > 0.02) { const m = e[2]; ag.onda(e[3], e[4], m === 3 ? 1.1 : m === 1 ? 0.25 : 0.6); } else if (q === "pisa" || q === "demas") ag.onda(e[1], e[2], q === "pisa" && e[4] ? 1 : 0.5); else if (q === "cae") ag.onda(e[1], e[3], 1.4); else if (q === "debajo") { const p = est.jug[e[1]]; ag.onda(p.x, p.z, 0.3); } }
    if (e[0] === "pisa" || e[0] === "demas") ctx.pisada = ctx.lugar.paso(est.inq, est.jug[ojos()]); // antes que el sonido, que la usa
    son.evento(e, est); if (nivel === 3 && e[0] === "oyo" && e[3] < 14 && yo().hasta > 0.02 && yo().dentro < 0 && una("siente", 3)) ui.aviso(A.siente, 3);
    if ((nivel === 7 ? Nieve : Fondo).suceso(e, est, A, deFondo)) continue;
    if (e[0] === "pisa" || e[0] === "demas") { if (ctx.pisada) vista.pisa(ctx.pisada); continue; }
    if (e[0] === "toca" || e[0] === "golpea") { const i = e[0] === "toca" ? est.jug[e[1]].dentro : e[1]; if (i >= 0 && i !== est.jug[ojos()].dentro) mundo.tiembla(i, 1); }
    if (e[0] === "sacude" && est.jug[ojos()].dentro === e[1]) { vista.sacude(0.7); if (una("sacude", 3)) ui.aviso(A.sacude, 2); }
    const deK = e[0] === "rescata" ? e[2] : e[1], mio = deK === est.yo;
    if (est.fue) { const a = Llama.avisa(e, est, A, quien, una, ctx.tactil ? "el botón de la linterna" : ctx.mando() ? "Y" : "F"); if (a) ui.aviso(...a); if (e[0] === "farol" && e[1] === "caldera") { vista.sacude(0.5); if (est.fue.w === est.yo) mios.b = 3; } }
    if ((e[0] === "corte" || nivel === 3 && e[0] === "registra") && mio || e[0] === "sopla" && yo().fila >= 0 || e[0] === "hace" && mio && (e[2] === "cierra" || e[2] === "cortina")) mios.b = Math.min(3, mios.b + (e[2] === "cortina" && mios.b ? 2 : 1)); else if (e[0] === "muestra" && mio && e[3]) mios.b = 3; // «Corte general»: en el súper son dos cortinas, y en el hotel, un retrato
    else if (e[0] === "rescata" && e[1] === est.yo) mios.r++; else if (e[0] === "atrapa" && mio) mios.v++;
    if (nivel === 3) { const a = Pozas.aviso(est, e, mio, varios() && !mio ? quien(e[1]) : ""); if (a) { if (!a[2] || una(a[2], a[3])) ui.aviso(a[0], a[1]); if (e[0] === "reja" || e[0] === "rebalsa") vista.sacude(0.25); continue; } }
    if (varios()) switch (e[0]) { // lo de los demás se cuenta; lo tuyo sigue abajo
      case "atrapa": if (!mio) { ui.aviso(`Atrapó a ${quien(e[1])}.`, 4); continue; } break;
      case "orden": if (!mio) continue; break;
      case "preso": if (mio) { neg = 1; negQ = 0; ctl.pon(yo().giro, 0); vista.reinicia(); ui.aviso(porque + (nivel === 3 ? " Te dejó arriba de una silla: golpéala para que te encuentren." : nivel === 5 ? " Te dejó bajo una mesa: golpéala para que te encuentren." : " Te encerró: golpea la puerta para que te encuentren."), 8); } else ui.aviso(`${quien(e[1])} ${A.preso}`, 7); continue;
      case "rescata": if (mio) { ctl.pon(yo().giro, 0); vista.reinicia(); ui.aviso(`${quien(e[1])} te sacó.`, 5); } else ui.aviso(e[1] === est.yo ? `Sacaste a ${quien(e[2])}.` : `${quien(e[1])} sacó a ${quien(e[2])}.`, 4); continue;
      case "muere": if (!est.jug.some(p => p.vivo && !p.fuera)) continue; if (mio) { neg = 1; negQ = 0; vista.reinicia(); } ui.aviso(mio ? porque + " No despertaste: ahora miras por los ojos de los demás." : `${quien(e[1])} no despertó.`, 7); linea.hecho(mio && "muere", mios); continue;
      case "escapa": if (mio) { marcas.paso(nivel); linea.hecho("sale", mios); } if (!est.jug.some(p => p.vivo && !p.fuera)) continue; if (mio) { neg = 1; negQ = 0; vista.reinicia(); } ui.aviso(mio ? "Saliste. Quedan otros adentro." : `${quien(e[1])} salió.`, 6); continue;
      case "pista": if (!mio) { ui.aviso(`${quien(e[1])} ${AH.otro}`, 5); if (e[2]) ui.dice("", Libreta.dice(ctx.mapa, e[2]), 6); continue; } break;
      case "descuelga": if (!mio) { ui.aviso(`${quien(e[1])} ${AH.otroDescuelga} ${apellido(e[2])}.`, 3); continue; } break;
      case "muestra": if (!mio && !e[3]) { vista.sacude(0.4); ui.aviso(AH.otroNo(quien(e[1]), apellido(e[2])), 5); continue; } break;
      case "llama": mundo.hotel.timbre(); if (!mio) continue; break;
      case "corte": if (est.hotel) break; if (!mio) { apaga[e[2]] = 0.0001; vista.sacude(0.3); const n = est.tab.reduce((a, b) => a + b); ui.aviso(n === 3 ? A.corte3 : `${quien(e[1])} ${A.otro}.`, 5); continue; } break;
      case "ve": if (!mio) continue; break;
      case "fusible": if (!mio) { ui.aviso(`${quien(e[1])} ${A.puso}.`, 3); continue; } break;
      case "registra": if (!mio) { if (e[3] === "fusible") ui.aviso(`${quien(e[1])} ${A.hallaron}.`, 3); else if (e[3] && est.jug[e[1]].da === est.yo) ui.aviso(e[3] === "pila" ? `${quien(e[1])} te pasó una pila.` : `${quien(e[1])} te pasó ${A.paso}.`, 3); continue; } break;
      case "nota": case "pila": case "sinpila": case "ocupado": case "lejos": case "cinta": case "despierta": case "lata": case "llenas": case "sinlata": case "falta": case "adentro": case "afuera": case "deslumbra": if (!mio) continue; break;
    }
    switch (e[0]) {
      case "nota": { const o = ctx.mapa.sueltos[e[3]]; vista.gesto("hoja", o.x, 0.02 + (ctx.mapa.alto ? ctx.mapa.alto(o.x, o.z) : 0), o.z, 0.95, mundo.hojaMalla(e[2], true), Math.atan2(Math.sin(o.g), Math.cos(o.g))); if (grupo !== "linea") marcas.leyo(e[2]); if (grupo === "linea") { ui.aviso((e[2] > 99 ? "Guardaste un plano. Míralo con " : "Guardaste una nota. Léela con ") + (ctx.tactil ? "el botón de notas." : "Tab."), 4); break; } leer = { n: e[2], t: 0.8 }; break; }
      case "lata": { const o = ctx.mapa.sueltos[e[2]]; vista.gesto("lata", o.x, 0.04, o.z, 0.5); if (yo().latas === 1) ui.aviso(`${A.lata[0]}. Lánzala con ${ctx.tactil ? "su botón" : ctx.mando() ? "X" : "G"}: ${A.lata[1]}.`, 5); break; }
      case "llenas": ui.aviso(A.llenas, 2); break;
      case "sinlata": ui.aviso(A.sin, 1.6); break;
      case "falta": sinFusible[e[2]] = 1; ui.aviso(A.falta, 4.5); break;
      case "fusible": ui.aviso(A.puesto, 3); break;
      case "registra": if (e[3] === "pista") break; ui.aviso(e[3] === "fusible" ? A.hallo : e[3] === "pila" ? "Una pila para la linterna." : e[3] === "lata" ? A.hay : A.nada, e[3] ? 3.5 : 1.6); break;
      case "adentro": ctl.pon(yo().giro, 0); if (e[3] === 2) ui.aviso(A.repite, 4); else if (A.adentro && una("adentro", 1)) ui.aviso(A.adentro, 5); break;
      case "afuera": ctl.pon(vista.s.giroSale === undefined ? yo().giro : vista.s.giroSale, ctl.mira.alza * 0.5); break;
      case "deslumbra": ui.aviso("Lo encandilaste. ¡Corre!", 2); break;
      case "puerta": if (e[3] === est.yo) { const p = ctx.mapa.puertas[e[1]]; vista.gesto("puerta", p.x, 1.05, p.z, 0.42); } break;
      case "pila": { const o = ctx.mapa.sueltos[e[2]]; vista.gesto("pila", o.x, 0.03, o.z, 0.5); ui.aviso("Pila nueva en la linterna.", 2.5); break; }
      case "sinpila": ui.aviso("La linterna se agotó. Busca pilas.", 4); break;
      // El hotel: lo que se averigua queda en la libreta (libreta.js)
      case "pista": { const t = AH.anotaTecla[ctx.tactil ? 1 : 0]; ui.aviso(`${AH.pista[e[2]]} ${AH.anota} (${t}).`, 5.5); ui.dice("", Libreta.dice(ctx.mapa, e[2]), 7); if (!e[2] && grupo !== "linea") leer = { n: "libreta", t: 0.7 }; break; }
      case "descuelga": { const o = ctx.mapa.hotel.cuadros[e[2]]; vista.gesto("toma", o.x, 1.5, o.z, 0.5); ui.aviso(e[3] >= 0 ? `${AH.descuelga} ${apellido(e[2])}. ${AH.cambia} ${apellido(e[3])}.` : `${AH.descuelga} ${apellido(e[2])}.${una("lleva", 2) ? " " + AH.lleva : ""}`, 4); break; }
      case "muestra": if (e[3]) ui.aviso(AH.si, 7); else { alarmado = 1; if (ajustes.sustos) vista.sacude(1); ui.aviso(AH.no(apellido(e[2])), 5); } break;
      case "llama": mundo.hotel.timbre(); if (mio && una("llama", 3)) ui.aviso(AH.timbre, 3); break;
      case "corte": if (est.hotel) { vista.sacude(0.2); if (!est.hotel.libre) setTimeout(() => { if (est && est.hotel && estado !== "fin") ui.aviso(cuantos() > 1 ? AH.reloj2 : AH.reloj, 5); }, 5600); break; } { apaga[e[2]] = 0.0001; vista.sacude(0.7); const n = est.tab.reduce((a, b) => a + b); ui.aviso(n === 3 ? A.corte3 : n === 1 ? A.corte1 : A.corte2, 5); break; }
      case "ve": alarmado = 1; if (nivel === 4) ui.aviso(A.campanilla, 1.8); else if (nivel === 5) ui.aviso(A.corre, 2); if (ajustes.sustos) vista.sacude(0.8); break;
      case "portazo": vista.sacude(0.4); break;
      // El hotel y la fiesta: lo que hay que aprender se dice las primeras veces
      case "campanadas": if (una("hora", 3)) ui.aviso(A.hora, 3); break;
      case "visto": if (nivel > 3 && Motor.seVen(est, yo().x, yo().z, e[1], e[2]) && una("visto", 2)) ui.aviso(A.visto, 4); break;
      case "cede": if (Motor.seVen(est, yo().x, yo().z, e[1], e[2]) && una("cede", 3)) ui.aviso(A.cede, 4); break;
      case "infla": if (e[3] === 3 && una("infla", 3)) ui.aviso(A.infla, 2.5); break;
      case "aburrido": if (una("aburrido", 3)) ui.aviso(A.aburrido, 4); break;
      // La fiesta: la fila de invitados
      case "espera": if (una("espera", 3) && yo().filaD < 12) ui.aviso(A.espera, 5); break;
      case "marcha": if (yo().fila >= 0) { ui.aviso(A.marcha, 5); if (yo().linterna) una("luz", 1) && ui.aviso(A.sospecha.luz, 5); } break;
      case "para": if (yo().fila >= 0 && una(e[1] ? "agacha" : "para", 4)) ui.aviso(e[1] ? A.agacha : A.para, 3); break;
      case "cantan": if (yo().fila >= 0 && una("cantan", 1)) ui.aviso(A.cantan, 4); break;
      case "desfila": if (yo().fila >= 0 && una("desfila", 2)) ui.aviso(A.desfila, 4); break;
      case "revienta": mundo.fila.revienta(e[1], e[2], e[3]); if (yo().fila >= 0) { if (ajustes.sustos) vista.sacude(0.5); if (una("revienta", 2)) ui.aviso(A.revienta, 4); } break;
      case "sospecha": if (mio && est.fila.modo !== "espera" && una("s" + e[2], 5)) ui.aviso(A.sospecha[e[2]], 2.5); break;
      case "senala": if (mio) ui.aviso(A.senala, 4); break;
      case "deshace": if (e[1] < 0 && (yo().sin || 0) < 40) ui.aviso(A.deshace, 5); break;
      case "puertaF": if (e[1] ? yo().fila >= 0 : true) ui.aviso(e[1] ? A.cuenta : A.cierra, 5); break;
      case "salen": if (yo().fila >= 0) ui.aviso(A.salen, 5); break;
      case "sopla": { apaga[e[1]] = 0.0001; if (yo().fila >= 0) vista.sacude(0.3); const n = cuantos(); ui.aviso(n === 3 ? A.corte3 : n === 1 ? A.corte1 : A.corte2, 4); break; }
      case "atrapa": porque = porQue(e[2], nivel); ui.aviso(""); if (ajustes.sustos) vista.sacude(1.4); else negQ = 1; break;
      case "despierta": neg = 1; negQ = 0; ctl.pon(yo().giro, -0.5); vista.reinicia(); ui.aviso(porque + (e[2] === 2 ? " Esta vez te soltó." : " Una vez más y no despiertas."), 7); break;
      case "golpea": if (yo().dentro === e[1]) { vista.sacude(0.6); ui.aviso("Sabe que estás ahí.", 1.6); } break;
      case "desiste": if (e[1] >= 0 ? yo().dentro === e[1] : e[2] === est.yo) ui.aviso(A.desiste, 5); break;
      case "apaga": if (yo().dentro < 0 && Math.hypot(e[1] - yo().x, e[2] - yo().z) < 26 && una("apaga", 4)) ui.aviso(yo().linterna ? est.fue && Motor.Fuego.llama(est, est.yo) ? A.apagaF : A.apaga : A.viene, 4); break;
      case "embobado": if (una("embobado", 2)) ui.aviso(A.embobado, 4); break;
      case "debajo": if (e[1] === est.yo) { if (ajustes.sustos) vista.sacude(0.25); ui.aviso(A.debajo, 4); } break;
      case "dice": ui.dice(quien(e[1]), FRASES[e[2]] || ""); break;
      case "contesta": ui.dice("Nora", llamada(e[2], nivel), 5.5); break;
      case "orden": if (grupo === "robot") nombres[1] = e[2] ? "Tomás, esperando" : "Tomás"; break;
      case "elige": if (mio) { vista.sacude(0.25); if (grupo === "linea") { negQ = 1; const s = est; linea.elige(e[2]); plazo("nivel", () => est === s && !bajando && (estado === "juega" || estado === "pausa")); } else baja(e[2]); } break;
      case "cerrada": ui.aviso(ctx.puerta(e[2]) + ".", 3); break;
      case "ocupado": ui.aviso(A.ocupado || "Ya hay alguien adentro.", 2); break;
      case "lejos": ui.aviso("Acércate a un muro para pegar la cinta.", 2); break;
      case "cinta": if (yo().cintas === 3) ui.aviso("Te quedan 3 cintas.", 2); break;
      case "fin": linea.hecho(yo().fuera ? "sale" : "muere", mios); linea.cierra(); despide(); estado = "fin"; negQ = 1; ctl.deja(); ui.meta(""); ui.aviso(""); setTimeout(() => { if (estado !== "fin") return; const j = yo(), gana = varios() ? j.fuera : e[1] === "sale", n = j.notas.filter(esNota).length; if (grupo === "linea") for (const q of j.notas) marcas.leyo(q); const N = Ni(), m = marcas.termina(grupo || "solo", gana, est.t, logro(), nivel, N);
        ui.fin(gana, [["Tu marca", m], ...(varios() ? [["Salieron", est.jug.map((p, k) => p.fuera ? (grupo === "robot" ? ["Tú", "Tomás"][k] : quien(k)) : "").filter(Boolean).join(", ") || "Nadie"]] : []), ["Tiempo", Marcas.dura(est.t)], ...(N.resumen ? N.resumen(est) : [est.fue ? ["La llama recorrió", Math.round(est.fue.mejor * 100) + " % del camino"] : nivel === 3 ? Pozas.cifra(est) : [N.cosa[1][0].toUpperCase() + N.cosa[1].slice(1), `${logro()} de ${deTotal()}`]]), ...(est.hotel ? [["Retratos equivocados", String(est.hotel.fallos)]] : []), ["Hojas de Nora", `${n} de 7. Ya conoces ${marcas.notas().length} de ${TOTAL}`], ["Veces que te atrapó", String(3 - j.vidas)]], gana ? "" : porque, N, alFinal()); }, e[1] === "sale" ? 2200 : 1400); break;
    }
  } while (false);
}
// Lo último que hiciste (salir, casi siempre) ocurre en el mismo instante en que esto se detiene: se repite un rato, o los demás no se enteran.
function despide() { if (!red) return; const r = red; let n = 0; const id = setInterval(() => { if (red !== r || ++n > 16) clearInterval(id); else linea.envia(r.sale()); }, 250); }
// Qué se ofrece al terminar. En la sala parte el anfitrión; si a los 25 s no lo hizo (cerró, se fue), puede partir cualquiera.
function alFinal() {
  const hay = marcas.hasta() > 1; if (grupo !== "linea") return { puertas: hay, manda: true }; const c = confLinea, manda = !c.mira && c.yo === c.anfitrion;
  clearTimeout(relevo); if (!manda && !c.mira) relevo = setTimeout(() => { if (estado === "fin") ui.decide(); }, 25000);
  return { sala: true, manda, mira: c.mira, puertas: hay, espera: c.mira ? "" : manda ? "Al partir entran todos los que sigan aquí." : `Cuando ${c.jugadores[c.anfitrion].nombre} parta de nuevo, entras también. No tienes que hacer nada.` };
}
let oscuro = 1; const apaga = [0, 0, 0], ruido = t => { const a = Math.sin(t * 12.9898) * 43758.5453; return a - Math.floor(a); };
function electricidad(dt) { // cuánta luz da cada circuito en este instante
  const des = ajustes.destellos; if (!nivel) { const h = Motor.hastaDe(est), o = U.uNegro.value; for (let i = 0; i < 4; i++) { const m = i > 2 ? 0.95 : i * 2 + 2 <= h ? 1 : 0; sec[i] += (m - sec[i]) * Math.min(1, dt * 5); U.uSec.value.setComponent(i, sec[i]); } ctx.parpa = 1; { const tapa = h % 2 === 0 && h < 6 || h === 6 || h === 7, q = ctx.mapa.niveles[h > 5 ? 7 : h]; o.x = q.x; o.y = q.z + 0.7; o.z = 2.5; o.w = tapa ? 1 : 0; } /* los nichos van de a dos por circuito (2 y 3, 4 y 5, 6 y 7): si solo el primero está abierto, al otro lo tapa la mancha de sombra */ U.uInq.value.set(0, 0, 0, 0); return; } if (nivel === 7) { sec.fill(1); U.uSec.value.setScalar(0.12); U.uCielo.value = mundo.dia; ctx.parpa = 1; U.uNegro.value.w = 0; U.uInq.value.set(0, 0, 0, 0); if (estado === "juega" && !est.fin) Nieve.mira(est, dt, Ni().avisos, deFondo); return; } if (nivel > 5) { deAbajo(dt, des); return; } if (nivel > 1 && nivel < 5) { corriente(dt, des); return; } // en la fiesta, como arriba: cada torta apaga su lado
  for (let i = 0; i < 3; i++) { if (est.tab[i]) { apaga[i] += dt; const t = apaga[i] || 9; sec[i] = t > 0.62 ? Math.max(0, sec[i] - dt * 9) : des ? (ruido(Math.floor(t * 22) + i) > 0.45 ? 0.9 : 0.15) : 1 - t / 0.62; } else { sec[i] = 1; apaga[i] = 0; } }
  const k = Math.floor(T * 14), b = ruido(Math.floor(T * 0.7) + 3) > 0.45; const n = est.tab[0] + est.tab[1] + est.tab[2]; let f = nivel === 5 ? 0.9 : des ? (b ? (ruido(k) > 0.35 ? 1 : 0.12) : 0.95) : 0.7; if (n === 3) f = nivel === 5 ? 0.35 : 0; if (est.apagon > 0) { const v = est.apagon > 5.9 || est.apagon < 0.7 ? (des ? (ruido(Math.floor(T * 24) + 9) > 0.5 ? 0.8 : 0.05) : est.apagon < 0.7 ? 1 - est.apagon / 0.7 : (est.apagon - 5.9) / 0.6) : 0; for (let i = 0; i < 3; i++) sec[i] *= v; f *= v; } sec[3] += (f - sec[3]) * Math.min(1, dt * 45);
  const q = est.inq, cer = q.fuera ? 0 : q.est === "asoma" ? 0.45 : q.est === "persigue" || q.est === "atrapa" ? 0.86 : 0.66, tem = des ? 0.86 + 0.24 * (ruido(Math.floor(T * 17) + 7) - 0.4) : 1; { const l = ctx.lugar.c.luz; for (let i = 0; i < 4; i++) U.uSec.value.setComponent(i, sec[i] * l); ctx.parpa = 0.45 + 0.55 * l; } const o = U.uNegro.value; o.x = q.x; o.y = q.z; o.z = q.est === "persigue" ? 11 : 9; o.w += (Math.min(0.96, cer * tem) - o.w) * Math.min(1, dt * (des ? 18 : 2)); if (nivel === 5) o.w = Math.min(o.w, 0.35); U.uInq.value.set(q.x, q.z, q.fuera ? 0 : 1, 0);
}

function deAbajo(dt, des) { // el hospital y el supermercado
  const q = est.inq, l = ctx.lugar.c.luz, n = Fondo.luces(est, sec, dt, des, T, est.jug[ojos()], ruido), o = U.uNegro.value; for (let i = 0; i < 4; i++) U.uSec.value.setComponent(i, sec[i] * l); ctx.parpa = 0.45 + 0.55 * l; o.x = q.x; o.y = q.z; o.z = n.r; o.w += (n.w - o.w) * Math.min(1, dt * 6); U.uInq.value.set(q.x, q.z, q.fuera ? 0 : 1, 0); if (estado === "juega" && !est.fin) Fondo.mira(est, dt, Ni().avisos, deFondo);
}
// En los túneles, las piscinas y el hotel la luz no se corta con cada avance: parpadea sola, se va en el apagón (y cuando
// los relojes del hotel dan la hora), y en los túneles se apaga donde él acecha.
function corriente(dt, des) {
  const n = cuantos(), q = est.inq, l = ctx.lugar.c.luz; let v = 1; if (est.fue) { oscuro += ((est.fue.n ? 0.10 : 1) - oscuro) * Math.min(1, dt * 1.1); if (!est.fue.n) oscuro = 1; else if (oscuro > 0.14 && des && ruido(Math.floor(T * 16)) > 0.62) v = 0.3; } else oscuro = 1; // al sacar la llama del fogón se van apagando las lámparas
  if (est.apagon > 0) v = est.apagon > 5.9 || est.apagon < 0.7 ? (des ? (ruido(Math.floor(T * 24) + 9) > 0.5 ? 0.8 : 0.05) : est.apagon < 0.7 ? 1 - est.apagon / 0.7 : (est.apagon - 5.9) / 0.6) : 0; if (est.negro > 0) v = 0;
  for (let i = 0; i < 4; i++) { const m = nivel === 2 ? (i === 3 && des ? (ruido(Math.floor(T * 13)) > 0.4 ? 1 : 0.25) : 0.92 + 0.08 * Math.sin(T * 1.7 + i * 2)) : nivel === 4 ? 0.95 + 0.05 * Math.sin(T * 2.3 + i * 2) : n === 3 ? 0.42 : 1 - n * 0.13; sec[i] += (m * v * oscuro - sec[i]) * Math.min(1, dt * (v < 0.5 || des && nivel === 2 && i === 3 ? 30 : 1.5)); U.uSec.value.setComponent(i, sec[i] * (nivel === 3 ? 1 : l)); }
  ctx.parpa = nivel === 3 ? 1 : 0.45 + 0.55 * l; const o = U.uNegro.value, w = nivel === 2 && !q.fuera && q.est === "acecha" ? 0.94 : 0; o.x = q.x; o.y = q.z; o.z = 8; o.w += (w - o.w) * Math.min(1, dt * 5); U.uInq.value.set(q.x, q.z, q.fuera || nivel === 3 && q.est !== "atrapa" ? 0 : 1, 0);
}
// Cuánta luz de su lámpara te da en la cara: se ve a través de los párpados.
function brasa() { const L = ctx.lampara, p = camara.position; if (!L || !(L.i > 0.02)) return 0; const x = p.x - L.p.x, z = p.z - L.p.z, d = Math.hypot(x, z) || 1; return L.i * Math.max(0.12, (x * L.d.x + z * L.d.z) / d) * Math.min(1, 9 / (d * d)) * (d < 2.2 || M.ve(ctx.mapa.s, L.p.x, L.p.z, p.x, p.z) ? 1 : 0); }

function dibuja(dt, a) {
  const vo = ctx.vo = ojos(), j = est.jug[vo], mira = vo === est.yo ? ctl.mira : { giro: j.giro, alza: j.alza }; if (vo === est.yo && j.dentro >= 0 && nivel !== 3 && nivel !== 5) vista.topa(est.mapa.casilleros[j.dentro], mira); ctx.giro = mira.giro;
  T += dt; ctx.lugar.cuadro(est, j, dt, ajustes, vista.s.on); electricidad(dt); mundo.cuadro(est, T, dt, camara.position, camara); const cu = cuerpo.cuadro(est, j, dt, Motor.seVen, ajustes.tranquilo); vista.cuadro(est, j, a, dt, T, mira, ajustes, criatura, cu); criatura.cuadro(est, a, dt, T, camara.position); criatura.luz(est, dt, T, camara, ajustes.destellos); compas.cuadro(est, a, dt, T, camara, estado === "portada" ? est.yo : vo, nombres, ui);
  if (estado === "portada") { const g = j.giro + Math.sin(T * 0.13) * 0.35; camara.rotation.set(-0.02 + Math.sin(T * 0.21) * 0.02, g, 0, "YXZ"); vista.mano.visible = false; camara.updateMatrixWorld(); } 
  if (ctx.libre) ctx.libre(camara, criatura);
  // Los ojos: rápidos para encandilarse, lentos para acostumbrarse a lo oscuro
  let d = 0; { const o = U.uNegro.value, r = Math.hypot(camara.position.x - o.x, camara.position.z - o.y), t = Math.max(0, Math.min(1, (o.z - r) / (o.z * 0.8))); d = 1 - o.w * t * t * (3 - 2 * t); }
  let l = 0; { const g = estado === "portada" ? camara.rotation.y : ctx.giro, mx = -Math.sin(g), mz = -Math.cos(g), cx = camara.position.x, cz = camara.position.z, al = Math.min(3, M.rayo(ctx.mapa.s, cx, cz, mx, mz, 3) - 0.15); for (const [f, w, s] of [[0, 0.2, 0], [0.4, 0.2, 0], [0.8, 0.2, 0], [0.6, 0.2, 0.5], [0.6, 0.2, -0.5]]) l += w * luz.en(cx + (mx - mz * s) * al * f, cz + (mz + mx * s) * al * f, sec); }
  { const L = ctx.lampara; if (L && L.i > 0.02) { const x = camara.position.x - L.p.x, z = camara.position.z - L.p.z, r = Math.hypot(x, z) || 1; if (r < 16 && (r < 2 || M.ve(ctx.mapa.s, L.p.x, L.p.z, camara.position.x, camara.position.z))) l += L.i * 2.2 / (1 + r * r * 0.06) * (0.35 + 0.65 * Math.max(0, (x * L.d.x + z * L.d.z) / r)); } l += Math.min(1, ctx.bengala || 0) * 0.25; if (est.fila) { const s = est.mapa.salida; l += (ctx.velas || 0) * 0.42 + (est.abre ? 0.9 * Math.max(0, 1 - Math.hypot(camara.position.x - s.x, camara.position.z - s.z) / 9) : 0); } } // su lámpara también encandila
  l = l * d * (nivel === 3 ? 1.35 : nivel === 5 ? 1.3 : 1) + vista.s.on * (nivel === 2 ? 0.42 : 0.2) + vista.farol.k * 0.5 + (nivel === 2 ? ctx.fogata || 0 : 0) * 0.35, meta = Math.min(15, 2.5 / Math.pow(l + 0.05, 0.62)); ex += (meta - ex) * (1 - Math.exp(-dt / (meta > ex ? 2.6 : 0.35))); if (!isFinite(ex) || dt === 0) ex = meta; if (nivel === 7) ex = 1.12 + 0.42 * mundo.adentro; // de día no hay nada a qué acostumbrarse
  neg += (negQ - neg) * (1 - Math.exp(-dt / (negQ > neg ? 0.35 : 0.9))); const te = est.dir.tension; alarmado = Math.max(0, alarmado - dt * 0.8);
  const u = sal.u; u.ex.value = ex * (vista.s.bajo ? 1.7 : 1); u.T.value = T % 100; u.alr.value = Math.min(1, te * 0.8 + alarmado * 0.5) * (ajustes.movimiento ? 1 : 0.5); u.grano.value = 0.024 + Math.min(0.045, Math.max(0, ex - 2) * 0.005); u.rend.value = vista.s.ren; { const m = ajustes.movimiento ? 1 : 0.4; u.mie.value = estado === "portada" ? 0 : cu.miedo * m * (j.caido > 0 ? 0.45 : 1); u.lat.value = cu.pulso * m; u.can.value = Math.max(0, cu.fatiga - 0.35) * 1.5 * (0.85 + 0.3 * cu.resp); } u.cab.value.copy(vista.cab); u.cas.value.copy(vista.cas); u.tg.value = 2 * Math.tan(camara.fov * Math.PI / 360); u.llega.value += (Math.min(1.6, l * ex) - u.llega.value) * (dt ? 1 - Math.exp(-dt / 0.12) : 1); u.neg.value = Math.min(1, neg + (j.caido > 0 && j.caido < 0.7 ? 1 - j.caido / 0.7 : 0)); u.rojo.value = j.caido > 0 ? Math.min(0.5, Math.max(0, 1.7 - j.caido) * 0.5) : 0;
  { const s = vista.s, L = ctx.lampara; u.ojo.value = s.ojo; if (s.ojo > 0.01 || u.brasa.value > 0) u.brasa.value += ((L ? brasa() * 3 : 0) - u.brasa.value) * Math.min(1, dt * 8); u.bajo.value = estado === "portada" ? 0 : s.bajo; }
  render.info.reset(); if (!api.ciego) { if (mundo.agua) mundo.agua.refleja(render, escena, camara); sal.pinta(escena, camara); }
}

const corre = () => estado === "juega" || (grupo === "linea" && est.varios && estado !== "fin");
/* Un error en un paso se repetía en todos los siguientes y dejaba la imagen congelada. Se manda al monstruo a su
   rincón, que es de donde vienen casi todos, y la partida sigue. En la consola queda qué fue. */
let quejas = 0; const queja = e => { if (quejas++ < 20) console.error("[trastienda]", e); };
function salva(e) { queja(e); const q = est.inq; Object.assign(q, { est: "lejos", t: 0, meta: -1, campoC: -2, sosp: null, ultimo: null, ben: null, bobo: 0, oido: 0, espera: 0, sabe: 0, ve: 0, fuera: true }); if (!isFinite(q.x + q.z)) q.x = q.z = 1; est.dir.calma = 20; est.dir.corte = 0; }
function pasos(n, ent) {
  for (let i = 0; i < n; i++) {
    const q = est.inq, en = []; for (const j of est.jug) { j.xa = j.x; j.za = j.z; } q.xa = q.x; q.za = q.z; en[est.yo] = ent; try { bots.forEach((b, k) => { en[k] = b(); }); Motor.paso(est, en); } catch (e) { salva(e); } if (red) { red.anota(); red.recoge(); if (++envio % 4 === 0) linea.envia(red.sale()); }
    for (const j of est.jug) if (Math.hypot(j.x - j.xa, j.z - j.za) > 0.5) { j.xa = j.x; j.za = j.z; } if (Math.hypot(q.x - q.xa, q.z - q.za) > 0.5) { q.xa = q.x; q.za = q.z; }
    sucesos(); if (est.fue) { const a = Llama.apuro(est, Ni().avisos, una); if (a) ui.aviso(a, 3); } if (leer && (leer.t -= Motor.DT) <= 0) { const n = leer.n; leer = null; if (estado === "juega" && !(yo().caido > 0) && est.inq.est !== "persigue") { estado = "pausa"; ctl.deja(); if (n === "libreta") ui.libreta(est, misHojas(), null, 0); else ui.notas(misHojas(), n); } } if (!corre()) break;
  }
}
let nf = 0, tf = 0, fpsT = 0, mostrar = par.has("fps") || !!window.TRASTIENDA_SUELTA;
function cuadro(t) {
  requestAnimationFrame(cuadro); if (api.para || !est || !mundo) { antes = t; return; } const real = (t - antes) / 1000, dt = Math.min(0.1, real || 0.016); antes = t; if (estado === "carga" || estado === "nueva") return;
  if (corre()) { const e = estado === "juega" ? ctl.lee(dt) : { giro: ctl.mira.giro, alza: ctl.mira.alza }; acum = Math.min(acum + dt, 0.12); const n = Math.floor(acum * 60 + 1e-6); acum -= n / 60; pasos(n, e); }
  if (estado === "pausa" && grupo !== "linea" && ui.actual() !== "hoja" && lento.quieto) return; lento.quieto = estado === "pausa";
  document.documentElement.classList.toggle("ts-jugando", estado === "juega"); if (ctl.tac) ctl.tac.classList.toggle("on", estado === "juega"); dibuja(dt, Math.min(1, acum * 60)); try { son.cuadro(est, est.jug[ojos()], dt, T, camara); } catch (e) { queja(e); } ui.cuadro(est, yo(), dt, estado === "juega"); if (estado === "juega") rumbo(dt);
  // Calidad automática
  if (estado === "juega" && real < 0.5) { nf++; tf += real; if (mostrar && t - fpsT > 1000) { fpsT = t; ui.fps(Math.round(nf / tf) + " cuadros/s · " + calidad); } if (nf >= 150) { const m = tf / nf; if (ajustes.calidad === "auto" && !par.get("c") && m > 0.0225 && calidad !== "baja") calidades(calidad === "alta" ? "media" : "baja"); nf = tf = 0; } }
}
const api = window.__trastienda = { para: false, get est() { return est; }, get estado() { return estado; }, get calidad() { return calidad; }, ctl, ui, son, Motor, M, render, ctx, accion, voz, get vista() { return vista; }, get mundo() { return mundo; }, get compas() { return compas; }, get red() { return red; }, get grupo() { return grupo; }, get criatura() { return criatura; }, camara, piloto: (k, h) => (nivel === 7 ? Nieve : Fondo).compañero(est, k, h, -1),
  avanza(n, e = {}, dt = 1 / 60) { for (let i = 0; i < n && corre(); i++) pasos(1, typeof e === "function" ? e(est) : { giro: ctl.mira.giro, alza: ctl.mira.alza, ...e }); this.pinta(dt * Math.min(n, 6)); return { t: est.t, dib: render.info.render.calls, tri: render.info.render.triangles }; },
  pinta(dt = 0) { ex = NaN; dibuja(dt || 0.016, 1); ui.cuadro(est, yo(), 0.016, estado === "juega"); if (estado === "juega") rumbo(0.016); }, pon(x, z, g, al) { const j = yo(); j.x = j.xa = x; j.z = j.za = z; j.dist = null; ctl.pon(g, al || 0); vista.reinicia(); }, sinNegro() { neg = negQ = 0; } };
caja.classList.toggle("sin-llena", !(document.fullscreenEnabled || document.webkitFullscreenEnabled)); new ResizeObserver(() => mide()).observe(caja); document.addEventListener("visibilitychange", () => { if (document.hidden && estado === "juega") accion("pausa"); });
/* «Gira el celular» (../gira.js) tapa la pantalla: que nadie te cace detrás. En línea la partida sigue. */
addEventListener("gira", e => { if (e.detail.puesta && estado === "juega" && grupo !== "linea") accion("pausa"); });
if (window.top === window) candado(e => !!e); // en la sala lo pide la página de arriba
requestAnimationFrame(cuadro); arranca();
