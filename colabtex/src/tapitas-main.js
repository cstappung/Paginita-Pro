/* PRO TAPITAS — la práctica suelta (`juegos/tapitas/`): contra el robot
 * o de a dos en el mismo equipo. Es la misma pantalla de la sala, con el
 * registro de jugadas en la memoria de la página en vez de en Firebase:
 * por eso pesa poco y no pide cuenta. */
import { tpReduce, tpKits, TP_EQUIPOS, TP_SAQUE, TP_PASES } from "./juegos/tapitas-motor.js";
import { tpPiensa, TP_NIVELES, TP_ESTILOS } from "./juegos/tapitas-bot.js";
import { tpReto, tpDia, tpEstrellas, TP_RETOS } from "./juegos/tapitas-retos.js";
import { TAPITAS } from "./juegos/tapitas-musica.js";
import { pintaCancha, pintaRedes, pintaTapa, pintaBrillo, pintaSombra, pintaBola, bolaQuieta } from "./juegos/tapitas-vista.js";
import { tpLetra, tpCabe } from "./juegos/tapitas-estilo.js";
import { crearTapitas, icono, copia } from "./juegos/tapitas.js";

const $ = id => document.getElementById(id), LL = "jg.tapitas.practica";
let ac = null;
/* El `AudioContext` de `volumen.js`: su 🔊 y su deslizador lo gobiernan. */
const salidaFx = () => { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; if (!ac) ac = new A(); if (ac.state === "suspended") ac.resume().catch(() => {}); return { ctx: ac, destino: ac.destination }; };
const PAISES = TP_EQUIPOS.length;
/* La música: el mismo tema que suena en la sala. Se apura con el marcador y
   se calla con ♪ (aparte del 🔊, que calla todo). */
let rep = null, bus = null, conMusica = true, tempo = 1;
try { conMusica = localStorage.getItem(LL + ".musica") !== "0"; } catch (e) { /* nada */ }
function musica() {
  const va = conMusica && !!p && !document.hidden && !!window.Chip;
  if (!va) { if (rep) { rep.destruir(); rep = null; } return; }
  const s = salidaFx(); if (!s) return;
  if (!rep) { bus = s.ctx.createGain(); bus.gain.value = 0.32; bus.connect(s.destino); rep = new window.Chip.Reproductor(s.ctx, bus, TAPITAS); }
  if (est) { const k = Math.max(...est.goles) / est.meta; tempo = est.oro ? 1.12 : k >= 0.6 ? 1.06 : 1; rep.tempo = tempo; bus.gain.setTargetAtTime(p.fin ? 0.0001 : 0.32, s.ctx.currentTime, 0.4); }
  rep.tick(0.3);
}
setInterval(() => { try { musica(); } catch (e) { /* sin música se juega igual */ } }, 60);
document.addEventListener("visibilitychange", musica);
let op = { rival: "facil", goles: 2, guia: 1 };
try { op = { ...op, ...JSON.parse(localStorage.getItem(LL)) }; } catch (e) { /* primera vez */ }
let p = null, est = null, ctl = null, espera = 0, finT = 0, partidos = 0;
/* Un reto se juega solo, diga lo que diga el menú. */
const local = () => !(p && p.reto) && (op.rival === "dos" || op.rival === "cuatro");

const COPA = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 7H35V18A11 11 0 0 1 13 18Z" fill="#ffcf3f" stroke="#8a5a00" stroke-width="2.4"/><path d="M13 10H6C6 18 9 21 15 22M35 10H42C42 18 39 21 33 22" fill="none" stroke="#e0a11f" stroke-width="3.4" stroke-linecap="round"/><path d="M21 28H27V35H21Z" fill="#e0a11f"/><path d="M14 35H34V42H14Z" fill="#8a4b22" stroke="#4c2913" stroke-width="2"/><path d="M18 11V17" stroke="#fff8d8" stroke-width="3" stroke-linecap="round"/></svg>`;
/* La copa: cuatro rivales, cada uno más difícil que el anterior. Vive en el
   equipo de quien juega; perder la termina. */
const RONDAS = [["facil", "Octavos"], ["normal", "Cuartos"], ["dificil", "Semifinal"], ["experto", "Final"]];
let copa = null;
try { copa = JSON.parse(localStorage.getItem(LL + ".copa")); if (!copa || !(copa.r >= 0 && copa.r < 4) || !Array.isArray(copa.riv)) copa = null; } catch (e) { /* sin copa */ }
const guardaCopa = () => { try { copa ? localStorage.setItem(LL + ".copa", JSON.stringify(copa)) : localStorage.removeItem(LL + ".copa"); } catch (e) { /* nada */ } };
function nuevaCopa() { const riv = []; while (riv.length < 4) { const e = Math.floor(Math.random() * PAISES); if (!riv.includes(e)) riv.push(e); } copa = { r: 0, riv, e: -1 }; guardaCopa(); }
/* La llave de la copa: rivales ya ganados, el de ahora y los que faltan. */
function llave(caja, c, r, fin) {
  caja.innerHTML = `<ol class="llave">${RONDAS.map(([, n], i) => `<li class="${i < r || (i === r && fin === "si") ? "ok" : i === r ? (fin === "no" ? "no" : "va") : ""}"><canvas></canvas><span>${n}</span></li>`).join("")}</ol>`;
  caja.querySelectorAll("canvas").forEach((x, i) => copia(x, icono(TP_EQUIPOS[c.riv[i]])));
}
const enCopa = () => !!(p && p.copa), nivel = () => (enCopa() ? RONDAS[p.copa.r][0] : op.rival);

/* Lo que queda guardado en el equipo: las copas (con qué país), la racha de
   partidos ganados al robot y los retos del día. */
const lee = (k, base) => { try { return { ...base, ...JSON.parse(localStorage.getItem(LL + k)) }; } catch (e) { return base; } };
const pon = (k, v) => { try { localStorage.setItem(LL + k, JSON.stringify(v)); } catch (e) { /* nada */ } };
const vit = lee(".vitrina", { copas: [], va: 0, mejor: 0 });
if (!Array.isArray(vit.copas)) vit.copas = [];
function retos() {                       // los de hoy: intentos con que salió cada uno (0 = falta)
  const x = lee(".retos", { dia: 0, sal: [], racha: 0, ultimo: 0 }), hoy = tpDia();
  if (x.dia !== hoy || !Array.isArray(x.sal)) { x.dia = hoy; x.sal = [0, 0, 0, 0, 0]; }
  if (x.ultimo < hoy - 1) x.racha = 0;
  return x;
}
const sumaE = x => x.sal.reduce((a, n) => a + tpEstrellas(n), 0);
const ESTRELLA = si => `<svg viewBox="0 0 24 24" class="est${si ? " si" : ""}" aria-hidden="true"><path d="M12 2.6L14.9 8.900L21.700 9.700L16.700 14.300L18 21L12 17.700L6 21L7.300 14.300L2.300 9.700L9.100 8.900Z"/></svg>`;
function pintaVitrina() {
  const x = retos(), d = [];
  $("retos").innerHTML = `<b>Retos de hoy</b><span>${ESTRELLA(true)}${sumaE(x)}/15</span>`;
  $("retos").setAttribute("aria-label", `Retos de hoy: ${sumaE(x)} de 15 estrellas`);
  if (vit.copas.length) d.push(`<span class="cop">${COPA}</span><b>${vit.copas.length}</b> ${vit.copas.length > 1 ? "copas" : "copa"}<i></i>`);
  if (vit.mejor > 1) d.push(`<span>Racha <b>${vit.va}</b>, la mejor <b>${vit.mejor}</b></span>`);
  if (x.racha > 1) d.push(`<span>Retos: <b>${x.racha}</b> días seguidos</span>`);
  $("vit").hidden = !d.length; $("vit").innerHTML = d.map(t => `<span>${t}</span>`).join("");
  const i = $("vit").querySelector("i"); if (i) [...new Set(vit.copas)].slice(-5).forEach(e => { if (!TP_EQUIPOS[e]) return; const c = document.createElement("canvas"); c.title = TP_EQUIPOS[e].n; i.append(c); copia(c, icono(TP_EQUIPOS[e])); });
}
const LISTAS = {
  rival: [...Object.keys(TP_NIVELES).map(k => [k, TP_NIVELES[k].n]), ["copa", "<span class=\"cop\">" + COPA + "</span>Copa"], ["dos", "Dos aquí"], ["cuatro", "Cuatro aquí"]],
  goles: [[2, "2"], [3, "3"], [5, "5"]], guia: [[1, "Con guía"], [0, "Sin guía"]]
};
function pintaMenu() {
  for (const k in LISTAS) $("o-" + k).innerHTML = LISTAS[k].map(([v, t]) => `<button type="button" role="radio" aria-checked="${String(op[k]) === String(v)}" data-k="${k}" data-v="${v}" tabindex="${String(op[k]) === String(v) ? 0 : -1}">${t}</button>`).join("");
  $("copaM").hidden = op.rival !== "copa"; if (op.rival === "copa") { if (!copa) nuevaCopa(); llave($("copaM"), copa, copa.r); }
  $("jugar").textContent = op.rival === "copa" ? (copa && copa.r ? "Jugar " + ["", "cuartos", "semifinal", "la final"][copa.r] : "Jugar la copa") : "Jugar";
  pintaVitrina();
  const g = guardado(); $("sigue").hidden = !g;
  if (g) { const u = Object.keys(g.p.jugadores), e = tpReduce(g.p, g.p.lista, u); $("sigue").innerHTML = `Seguir el partido <span>${TP_EQUIPOS[e.equipo[0]].n} ${e.goles[0]}–${e.goles[1]} ${TP_EQUIPOS[e.equipo[1]].n}</span>`; }
}
function reduce() {
  const js = Object.keys(p.jugadores).map(u => ({ uid: u, ...p.jugadores[u] }));
  est = { jugadores: js, listos: true, ...tpReduce(p, p.lista, js.map(j => j.uid), true, p.reto ? p.reto.mesa : null) };
}
function mete(j) {
  if (!p || p.fin) return Promise.resolve(false);
  const n = est.movs, l = est.listo;
  p.lista = p.lista.concat(j); reduce(); guarda(); ctl.actualizar(p, est); robot();
  return Promise.resolve(est.movs !== n || est.listo !== l || j.t === "forma");
}
/* El robot espera a que la pantalla termine de contar lo anterior. */
function robot() {
  clearTimeout(espera);
  if (local() || est.fase !== "jugando") return;
  if (p.reto) {                          // sin gol: la misma jugada, otra vez
    if (est.turno === "bot") espera = setTimeout(() => (ctl.ocupado() ? robot() : reta(p.reto.i, p.reto.n + 1)), 420);
    return;
  }
  if (est.etapa === "alinea") { if (!est.listo[1]) { const mio = est.listo[0] ? est.listo[0].e : 0; let e = (mio + 1 + Math.floor(Math.random() * (PAISES - 1))) % PAISES; if (enCopa()) { e = p.copa.riv[p.copa.r]; if (e === mio) e = (e + 1) % PAISES; } if (est.listo[0]) espera = setTimeout(() => mete({ t: "listo", uid: "bot", e, f: Math.floor(Math.random() * 6), at: Date.now() }), 350); } return; }
  if (est.turno !== "bot") return;
  espera = setTimeout(() => { if (ctl.ocupado()) return robot(); mete({ t: "tiro", uid: "bot", ...tpPiensa(est.mesa, 1, nivel(), Math.random, est.saque ? TP_SAQUE : 1, est.pases < TP_PASES, p.estilo), at: Date.now() }); }, 430);
}
/* El partido queda guardado en el equipo: ir al menú, recargar o contestar
   el teléfono no lo pierde. */
function guarda() { try { p && p.reto ? 0 : p && !p.fin && est.tiros ? localStorage.setItem(LL + ".partido", JSON.stringify({ op, p })) : localStorage.removeItem(LL + ".partido"); } catch (e) { /* nada */ } }
function guardado() { try { const x = JSON.parse(localStorage.getItem(LL + ".partido")); return x && x.p && Array.isArray(x.p.lista) && x.p.jugadores.yo ? x : null; } catch (e) { return null; } }
/* `con`: un partido guardado; `mismos`: la revancha, con los equipos de recién. */
function parte(con, mismos) {
  const listos = mismos && est ? est.asientos.filter(u => u !== "bot" || op.rival !== "copa").map((u, k) => ({ t: "listo", uid: u, e: est.equipo[k], f: est.forma[k], at: Date.now() })) : [];
  cierra(); cierraDemo(); try { localStorage.setItem(LL, JSON.stringify(op)); } catch (e) { /* nada */ }
  entra();
  if (con) op = { ...op, ...con.op };
  if (!con && op.rival === "copa" && !copa) nuevaCopa();
  p = con ? con.p : { estilo: Math.floor(Math.random() * TP_ESTILOS.length), copa: op.rival === "copa" ? { r: copa.r, riv: copa.riv, u: copa.u } : null, juego: "tapitas", semilla: partidos++, goles: op.goles, guia: op.guia, turno: 0, lista: listos, cupo: op.rival === "cuatro" ? 4 : 2, jugadores: op.rival === "cuatro" ? { yo: { nombre: "Jugador 1" }, tres: { nombre: "Jugador 3" }, dos: { nombre: "Jugador 2" }, cuatro: { nombre: "Jugador 4" } } : local() ? { yo: { nombre: "Jugador 1" }, dos: { nombre: "Jugador 2" } } : { yo: { nombre: "Tú" }, bot: { nombre: "Robot" } } };
  monta({});
}
/* Un reto: la jugada ya armada, con el gol en este turno o de nuevo. */
function reta(i, n = 1) {
  const x = retos(), d = x.dia, mio = lee(".equipo", { e: 0 }).e, R = TP_RETOS[i];
  cierra(); cierraDemo(); entra(); document.body.classList.add("retando");
  p = { reto: { i, n, d, mesa: tpReto(d, i) }, juego: "tapitas", semilla: 0, goles: 2, guia: 1, turno: 0, cupo: 2, jugadores: { yo: { nombre: "Tú" }, bot: { nombre: "Rival" } }, lista: [] };
  const e = ((d * 5 + i * 31) % (PAISES - 1) + 1 + mio) % PAISES;
  p.lista = [{ t: "listo", uid: "yo", e: mio, f: 0, at: 1 }, { t: "listo", uid: "bot", e, f: 0, at: 1 }];
  monta({ etiqueta: `Reto ${i + 1} de 5`, consigna: `${R.n}. ${R.d}`, entrada: n > 1 ? `Intento ${n}` : R.n });
}
function entra() {
  $("menu").hidden = true; $("fin").hidden = true; $("campo").hidden = false; $("aMenu").hidden = false;
  document.body.classList.add("jugando"); document.body.classList.remove("retando");
}
function monta(mas) {
  ctl = crearTapitas({ uid: "yo", guiaLarga: nivel() === "facil", etiqueta: enCopa() ? RONDAS[p.copa.r][1] : "", llave: enCopa() ? l => llave(l, p.copa, p.copa.r) : null, apodo: local() ? "" : (TP_ESTILOS[p.estilo] || { d: "" }).d, local: local(), margen: 6, jugar: mete, salidaFx, ahora: () => Date.now(), terminar: acaba, listo: () => { if (est.fase === "fin") muestraFin(); }, ...mas });
  ctl.montar($("campo")); reduce(); ctl.actualizar(p, est); window.scrollTo(0, 0); robot();
}
function acaba() {
  const gane = est.ganador === "yo";
  if (p.reto) { if (gane) { const x = retos(), i = p.reto.i; if (x.dia === p.reto.d) { if (!x.sal[i] || p.reto.n < x.sal[i]) x.sal[i] = p.reto.n; if (x.sal.every(Boolean) && x.ultimo !== x.dia) { x.racha++; x.ultimo = x.dia; } pon(".retos", x); } } }
  else if (!local() && est.ganador) { vit.va = gane ? vit.va + 1 : 0; vit.mejor = Math.max(vit.mejor, vit.va); }
  /* La copa perdona una derrota: queda una revancha para toda la llave. */
  if (enCopa() && est.ganador) {
    if (gane && p.copa.r === 3) vit.copas = vit.copas.concat(est.equipo[0]).slice(-200);
    copa = gane ? (p.copa.r < 3 ? { r: p.copa.r + 1, riv: p.copa.riv, u: p.copa.u } : null) : p.copa.u ? null : { r: p.copa.r, riv: p.copa.riv, u: 1 }; guardaCopa();
  }
  if (!p.reto) { pon(".vitrina", vit); if (!local()) pon(".equipo", { e: est.equipo[0] }); }
  p.fin = { at: Date.now() }; guarda(); if (!ctl.ocupado()) muestraFin();
}
function muestraFin() {
  clearTimeout(finT);
  finT = setTimeout(() => {
    $("finEq").textContent = p.reto ? "Repetir" : "Cambiar equipo";
    if (p.reto && est.ganador !== "yo") return reta(p.reto.i, p.reto.n + 1);     // en contra
    if (p.reto) return finReto();
    const g = est.ganador, k = tpKits(...est.equipo), gana = !g ? -1 : g === "eq:a" ? 0 : g === "eq:b" ? 1 : est.bando[g], bien = !!g && (local() || g === "yo"), n = u => (est.dos ? est.bandos[est.bando[u]].map(x => p.jugadores[x].nombre.replace("Jugador ", "J")).join(" y ") : p.jugadores[u].nombre);
    $("fin").className = (!g ? "" : bien ? "bien" : "mal") + (enCopa() && p.copa.r === 3 && g === "yo" ? " campeon" : "");
    $("finT").className = bien ? "tp-letra" : "";
    $("finT").textContent = !g ? "Empate" : local() ? `¡Ganó ${k[gana].n}!` : g === "yo" ? "¡Ganaste!" : "Ganó el robot";
    $("finM").innerHTML = [0, 1].map(b => `<div class="${b === gana ? "gan" : ""}"><span>${b === gana && bien && (!enCopa() || p.copa.r === 3) ? COPA : ""}</span><canvas></canvas><b>${k[b].n}</b><small translate="no">${n(est.asientos[b])}</small></div>`).join(`<strong>${est.goles[0]}<i>–</i>${est.goles[1]}</strong>`);
    $("finM").querySelectorAll("canvas").forEach((c, b) => copia(c, icono(k[b])));
    /* La llave: lo ganado, dónde va y lo que falta. */
    const R = enCopa() ? p.copa.r : -1, campeon = R === 3 && g === "yo";
    $("finC").hidden = R < 0;
    if (R >= 0) {
      if (campeon) $("finT").textContent = "¡Campeón!"; else if (g === "yo") $("finT").textContent = "¡A " + ["", "cuartos", "la semifinal", "la final"][R + 1] + "!"; else if (g) $("finT").textContent = (copa ? "Perdiste en " : "Fuera en ") + ["octavos", "cuartos", "semifinal", "la final"][R];
      llave($("finC"), p.copa, R, g === "yo" ? "si" : g ? "no" : "");
    }
    const d = est.datos, fila = (t, a, b) => `<li><b>${a}</b><span>${t}</span><b>${b}</b></li>`;
    $("finS").innerHTML = fila("Tiros", d[0].tiros, d[1].tiros) + fila("Tocaron la pelota", d[0].toques, d[1].toques) + fila("Pases", d[0].pases, d[1].pases) + fila("Al palo", d[0].palos, d[1].palos) + fila("Goles por banda", ...[0, 1].map(b => est.hist.filter(h => h.b === b && h.banda && !h.contra).length));
    const cs = bien ? [k[gana].a, k[gana].b, "#ffd84a", "#fff"] : [];
    $("lluvia").innerHTML = cs.length ? Array.from({ length: 70 }, (x, i) => `<i style="left:${(i * 37.7) % 100}%;background:${cs[i % 4]};animation-delay:${-((i * 0.61) % 4).toFixed(2)}s;animation-duration:${2.6 + (i % 7) * 0.3}s"></i>`).join("") : "";
    $("otra").textContent = R >= 0 ? (g && g !== "yo" && copa ? "Usar tu revancha" : campeon || (g && g !== "yo") ? "Nueva copa" : !g ? "Repetir el partido" : "Siguiente rival") : g && !bien ? "Revancha" : "Jugar otra";
    $("fin").hidden = false; tpCabe($("finT")); $("otra").focus({ preventScroll: true });
  }, 700);
}
function finReto() {
  const x = retos(), n = tpEstrellas(p.reto.n), k = tpKits(...est.equipo), falta = x.sal.findIndex(v => !v), todo = falta < 0;
  $("fin").className = "bien reto"; $("finT").className = "tp-letra"; $("finT").textContent = todo ? "¡Los cinco!" : "¡Resuelto!";
  $("finM").innerHTML = `<div class="ests">${[1, 2, 3].map(i => ESTRELLA(i <= n)).join("")}</div><p>${p.reto.n === 1 ? "A la primera" : `En ${p.reto.n} intentos`}. Llevas <b>${sumaE(x)} de 15</b> hoy.${todo ? (x.racha > 1 ? ` Van ${x.racha} días seguidos.` : " Mañana hay otros cinco.") : ""}</p>`;
  $("finC").hidden = false; $("finC").innerHTML = `<ol class="retl">${TP_RETOS.map((R, i) => `<li><button type="button" data-reto="${i}" class="${i === p.reto.i ? "va" : ""}"><b>${i + 1}</b><span>${[1, 2, 3].map(q => ESTRELLA(q <= tpEstrellas(x.sal[i]))).join("")}</span></button></li>`).join("")}</ol>`;
  $("finS").innerHTML = ""; const cs = [k[0].a, k[0].b, "#ffd84a", "#fff"];
  $("lluvia").innerHTML = Array.from({ length: 50 }, (z, i) => `<i style="left:${(i * 37.7) % 100}%;background:${cs[i % 4]};animation-delay:${-((i * 0.61) % 4).toFixed(2)}s;animation-duration:${2.6 + (i % 7) * 0.3}s"></i>`).join("");
  $("otra").textContent = todo ? "Volver al menú" : "Siguiente reto";
  $("fin").hidden = false; tpCabe($("finT")); $("otra").focus({ preventScroll: true });
}
/* Los tres pasos, dibujados con las mismas tapas y el mismo pasto del juego. */
function pintaComo() {
  const E = 0.92, k = [TP_EQUIPOS[0], TP_EQUIPOS[2]], ml = 90, mw = 24, T = [E, 0, 0, E, ml * E, mw * E], W = (1200 + ml * 2) * E, H = (760 + mw * 2) * E, mesa = pintaCancha(W, H, T, E, k);
  const tapa = [pintaTapa(40 * E, k[0], false), pintaBrillo(40 * E), pintaSombra(40 * E)];
  document.querySelectorAll(".como canvas").forEach((c, n) => {
    const g = c.getContext("2d"), pon = (x, y, z) => { g.save(); g.translate(x, y); g.scale(z, z); for (const [o, d] of [[tapa[2], 6], [tapa[0], 0], [tapa[1], 0]]) g.drawImage(o, -o.width / 2 + d / 2, -o.height / 2 + d); g.restore(); };
    const raya = (ps, col, w, d) => { g.lineCap = "round"; g.setLineDash(d || []); g.lineWidth = w; g.strokeStyle = col; g.beginPath(); ps.forEach(q => g.lineTo(...q)); g.stroke(); g.setLineDash([]); };
    const x = [330, 560, W - 360][n], y = [70, 80, H / 2 - 108][n];
    if (n === 2) { g.drawImage(mesa, -x, -y); pintaRedes(g, [E, 0, 0, E, ml * E - x, mw * E - y], null); raya([[40, 160], [215, 112]], "#ffffffd0", 7, [2, 18]); pintaBola(g, 245, 104, 30, bolaQuieta()); return; }
    g.drawImage(mesa, -x, -y);
    if (n === 0) { pon(180, 108, 1.75); g.beginPath(); g.arc(180, 108, 80, 0, 7); g.lineWidth = 8; g.strokeStyle = "#ffe14a"; g.stroke(); return; }
    raya([[230, 90], [330, 46]], "#ffffffd0", 7, [2, 18]);
    for (const [q, w] of [["#0c2415b0", 18], ["#ffb02e", 10]]) { raya([[180, 56], [56, 164]], q, w); raya([[216, 150], [60, 172]], q, w); }
    g.beginPath(); g.arc(56, 168, 17, 0, 7); g.fillStyle = "#ffb02e"; g.fill(); g.lineWidth = 6; g.strokeStyle = "#0c2415"; g.stroke(); pon(200, 103, 1.45);
  });
}
/* Detrás del menú se juega un partido de robots, con el mismo motor y la
   misma pantalla: la portada es el juego. */
let demo = null;
function cierraDemo() { if (!demo) return; clearTimeout(demo.t); demo.c.destruir(); demo = null; }
function abreDemo() {
  if (demo) return;
  const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches, az = () => Math.floor(Math.random() * 22), e0 = az(), e1 = (e0 + 1 + Math.floor(Math.random() * 20)) % 22, D = demo = {};
  let q, e, u = ["a", "b"];
  const mete2 = j => { q.lista = q.lista.concat(j); e = { jugadores: u.map(x => ({ uid: x, nombre: TP_EQUIPOS[x === "a" ? e0 : e1].n })), listos: true, ...tpReduce(q, q.lista, u) }; D.c.actualizar(q, e); };
  const sigue = () => { D.t = setTimeout(() => {
    if (demo !== D) return;
    if (document.hidden || D.c.ocupado()) return sigue();
    if (e.fase !== "jugando") { cierraDemo(); return abreDemo(); }
    const b = e.bando[e.turno]; mete2({ t: "tiro", uid: e.turno, ...tpPiensa(e.mesa, b, "normal", Math.random, e.saque ? TP_SAQUE : 1), at: Date.now() }); sigue();
  }, 900); };
  q = { juego: "tapitas", semilla: 0, goles: 5, guia: 0, turno: 0, lista: [], jugadores: {} };
  D.c = crearTapitas({ uid: "", mirando: true, demo: true, orienta: "h", margen: 0, alto: () => (innerWidth > innerHeight ? Math.max(200, innerHeight - 70) : innerHeight * 0.42), jugar: () => Promise.resolve(false), salidaFx: () => null, ahora: () => Date.now(), terminar() {} });
  D.c.montar($("demo"));
  mete2({ t: "listo", uid: "a", e: e0, f: 1, at: 1 }); mete2({ t: "listo", uid: "b", e: e1, f: 4, at: 1 });
  if (!quieto) sigue();
}
function cierra() { clearTimeout(espera); clearTimeout(finT); if (ctl) ctl.destruir(); ctl = p = est = null; }
function aMenu() { cierra(); $("campo").hidden = true; $("fin").hidden = true; $("aMenu").hidden = true; $("menu").hidden = false; document.body.classList.remove("jugando"); pintaMenu(); abreDemo(); window.scrollTo(0, 0); }

const pintaNota = () => { $("nota").setAttribute("aria-pressed", String(conMusica)); $("nota").title = conMusica ? "Quitar la música" : "Poner la música"; };
$("nota").onclick = () => { conMusica = !conMusica; try { localStorage.setItem(LL + ".musica", conMusica ? "1" : "0"); } catch (e) { /* nada */ } pintaNota(); musica(); };
pintaNota();
/* Pantalla completa. El iPhone no la permite a una página: ahí igual se
   esconde la cabecera y queda la cancha con todo el alto. */
const RAIZ = document.documentElement, enLlena = () => document.fullscreenElement || document.webkitFullscreenElement;
function llena(si) {
  document.body.classList.toggle("llena", si); $("llena").setAttribute("aria-pressed", String(si));
  $("llena").title = si ? "Salir de pantalla completa" : "Pantalla completa"; $("llena").setAttribute("aria-label", $("llena").title);
  $("llena").querySelector("path").setAttribute("d", si ? "M4 9H9V4M20 9H15V4M4 15H9V20M20 15H15V20" : "M9 4H4V9M15 4H20V9M9 20H4V15M15 20H20V15");
  dispatchEvent(new Event("resize"));
}
$("llena").onclick = () => {
  const si = !document.body.classList.contains("llena"), pide = RAIZ.requestFullscreen || RAIZ.webkitRequestFullscreen, sale = document.exitFullscreen || document.webkitExitFullscreen;
  llena(si);
  try { const x = si ? pide && pide.call(RAIZ, { navigationUI: "hide" }) : enLlena() && sale.call(document); if (x && x.catch) x.catch(() => {}); } catch (e) { /* queda la de la página */ }
};
let estuvo = false;
for (const e of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(e, () => { if (enLlena()) estuvo = true; else if (estuvo) { estuvo = false; llena(false); } else return; setTimeout(() => dispatchEvent(new Event("resize")), 60); });
$("menu").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b) return; const k = b.dataset.k; op[k] = k === "rival" ? b.dataset.v : Number(b.dataset.v); pintaMenu(); const n = document.querySelector(`[data-k="${k}"][aria-checked=true]`); if (n) n.focus(); });
$("menu").addEventListener("keydown", e => {
  const b = e.target.closest("[data-k]"), n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!b || !n) return;
  const l = [...b.parentElement.children]; e.preventDefault(); l[(l.indexOf(b) + n + l.length) % l.length].click();
});
$("jugar").onclick = () => parte(); $("sigue").onclick = () => { const g = guardado(); if (g) parte(g); };
const siguiente = () => { const i = retos().sal.findIndex(v => !v); if (i >= 0) return reta(i); aMenu(); };
$("otra").onclick = () => (p && p.reto ? siguiente() : parte(null, true)); $("finEq").onclick = () => (p && p.reto ? reta(p.reto.i) : parte());
$("retos").onclick = () => { const i = retos().sal.findIndex(v => !v); reta(i < 0 ? 0 : i); };
$("finC").onclick = e => { const b = e.target.closest("[data-reto]"); if (b) reta(Number(b.dataset.reto)); }; $("aMenu").onclick = $("finMenu").onclick = aMenu;
/* El idioma va en la cabecera: flotando tapaba los textos. */
{ let n = 0; const pasa = () => { const f = document.querySelector(".i18n-flota"); if (f) $("nota").before(f); else if (++n < 20) setTimeout(pasa, 150); }; pasa(); }
/* El iPhone agranda la página con dos dedos aunque se pida que no: en medio
   de un partido quedaba pegada. */
document.addEventListener("gesturestart", e => { if (p) e.preventDefault(); });
pintaMenu(); abreDemo(); requestAnimationFrame(pintaComo); tpLetra(document.querySelector("#hero h1")); tpLetra($("finT"));
window.__tp = { est: () => est, mete, op, tpPiensa, reta, p: () => p };   // para las pruebas y la portada
