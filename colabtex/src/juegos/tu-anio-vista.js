/* «Tu año en Paginita» — lo que se ve. El año contado con cubitos: cada
   partida es uno, del color de su juego, y los mismos cubitos caen, arman
   el número, la portada del juego favorito, las torres, la copa, el planeta…
   al ritmo de la canción. El cálculo es de tu-anio.js, el 3D de
   src/anio3d/ (paquete aparte), la canción y los efectos de
   tu-anio-sonido.js y la imagen para compartir de tu-anio-poster.js.

   - Una capa fija colgada de <body> (`.jg-an`), fuera de #pantalla: la
     ruta `#anio` la abre sobre el salón y cerrarla vuelve a él.
   - Los textos son HTML encima del lienzo (se traducen y se leen con lector
     de pantalla); el 3D es solo imagen. La figura se encuadra en el hueco
     que dejan los textos (`region`), que se mide después de pintarlos: así
     nunca se pisan, sea cual sea la pantalla.
   - Un solo reloj (`tEsc`, en segundos) mueve textos, cubos y barra, y se
     detiene con la pausa. Los textos con `data-en`/`data-hasta` aparecen y
     se van en ese pulso.
   - Sin WebGL (`.sin3d`) la historia se cuenta igual, con los textos sobre
     el color de cada escena. */
import { resumenAnio, formato, cubitos, coloresVivos, tintaSobre } from "./tu-anio.js";
import { creaSonido, T, COMPAS, GOLPE } from "./tu-anio-sonido.js";
import { dibujaTarjeta } from "./tu-anio-poster.js";
import { cederMusica } from "./sonido.js";

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const nom = s => `<span translate="no">${esc(s)}</span>`;
const lee = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } };
const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
const quieto = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const plural = (n, uno, varios) => (n === 1 ? uno : varios);

/* Fondo, tinta y acento de cada escena; `noche` oscurece las orillas, `luz` es un resplandor tras la figura y
   `c` es lo que dura, en compases. */
const ESCENAS = {
  portada: { f: "#ff4b33", t: "#ffffff", a: "#ffe08a", c: 4 }, partidas: { f: "#1d1145", t: "#ffffff", a: "#ffd23f", c: 4, noche: 0.4 },
  adivina: { f: "#1c46f2", t: "#ffffff", a: "#ffd23f", c: 4 }, favorito: { f: "#ffc928", t: "#231338", a: "#231338", c: 4 },
  torres: { f: "#ffe6c2", t: "#2a1238", a: "#d3222f", c: 4 }, variedad: { f: "#ff7ab6", t: "#3a0a2e", a: "#6b0f4f", c: 4 },
  victorias: { f: "#d81e4a", t: "#ffffff", a: "#ffd23f", c: 4 }, rival: { f: "#2b1b6b", t: "#ffffff", a: "#ffd23f", c: 4, noche: 0.3 },
  marca: { f: "#15112e", t: "#ffffff", a: "#ffd23f", c: 4, noche: 0.6, luz: "#3a2c86" }, logros: { f: "#12b5cb", t: "#06283d", a: "#7a0f4c", c: 4 },
  monedas: { f: "#0a5b46", t: "#ffffff", a: "#ffd23f", c: 4 }, constancia: { f: "#1c0b12", t: "#ffffff", a: "#ffb03a", c: 4, noche: 0.6, luz: "#6e2205" },
  personalidad: { f: "#6a22e6", t: "#ffffff", a: "#ffd23f", c: 6 }, final: { f: "#120c33", t: "#ffffff", a: "#ffd23f", c: 0, noche: 0.6 }
};
const YO = "#ffd23f", EL = "#36d6ff";

const ICO = {
  si: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  no: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  pausa: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>', sigue: '<path d="M7 4.5v15l12-7.5z"/>',
  cierra: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'
};
const ico = k => `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">${ICO[k]}</svg>`;

/* Un renglón que entra desde abajo de su propia línea. `en`/`hasta`: en qué
   pulso aparece y se va. */
const R = (html, cl = "", en = 0, hasta = 0) => `<div class="jg-an-r ${cl}" data-en="${en}"${hasta ? ` data-hasta="${hasta}"` : ""}><div>${html}</div></div>`;
/* El número que sube; el lector de pantalla lee el final, una sola vez. */
const cuenta = (n, dur) => `<span data-cuenta="${Math.round(n)}" data-dur="${dur}" aria-hidden="true">${formato(quieto() ? n : 0)}</span><span class="jg-an-lee">${formato(n)}</span>`;

/* Los textos de cada lámina: [arriba, abajo]. En pantallas anchas van
   juntos en la columna izquierda; en el celular, sobre y bajo la figura. */
function textos(l, r) {
  switch (l.tipo) {
    case "portada":
      return [(r.plano ? R(String(l.anio), "cifra") : "") + R("Tu año en Paginita", "tit") + R(r.vacio ? `Hola, ${nom(l.nombre)}. Todavía no hay mucho que contar: juega unas partidas y vuelve antes de que termine el año.` : `Hola, ${nom(l.nombre)}. ${r.total >= 100 ? "Jugaste mucho más de lo que crees." : "Mira todo lo que jugaste."}`, "txt", 1),
        r.vacio ? R(`<button class="jg-an-boton" data-an="jugar">Ir a jugar</button>`, "bot", 2) : R(`<button class="jg-an-boton jg-an-empezar" data-an="empezar">Empezar</button>`, "bot", 2) + R("Sube el volumen: va con música.", "nota", 3)];
    case "partidas": {
      const h = r.plano ? 0 : 8;   // sin 3D no hay número en cubos: se queda el de letras
      return [R("Este año jugaste", "tit", 0, h) + R(cuenta(l.total, 7), "cifra", 0, h) + R(plural(l.total, "partida", "partidas"), "tit", 1, h) + (r.plano ? "" : R(plural(l.total, "Es toda tuya", "Todas tuyas"), "tit", 8)),
        R(`${l.sala ? `<b>${formato(l.sala)}</b> en salas con otras personas` : ""}${l.sala && l.club ? " y " : ""}${l.club ? `<b>${formato(l.club)}</b> en el Solo Club` : ""}.`, "txt", 9)
        + R(l.pct >= 50 ? `Estás en el <b>${Math.max(1, 100 - l.pct)}%</b> que más jugó.` : l.pct >= 20 ? `Jugaste más que el <b>${l.pct}%</b> de la gente.` : "", "txt", 10)
        + (r.frase ? R(r.frase, "nota", 11) : "")];
    }
    case "adivina":
      return [R("¿Cuál fue tu juego del año?", "tit"),
        `<div class="jg-an-ops">${l.opciones.map((x, i) => `<button class="jg-an-op jg-an-r" data-en="${2 + i}" data-an="opcion" data-j="${esc(x.j)}">${x.foto ? `<img src="${esc(x.foto)}" alt="" width="160" height="120">` : `<i>${esc(x.icono)}</i>`}<b>${nom(x.nombre)}</b></button>`).join("")}</div>` + R("Elige antes de que se llene la barra.", "nota", 5)];
    case "favorito": {
      const a = r.apuesta, bien = a && a === l.juego.j, dijo = a && !bien ? (r.juegos.find(x => x.j === a) || {}).nombre : "";
      return [R(bien ? "¡Lo sabías!" : dijo ? `No era ${nom(dijo)}: fue` : "Tu juego del año fue", "sub") + R(nom(l.juego.nombre), "tit gran", 1) + (l.juego.foto ? `<img class="jg-an-solo2d" src="${esc(l.juego.foto)}" alt="">` : ""),
        R(`<b>${formato(l.juego.n)}</b> ${plural(l.juego.n, "partida", "partidas")}`, "sub", 6) + R(l.pctFav >= 50 ? `Más de la mitad de tu año: el ${l.pctFav}% de todo lo que jugaste.` : `El ${l.pctFav}% de todo lo que jugaste.`, "txt", 7)];
    }
    case "torres":
      return [R(l.top.length === 2 ? "Estos fueron tus dos juegos" : `Tus ${l.top.length} más jugados`, "tit"),
        R(`${nom(l.top[0].nombre)} le sacó <b>${formato(l.top[0].n - l.top[1].n)}</b> ${plural(l.top[0].n - l.top[1].n, "partida", "partidas")} de ventaja a ${nom(l.top[1].nombre)}.`, "txt", 9)
        + `<ol class="jg-an-solo2d jg-an-lista">${l.top.map(x => `<li>${nom(x.nombre)} <b>${formato(x.n)}</b></li>`).join("")}</ol>`];
    case "variedad":
      return [R(plural(l.n, "Un solo juego", `Probaste ${cuenta(l.n, 3)} juegos`), "tit"),
        (l.generos > 1 ? R(`De <b>${l.generos}</b> géneros distintos. Este es tu planeta: cada franja es un juego.`, "txt", 3) : "")
        + (l.joya ? R(`Al que menos le diste fue ${nom(l.joya.nombre)}, con ${plural(l.joya.n, "una sola partida", `${formato(l.joya.n)} partidas`)}. Merece otra oportunidad.`, "txt", 6) : "")];
    case "victorias":
      return [R(l.ganadas ? `Ganaste ${cuenta(l.ganadas, 4)} ${plural(l.ganadas, "vez", "veces")}` : "La primera victoria está cerca", "tit"),
        R(`Fueron <b>${formato(l.jugadas)}</b> partidas contra otras personas. La copa se llenó hasta donde ganaste: el <b>${l.tasa}%</b>.`, "txt", 4)];
    case "rival":
      return [R("Tu rival del año fue", "sub") + R(nom(l.nombre), "tit gran", 1),
        R(`<i style="background:${YO}"></i>${nom(r.nombre)} <b>${l.yo}</b>`, "ley", 3) + R(`<i style="background:${EL}"></i>${nom(l.nombre)} <b>${l.el}</b>`, "ley", 4)
        + R(`Se cruzan en <b>${l.tablas}</b> clasificaciones. ${l.yo > l.el ? "Vas ganando: que no se confíe." : l.yo < l.el ? "Te va ganando: el 2027 es la revancha." : "Van empatados. Esto no puede quedar así."}`.replace("2027", r.anio + 1), "txt", 6)];
    case "marca":
      return [R("Tu mejor marca", "sub") + R(esc(l.valor.charAt(0).toUpperCase() + l.valor.slice(1)), "tit gran", 1) + R(esc(l.nombre), "sub", 2),
        R(`${l.puesto === 1 ? "Nadie te gana:" : "Quedaste en el"} puesto <b>${l.puesto}</b> de ${l.de}.`, "txt", 5)
        + (l.podios > 1 ? R(`${l.primeros ? `Eres n.º 1 en <b>${l.primeros}</b> ${plural(l.primeros, "tabla", "tablas")} y` : "Y"} subiste al podio en <b>${l.podios}</b>.`, "txt", 7) : "")];
    case "logros":
      return [R(`${cuenta(l.n, 4)} ${plural(l.n, "logro", "logros")}`, "tit gran") + R(`de los ${formato(l.de)} que hay`, "sub", 1),
        l.raro ? `<div class="jg-an-raro jg-an-r" data-en="5"><span>${esc(l.raro.i)}</span><div><b>${esc(l.raro.n)}</b><p>${l.raro.pct <= 50 ? `Tu logro más raro. Solo lo tiene el ${Math.max(1, l.raro.pct)}% de quienes juegan ${nom(l.raro.juego)}.` : `Lo ganaste en ${nom(l.raro.juego)}.`}</p></div></div>` : ""];
    case "monedas":
      return [R("Ganaste", "sub") + R(cuenta(l.ganadas, 6), "cifra", 0) + R("monedas", "tit", 1),
        (l.fuente ? R(`Sobre todo ${esc(l.fuente)}.`, "txt", 5) : "") + R(`Hoy te quedan <b>${formato(l.saldo)}</b>.${l.casino ? ` En el casino jugaste <b>${formato(l.casino)}</b> ${plural(l.casino, "ronda", "rondas")}.` : ""}`, "txt", 7)];
    case "constancia":
      return [R(`Volviste ${cuenta(l.dias, 4)} ${plural(l.dias, "día", "días")}`, "tit"),
        R(l.mejor > 1 ? `Tu racha más larga fue de <b>${l.mejor}</b> días seguidos. El fuego no se apagó.` : "Cada visita a buscar tu recompensa mantuvo el fuego.", "txt", 4)];
    case "personalidad":
      return [R("Según cómo jugaste,", "sub", 0, 8) + R("eres…", "tit gran", 3, 8) + R(esc(l.t), "tit gran", 8), R(esc(l.d), "txt", 10)];
    case "final":
      return [R(`Así fue tu ${r.anio}`, "tit") + R(`Gracias por jugar. Nos vemos en ${r.anio + 1}.`, "txt", 1),
        `<div class="jg-an-afiche jg-an-r" data-en="1"><img alt="Tu resumen del año en una imagen" data-an-img></div>
        <div class="jg-an-acciones jg-an-r" data-en="3"><button class="jg-an-boton" data-an="compartir">Compartir</button><button class="jg-an-boton sec" data-an="guardar">Guardar imagen</button><button class="jg-an-boton sec" data-an="repetir">Ver de nuevo</button></div>`];
  }
  return ["", ""];
}

/* Los números que necesita cada escena del 3D. */
function datos3d(l, r) {
  const video = v => { if (!v) return ""; const [ruta, h] = v.split("?"), e = document.createElement("video").canPlayType('video/mp4; codecs="avc1.64001f"') ? "mp4" : "webm"; return `${ruta}.${e}?${h}`; };
  switch (l.tipo) {
    case "portada": return { anio: l.anio };
    case "partidas": return { texto: formato(l.total) };
    case "favorito": return { foto: l.juego.foto, video: video(l.juego.video), icono: l.juego.icono };
    case "torres": return { cuantos: l.top.map((_, i) => r.cubos.n[i]) };
    case "variedad": return { fotos: l.juegos.map(x => x.foto).filter(Boolean).slice(0, 44) };
    case "victorias": return { tasa: l.tasa };
    case "rival": return { yo: l.yo, el: l.el, cYo: YO, cEl: EL };
    case "marca": return { puesto: l.puesto, color: l.vivo };
    case "personalidad": return { icono: l.i };
  }
  return {};
}

/* El paquete 3D, una vez por visita, con el sello de juegos-app.js. */
let paquete = null;
function bajaPaquete() {
  if (!paquete) {
    const yo = document.querySelector('script[src*="juegos-app.js"]'), v = yo && (/[?&]v=([^&]+)/.exec(yo.getAttribute("src")) || [])[1];
    paquete = import(new URL("juegos/anio/anio3d.js" + (v ? "?v=" + v : ""), document.baseURI).href).catch(e => { console.warn("[tu año] sin 3D", e); paquete = null; return null; });
  }
  return paquete;
}

/* Abre el cuento. `ctx` = {uid, datos(cb), perfil(uid), est, mon, info,
   categoria, orden, ahora, ir, colorDe}. Devuelve cómo cerrarlo. */
export function abreTuAnio(ctx) {
  const capa = document.createElement("div"), fijo = quieto();
  capa.className = "jg-an" + (fijo ? " quieto" : "");
  capa.setAttribute("role", "dialog"); capa.setAttribute("aria-modal", "true"); capa.setAttribute("aria-label", "Tu año en Paginita");
  capa.innerHTML = `<canvas class="jg-an-cv" aria-hidden="true"></canvas>
    <button class="jg-an-zona izq" data-an="ant" aria-label="Escena anterior"></button><button class="jg-an-zona der" data-an="sig" aria-label="Escena siguiente"></button>
    <div class="jg-an-barras" aria-hidden="true"></div>
    <header class="jg-an-cab"><span class="jg-an-marca">Paginita Pro</span><span class="jg-an-ctl">
      <button data-an="mudo" title="Silenciar"></button><input type="range" min="0" max="100" step="1" aria-label="Volumen de la música" data-an="vol">
      <button data-an="pausa" aria-label="Pausar" title="Pausar">${ico("pausa")}</button><button data-an="cerrar" aria-label="Cerrar" title="Cerrar">${ico("cierra")}</button></span></header>
    <div class="jg-an-esc" aria-live="polite"><div class="jg-an-arr"></div><div class="jg-an-aba"></div></div><div class="jg-an-marcas" aria-hidden="true"></div>`;
  document.body.appendChild(capa);
  document.documentElement.classList.add("jg-anio-abierto");
  const $ = s => capa.querySelector(s), arr = $(".jg-an-arr"), aba = $(".jg-an-aba"), barras = $(".jg-an-barras"), marcas = $(".jg-an-marcas"), cv = $(".jg-an-cv");
  const movil = Math.min(innerWidth, innerHeight) < 600 || (typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches);

  /* La música y los efectos */
  const son = creaSonido("juegos/audio/tu-anio.mp3?v=1");
  let vol = Math.max(0, Math.min(1, +lee("jg.anio.volumen", "0.7") || 0)), mudo = lee("jg.anio.mudo", "0") === "1";
  const aplicaVol = () => {
    son.pon(vol, mudo);
    const b = $('[data-an="mudo"]'), no = mudo || !vol; b.innerHTML = ico(no ? "no" : "si"); b.setAttribute("aria-label", no ? "Activar la música" : "Silenciar la música");
    $('[data-an="vol"]').value = String(Math.round(vol * 100));
  };
  aplicaVol(); cederMusica(true);

  let r = null, i = 0, tEsc = 0, dur = 1e9, pausa = false, empezado = false, raf = 0, antes = 0, retenido = 0, compas = -1, turno = 0, cerrado = false;
  let mundo = null, espera = 0, offDatos = null, imgUrl = "", blob = null, haciendo = null, pendiente = null, clacs = 0, pop = 0;

  /* ---------- pintar una lámina ---------- */
  function pinta() {
    const l = r.laminas[i], E = ESCENAS[l.tipo], suyo = l.tipo === "favorito", fondo = suyo ? l.vivo : E.f, tinta = suyo ? tintaSobre(fondo) : E.t;
    capa.style.setProperty("--f", fondo); capa.style.setProperty("--t", tinta); capa.style.setProperty("--a", suyo ? tinta : E.a);
    capa.dataset.tipo = l.tipo;
    const [x, y] = textos(l, r);
    arr.innerHTML = x; aba.innerHTML = y;
    marcas.innerHTML = l.tipo === "torres" ? l.top.map(q => `<div class="jg-an-torre"><b>${formato(q.n)}</b><span>${q.foto ? `<img src="${esc(q.foto)}" alt="">` : ""}<em>${nom(q.nombre)}</em></span></div>`).join("") : "";
    barras.innerHTML = r.laminas.map((_, k) => `<i><b style="transform:scaleX(${k < i ? 1 : 0})"></b></i>`).join("");
    tEsc = 0; dur = E.c && l.tipo !== "portada" ? E.c * COMPAS : 1e9; clacs = 0;
    /* Las fases esperan al próximo pulso si se llegó a destiempo (tocando). */
    const p = son.pulso(0); let des = empezado && p.alPulso < T * 0.9 ? p.alPulso : 0; if (des < 0.06) des = 0;
    capa.dataset.des = des;
    cabe(); textosAlDia();
    if (mundo) {
      const mio = ++turno;
      mundo.region(region());
      mundo.escena(l.tipo, datos3d(l, r), { fondo, noche: E.noche || 0, luz: E.luz, espera: des, vigente: () => mio === turno && !cerrado }).catch(e => console.warn("[tu año] escena", e));
    }
    if (l.tipo === "final" || l.tipo === "personalidad") preparaImagen();
    const b = capa.querySelector(".jg-an-boton"); if (b && !empezado) b.focus({ preventScroll: true });
  }
  /* Una palabra más ancha que su columna achica su renglón: nunca se parte. */
  function cabe() {
    for (const el of capa.querySelectorAll(".jg-an-r.tit,.jg-an-r.cifra")) {
      el.style.fontSize = ""; const d = el.firstChild, w = el.clientWidth; if (!w) continue;
      const n = d.querySelector("[data-cuenta]"), va = n && n.textContent; if (n) n.textContent = formato(+n.dataset.cuenta);
      const q = d.scrollWidth; if (n) n.textContent = va;
      if (q > w + 1) el.style.fontSize = Math.floor(parseFloat(getComputedStyle(el).fontSize) * w / q * 0.98) + "px";
    }
  }
  /* El hueco que dejan los textos, en coordenadas de −1 a 1. Los renglones
     que se van (`data-hasta`) no cuentan: la figura no salta al irse. */
  function region() {
    const w = capa.clientWidth || 1, h = capa.clientHeight || 1, tipo = capa.dataset.tipo, cab = $(".jg-an-cab").getBoundingClientRect().bottom;
    if (tipo === "final") return { x0: -1, x1: 1, y0: -1, y1: 1 };
    const caja = el => { const q = [...el.children].filter(c => c.offsetParent !== null).map(c => c.getBoundingClientRect()).filter(c => c.height); return q.length ? { a: Math.min(...q.map(c => c.top)), b: Math.max(...q.map(c => c.bottom)), d: Math.max(...q.map(c => c.right)) } : null; };
    const A = caja(arr), B = caja(aba), pie = tipo === "torres" ? 74 : 0;
    let x0 = 0, x1 = w, y0 = cab + 8, y1 = h - 16;
    if (w > h * 1.05) { x0 = w * 0.47; x1 = w - 16; }
    else { if (A) y0 = A.b + 10; if (B) y1 = B.a - 10; }
    y1 -= pie; if (tipo === "torres") y0 += 24;
    return { x0: x0 / w * 2 - 1, x1: x1 / w * 2 - 1, y0: 1 - y1 / h * 2, y1: 1 - y0 / h * 2 };
  }
  function textosAlDia() {
    const des = +capa.dataset.des || 0, b = (tEsc - des) / T;
    let primera = false;
    for (const el of capa.querySelectorAll("[data-en]")) {
      const en = +el.dataset.en, h = +el.dataset.hasta || 1e9;
      el.classList.toggle("ve", fijo ? h === 1e9 : b >= en - 0.15 && b < h); el.classList.toggle("fue", b >= h || (fijo && h < 1e9));
      if (h < 1e9 && b < h && !fijo) primera = true;
    }
    aba.classList.toggle("luego", primera);
    if (!fijo) for (const el of capa.querySelectorAll("[data-cuenta]")) {
      if (el.dataset.ya) continue;
      const d = +el.dataset.dur * T, k = Math.max(0, Math.min(1, tEsc / d)), lineal = r.laminas[i].tipo === "partidas";
      el.textContent = formato(+el.dataset.cuenta * (lineal ? k : 1 - Math.pow(1 - k, 3))); if (k === 1) el.dataset.ya = "1";
    }
  }

  /* ---------- el reloj ---------- */
  function cuadro(ahora) {
    raf = requestAnimationFrame(cuadro);
    const real = Math.min(0.1, (ahora - (antes || ahora)) / 1000); antes = ahora;
    if (document.hidden) return;
    const parado = pausa || retenido, dt = parado ? 0 : Math.min(0.05, real), p = son.pulso(empezado ? dt : 0), ultima = r && i === r.laminas.length - 1;
    if (r) {
      tEsc += parado ? 0 : real; textosAlDia();
      const barra = barras.children[i] && barras.children[i].firstChild;
      if (barra) barra.style.transform = `scaleX(${ultima ? 1 : empezado ? Math.min(1, tEsc / dur) : 0})`;
    }
    if (mundo) {
      const q = mundo.paso(dt, empezado && !parado ? p.golpe : 0, real), tipo = r && r.laminas[i].tipo;
      mundo.dibuja(); if (!parado) mundo.mide(real * 1000);
      if (q.llegan && empezado) son.clac(q.llegan, ["torres", "constancia", "victorias", "favorito"].includes(tipo));
      if (q.fase === "numero" || q.fase === "revela") { son.golpe(q.fase === "revela" ? 1 : 0.7); tiembla(); }
      if (q.fase === "tarjeta") son.bien();
      if (tipo === "torres") ponMarcas();
      if (tipo === "final" && !parado && Math.floor(tEsc / (T * 2)) !== pop) { pop = Math.floor(tEsc / (T * 2)); son.chispa(); }
    }
    /* Se avanza en el primer pulso de un compás, no cuando se acaba el
       tiempo: así el cambio de color cae siempre con la música. */
    const cambia = p.compas !== compas; compas = p.compas;
    if (r && empezado && !parado && !ultima && ((cambia && tEsc > dur - T) || tEsc > dur + COMPAS)) ve(i + 1);
  }
  function ponMarcas() {
    const L = mundo.torres(); if (!L) return;
    [...marcas.children].forEach((el, k) => { const q = L[k]; if (!q) return; el.style.visibility = "visible"; const n = el.firstChild, s = el.lastChild; n.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,calc(-100% - 20px))`; s.style.transform = `translate(${q.xp}px,${Math.max(...L.map(v => v.yp)) + 8}px) translateX(-50%)`; n.style.opacity = q.k >= 1 ? 1 : 0; });
    if (L.length > 1) marcas.style.setProperty("--w", Math.abs(L[1].xp - L[0].xp) - 6 + "px");
  }
  function tiembla() { if (fijo || !capa.animate) return; capa.animate([{ transform: "none" }, { transform: "translate(0,9px) scale(1.012)" }, { transform: "translate(0,-4px)" }, { transform: "none" }], { duration: 320, easing: "ease-out" }); }

  function ve(k) {
    if (!r) return;
    k = Math.max(0, Math.min(r.laminas.length - 1, k));
    if (k === i) { return; }
    const tipo = r.laminas[k].tipo, adelante = k > i; i = k;
    if (empezado && adelante) {
      /* El golpe de la canción cae cuando se descubre el juego del año y,
         otra vez, la personalidad (dos compases de suspenso antes). */
      if (tipo === "favorito") { son.salta(GOLPE); son.golpe(1); tiembla(); }
      else if (tipo === "personalidad") { son.salta(GOLPE - 2); son.sube(8 * T); }
      else son.soplo();
    }
    compas = son.pulso(0).compas; pinta();
  }
  function empezar() {
    empezado = true; son.abre();
    /* La canción arranca justo lo necesario antes del golpe. */
    const k = r.laminas.findIndex(l => l.tipo === "favorito");
    son.salta(k > 0 ? GOLPE - r.laminas.slice(1, k).reduce((t, l) => t + ESCENAS[l.tipo].c, 0) : 8);
    son.suena(); r.apuesta = ""; i = 0; ve(1);
  }
  function elige(j, b) {
    if (r.apuesta) return; r.apuesta = j; son.toca();
    capa.querySelectorAll(".jg-an-op").forEach(x => x.classList.toggle("elegida", x === b)); $(".jg-an-ops").classList.add("listo");
    clearTimeout(pendiente); const aqui = i; pendiente = setTimeout(() => { if (i === aqui && !cerrado) ve(i + 1); }, fijo ? 0 : 650);
  }
  function ponPausa(v) {
    pausa = v; const b = $('[data-an="pausa"]'); b.innerHTML = ico(pausa ? "sigue" : "pausa"); b.setAttribute("aria-label", pausa ? "Seguir" : "Pausar"); b.title = pausa ? "Seguir" : "Pausar";
    if (pausa) son.calla(); else if (empezado) son.suena();
  }

  /* ---------- la imagen ---------- */
  function preparaImagen() {
    const pon = () => { const im = capa.querySelector("[data-an-img]"); if (im && imgUrl) im.src = imgUrl; };
    if (imgUrl) return pon();
    if (!haciendo) haciendo = (async () => {
      await new Promise(ok => setTimeout(ok, r.laminas[i].tipo === "final" ? 300 : 5200));   // lejos de la revelación: cuesta un cuadro largo
      if (cerrado) return;
      const p = ctx.perfil(ctx.uid) || {};
      const lienzo = await dibujaTarjeta(r.tarjeta, { foto: p.foto, color: p.color || (ctx.colorDe && ctx.colorDe(ctx.uid)), mundo, partes: r.partes });
      blob = await new Promise(ok => lienzo.toBlob(ok, "image/png"));
      if (blob && !cerrado) imgUrl = URL.createObjectURL(blob);
    })().catch(e => { console.warn("[tu año]", e); haciendo = null; });
    haciendo.then(pon);
  }
  const nombreArchivo = () => `mi-${r.anio}-en-paginita.png`;
  function guardar() { if (!imgUrl) return; const a = document.createElement("a"); a.href = imgUrl; a.download = nombreArchivo(); document.body.appendChild(a); a.click(); a.remove(); }
  async function compartir() {
    if (!blob) return;
    const archivo = new File([blob], nombreArchivo(), { type: "image/png" });
    try { if (navigator.canShare && navigator.canShare({ files: [archivo] })) { await navigator.share({ files: [archivo], text: `Mi ${r.anio} en Paginita Pro 🎮` }); return; } }
    catch (e) { if (e && e.name === "AbortError") return; }
    guardar();
  }

  /* ---------- controles ---------- */
  capa.addEventListener("click", e => {
    const b = e.target.closest("[data-an]"); if (!b) return;
    const q = b.dataset.an;
    if (q === "vol") return;
    if (q === "cerrar" || q === "jugar") return cerrar(true);   // el salón ya está detrás
    if (q === "entrar") { cerrar(false); return ctx.entrar && ctx.entrar(); }
    if (q === "mudo") { mudo = !mudo; if (!mudo && !vol) vol = 0.5; guarda("jg.anio.mudo", mudo ? "1" : "0"); guarda("jg.anio.volumen", String(vol)); return aplicaVol(); }
    if (q === "pausa") return ponPausa(!pausa);
    if (q === "empezar") return empezar();
    if (q === "opcion") return elige(b.dataset.j, b);
    if (q === "repetir") { if (pausa) ponPausa(false); return empezar(); }
    if (q === "guardar") return guardar();
    if (q === "compartir") return compartir();
    if (!r || r.vacio) return;
    if (!empezado) return q === "sig" ? empezar() : undefined;
    if (pausa) ponPausa(false);
    ve(q === "sig" ? i + 1 : Math.max(1, i - 1));
  });
  capa.addEventListener("input", e => {
    if (!e.target.matches('[data-an="vol"]')) return;
    vol = +e.target.value / 100; mudo = vol === 0; guarda("jg.anio.volumen", String(vol)); guarda("jg.anio.mudo", mudo ? "1" : "0"); aplicaVol();
  });
  /* Mantener apretado pausa, como en las historias; moverse sobre los
     cubitos los empuja. */
  let tHold = 0;
  capa.addEventListener("pointerdown", e => { if (mundo) mundo.puntero(e.clientX, e.clientY); if (e.target.closest(".jg-an-zona")) { clearTimeout(tHold); tHold = setTimeout(() => { retenido = 1; capa.classList.add("retenido"); son.calla(); }, 260); } });
  capa.addEventListener("pointermove", e => { if (mundo) mundo.puntero(e.clientX, e.clientY); if (!retenido && e.pointerType !== "mouse" && Math.hypot(e.movementX, e.movementY) > 6) clearTimeout(tHold); });
  const suelta = () => { clearTimeout(tHold); if (retenido) setTimeout(() => { retenido = 0; capa.classList.remove("retenido"); if (!pausa && empezado) son.suena(); }, 0); };
  capa.addEventListener("pointerup", suelta); capa.addEventListener("pointercancel", suelta);
  /* Un clic largo no avanza: lo absorbe la captura. */
  capa.addEventListener("click", e => { if (capa.classList.contains("retenido") && e.target.closest(".jg-an-zona")) e.stopImmediatePropagation(); }, true);
  const tecla = e => {
    if (e.key === "Escape") { e.preventDefault(); cerrar(true); }
    else if (e.target && e.target.matches && e.target.matches("input")) return;
    else if (e.key === "ArrowRight") { e.preventDefault(); if (r && !r.vacio) { if (!empezado) empezar(); else ve(i + 1); } }
    else if (e.key === "ArrowLeft") { e.preventDefault(); if (empezado) ve(Math.max(1, i - 1)); }
    else if (e.key === " " && empezado && !(e.target && e.target.closest && e.target.closest("button:not(.jg-an-zona)"))) { e.preventDefault(); ponPausa(!pausa); }
  };
  document.addEventListener("keydown", tecla);
  const alOcultar = () => { antes = 0; if (document.hidden) son.calla(); else if (empezado && !pausa) son.suena(); };
  document.addEventListener("visibilitychange", alOcultar);
  const alMedir = () => { if (r) cabe(); if (mundo) { mundo.tam(capa.clientWidth, capa.clientHeight); mundo.region(region()); } };
  const ojo = typeof ResizeObserver === "function" ? new ResizeObserver(alMedir) : null; if (ojo) ojo.observe(capa);

  /* ---------- arrancar ---------- */
  function prepara(x) {
    r = x; r.plano = !mundo; r.cubos = { n: [] }; r.partes = [["#ffd23f", 1]];
    const J = r.juegos || [];
    if (J.length) {
      const vivos = coloresVivos(J.map(j => j.color)), tope = mundo ? mundo.tope : 2800, por = {};
      J.forEach((j, k) => { por[j.j] = vivos[k]; });
      r.cubos = cubitos(J.map(j => j.n), tope); r.partes = J.map((_, k) => [vivos[k], r.cubos.n[k]]);
      r.frase = !mundo ? "" : r.cubos.por > 1 ? `Cada cubito son unas ${r.cubos.por} partidas.` : r.cubos.cada > 1 ? `Cada partida son ${r.cubos.cada} cubitos.` : "Cada cubito es una de tus partidas.";
      for (const l of r.laminas) if (l.tipo === "favorito") l.vivo = por[l.juego.j]; else if (l.tipo === "marca") l.vivo = coloresVivos([l.color])[0];
    }
    if (mundo && J.length) mundo.piezas(r.partes);
    i = 0; pinta();
  }
  /* Sin cuenta no hay año que contar: la portada pide iniciar sesión. */
  const deInvitado = () => {
    const anio = new Date(ctx.ahora()).getFullYear();
    prepara({ anio, vacio: true, juegos: [], laminas: [{ tipo: "portada", anio, nombre: "" }] });
    arr.innerHTML = R("Tu año en Paginita", "tit") + R("Inicia sesión para ver tus partidas, tu juego del año, tu rival, tus logros y tus monedas.", "txt", 1);
    aba.innerHTML = R(`<button class="jg-an-boton" data-an="entrar">Iniciar sesión</button>`, "bot", 2);
    textosAlDia(); alMedir();
  };
  const deCuenta = d => {
    if (r || cerrado) return;
    clearTimeout(espera); d = d || {}; const p = ctx.perfil(ctx.uid) || {};
    prepara(resumenAnio({ uid: ctx.uid, datos: d, est: ctx.est(d), mon: ctx.mon(d), info: ctx.info, categoria: ctx.categoria, orden: ctx.orden, nombre: p.nombre, ahora: ctx.ahora() }));
  };
  arr.innerHTML = R("Juntando tus partidas…", "sub"); capa.dataset.tipo = "carga";
  capa.style.setProperty("--f", ESCENAS.portada.f); requestAnimationFrame(() => arr.firstChild && arr.firstChild.classList.add("ve"));
  (async () => {
    const letras = document.fonts && document.fonts.load ? Promise.race([Promise.all(["72px Bungee", "72px 'Lilita One'"].map(f => document.fonts.load(f))).catch(() => {}), new Promise(ok => setTimeout(ok, 2500))]) : null;
    /* Los cubos se cuentan según lo que aguanta el 3D, así que se espera
       (poco) a saber si hay; si llega tarde o falla, va sin él. */
    const [m] = await Promise.all([Promise.race([bajaPaquete(), new Promise(ok => setTimeout(() => ok(null), 12000))]), letras]);
    if (cerrado) return;
    try {
      if (m) {
        mundo = m.creaMundo(cv, { movil, quieto: fijo }); mundo.piezas([["#fff1d6", movil ? 1100 : 1600]]); alMedir();
        cv.addEventListener("webglcontextlost", e => { e.preventDefault(); mundo = null; capa.classList.add("sin3d"); });
      }
    } catch (e) { console.warn("[tu año] sin 3D", e); mundo = null; }
    capa.classList.toggle("sin3d", !mundo);
    raf = requestAnimationFrame(cuadro);
    if (ctx.invitado) return deInvitado();
    /* Los datos se arman una sola vez, con la primera lectura completa, para
       que el cuento no cambie mientras se mira. */
    espera = setTimeout(() => deCuenta(null), 9000);
    offDatos = ctx.datos(d => { if (r || !d || d.completo === false) return; deCuenta(d); });
  })();

  function cerrar(volver) {
    if (cerrado) return;
    cerrado = true;
    cancelAnimationFrame(raf); clearTimeout(espera); clearTimeout(tHold); clearTimeout(pendiente);
    if (offDatos) offDatos(); if (ojo) ojo.disconnect();
    son.suelta(); cederMusica(false);
    document.removeEventListener("keydown", tecla); document.removeEventListener("visibilitychange", alOcultar);
    document.documentElement.classList.remove("jg-anio-abierto");
    capa.classList.add("sale");
    setTimeout(() => { capa.remove(); if (mundo) mundo.suelta(); }, 260);
    if (imgUrl) setTimeout(() => URL.revokeObjectURL(imgUrl), 1000);
    if (ctx.alCerrar) ctx.alCerrar(volver);
  }
  return () => cerrar(false);
}
