/* «Tu año en Paginita» — lo que se ve: un cuento a pantalla completa, una
   lámina tras otra con su música (juegos/audio/tu-anio.mp3, hecha con
   ElevenLabs), y al final una imagen de 1080×1920 para guardar o compartir.
   El cálculo es de tu-anio.js; aquí solo se pinta.

   - Una capa fija colgada de <body> (`.jg-an`), fuera de #pantalla: la
     ruta `#anio` la abre sobre el salón y cerrarla vuelve a él.
   - La música es un <audio> propio con 🔊 y volumen a la vista (la regla de
     todos los juegos), `jg.anio.volumen`/`jg.anio.mudo`. Mientras suena, la
     música de la casa cede (`cederMusica`), como con YouTube.
   - Lo que se mueve es `transform`/`opacity` sobre HTML (nada de SVG
     animado): ver «Lobby performance» en docs/claude/juegos/salon.md.
   - La imagen se dibuja en un canvas propio. Una foto de Google viene de
     otro origen y «ensuciaría» el canvas (toBlob fallaría), así que solo se
     usa la foto subida (data URL); si no, van las iniciales. */
import { resumenAnio, formato } from "./tu-anio.js";
import { cederMusica } from "./sonido.js";
import { MONEDA } from "./monedas-vista.js";

const MS = 6500;            // lo que dura cada lámina
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const nom = s => `<span translate="no">${esc(s)}</span>`;
const lee = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } };
const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
const quieto = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* El color de cada lámina: tres tonos para el fondo y sus luces. */
const TONOS = {
  portada: ["#3b1c8c", "#ff4fa3", "#ffb547"], partidas: ["#0b3d91", "#21d4fd", "#ffe66d"], favorito: ["#4a0e4e", "#ff6a3d", "#ffd23f"],
  variedad: ["#06402b", "#2de1a7", "#c4f568"], victorias: ["#5a0f1d", "#ff3d68", "#ffc24b"], marca: ["#1a1446", "#6c63ff", "#ffd700"],
  logros: ["#2b0f54", "#a855f7", "#38e1ff"], monedas: ["#4a2a00", "#ffb703", "#fff1a8"], constancia: ["#00334d", "#00b4d8", "#90e0ef"],
  personalidad: ["#3d0a4f", "#ff2fb4", "#7cf7ff"], final: ["#140a2e", "#7b2ff7", "#f107a3"]
};

/* Cada palabra entra por su cuenta (desenfoque → nítido, de abajo). */
const palabras = t => String(t).split(" ").map((w, i) => `<span class="jg-an-w" style="--w:${i}">${esc(w)}</span>`).join(" ");
const cuenta = (n, extra = "") => `<b class="jg-an-num" data-cuenta="${Math.round(n)}">${formato(quieto() ? n : 0)}</b>${extra}`;

function laminaHtml(l, r) {
  switch (l.tipo) {
    case "portada":
      return `<div class="jg-an-c jg-an-portada">
        <p class="jg-an-sobre">${palabras("Paginita Pro presenta")}</p>
        <h1 class="jg-an-anio" aria-label="${l.anio}">${String(l.anio).split("").map((c, i) => `<span style="--i:${i}">${c}</span>`).join("")}</h1>
        <h2>${palabras("Tu año en Paginita")}</h2>
        <p class="jg-an-hola">Hola, ${nom(l.nombre)}. ${r.vacio ? "Todavía no hay mucho que contar: juega unas partidas y vuelve antes de que termine el año." : "Esto fue lo que jugaste este año."}</p>
        ${r.vacio ? `<button class="jg-an-boton" data-an="jugar">Ir a jugar</button>` : `<button class="jg-an-boton jg-an-empezar" data-an="empezar">▶ Empezar</button><small class="jg-an-pista">Con sonido 🔊 · toca a los lados para avanzar</small>`}
      </div>`;
    case "partidas":
      return `<div class="jg-an-c">
        <p class="jg-an-sobre">${palabras("Este año jugaste")}</p>
        <p class="jg-an-gigante">${cuenta(l.total)}</p>
        <h2>${palabras("partidas")}</h2>
        <p class="jg-an-sub">${l.sala ? `<b>${formato(l.sala)}</b> en salas con otras personas` : ""}${l.sala && l.club ? " y " : ""}${l.club ? `<b>${formato(l.club)}</b> en el Solo Club` : ""}.</p>
        ${l.pct >= 50 ? `<p class="jg-an-sello">Estás en el <b>${Math.max(1, 100 - l.pct)}%</b> que más jugó</p>` : `<p class="jg-an-sello">Más que el <b>${l.pct}%</b> de los jugadores</p>`}
      </div>`;
    case "favorito": {
      const max = l.top[0].n || 1;
      return `<div class="jg-an-c" style="--jc:${esc(l.juego.color)}">
        <p class="jg-an-sobre">${palabras("Tu juego del año")}</p>
        <div class="jg-an-icono">${esc(l.juego.icono)}</div>
        <h2 class="jg-an-juego">${nom(l.juego.nombre)}</h2>
        <p class="jg-an-sub"><b>${formato(l.juego.n)}</b> partidas · el ${l.pctFav}% de todo lo que jugaste</p>
        ${l.top.length > 1 ? `<ol class="jg-an-top">${l.top.map((x, i) => `<li style="--i:${i};--w:${Math.max(8, Math.round(x.n * 100 / max))}%;--c:${esc(x.color)}"><span>${i + 1}</span><em>${nom(x.nombre)}</em><i></i><b>${formato(x.n)}</b></li>`).join("")}</ol>` : ""}
      </div>`;
    }
    case "variedad":
      return `<div class="jg-an-c">
        <p class="jg-an-sobre">${palabras("No te quedaste en uno solo")}</p>
        <p class="jg-an-gigante">${cuenta(l.n)}</p>
        <h2>${palabras("juegos distintos")}</h2>
        ${l.generos > 1 ? `<p class="jg-an-sub">de <b>${l.generos}</b> géneros: ${l.n >= 10 ? "eres de los que prueban todo." : "y todavía te quedan muchos por descubrir."}</p>` : ""}
      </div>`;
    case "victorias":
      return `<div class="jg-an-c">
        <p class="jg-an-sobre">${palabras("Contra otras personas")}</p>
        <p class="jg-an-gigante">${cuenta(l.ganadas)}</p>
        <h2>${palabras("victorias")}</h2>
        <div class="jg-an-anillo" style="--p:${l.tasa}"><b>${l.tasa}%</b><small>de ${formato(l.jugadas)} partidas</small></div>
      </div>`;
    case "marca":
      return `<div class="jg-an-c" style="--jc:${esc(l.color)}">
        <p class="jg-an-sobre">${palabras("Tu mejor marca")}</p>
        <div class="jg-an-medalla m${l.puesto <= 3 ? l.puesto : 0}">${l.puesto <= 3 ? ["🥇", "🥈", "🥉"][l.puesto - 1] : "🏅"}</div>
        <h2 class="jg-an-juego jg-an-tabla">${esc(l.nombre)}</h2>
        <p class="jg-an-valor">${esc(l.valor)}</p>
        <p class="jg-an-sello">Puesto <b>${l.puesto}</b> de ${l.de}</p>
        ${l.podios ? `<p class="jg-an-sub">${l.primeros ? `<b>${l.primeros}</b> ${l.primeros === 1 ? "tabla" : "tablas"} con tu nombre arriba y ` : ""}<b>${l.podios}</b> ${l.podios === 1 ? "podio" : "podios"} en total.</p>` : ""}
      </div>`;
    case "logros":
      return `<div class="jg-an-c">
        <p class="jg-an-sobre">${palabras("Desbloqueaste")}</p>
        <p class="jg-an-gigante">${cuenta(l.n)}</p>
        <h2>${palabras("logros")}</h2>
        <p class="jg-an-sub">de los ${formato(l.de)} que hay en Paginita</p>
        ${l.raro ? `<div class="jg-an-raro"><span>${esc(l.raro.i)}</span><div><small>El más raro · ${esc(l.raro.juego)}</small><b>${esc(l.raro.n)}</b><em>Solo el ${l.raro.pct}% lo tiene</em></div></div>` : ""}
      </div>`;
    case "monedas":
      return `<div class="jg-an-c">
        <p class="jg-an-sobre">${palabras("Este año ganaste")}</p>
        <div class="jg-an-lluvia" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${(i * 0.37) % 2.2}s;--s:${0.7 + (i % 4) * 0.2}">${MONEDA}</i>`).join("")}</div>
        <p class="jg-an-gigante">${cuenta(l.ganadas)}</p>
        <h2>${palabras("monedas")} ${MONEDA}</h2>
        ${l.fuente ? `<p class="jg-an-sub">Sobre todo ${esc(l.fuente)}.</p>` : ""}
        <p class="jg-an-sello">Hoy tienes <b>${formato(l.saldo)}</b>${l.casino ? ` · ${formato(l.casino)} rondas en el casino` : ""}</p>
      </div>`;
    case "constancia":
      return `<div class="jg-an-c">
        <p class="jg-an-sobre">${palabras("Volviste")}</p>
        <p class="jg-an-gigante">${cuenta(l.dias)}</p>
        <h2>${palabras("días")}</h2>
        <p class="jg-an-sub">a buscar tu recompensa diaria</p>
        ${l.mejor > 1 ? `<p class="jg-an-sello">🔥 Tu mejor racha: <b>${l.mejor}</b> días seguidos</p>` : ""}
      </div>`;
    case "personalidad":
      return `<div class="jg-an-c">
        <p class="jg-an-sobre">${palabras("Tu personalidad gamer")} <span class="jg-an-w" style="--w:3">${r.anio}</span></p>
        <div class="jg-an-icono jg-an-icono-xl">${l.i}</div>
        <h2 class="jg-an-juego">${esc(l.t)}</h2>
        <p class="jg-an-sub">${esc(l.d)}</p>
      </div>`;
    case "final":
      return `<div class="jg-an-c jg-an-final">
        <p class="jg-an-sobre">${palabras("Así fue tu")} <span class="jg-an-w" style="--w:3">${r.anio}</span></p>
        <div class="jg-an-tarjeta"><img alt="Tu resumen del año en una imagen" data-an-img></div>
        <div class="jg-an-acciones">
          <button class="jg-an-boton" data-an="compartir">Compartir</button>
          <button class="jg-an-boton jg-an-sec" data-an="guardar">Guardar imagen</button>
          <button class="jg-an-boton jg-an-sec" data-an="repetir">↺ Ver de nuevo</button>
        </div>
        <p class="jg-an-gracias">Gracias por jugar en Paginita. ¡Nos vemos en ${r.anio + 1}!</p>
      </div>`;
  }
  return "";
}

/* El fondo de cada lámina: capas de HTML que solo se mueven con
   transform/opacity. Todas comparten los rayos y las chispas que suben;
   cada tipo suma su escena. */
const rango = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
function fondoHtml(l) {
  const chispas = rango(18, i => `<i style="--x:${(i * 41 + 7) % 100};--d:${-((i * 0.83) % 7).toFixed(2)}s;--t:${6 + (i % 5)}s;--s:${0.5 + (i % 4) * 0.3}"></i>`);
  const base = `<div class="jg-an-rayos"></div><div class="jg-an-chispas">${chispas}</div>`;
  const fuegos = n => rango(n, i => `<div class="jg-an-fuego" style="--x:${[18, 78, 50, 30, 68][i % 5]};--y:${[22, 18, 12, 30, 34][i % 5]};--d:${(i * 0.9).toFixed(1)}s;--h:${[0, 140, 280, 60, 200][i % 5]}deg">${rango(14, k => `<b style="--k:${k}"></b>`)}</div>`);
  switch (l.tipo) {
    case "portada": case "final":
      return base + fuegos(5);
    case "partidas":
      return base + `<div class="jg-an-piso"><div></div></div>`;
    case "favorito": case "personalidad":
      return base + `<div class="jg-an-halo"></div><div class="jg-an-ondas"><i></i><i></i><i></i></div>`;
    case "variedad":
      return base + `<div class="jg-an-fichas">${rango(12, i => `<i style="--x:${(i * 29 + 5) % 92};--d:${-(i * 1.1).toFixed(1)}s;--t:${9 + (i % 4) * 2}s;--r:${(i * 47) % 40 - 20}deg"></i>`)}</div>`;
    case "victorias":
      return base + `<div class="jg-an-cintas">${rango(10, i => `<i style="--x:${(i * 13 + 4) % 100};--d:${-(i * 0.7).toFixed(1)}s;--c:${["#ffd23f", "#fff", "#ff3d68"][i % 3]}"></i>`)}</div>`;
    case "marca":
      return base + `<div class="jg-an-focos"><i></i><i></i></div>`;
    case "logros":
      return base + `<div class="jg-an-fugaces">${rango(4, i => `<i style="--y:${10 + i * 17};--d:${(i * 1.7).toFixed(1)}s"></i>`)}</div>`;
    case "monedas":
      return base + `<div class="jg-an-halo dorado"></div>`;
    case "constancia":
      return base + `<div class="jg-an-sol"></div><div class="jg-an-brasas">${rango(16, i => `<i style="--x:${(i * 37 + 3) % 100};--d:${-((i * 0.61) % 5).toFixed(2)}s;--t:${3 + (i % 4)}s"></i>`)}</div>`;
  }
  return base;
}

/* La imagen para compartir: 1080×1920, el formato de una historia. */
export async function dibujaTarjeta(t, { foto, color } = {}) {
  const W = 1080, H = 1920;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  try { await Promise.all(["72px 'Bungee'", "72px 'Lilita One'"].map(f => document.fonts.load(f))); } catch (_) {}
  const TIT = "'Bungee', 'Lilita One', system-ui, sans-serif", TXT = "'Lilita One', 'IBM Plex Sans', system-ui, sans-serif";
  const fondo = g.createLinearGradient(0, 0, W, H);
  fondo.addColorStop(0, "#1a0b3d"); fondo.addColorStop(0.55, "#4b1678"); fondo.addColorStop(1, "#b8126f");
  g.fillStyle = fondo; g.fillRect(0, 0, W, H);
  const luz = (x, y, r, c) => { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, c); k.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = k; g.fillRect(0, 0, W, H); };
  luz(900, 260, 620, "rgba(255,181,71,.45)"); luz(120, 1500, 700, "rgba(33,212,253,.30)"); luz(700, 1150, 520, "rgba(255,79,163,.30)");
  // estrellitas fijas (semilla por el nombre, para que la imagen sea siempre la misma)
  let s = [...String(t.nombre)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.fillStyle = "rgba(255,255,255,.8)";
  for (let i = 0; i < 70; i++) { g.globalAlpha = 0.2 + rnd() * 0.7; g.beginPath(); g.arc(rnd() * W, rnd() * H, 1 + rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.fillStyle = "#ffd76a"; g.font = `44px ${TXT}`; g.fillText("PAGINITA PRO", W / 2, 150);
  g.font = `250px ${TIT}`;
  const tg = g.createLinearGradient(0, 220, 0, 450); tg.addColorStop(0, "#fff6c9"); tg.addColorStop(1, "#ff9d3d");
  g.fillStyle = tg; g.fillText(String(t.anio), W / 2, 420);
  g.fillStyle = "#fff"; g.font = `64px ${TXT}`; g.fillText("Mi año en Paginita", W / 2, 510);
  // avatar
  const cx = W / 2, cy = 680, R = 110;
  g.save(); g.beginPath(); g.arc(cx, cy, R + 10, 0, 7); g.fillStyle = "#ffd76a"; g.fill(); g.restore();
  let pintada = false;
  if (foto && /^data:image\//.test(foto)) {
    try {
      const im = new Image(); im.src = foto; await im.decode();
      g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.drawImage(im, cx - R, cy - R, 2 * R, 2 * R); g.restore(); pintada = true;
    } catch (_) {}
  }
  if (!pintada) {
    g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = color || "#7b2ff7"; g.fill();
    g.fillStyle = "#fff"; g.font = `110px ${TXT}`; g.textBaseline = "middle";
    g.fillText((String(t.nombre).trim()[0] || "?").toUpperCase(), cx, cy + 6); g.textBaseline = "alphabetic";
  }
  g.fillStyle = "#fff"; g.font = `70px ${TXT}`;
  g.fillText(recorta(g, t.nombre, 900), W / 2, 880);
  if (t.personalidad) { g.fillStyle = "#ffd76a"; g.font = `46px ${TXT}`; g.fillText(`${t.personalidad.i} ${t.personalidad.t}`, W / 2, 950); }
  // juego del año
  const caja = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  if (t.favorito) {
    caja(90, 1010, 900, 250, 36); g.fillStyle = "rgba(255,255,255,.12)"; g.fill();
    g.fillStyle = "rgba(255,255,255,.75)"; g.font = `38px ${TXT}`; g.fillText("MI JUEGO DEL AÑO", W / 2, 1075);
    g.fillStyle = t.favColor || "#ffd76a"; g.font = `92px ${TIT}`; g.fillText(recorta(g, t.favorito, 840), W / 2, 1180);
    if (t.top.length > 1) { g.fillStyle = "rgba(255,255,255,.7)"; g.font = `34px ${TXT}`; g.fillText(recorta(g, "y también " + t.top.slice(1).join(" · "), 840), W / 2, 1235); }
  }
  // cuatro números
  const cifras = [[t.partidas, "partidas"], [t.juegos, "juegos"], [t.logros, "logros"], [t.monedas, "monedas"]];
  cifras.forEach(([n, et], i) => {
    const x = 90 + (i % 2) * 460, y = 1300 + Math.floor(i / 2) * 200;
    caja(x, y, 440, 180, 30); g.fillStyle = "rgba(0,0,0,.25)"; g.fill();
    g.fillStyle = "#fff"; g.font = `84px ${TIT}`; g.fillText(recorta(g, formato(n), 400), x + 220, y + 105);
    g.fillStyle = "#ffd76a"; g.font = `38px ${TXT}`; g.fillText(et, x + 220, y + 152);
  });
  if (t.marca) {
    g.fillStyle = "#fff"; g.font = `38px ${TXT}`;
    g.fillText(recorta(g, `Mejor marca: n.º ${t.marca.puesto} en ${t.marca.nombre}`, 920), W / 2, 1752);
  }
  g.fillStyle = "rgba(255,255,255,.65)"; g.font = `36px ${TXT}`; g.fillText("¿Y tu año? Míralo en Paginita Pro", W / 2, 1840);
  return cv;
}
function recorta(g, txt, max) {
  let s = String(txt);
  if (g.measureText(s).width <= max) return s;
  while (s.length > 1 && g.measureText(s + "…").width > max) s = s.slice(0, -1);
  return s + "…";
}

/* Confeti de HTML: cada trozo se mueve solo con transform. */
const confeti = () => `<div class="jg-an-confeti" aria-hidden="true">${Array.from({ length: 36 }, (_, i) =>
  `<i style="--x:${(i * 53) % 100};--r:${(i * 97) % 360}deg;--d:${(i % 7) * 0.08}s;--c:${["#ffd23f", "#ff4fa3", "#21d4fd", "#2de1a7", "#fff", "#a855f7"][i % 6]}"></i>`).join("")}</div>`;
const CON_CONFETI = new Set(["favorito", "personalidad", "final"]);

/* Abre el cuento. `ctx` = {uid, datos(cb), perfil(uid), info, categoria, ahora, ir, colorDe}.
   Devuelve cómo cerrarlo. */
export function abreTuAnio(ctx) {
  const capa = document.createElement("div");
  capa.className = "jg-an";
  capa.setAttribute("role", "dialog");
  capa.setAttribute("aria-modal", "true");
  capa.setAttribute("aria-label", "Tu año en Paginita");
  capa.innerHTML = `<div class="jg-an-fondo" aria-hidden="true"><i class="o1"></i><i class="o2"></i><i class="o3"></i><b></b></div><div class="jg-an-deco" aria-hidden="true"></div>
    <div class="jg-an-barras" aria-hidden="true"></div>
    <header class="jg-an-cab">
      <span class="jg-an-marca">Paginita Pro · <b>Tu año</b></span>
      <span class="jg-an-ctl">
        <button data-an="mudo" aria-label="Silenciar la música" title="Silenciar">🔊</button>
        <input type="range" min="0" max="100" step="1" aria-label="Volumen de la música" data-an="vol">
        <button data-an="pausa" aria-label="Pausar" title="Pausar">⏸</button>
        <button data-an="cerrar" aria-label="Cerrar" title="Cerrar">✕</button>
      </span>
    </header>
    <main class="jg-an-esc"><p class="jg-an-cargando">Juntando tu año…</p></main>
    <button class="jg-an-zona izq" data-an="ant" aria-label="Lámina anterior"></button>
    <button class="jg-an-zona der" data-an="sig" aria-label="Lámina siguiente"></button>`;
  document.body.appendChild(capa);
  document.documentElement.classList.add("jg-anio-abierto");
  const $ = s => capa.querySelector(s);
  const esc_ = $(".jg-an-esc"), barras = $(".jg-an-barras");

  /* La música */
  const audio = new Audio("juegos/audio/tu-anio.mp3?v=1");
  audio.loop = true; audio.preload = "auto";
  let vol = Math.max(0, Math.min(1, +lee("jg.anio.volumen", "0.7") || 0)), mudo = lee("jg.anio.mudo", "0") === "1";
  const aplicaVol = () => {
    audio.volume = vol; audio.muted = mudo;
    const b = $('[data-an="mudo"]'); b.textContent = mudo || !vol ? "🔇" : "🔊";
    b.setAttribute("aria-label", mudo ? "Activar la música" : "Silenciar la música");
    $('[data-an="vol"]').value = String(Math.round(vol * 100));
  };
  aplicaVol();
  cederMusica(true);
  const suena = () => { const p = audio.play(); if (p && p.catch) p.catch(() => {}); };

  let atras = false, espera = 0, r = null, i = 0, t0 = 0, acum = 0, pausa = false, empezado = false, raf = 0, retenido = 0, offDatos = null, imgUrl = "", blob = null, cerrado = false;

  function pinta() {
    const l = r.laminas[i];
    const [a, b, c] = TONOS[l.tipo] || TONOS.portada;
    capa.style.setProperty("--a", a); capa.style.setProperty("--b", b); capa.style.setProperty("--c", c);
    capa.dataset.tipo = l.tipo;
    const deco = $(".jg-an-deco");
    if (deco.dataset.tipo !== l.tipo) { deco.dataset.tipo = l.tipo; deco.innerHTML = fondoHtml(l); }
    /* La lámina que se va se queda un momento encima, alejándose. */
    const vieja = esc_.querySelector(".jg-an-lam");
    if (vieja && !quieto()) {
      const fantasma = vieja.cloneNode(true);
      fantasma.classList.add("sale"); fantasma.setAttribute("aria-hidden", "true");
      if (atras) fantasma.classList.add("atras");
      const caja = Object.assign(document.createElement("div"), { className: "jg-an-esc-sale" });
      caja.appendChild(fantasma);
      esc_.insertAdjacentElement("afterend", caja);
      setTimeout(() => caja.remove(), 450);
    }
    esc_.innerHTML = `<section class="jg-an-lam${atras ? " atras" : ""}" data-tipo="${l.tipo}">${laminaHtml(l, r)}</section>${CON_CONFETI.has(l.tipo) || (l.tipo === "marca" && l.puesto === 1) ? confeti() : ""}`;
    barras.innerHTML = r.laminas.map((_, k) => `<i class="${k < i ? "ya" : ""}"><b style="${k === i ? "" : `transform:scaleX(${k < i ? 1 : 0})`}"></b></i>`).join("");
    if (!quieto()) cuentaNumeros();
    if (l.tipo === "final") preparaImagen();
    const f = esc_.querySelector(".jg-an-boton"); if (f && !empezado) f.focus();
  }
  function cuentaNumeros() {
    const els = [...esc_.querySelectorAll("[data-cuenta]")];
    const ini = performance.now();
    const paso = ahora => {
      const k = Math.min(1, (ahora - ini) / 1300), e = 1 - Math.pow(1 - k, 3);
      for (const el of els) el.textContent = formato(+el.dataset.cuenta * e);
      if (k < 1 && !cerrado) requestAnimationFrame(paso);
      else for (const el of els) { const g = el.closest(".jg-an-gigante"); if (g) g.classList.add("listo"); }
    };
    requestAnimationFrame(paso);
  }
  /* El reloj de las láminas: solo corre después de «Empezar», y se
     detiene con la pausa, al mantener apretado, con la pestaña oculta y
     en la última. */
  function reloj(ahora) {
    raf = requestAnimationFrame(reloj);
    if (!r || !empezado) return;
    const corre = !pausa && !retenido && !document.hidden && i < r.laminas.length - 1;
    if (corre) acum += ahora - (t0 || ahora);
    t0 = ahora;
    const barra = barras.children[i] && barras.children[i].firstChild;
    if (barra) barra.style.transform = `scaleX(${i === r.laminas.length - 1 ? 1 : Math.min(1, acum / MS)})`;
    if (acum >= MS) ve(i + 1);
  }
  function ve(k) {
    if (!r) return;
    k = Math.max(0, Math.min(r.laminas.length - 1, k));
    if (k === i && esc_.firstChild && esc_.firstChild.classList && esc_.firstChild.classList.contains("jg-an-lam")) { acum = 0; return; }
    atras = k < i; i = k; acum = 0; pinta();
  }
  function empezar() {
    empezado = true; suena(); ve(1);
  }
  function ponPausa(v) {
    pausa = v;
    const b = $('[data-an="pausa"]'); b.textContent = pausa ? "▶" : "⏸"; b.setAttribute("aria-label", pausa ? "Seguir" : "Pausar");
    if (pausa) audio.pause(); else if (empezado) suena();
  }
  async function preparaImagen() {
    const img = esc_.querySelector("[data-an-img]");
    if (!img) return;
    if (imgUrl) { img.src = imgUrl; return; }
    const p = ctx.perfil(ctx.uid) || {};
    try {
      const cv = await dibujaTarjeta(r.tarjeta, { foto: p.foto, color: p.color || (ctx.colorDe && ctx.colorDe(ctx.uid)) });
      blob = await new Promise(ok => cv.toBlob(ok, "image/png"));
      if (cerrado || !blob) return;
      imgUrl = URL.createObjectURL(blob);
      const ya = esc_.querySelector("[data-an-img]"); if (ya) ya.src = imgUrl;
    } catch (e) { console.warn("[tu año]", e); }
  }
  const nombreArchivo = () => `mi-${r.anio}-en-paginita.png`;
  function guardar() {
    if (!imgUrl) return;
    const a = document.createElement("a"); a.href = imgUrl; a.download = nombreArchivo(); document.body.appendChild(a); a.click(); a.remove();
  }
  async function compartir() {
    if (!blob) return;
    const archivo = new File([blob], nombreArchivo(), { type: "image/png" });
    const texto = `Mi ${r.anio} en Paginita Pro 🎮`;
    try {
      if (navigator.canShare && navigator.canShare({ files: [archivo] })) { await navigator.share({ files: [archivo], text: texto }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    guardar();
  }

  function alClic(e) {
    const b = e.target.closest("[data-an]");
    if (!b) return;
    const q = b.dataset.an;
    if (q === "vol") return;
    if (q === "cerrar") return cerrar(true);
    if (q === "mudo") { mudo = !mudo; if (!mudo && !vol) vol = 0.5; guarda("jg.anio.mudo", mudo ? "1" : "0"); guarda("jg.anio.volumen", String(vol)); aplicaVol(); return; }
    if (q === "pausa") return ponPausa(!pausa);
    if (q === "empezar") return empezar();
    if (q === "jugar") return cerrar(true);  // el salón ya está detrás
    if (q === "repetir") { empezado = true; if (pausa) ponPausa(false); audio.currentTime = 0; suena(); return ve(1); }
    if (q === "guardar") return guardar();
    if (q === "compartir") return compartir();
    if (!r || !empezado) { if (q === "sig" && r && !r.vacio) empezar(); return; }
    if (q === "sig") ve(i + 1);
    if (q === "ant") ve(i - 1);
  }
  capa.addEventListener("click", alClic);
  capa.addEventListener("input", e => {
    if (!e.target.matches('[data-an="vol"]')) return;
    vol = +e.target.value / 100; mudo = vol === 0; guarda("jg.anio.volumen", String(vol)); guarda("jg.anio.mudo", mudo ? "1" : "0"); aplicaVol();
  });
  /* Mantener apretado pausa, como en las historias. */
  let tHold = 0;
  capa.addEventListener("pointerdown", e => { if (e.target.closest(".jg-an-zona")) { clearTimeout(tHold); tHold = setTimeout(() => { retenido = 1; capa.classList.add("retenido"); }, 220); } });
  const suelta = () => { clearTimeout(tHold); if (retenido) setTimeout(() => { retenido = 0; capa.classList.remove("retenido"); }, 0); };
  capa.addEventListener("pointerup", suelta); capa.addEventListener("pointercancel", suelta);
  /* Un clic largo no avanza: lo absorbe la captura. */
  capa.addEventListener("click", e => { if (capa.classList.contains("retenido") && e.target.closest(".jg-an-zona")) e.stopImmediatePropagation(); }, true);
  const tecla = e => {
    if (e.key === "Escape") { e.preventDefault(); cerrar(true); }
    else if (e.key === "ArrowRight") { e.preventDefault(); if (!empezado && r && !r.vacio) empezar(); else ve(i + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); ve(i - 1); }
    else if (e.key === " " && empezado && !(e.target && e.target.closest && e.target.closest("button,input"))) { e.preventDefault(); ponPausa(!pausa); }
  };
  document.addEventListener("keydown", tecla);
  const alOcultar = () => { if (document.hidden) audio.pause(); else if (empezado && !pausa) suena(); };
  document.addEventListener("visibilitychange", alOcultar);

  /* Sin cuenta no hay año que contar: la portada pide iniciar sesión. */
  if (ctx.invitado) {
    r = { anio: new Date(ctx.ahora()).getFullYear(), vacio: true, laminas: [{ tipo: "portada", anio: 0, nombre: "" }] };
    r.laminas[0].anio = r.anio;
    esc_.innerHTML = `<section class="jg-an-lam" data-tipo="portada"><div class="jg-an-c jg-an-portada">
      <p class="jg-an-sobre">${palabras("Paginita Pro presenta")}</p><h1 class="jg-an-anio">${String(r.anio).split("").map((c, k) => `<span style="--i:${k}">${c}</span>`).join("")}</h1>
      <h2>${palabras("Tu año en Paginita")}</h2><p class="jg-an-hola">Inicia sesión para ver tus partidas, tu juego del año, tus logros y tus monedas.</p>
      <button class="jg-an-boton" data-an="entrar">Iniciar sesión</button></div></section>`;
    capa.dataset.tipo = "portada";
    capa.addEventListener("click", e => { if (e.target.closest('[data-an="entrar"]')) { cerrar(false); ctx.entrar && ctx.entrar(); } });
    return () => cerrar(false);
  }
  /* Los datos: se arma una sola vez con la primera lectura completa, para
     que el cuento no cambie mientras se mira. */
  espera = setTimeout(() => arma(null), 9000);
  offDatos = ctx.datos(d => { if (r || !d || d.completo === false) return; arma(d); });
  function arma(d) {
    if (r || cerrado) return;
    clearTimeout(espera);
    d = d || {};
    const p = ctx.perfil(ctx.uid) || {};
    r = resumenAnio({ uid: ctx.uid, datos: d, est: ctx.est(d), mon: ctx.mon(d), info: ctx.info, categoria: ctx.categoria,
      nombre: p.nombre, ahora: ctx.ahora() });
    i = 0; pinta();
    raf = requestAnimationFrame(reloj);
  }

  function cerrar(volver) {
    if (cerrado) return;
    cerrado = true;
    cancelAnimationFrame(raf); clearTimeout(espera); clearTimeout(tHold);
    if (offDatos) offDatos();
    audio.pause(); audio.src = "";
    cederMusica(false);
    document.removeEventListener("keydown", tecla);
    document.removeEventListener("visibilitychange", alOcultar);
    document.documentElement.classList.remove("jg-anio-abierto");
    capa.classList.add("sale");
    setTimeout(() => capa.remove(), 260);
    if (imgUrl) setTimeout(() => URL.revokeObjectURL(imgUrl), 1000);
    if (ctx.alCerrar) ctx.alCerrar(volver);
  }
  return () => cerrar(false);
}
