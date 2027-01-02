/* Mundos Partidos: el reloj de la pelea, los modos y quién aprieta qué.
   Sesenta pasos por segundo pase lo que pase con la pantalla: el motor
   (juegos/duelo/motor.js) no se entera de los cuadros que se dibujan. */
import MOT from "../../../juegos/duelo/motor.js";
import { Vista } from "./vista.js";
import { Interfaz } from "./interfaz.js";
import { Control, TECLAS } from "./control.js";
import { Sonido } from "./sonido.js";

const raiz = document.getElementById("duelo"), lienzo = document.getElementById("lienzo"), PASO = 1000 / 60, { B } = MOT;
const medio = q => { try { return matchMedia(q).matches; } catch (_) { return false; } }, celu = medio("(pointer:coarse)");
const op = { musica: 70, suave: medio("(prefers-reduced-motion:reduce)"), calidad: celu ? 1 : 2, vibra: true, id: "crupier", nivel: 1 };
try { Object.assign(op, JSON.parse(localStorage.getItem("duelo.op") || "{}")); } catch (_) {}
const guarda = () => { try { localStorage.setItem("duelo.op", JSON.stringify(op)); } catch (_) {} };

const son = new Sonido(), control = new Control(); let fotos = null, vista = null, est = null, bots = [null, null], M = { modo: "menu", humanos: [false, false] }, pausado = false, listo = false, ant = 0, ac = 0, vuelve = null, finT = 0, rival = 0, guion = null, para = false, semilla = (Date.now() ^ 0x5f3) | 0;
/* En el menú pelean solos detrás y sin ruido. */
const oreja = { toca: (n, o) => { if (M.modo !== "menu") son.toca(n, o); }, sigue: (n, v, q) => { if (M.modo !== "menu") son.sigue(n, v, q); } };
const ui = new Interfaz(raiz, accion); control.tactil(raiz);
const NOMBRES = { Space: "Espacio", Enter: "Enter" };
function tecla(i, b) { const P = control.pads(), mio = control.dos ? (P.length > 1 ? true : i === 1 && P.length > 0) : P.length > 0 && !control.ultTecla; if (mio && window.Mando) return Mando.glifo({ DEFIN: "rt", DESP: "l3" }[b]); if (!control.dos && control.usoTactil) return ""; const m = TECLAS[control.dos ? "dos" : "uno"][i]; const k = Object.keys(m).find(x => m[x] === B[b]) || ""; return NOMBRES[k] || k.replace(/^Key/, ""); }

function pelea(modo, quien, humanos, nivel) {
  semilla = (semilla * 1103515245 + 12345) | 0; est = MOT.nueva({ quien, semilla, entreno: modo === "practica", entrada: modo === "menu" ? 30 : 150, }); M = { modo, humanos, dos: modo === "dos", nivel, quien, tactil: celu || control.usoTactil, tecla }; bots = [0, 1].map(i => humanos[i] ? null : MOT.robot(nivel, semilla + i * 77)); control.dos = modo === "dos"; control.suelta(); ac = 0; finT = 0; pausado = false; vista.menu = modo === "menu"; vista.tactil = M.tactil && humanos[0]; vista.nuevaPelea(est);
  if (modo === "menu") { ui.fuera(); control.activo = false; } else { ui.menu(null); ui.pelea(est, M); ui.arranca(est); control.activo = true; consejos(); } document.documentElement.classList.toggle("md-jugando", modo !== "menu"); musica();
}
const musica = () => { son.volMusica(op.musica / 100 * .58 * (M.modo === "menu" ? .6 : 1)); son.musica(["feria", "islas", "espacio"][Math.min(2, (est ? est.ronda : 1) - 1)]); };
const cual = () => control.pads().length && !control.ultTecla ? "mando" : celu || control.usoTactil ? "tactil" : "teclado";
const alMenu = () => { pelea("menu", ["crupier", "payaso"], [false, false], 1); ui.menu("portada"); };
function consejos() {
  if (!M.humanos[0] && !M.humanos[1] || M.tactil && M.modo !== "practica") return ui.consejo(""); const k = t => `<kbd translate="no">${t}</kbd>`, g = n => window.Mando ? Mando.glifo(n) : n;
  ui.consejo(M.tactil ? "Toca golpe varias veces y luego embestir" : M.dos ? "" : control.pads().length ? `${g("x")} golpe · ${g("y")} fuerte · ${g("b")} energía · ${g("rb")} poder · ${g("lb")} cubrir · ${g("a")} embestir` : `${k("J")} golpe · ${k("K")} fuerte · ${k("L")} energía · ${k("I")} poder · ${k("U")} cubrir · ${k("Espacio")} embestir`, M.modo === "practica" ? 0 : 15000);
}
function pausa(v) { if (!est || M.modo === "menu" || est.fase === "fin" || pausado === v) return; pausado = v; control.activo = !v; control.suelta(); son.duerme(v); ui.menu(v ? "pausa" : null); if (v) { const b = raiz.querySelector("[data-a=rival]"); b.hidden = raiz.querySelector("[data-a=fatal]").hidden = M.modo !== "practica"; b.textContent = ["El rival: quieto", "El rival: se cubre", "El rival: pelea"][rival]; } document.documentElement.classList.toggle("md-enpausa", v); }
function accion(a, x) {
  son.prende(); if (a === "pasa") return son.toca("pasa"); if (a === "elige") return son.toca("elige"); if (a !== "pausa" && !a.startsWith("op:")) { if (pausado && a !== "sigue" && !/controles|opciones|golpes|vuelve|rival|pantalla|fatal/.test(a)) { pausado = false; son.duerme(false); document.documentElement.classList.remove("md-enpausa"); } son.toca("acepta"); }
  if (a.startsWith("elige:")) return ui.elige(a.slice(6), op.id, op.nivel); if (a.startsWith("op:")) return opcion(a.slice(3), x);
  switch (a) {
    case "ver": return pelea("ver", Math.random() < .5 ? ["crupier", "payaso"] : ["payaso", "crupier"], [false, false], 1);
    case "pelear": { op.id = ui.id; op.nivel = ui.n; guarda(); const o = MOT.ORDEN.find(i => i !== ui.id); rival = 0; return pelea(ui.modo, [ui.id, o], [true, ui.modo === "dos"], ui.modo === "maquina" ? ui.n : 1); }
    case "pausa": return pausa(true); case "sigue": return pausa(false); case "otra": return pelea(M.modo, M.quien, M.humanos, M.nivel); case "cambia": { const m = M.modo; alMenu(); return ui.elige(m, op.id, op.nivel); }
    case "golpes": vuelve = ui.viendo; ui.golpes(M.modo === "menu" ? op.id : M.quien[0], cual()); return ui.menu("golpes");
    case "fatal": pausa(false); ui.grita("", "", 1); MOT.ensayaFatal(est, 0); for (const e of est.ev) { vista.suceso(est, e); ui.suceso(est, e); } est.ev = []; return;
    case "menu": return alMenu(); case "controles": vuelve = ui.viendo; ui.tabla(M.dos ? "dos" : control.pads().length ? "mando" : celu ? "tactil" : "teclado"); return ui.menu("como"); case "opciones": vuelve = ui.viendo; ui.opciones(op); return ui.menu("op"); case "vuelve": return ui.menu(vuelve || "portada");
    case "rival": rival = (rival + 1) % 3; x.textContent = ["El rival: quieto", "El rival: se cubre", "El rival: pelea"][rival]; return; case "pantalla": return completa();
  }
}
function opcion(k, v) { op[k] = v; guarda(); if (k === "musica") musica(); if (k === "suave") vista.suave(v); if (k === "calidad") rehace(); }
function completa() { const d = document, e = d.documentElement; try { if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { const r = (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: "hide" }); if (r && r.catch) r.catch(() => {}); } } catch (_) {} }

function paso() {
  vista.guarda(est); const hu = guion || control.lee(), m = [0, 1].map(i => { if (!M.humanos[i]) { if (M.modo === "practica" && rival < 2) return rival && est.f[0].e !== "libre" ? B.GUARDIA : 0; return MOT.piensa(est, i, bots[i]); } return hu[i]; });
  for (let i = 0; i < 2; i++) if (M.humanos[i] && m[i] & B.DEFIN && est.f[i].ki < MOT.KI && est.f[i].vida <= MOT.VIDA / 2 && !est.f[i].usoDesp && est.fase !== "remate") m[i] = m[i] & ~B.DEFIN | B.DESP;      // «final» sin energía despierta
  MOT.paso(est, m[0], m[1]);
  for (const e of est.ev) { vista.suceso(est, e); ui.suceso(est, e); if (e.k === "ronda" || e.k === "pelea") musica(); if (op.vibra && M.modo !== "menu" && (e.k === "golpe" && !e.multi && e.fza > 1 || e.k === "ko" || e.k === "cinegolpe" || e.k === "remate" || e.k === "hito" || e.k === "castillo")) for (let i = 0; i < 2; i++) if (M.humanos[i]) control.vibra(i, e.k === "golpe" && e.fza < 3 ? .5 : 1, e.k === "golpe" ? 110 : 220); }
  son.ten = Math.min(est.f[0].vida, est.f[1].vida) < 300 ? 1 : 0;
}
function cuadro(t) {
  requestAnimationFrame(cuadro); if (!listo || para) return; const ms = Math.min(100, Math.max(0, t - ant)); ant = t; if (pausado || document.hidden || window.Gira && Gira.puesta && Gira.puesta() && M.modo !== "menu") { son.cuadro(); return; }
  ac += ms; let n = 0; while (ac >= PASO - .2 && n < 5) { paso(); ac -= PASO; n++; if (M.modo === "menu" && est.fase === "fin" && est.tf > 200) { pelea("menu", ["crupier", "payaso"], [false, false], 1); } } if (n === 5) ac = 0;
  vista.dibuja(est, ms / 1000, Math.max(0, Math.min(1, ac / PASO)), MOT); vista.ritmo(ms); ui.cuadro(est, ms / 1000); son.cuadro();
  if (M.modo !== "menu" && est.fase === "fin" && !finT && est.tf > 110) { finT = 1; control.activo = false; ui.final(est, M); }
}
function mide() { const r = raiz.getBoundingClientRect(); if (vista && r.width && r.height) vista.tam(r.width, r.height, window.devicePixelRatio || 1); raiz.classList.toggle("md-alto", r.height > r.width); }
function monta() { vista = new Vista(document.getElementById("lienzo"), { calidad: op.calidad, sonido: oreja }); vista.suave(op.suave); vista.cosas.fotos = fotos; vista.letrero = (n, p) => { if (M.modo !== "menu") ui.numero(n, p); }; vista.remato = q => { if (M.modo !== "menu") ui.remato(q); }; vista.rotulo = (q, n) => { if (M.modo !== "menu") ui.rotulo(q, n, est); }; }
/* Cambiar la calidad rehace el dibujo entero en un lienzo nuevo; la pelea sigue donde iba. */
function rehace() { const v = document.getElementById("lienzo"), n = v.cloneNode(false); vista.libera(); v.replaceWith(n); monta(); mide(); vista.quienes(est.f.map(f => f.id)); vista.lugar.pon(["feria", "islas", "espacio"][Math.min(2, est.ronda - 1)]); vista.menu = M.modo === "menu"; vista.tactil = M.tactil && M.humanos[0]; vista.grieta = est.ronda === 1 && est.fase !== "entrada" ? 1 : 0; vista.dibuja(est, .016, 1, MOT); vigila(n); }
function vigila(c) { const mio = () => c === document.getElementById("lienzo"); c.addEventListener("webglcontextlost", e => { if (mio()) { e.preventDefault(); listo = false; } }); c.addEventListener("webglcontextrestored", () => { if (mio()) { rehace(); listo = true; } }); }

try { monta(); } catch (e) { console.error(e); ui.menu("falla"); document.documentElement.classList.add("md-listo"); }
if (vista) {
  fotos = vista.retratos(MOT); vista.cosas.fotos = fotos; ui.retratos(fotos); alMenu(); mide(); vigila(lienzo); new ResizeObserver(mide).observe(raiz); addEventListener("resize", mide);
  addEventListener("keydown", e => { control.ultTecla = true; ui.porTecla = true; son.prende(); if (e.code === "Escape" || e.code === "KeyM" && false) { if (/como|op|golpes/.test(ui.viendo)) accion("vuelve"); else if (ui.viendo === "elige") accion("menu"); else if (M.modo !== "menu") pausado ? pausa(false) : pausa(true); } if (e.code === "Space" && e.target === document.body) e.preventDefault(); });
  addEventListener("pointerdown", e => { ui.porTecla = false; son.prende(); if (e.pointerType === "touch" && !control.usoTactil) { control.usoTactil = true; M.tactil = true; if (M.modo !== "menu") { ui.tac.hidden = !M.humanos[0]; vista.tactil = M.humanos[0]; } } }, true);
  addEventListener("gamepadconnected", () => { control.ultTecla = false; consejos(); }); document.addEventListener("visibilitychange", () => { if (document.hidden) { if (M.modo !== "menu") pausa(true); else son.duerme(true); } else if (!pausado) son.duerme(false); ant = performance.now(); }); addEventListener("blur", () => { if (M.humanos[0] && document.activeElement && document.activeElement.tagName !== "IFRAME") pausa(true); });
  if (!document.documentElement.requestFullscreen && !document.documentElement.webkitRequestFullscreen) raiz.querySelector(".md-pant").hidden = true;
  if (window.Mando) Mando.configura({ stick: null, flechas: false, botones: { start: () => { if (M.modo !== "menu") pausa(!pausado); } }, menu: () => M.modo === "menu" || pausado || est.fase === "fin" && finT, inicio: ".md-p:not([hidden]) button", pistas: [["x", "golpe"], ["y", "fuerte"], ["b", "energía"], ["a", "embestir"], ["rb", "poder"], ["lb", "cubrir"], ["rt", "final"], ["start", "pausa"]] });
  /* Para las pruebas y para grabar portadas: detiene el reloj y avanza a pedido. */
  if (/[?&]prueba\b/.test(location.search)) window.Duelo = { MOT, vista, ui, control, son, accion, pelea, get est() { return est; }, get M() { return M; }, set para(v) { para = v; }, bot(i, n, s = 5) { M.humanos[i] = false; bots[i] = MOT.robot(n, s); },
    avanza(n, a = null, b = null, ve = true) { for (let i = 0; i < n; i++) { const h = M.humanos.slice(); guion = [a || 0, b || 0]; M.humanos = [a !== null, b !== null]; for (let k = 0; k < 2; k++) bots[k] = bots[k] || MOT.robot(1, 9 + k); paso(); M.humanos = h; guion = null; } if (ve) { vista.dibuja(est, n / 60, 1, MOT); ui.cuadro(est, n / 60); } } };
  listo = true; ant = performance.now(); document.documentElement.classList.add("md-listo"); requestAnimationFrame(cuadro);
}
