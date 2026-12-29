/* PRO TAPAGOL — la práctica suelta (`juegos/tapitas/`): contra el robot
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
let op = { rival: "facil", goles: 2, guia: 1, copaT: 1 };
try { op = { ...op, ...JSON.parse(localStorage.getItem(LL)) }; } catch (e) { /* primera vez */ }
let p = null, est = null, ctl = null, espera = 0, finT = 0, partidos = 0;
/* Un reto se juega solo, diga lo que diga el menú. */
const local = () => !(p && p.reto) && (op.rival === "dos" || op.rival === "cuatro");

const COPA = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 7H35V18A11 11 0 0 1 13 18Z" fill="#ffcf3f" stroke="#8a5a00" stroke-width="2.4"/><path d="M13 10H6C6 18 9 21 15 22M35 10H42C42 18 39 21 33 22" fill="none" stroke="#e0a11f" stroke-width="3.4" stroke-linecap="round"/><path d="M21 28H27V35H21Z" fill="#e0a11f"/><path d="M14 35H34V42H14Z" fill="#8a4b22" stroke="#4c2913" stroke-width="2"/><path d="M18 11V17" stroke="#fff8d8" stroke-width="3" stroke-linecap="round"/></svg>`;
/* La copa: cuatro rivales, cada uno más difícil que el anterior. Vive en el
   equipo de quien juega; perder la termina. */
const RONDAS = ["Octavos", "Cuartos", "Semifinal", "Final"];
/* Tres copas: ganar una abre la siguiente. `l` es el nivel de cada ronda y `g`
   a cuántos goles. En la de Oro no hay guía. */
const COPAS = [null,
  { n: "Bronce", l: ["facil", "normal", "normal", "dificil"], g: [2, 2, 2, 3] },
  { n: "Plata", l: ["normal", "dificil", "dificil", "experto"], g: [2, 2, 3, 3] },
  { n: "Oro", l: ["dificil", "experto", "experto", "experto"], g: [2, 3, 3, 3] }
];
let copa = null;
function cargaCopa() { copa = null; try { copa = JSON.parse(localStorage.getItem(LL + ".copa" + op.copaT)); if (!copa || !(copa.r >= 0 && copa.r < 4) || !Array.isArray(copa.riv)) copa = null; } catch (e) { copa = null; } }
const guardaCopa = t => { try { copa ? localStorage.setItem(LL + ".copa" + t, JSON.stringify(copa)) : localStorage.removeItem(LL + ".copa" + t); } catch (e) { /* nada */ } };
function nuevaCopa() { const riv = []; while (riv.length < 4) { const e = Math.floor(Math.random() * PAISES); if (!riv.includes(e)) riv.push(e); } copa = { r: 0, riv, e: -1 }; guardaCopa(op.copaT); }
/* La llave de la copa: rivales ya ganados, el de ahora y los que faltan. */
function llave(caja, c, r, fin) {
  caja.innerHTML = `<ol class="llave">${RONDAS.map((n, i) => `<li class="${i < r || (i === r && fin === "si") ? "ok" : i === r ? (fin === "no" ? "no" : "va") : ""}"><canvas></canvas><span>${n}</span></li>`).join("")}</ol>`;
  caja.querySelectorAll("canvas").forEach((x, i) => copia(x, icono(TP_EQUIPOS[c.riv[i]])));
}
const enCopa = () => !!(p && p.copa), nivel = () => (p && p.suave ? "suave" : enCopa() ? COPAS[p.copa.t].l[p.copa.r] : op.rival);

/* Lo que queda guardado en el equipo: las copas (con qué país), la racha de
   partidos ganados al robot y los retos del día. */
const lee = (k, base) => { try { return { ...base, ...JSON.parse(localStorage.getItem(LL + k)) }; } catch (e) { return base; } };
const pon = (k, v) => { try { localStorage.setItem(LL + k, JSON.stringify(v)); } catch (e) { /* nada */ } };
const vit = lee(".vitrina", { copas: [], va: 0, mejor: 0 });
if (!Array.isArray(vit.copas)) vit.copas = [];
/* La mejor copa de cada país: 1 bronce, 2 plata, 3 oro. */
const met = vit.met = vit.met || {}, metal = e => met[e] || 0, mejorCopa = () => Math.max(0, ...Object.values(met)), abierta = () => Math.min(3, mejorCopa() + 1);
/* Las cuentas de siempre y las medallas que salen de ellas. */
const cta = vit.cta = { gan: {}, jug: {}, goles: 0, pases: 0, banda: 0, palo: 0, arq: 0, tejido: 0, invicta: 0, est: 0, dia: 0, dias: 0, per: 0, ...(vit.cta || {}) };
const paises = () => new Set(vit.copas).size;
const MEDALLAS = [
  ["Primer gol", "Haz un gol", 1, () => cta.goles], ["Goleador", "Haz 50 goles", 50, () => cta.goles],
  ["De rebote", "10 goles por la banda", 10, () => cta.banda], ["Palo y adentro", "3 goles que pegaron en el palo", 3, () => cta.palo],
  ["Arquero goleador", "Un gol con el arquero", 1, () => cta.arq], ["Tejido fino", "Un gol después de dos pases", 1, () => cta.tejido],
  ["Pasador", "Da 30 pases", 30, () => cta.pases], ["Arco en cero", "Gana 5 sin recibir goles", 5, () => cta.invicta],
  ["Embalado", "Gana 5 seguidos", 5, () => vit.mejor], ["Rival duro", "Gánale al Difícil", 1, () => cta.gan.dificil || 0],
  ["Maestro", "Gánale al Experto", 1, () => cta.gan.experto || 0], ["Campeón", "Gana la Copa de Bronce", 1, () => vit.copas.length],
  ["Copa de Plata", "Gánala: la final es contra el Experto", 1, () => (mejorCopa() > 1 ? 1 : 0)], ["Copa de Oro", "Gánala sin guía", 1, () => (mejorCopa() > 2 ? 1 : 0)],
  ["Vuelta al mundo", "Campeón con 5 países", 5, paises], ["Quince de quince", "Todas las estrellas de un día", 15, () => cta.dia],
  ["Constante", "Resuelve los retos 7 días seguidos", 7, () => cta.dias], ["Coleccionista", "Junta 100 estrellas", 100, () => cta.est]
];
const logradas = () => MEDALLAS.map(m => m[3]() >= m[2]);
let nuevas = [];
/* Anota un partido o un reto y deja en `nuevas` las medallas recién ganadas. */
function anota(haz) { const a = logradas(); haz(); nuevas = logradas().flatMap((x, i) => (x && !a[i] ? [MEDALLAS[i][0]] : [])); pon(".vitrina", vit); }
function sumaGoles() {
  for (const h of est.hist) if (h.b === 0 && !h.contra) { cta.goles++; if (h.banda) cta.banda++; if (h.palo) cta.palo++; if (h.i % 6 === 0) cta.arq++; if (h.pases > 1) cta.tejido++; }
  cta.pases += est.datos[0].pases;
}
function abreTrofeos() {
  const l = logradas(), cop = [...new Set(vit.copas)], tot = Object.values(cta.gan).reduce((a, n) => a + n, 0);
  $("trofC").innerHTML = `<h2>Tus trofeos</h2>
    <ul class="tn"><li><b>${tot}</b>ganados</li><li><b>${cta.goles}</b>goles</li><li><b>${vit.mejor}</b>mejor racha</li><li><b>${cta.est}</b>estrellas</li></ul>
    <h3>Tapas de campeón <span>${cop.length} de ${PAISES}</span></h3><p>Gana una Copa con un país y sus tapas quedan de bronce, plata u oro para siempre.</p><div class="lat"></div>
    <h3>Medallas <span>${l.filter(Boolean).length} de ${l.length}</span></h3><ul class="med">${MEDALLAS.map(([n, d, m, v], i) => `<li class="${l[i] ? "si" : ""}">${ESTRELLA(l[i])}<div><b>${n}</b><small>${d}</small>${l[i] || m === 1 ? "" : `<i><u style="width:${Math.min(100, v() / m * 100)}%"></u></i><small>${Math.min(m, v())} de ${m}</small>`}</div></li>`).join("")}</ul>
    <h3>Contra el robot</h3><ul class="niv">${Object.keys(TP_NIVELES).map(k => `<li>${TP_NIVELES[k].n}<b>${cta.gan[k] || 0} de ${cta.jug[k] || 0}</b></li>`).join("")}</ul>`;
  const c = $("trofC").querySelector(".lat"); for (const e of cop.slice(-24)) { const x = document.createElement("canvas"); x.title = TP_EQUIPOS[e].n; c.append(x); copia(x, icono(tpKits(e, 0, metal(e))[0])); }
  if (!cop.length) { const e = lee(".equipo", { e: 0 }).e; for (let i = 0; i < 1; i++) { const x = document.createElement("canvas"); x.className = "no"; c.append(x); copia(x, icono(tpKits(e, 0, true)[0])); } c.append("Todavía ninguna"); }
  $("trof").hidden = false; $("trofC").scrollTop = 0; $("trofX").focus({ preventScroll: true });
}
function retos() {                       // los de hoy: intentos con que salió cada uno (0 = falta)
  const x = lee(".retos", { dia: 0, sal: [], racha: 0, ultimo: 0 }), hoy = tpDia();
  if (x.dia !== hoy || !Array.isArray(x.sal)) { x.dia = hoy; x.sal = [0, 0, 0, 0, 0]; x.int = []; }
  if (!Array.isArray(x.int)) x.int = [];
  if (x.ultimo < hoy - 1) x.racha = 0;
  return x;
}
const sumaE = x => x.sal.reduce((a, n) => a + tpEstrellas(n), 0);
const ESTRELLA = si => `<svg viewBox="0 0 24 24" class="est${si ? " si" : ""}" aria-hidden="true"><path d="M12 2.6L14.9 8.900L21.700 9.700L16.700 14.300L18 21L12 17.700L6 21L7.300 14.300L2.300 9.700L9.100 8.900Z"/></svg>`;
function pintaVitrina() {
  const x = retos(), d = [];
  $("retos").innerHTML = `<b>Retos de hoy</b><span>${ESTRELLA(true)}${sumaE(x)}/15</span>`;
  $("retos").setAttribute("aria-label", `Retos de hoy: ${sumaE(x)} de 15 estrellas`);
  if (vit.copas.length) d.push(`<span class="cop">${COPA}</span> <b>${vit.copas.length}</b> ${vit.copas.length > 1 ? "copas" : "copa"} <i></i>`);
  if (vit.mejor > 1) d.push(`<span>Racha <b>${vit.va}</b>, la mejor <b>${vit.mejor}</b></span>`);
  if (x.racha > 1) d.push(`<span>Retos: <b>${x.racha}</b> días seguidos</span>`);
  const m = logradas().filter(Boolean).length; if (!d.length) d.push("Copas y medallas por ganar");
  $("vit").innerHTML = d.slice(0, 2).map(t => `<span>${t}</span>`).join("") + `<em>${m ? `${m} de ${MEDALLAS.length} medallas` : "Ver"} ›</em>`;
  const i = $("vit").querySelector("i"); if (i) [...new Set(vit.copas)].slice(-5).forEach(e => { if (!TP_EQUIPOS[e]) return; const c = document.createElement("canvas"); c.title = TP_EQUIPOS[e].n; i.append(c); copia(c, icono(tpKits(e, 0, metal(e))[0])); });
}
/* `op.rival` guarda el modo o, contra el robot, el nivel. */
const esNivel = k => !!TP_NIVELES[k];
const LISTAS = {
  modo: [["robot", "Robot"], ["copa", "<span class=\"cop\">" + COPA + "</span>Copa"], ["dos", "Dos aquí"], ["cuatro", "Cuatro aquí"]],
  copaT: [1, 2, 3].map(t => [t, COPAS[t].n]),
  rival: Object.keys(TP_NIVELES).map(k => [k, TP_NIVELES[k].n]),
  goles: [[2, "2"], [3, "3"], [5, "5"]], guia: [[1, "Con guía"], [0, "Sin guía"]]
};
function pintaMenu() {
  const val = { ...op, modo: esNivel(op.rival) ? "robot" : op.rival }; const enC = op.rival === "copa"; $("g-nivel").hidden = val.modo !== "robot"; $("g-copa").hidden = $("copaG").hidden = !enC; $("g-goles").hidden = enC; $("op").classList.toggle("encopa", enC);
  if (!(op.copaT >= 1 && op.copaT <= abierta())) op.copaT = val.copaT = abierta(); $("copaG").textContent = ["", "Cuatro rivales. La final, a 3 goles, es contra el Difícil.", "Rivales más duros. La final es contra el Experto.", "Sin guía, y casi siempre contra el Experto."][op.copaT]; $("g-guia").hidden = enC && op.copaT === 3;
  for (const k in LISTAS) $("o-" + k).innerHTML = LISTAS[k].map(([v, t]) => `<button type="button" role="radio" aria-checked="${String(val[k]) === String(v)}" data-k="${k}" data-v="${v}" ${k === "copaT" && v > abierta() ? `disabled title="Gana la de ${COPAS[v - 1].n} para abrirla"` : ""} tabindex="${String(val[k]) === String(v) ? 0 : -1}">${t}</button>`).join("");
  $("copaM").hidden = op.rival !== "copa"; if (op.rival === "copa") { cargaCopa(); if (!copa) nuevaCopa(); llave($("copaM"), copa, copa.r); }
  $("jugar").textContent = op.rival === "copa" ? guardado(true) ? "Seguir la copa" : (copa && copa.r ? "Jugar " + ["", "cuartos", "semifinal", "la final"][copa.r] : "Jugar la copa") : "Jugar";
  pintaVitrina();
  const g = guardado(false); $("sigue").hidden = !g; $("menu").classList.toggle("con", !!g);
  if (g) { const u = Object.keys(g.p.jugadores), e = tpReduce(g.p, g.p.lista, u); $("sigue").innerHTML = `Seguir el partido <span>${TP_EQUIPOS[e.equipo[0]].n} ${e.goles[0]}–${e.goles[1]} ${TP_EQUIPOS[e.equipo[1]].n}</span>`; }
}
function reduce() {
  const js = Object.keys(p.jugadores).map(u => ({ uid: u, ...p.jugadores[u] }));
  est = { jugadores: js, listos: true, ...tpReduce(p, p.lista, js.map(j => j.uid), true, p.reto ? p.reto.mesa : null) };
}
function mete(j) {
  if (!p || p.fin) return Promise.resolve(false);
  const n = est.movs, l = est.listo;
  if (p.reto && !p.reto.hecho && j.uid === "yo" && j.t === "tiro") { const x = retos(); if (x.dia === p.reto.d && !x.sal[p.reto.i]) { x.int[p.reto.i] = p.reto.n; pon(".retos", x); } }
  p.lista = p.lista.concat(j); reduce(); guarda(); ctl.actualizar(p, est); robot();
  return Promise.resolve(est.movs !== n || est.listo !== l || j.t === "forma");
}
/* El robot espera a que la pantalla termine de contar lo anterior. */
function robot() {
  clearTimeout(espera);
  /* Los retos de un solo tiro no siguen después de un pase. */
  if (p && p.reto && est.pases && est.fase === "jugando" && TP_RETOS[p.reto.i].uno) { espera = setTimeout(() => (ctl.ocupado() ? robot() : reta(p.reto.i, p.reto.n + 1, "Es de un solo tiro")), 420); return; }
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
/* La Copa se guarda aparte: así jugar otra cosa no borra un partido que se va perdiendo. */
const dondeVa = c => (c ? ".partidoCopa" + (c.t || op.copaT) : ".partido");
function guarda() { try { p && p.reto ? 0 : p && !p.fin && est.tiros ? localStorage.setItem(LL + dondeVa(p.copa), JSON.stringify({ op, p })) : localStorage.removeItem(LL + dondeVa(p && p.copa)); } catch (e) { /* nada */ } }
function guardado(c) { try { const x = JSON.parse(localStorage.getItem(LL + dondeVa(c))); if (c && x && (!copa || !x.p.copa || x.p.copa.r !== copa.r || !!x.p.copa.u !== !!copa.u)) return null; return x && x.p && Array.isArray(x.p.lista) && x.p.jugadores.yo ? x : null; } catch (e) { return null; } }
/* `con`: un partido guardado; `mismos`: la revancha, con los equipos de recién. */
function parte(con, mismos) {
  const listos = mismos && est ? est.asientos.filter(u => u !== "bot" || op.rival !== "copa").map((u, k) => ({ t: "listo", uid: u, e: est.equipo[k], f: est.forma[k], at: Date.now() })) : [];
  cierra(); cierraDemo(); try { localStorage.setItem(LL, JSON.stringify(op)); } catch (e) { /* nada */ }
  entra();
  /* Dejar botado un partido que se iba perdiendo contra el robot corta la racha. */
  if (!con && !local() && op.rival !== "copa") { const a = guardado(false); if (a && a.p.jugadores.bot) { const e = tpReduce(a.p, a.p.lista, Object.keys(a.p.jugadores)); if (e.goles[1] > e.goles[0]) { vit.va = 0; cta.per++; pon(".vitrina", vit); } } }
  if (con) op = { ...op, ...con.op };
  if (op.rival === "copa") cargaCopa();
  if (!con && op.rival === "copa" && !copa) nuevaCopa();
  /* La Copa entera se juega con el mismo país: se elige una sola vez. */
  if (!con && op.rival === "copa" && copa.e >= 0) listos.splice(0, 9, { t: "listo", uid: "yo", e: copa.e, f: mismos && est ? est.forma[0] : lee(".equipo", { f: 0 }).f || 0, at: Date.now() });
  /* Fácil afloja en los dos primeros partidos y después de dos derrotas. */
  const suave = op.rival === "facil" && ((cta.jug.facil || 0) < 2 || cta.per > 1) || op.rival === "copa" && op.copaT === 1 && copa.r === 0 && !!copa.u;
  p = con ? con.p : { suave, estilo: op.rival === "copa" ? [0, 2, 1, 3][copa.r] : Math.floor(Math.random() * TP_ESTILOS.length), copa: op.rival === "copa" ? { t: op.copaT, r: copa.r, riv: copa.riv, u: copa.u } : null, juego: "tapitas", semilla: partidos++, goles: op.rival === "copa" ? COPAS[op.copaT].g[copa.r] : op.goles, guia: op.rival === "copa" && op.copaT === 3 ? 0 : op.guia, turno: 0, lista: listos, cupo: op.rival === "cuatro" ? 4 : 2, jugadores: op.rival === "cuatro" ? { yo: { nombre: "Jugador 1" }, tres: { nombre: "Jugador 3" }, dos: { nombre: "Jugador 2" }, cuatro: { nombre: "Jugador 4" } } : local() ? { yo: { nombre: "Jugador 1" }, dos: { nombre: "Jugador 2" } } : { yo: { nombre: "Tú" }, bot: { nombre: "Robot" } } };
  monta({});
}
/* Un reto: la jugada ya armada, con el gol en este turno o de nuevo. */
/* Los intentos se guardan: salir y volver no los borra, y las estrellas quedan
   fijas la primera vez que sale. Después es práctica. */
function reta(i, n = 0, nota = "") {
  const x = retos(), hecho = !!x.sal[i]; if (!hecho) n = (x.int[i] || 0) + 1;
  const d = x.dia, mio = lee(".equipo", { e: 0 }).e, R = TP_RETOS[i];
  cierra(); cierraDemo(); entra(); document.body.classList.add("retando");
  p = { reto: { i, n, d, hecho, mesa: tpReto(d, i) }, juego: "tapitas", semilla: 0, goles: 2, guia: 1, turno: 0, cupo: 2, jugadores: { yo: { nombre: "Tú" }, bot: { nombre: "Rival" } }, lista: [] };
  const e = ((d * 5 + i * 31) % (PAISES - 1) + 1 + mio) % PAISES;
  p.lista = [{ t: "listo", uid: "yo", e: mio, f: 0, at: 1 }, { t: "listo", uid: "bot", e, f: 0, at: 1 }];
  monta({ etiqueta: `Reto ${i + 1} de 5`, consigna: `${R.n}. ${R.d}`, falta: () => falta(), entrada: nota || (hecho ? "Práctica" : n > 1 ? `Intento ${n}` : R.n) });
}
/* Lo que faltó de la consigna, si el gol no la cumplió. */
const falta = () => { const h = est.hist[0], F = p.reto && TP_RETOS[p.reto.i].falta; return h && !h.contra && F ? F(h) : ""; };
function entra() {
  $("menu").hidden = true; $("fin").hidden = true; $("campo").hidden = false; $("aMenu").hidden = false;
  document.body.classList.add("jugando"); document.body.classList.remove("retando");
}
function monta(mas) {
  ctl = crearTapitas({ uid: "yo", oro: e => (local() ? 0 : metal(e)), falta: () => "", consejo: !local() && !p.reto && Object.values(cta.jug).reduce((a, n) => a + n, 0) < 3, guiaLarga: !p.reto && ["facil", "suave"].includes(nivel()), etiqueta: enCopa() ? RONDAS[p.copa.r] : "", llave: enCopa() ? l => llave(l, p.copa, p.copa.r) : null, apodo: local() ? "" : (TP_ESTILOS[p.estilo] || { d: "" }).d, local: local(), margen: 6, jugar: mete, salidaFx, ahora: () => Date.now(), terminar: acaba, listo: () => { if (est.fase === "fin") muestraFin(); }, ...mas });
  ctl.montar($("campo")); reduce(); ctl.actualizar(p, est); window.scrollTo(0, 0); robot();
}
function acaba() {
  const gane = est.ganador === "yo"; nuevas = [];
  if (p.reto) { if (gane && !falta()) { const x = retos(), i = p.reto.i, a = sumaE(x); if (x.dia === p.reto.d) anota(() => { sumaGoles(); if (!x.sal[i]) x.sal[i] = p.reto.n; if (x.sal.every(Boolean) && x.ultimo !== x.dia) { x.racha++; x.ultimo = x.dia; } cta.est += Math.max(0, sumaE(x) - a); cta.dia = Math.max(cta.dia, sumaE(x)); cta.dias = Math.max(cta.dias, x.racha); pon(".retos", x); }); } }
  else if (!local() && est.ganador) anota(() => { const k = enCopa() ? COPAS[p.copa.t].l[p.copa.r] : op.rival; sumaGoles(); cta.jug[k] = (cta.jug[k] || 0) + 1; if (gane) { cta.gan[k] = (cta.gan[k] || 0) + 1; if (!est.goles[1]) cta.invicta++; } cta.per = gane ? 0 : cta.per + 1; if (gane && enCopa() && p.copa.r === 3) { const e = est.equipo[0]; vit.copas = vit.copas.concat(e).slice(-400); met[e] = Math.max(metal(e), p.copa.t); op.copaT = Math.min(3, p.copa.t + 1); } vit.va = gane ? vit.va + 1 : 0; vit.mejor = Math.max(vit.mejor, vit.va); });
  /* La copa perdona una derrota: queda una revancha para toda la llave. */
  if (enCopa() && est.ganador) {
    const e = est.equipo[0]; copa = gane ? (p.copa.r < 3 ? { r: p.copa.r + 1, riv: p.copa.riv, u: p.copa.u, e } : null) : p.copa.u ? null : { r: p.copa.r, riv: p.copa.riv, u: 1, e }; guardaCopa(p.copa.t);
  }
  if (!p.reto) { if (!local()) pon(".equipo", { e: est.equipo[0] }); }
  p.fin = { at: Date.now() }; guarda(); if (!ctl.ocupado()) muestraFin();
}
function muestraFin() {
  clearTimeout(finT);
  finT = setTimeout(() => {
    $("finEq").textContent = p.reto ? "Repetir" : "Cambiar equipo";
    if (p.reto && est.ganador !== "yo") return reta(p.reto.i, p.reto.n + 1);     // en contra
    if (p.reto && falta()) return reta(p.reto.i, p.reto.n + 1, falta());
    if (p.reto) return finReto();
    const g = est.ganador, k = tpKits(...est.equipo, local() ? 0 : metal(est.equipo[0])), gana = !g ? -1 : g === "eq:a" ? 0 : g === "eq:b" ? 1 : est.bando[g], bien = !!g && (local() || g === "yo"), n = u => (est.dos ? est.bandos[est.bando[u]].map(x => p.jugadores[x].nombre.replace("Jugador ", "J")).join(" y ") : p.jugadores[u].nombre);
    $("fin").className = (!g ? "" : bien ? "bien" : "mal") + (enCopa() && p.copa.r === 3 && g === "yo" ? " campeon" : "");
    $("finT").className = bien ? "tp-letra" : "";
    $("finT").textContent = !g ? "Empate" : local() ? (k[gana].n.length < 11 || innerHeight <= 520 ? `¡Ganó ${k[gana].n}!` : `¡Ganó!\n${k[gana].n}`) : g === "yo" ? "¡Ganaste!" : "Ganó el robot";
    $("finM").innerHTML = [0, 1].map(b => `<div class="${b === gana ? "gan" : ""}"><span>${b === gana && bien && !enCopa() ? COPA : ""}</span><canvas></canvas><b>${k[b].n}</b><small translate="no">${n(est.asientos[b])}</small></div>`).join(`<strong>${est.goles[0]}<i>–</i>${est.goles[1]}</strong>`);
    $("finM").querySelectorAll("canvas").forEach((c, b) => copia(c, icono(k[b])));
    $("finK").innerHTML = enCopa() && p.copa.r === 3 && g === "yo" ? COPA : ""; $("finM").classList.toggle("dosl", k.some(x => x.n.length > 12));
    /* La llave: lo ganado, dónde va y lo que falta. */
    const R = enCopa() ? p.copa.r : -1, campeon = R === 3 && g === "yo"; $("finEq").hidden = enCopa() && !!copa; $("finK").className = enCopa() ? "t" + p.copa.t : "";
    $("finC").hidden = R < 0;
    if (R >= 0) {
      if (campeon) $("finT").textContent = "¡Campeón!"; else if (g === "yo") $("finT").textContent = "¡A " + ["", "cuartos", "la semifinal", "la final"][R + 1] + "!"; else if (g) $("finT").textContent = (copa ? "Perdiste en " : "Fuera en ") + ["octavos", "cuartos", "semifinal", "la final"][R];
      llave($("finC"), p.copa, R, g === "yo" ? "si" : g ? "no" : "");
    }
    const d = est.datos, fila = (t, a, b) => `<li><b>${a}</b><span>${t}</span><b>${b}</b></li>`;
    $("finS").innerHTML = fila("Tiros", d[0].tiros, d[1].tiros) + fila("Tocaron la pelota", d[0].toques, d[1].toques) + fila("Pases", d[0].pases, d[1].pases) + fila("Al palo", d[0].palos, d[1].palos) + fila("Goles por banda", ...[0, 1].map(b => est.hist.filter(h => h.b === b && h.banda && !h.contra).length));
    const cs = bien ? [k[gana].a, k[gana].b, "#ffd84a", "#fff"] : [];
    $("lluvia").innerHTML = cs.length ? Array.from({ length: 70 }, (x, i) => `<i style="left:${(i * 37.7) % 100}%;background:${cs[i % 4]};animation-delay:${-((i * 0.61) % 4).toFixed(2)}s;animation-duration:${2.6 + (i % 7) * 0.3}s"></i>`).join("") : "";
    $("otra").textContent = R >= 0 ? (g && g !== "yo" && copa ? "Usar tu revancha" : campeon ? `Copa de ${COPAS[op.copaT].n}` : g && g !== "yo" ? "Nueva copa" : !g ? "Repetir el partido" : "Siguiente rival") : g && !bien ? "Revancha" : "Jugar otra";
    pintaNuevas(campeon ? `${metal(est.equipo[0]) === p.copa.t ? `Las tapas de ${k[0].n} ahora son de ${COPAS[p.copa.t].n.toLowerCase()}` : `Copa de ${COPAS[p.copa.t].n}`}` : ""); $("fin").hidden = false; tpCabe($("finT")); $("otra").focus({ preventScroll: true });
  }, 700);
}
const pintaNuevas = t => { const l = nuevas.map(n => `Medalla: <b>${n}</b>`); if (t) l.unshift(`<b>${t}</b>`); $("finN").hidden = !l.length; $("finN").innerHTML = l.slice(0, 2).map(x => `<span>${ESTRELLA(true)}${x}</span>`).join("") + (l.length > 2 ? `<span>y ${l.length - 2} más</span>` : ""); };
function finReto() {
  const x = retos(), n = tpEstrellas(x.sal[p.reto.i]), k = tpKits(...est.equipo), falta = x.sal.findIndex(v => !v), todo = falta < 0;
  $("finEq").hidden = false; $("fin").className = "bien reto"; $("finT").className = "tp-letra"; $("finT").textContent = todo ? "¡Los cinco!" : "¡Resuelto!";
  $("finM").innerHTML = `<div class="ests">${[1, 2, 3].map(i => ESTRELLA(i <= n)).join("")}</div><p>${p.reto.hecho ? "Era práctica: valen las estrellas de la primera vez" : p.reto.n === 1 ? "A la primera" : `En ${p.reto.n} intentos`}. Llevas <b>${sumaE(x)} de 15</b> hoy.${todo ? (x.racha > 1 ? ` Van ${x.racha} días seguidos.` : " Mañana hay otros cinco.") : ""}</p>`;
  $("finK").innerHTML = ""; $("finC").hidden = false; $("finC").innerHTML = `<ol class="retl">${TP_RETOS.map((R, i) => `<li><button type="button" data-reto="${i}" class="${i === p.reto.i ? "va" : ""}"><b>${i + 1}</b><span>${[1, 2, 3].map(q => ESTRELLA(q <= tpEstrellas(x.sal[i]))).join("")}</span></button></li>`).join("")}</ol>`;
  $("finS").innerHTML = ""; const cs = [k[0].a, k[0].b, "#ffd84a", "#fff"];
  $("lluvia").innerHTML = Array.from({ length: 50 }, (z, i) => `<i style="left:${(i * 37.7) % 100}%;background:${cs[i % 4]};animation-delay:${-((i * 0.61) % 4).toFixed(2)}s;animation-duration:${2.6 + (i % 7) * 0.3}s"></i>`).join("");
  $("otra").textContent = todo ? "Volver al menú" : "Siguiente reto";
  pintaNuevas(""); $("fin").hidden = false; tpCabe($("finT")); $("otra").focus({ preventScroll: true });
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
/* La flechita: hacia atrás, al revés de la línea de puntos. */
    g.save(); g.translate(200, 103); g.rotate(Math.atan2(57, -130)); g.beginPath(); g.moveTo(70, -8); g.lineTo(122, -13); g.lineTo(122, -34); g.lineTo(176, 0); g.lineTo(122, 34); g.lineTo(122, 13); g.lineTo(70, 8); g.closePath();
    g.lineJoin = "round"; g.lineWidth = 14; g.strokeStyle = "#0c2415c9"; g.stroke(); g.fillStyle = "#ffb02e"; g.fill(); g.restore(); pon(200, 103, 1.45);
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
$("menu").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b) return; const k = b.dataset.k, v = b.dataset.v; if (k === "modo") op.rival = v === "robot" ? (esNivel(op.nivel) ? op.nivel : "facil") : v; else if (k === "rival") op.rival = op.nivel = v; else op[k] = Number(v); pintaMenu(); const n = document.querySelector(`[data-k="${k}"][aria-checked=true]`); if (n) n.focus(); });
$("menu").addEventListener("keydown", e => {
  const b = e.target.closest("[data-k]"), n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!b || !n) return;
  const l = [...b.parentElement.children]; e.preventDefault(); l[(l.indexOf(b) + n + l.length) % l.length].click();
});
$("jugar").onclick = () => parte(op.rival === "copa" ? guardado(true) : null); $("sigue").onclick = () => { const g = guardado(false); if (g) parte(g); };
const siguiente = () => { const i = retos().sal.findIndex(v => !v); if (i >= 0) return reta(i); aMenu(); };
$("otra").onclick = () => (p && p.reto ? siguiente() : parte(null, true)); $("finEq").onclick = () => (p && p.reto ? reta(p.reto.i) : parte());
$("vit").onclick = () => { vuelve = "vit"; $("trof").setAttribute("aria-label", "Tus trofeos"); $("trofX").textContent = "Listo"; abreTrofeos(); }; let vuelve = "vit"; const cierraTrof = () => { $("trof").hidden = true; $(vuelve).focus({ preventScroll: true }); };
$("trofX").onclick = cierraTrof; $("trof").onclick = e => { if (e.target === $("trof")) cierraTrof(); }; $("trof").onkeydown = e => { if (e.key === "Escape") cierraTrof(); };
/* La lista del día, con lo que pide cada reto. */
$("retos").onclick = () => {
  const x = retos(), sig = Math.max(0, x.sal.findIndex(v => !v));
  $("trofC").innerHTML = `<h2>Retos de hoy</h2><p class="rp">Cinco jugadas, las mismas para todos. A la primera son tres estrellas.</p><ol class="rl">${TP_RETOS.map((R, i) => `<li><button type="button" data-i="${i}" class="${i === sig ? "va" : ""}"><b class="rn">${i + 1}</b><span><b>${R.n}</b><small>${R.d}</small></span><i>${[1, 2, 3].map(n => ESTRELLA(tpEstrellas(x.sal[i]) >= n)).join("")}</i></button></li>`).join("")}</ol>`;
  for (const b of $("trofC").querySelectorAll("[data-i]")) b.onclick = () => { $("trof").hidden = true; reta(Number(b.dataset.i)); };
  $("trof").setAttribute("aria-label", "Retos de hoy"); vuelve = "retos"; $("trofX").textContent = "Volver"; $("trof").hidden = false; $("trofC").scrollTop = 0; $("trofC").querySelector(".va").focus({ preventScroll: true });
};
$("finC").onclick = e => { const b = e.target.closest("[data-reto]"); if (b) reta(Number(b.dataset.reto)); }; $("aMenu").onclick = $("finMenu").onclick = aMenu;
/* El idioma va en la cabecera: flotando tapaba los textos. */
{ let n = 0; const pasa = () => { const f = document.querySelector(".i18n-flota"); if (f) $("nota").before(f); else if (++n < 20) setTimeout(pasa, 150); }; pasa(); }
/* El iPhone agranda la página con dos dedos aunque se pida que no: en medio
   de un partido quedaba pegada. */
document.addEventListener("gesturestart", e => { if (p) e.preventDefault(); });
pintaMenu(); abreDemo(); requestAnimationFrame(pintaComo); tpLetra(document.querySelector("#hero h1")); tpLetra($("finT"));
window.__tp = { est: () => est, mete, op, tpPiensa, reta, p: () => p };   // para las pruebas y la portada
