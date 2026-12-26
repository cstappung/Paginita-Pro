/* La libreta del hotel (nivel 4): los ocho sospechosos, lo que dice cada pista y el plano. Se abre
   sola al leer el libro de registro, y después con la tecla de las notas. Tachar es de cada persona. */
import M from "../../../juegos/trastienda/motor/mapa.js";
import Hotel from "../../../juegos/trastienda/motor/hotel.js";
import { AL, AN } from "./hotel.js";
import { DICE, donde, FUENTE, LIBRETA as L, RASGO, TODAVIA } from "./textos-hotel.js";
const { CEL, N, GIROS } = M;

// Lo que dice una pista ya encontrada
export const dice = (mapa, k) => { const H = mapa.hotel, t = H.orden[k]; return DICE[k][t][H.cuadros[H.culpa].ras[t]]; };
export const lugar = (mapa, k) => { const o = mapa.hotel.lugar[k]; return o ? [Hotel.numero(o.n), o.en] : []; };

function plano(c, est, yo) { // muros, números de pieza, retratos, y lo que ya se sabe dónde está
  const m = est.mapa, H = m.hotel, W = c.width, e = W / N, k = c.getContext("2d"), X = v => v / CEL * e; k.fillStyle = "#d9c99b"; k.fillRect(0, 0, W, W);
  k.fillStyle = "#b9a672"; for (const q of m.salas) if (q.pasillo) k.fillRect(q.x * 3 * e, q.z * 3 * e, q.w * 3 * e, q.h * 3 * e);
  k.fillStyle = "#3a2b18"; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (m.s[j * N + i] === 1) { let b = i + 1; while (b < N && m.s[j * N + b] === 1) b++; k.fillRect(i * e, j * e, (b - i) * e + 0.5, e + 0.5); i = b; }
  const texto = (t, x, y, f, col, fondo) => { k.font = `700 ${f}px Arial, sans-serif`; k.textAlign = "center"; k.textBaseline = "middle"; const w = k.measureText(t).width + f * 0.5; x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, x)); if (fondo) { k.fillStyle = fondo; k.fillRect(x - w / 2, y - f * 0.66, w, f * 1.32); } k.fillStyle = col; k.fillText(t, x, y); };
  const busca = new Set(); for (const p of [1, 2, 3]) if (!est.hotel.pis[p] && Hotel.sabe(est, p)) busca.add(H.lugar[p].n);
  for (const q of m.salas) { const n = H.num[q.i]; if (n !== undefined) texto(String(Hotel.numero(n)), (q.x + q.w / 2) * 3 * e, (q.z + q.h / 2) * 3 * e, W * 0.0245, "#2c1f10", busca.has(n) ? "#ffd23f" : null); }
  H.cuadros.forEach((o, i) => { const g = GIROS[o.g], x = X(o.x + g[0] * 0.7), y = X(o.z + g[1] * 0.7), r = W * 0.017; k.globalAlpha = est.hotel.cua[i] === 2 ? 0.4 : 1; k.fillStyle = "#a01f1f"; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); k.strokeStyle = "#fff4d6"; k.lineWidth = W * 0.002; k.stroke(); k.fillStyle = "#fff"; k.font = `700 ${r * 1.5}px Arial, sans-serif`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(String(i + 1), x, y + r * 0.08); k.globalAlpha = 1; });
  texto(L.recepcion, X(H.libro.fx), X(H.libro.fz) - W * 0.036, W * 0.023, "#fff4d6", "#5b3a17"); texto(L.ascensor, X(m.salida.x + GIROS[m.salida.g][0]), X(m.salida.z + GIROS[m.salida.g][1]), W * 0.023, "#fff", "#1f6b3a");
  { const x = X(yo.x), y = X(yo.z), r = W * 0.017; k.save(); k.translate(x, y); k.rotate(-yo.giro); k.fillStyle = "#1553c7"; k.strokeStyle = "#fff"; k.lineWidth = W * 0.0025; k.beginPath(); k.moveTo(0, -r * 1.2); k.lineTo(r * 0.8, r * 0.9); k.lineTo(0, r * 0.45); k.lineTo(-r * 0.8, r * 0.9); k.closePath(); k.fill(); k.stroke(); k.restore(); texto(L.tu, x, y + r * 2.1, W * 0.022, "#fff", "#1553c7"); }
}

export function crea(ctx, raiz) {
  const s = document.createElement("section"); s.className = "ts-panel ts-libreta"; s.hidden = true; raiz.insertBefore(s, raiz.querySelector(".ts-op"));
  s.innerHTML = `<div class="ts-lib"><header><h2>${L.titulo}</h2><p>${L.ayuda}</p></header><ul class="ts-sosp"></ul><div class="ts-lib-d"><h3>${L.pistas}</h3><ol class="ts-pis"></ol></div><div class="ts-lib-p"><h3>${L.plano}</h3><div class="ts-plano" tabindex="-1"><canvas width="1400" height="1400" role="img" aria-label="${L.plano}"></canvas></div><p class="ts-ley">${L.leyenda}</p></div><footer><button data-a="hojas">${L.notas}</button><button class="ts-p" data-a="cierra">${L.cerrar}</button></footer></div>`;
  const $ = q => s.querySelector(q), sosp = $(".ts-sosp"), pis = $(".ts-pis"); let est = null, tachas = null;
  const cual = () => { if (!tachas || tachas.est !== est) tachas = { est, v: [0, 0, 0, 0, 0, 0, 0, 0] }; return tachas.v; };
  const marca = i => { const b = sosp.children[i].firstChild, o = est.mapa.hotel.cuadros[i], no = est.hotel.cua[i] === 2, x = no || !!cual()[i]; b.classList.toggle("x", x); b.setAttribute("aria-pressed", x); b.disabled = no; const q = est.jug.findIndex(p => p.cua === i && p.vivo && !p.fuera), e = b.querySelector("em"); e.textContent = no ? L.ofendio : q < 0 ? "" : q === est.yo ? L.llevas : `${L.lleva} ${ctx.nombreDe(q)}`; b.setAttribute("aria-label", `${o.ap}: ${o.ras.map((v, t) => RASGO[t][v]).join(", ")}${x ? ". " + L.tachado : ""}`); };
  sosp.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || b.disabled) return; const i = +b.dataset.i, v = cual(); v[i] = v[i] ? 0 : 1; marca(i); });
  s.addEventListener("keydown", e => { // flechas: por toda la libreta, sin ratón
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 }[e.code]; if (!d) return; const l = [...s.querySelectorAll("button")].filter(b => b.offsetWidth && !b.disabled), i = l.indexOf(document.activeElement); e.preventDefault(); l[Math.max(0, Math.min(l.length - 1, i < 0 ? 0 : i + d))].focus(); });
  return {
    el: s,
    pinta(e, nuevo) { // `nuevo`: qué pista se acaba de encontrar
      est = e; const m = est.mapa, H = m.hotel, h = est.hotel; sosp.textContent = ""; pis.textContent = "";
      H.cuadros.forEach((o, i) => { const li = document.createElement("li"), b = document.createElement("button"), c = document.createElement("canvas"), t = document.createElement("span"), n = document.createElement("b"), p = document.createElement("small"), em = document.createElement("em"), u = document.createElement("i"); b.type = "button"; b.dataset.i = i; c.width = 192; c.height = 240; c.getContext("2d").drawImage(ctx.retratos, i % 4 * AN, ((i >> 2) + (h.cua[i] === 2 ? 2 : 0)) * AL, AN, AL, 0, 0, 192, 240); u.textContent = i + 1; n.textContent = o.ap; n.setAttribute("translate", "no"); p.textContent = o.ras.map((v, k) => RASGO[k][v]).join(" · "); t.append(n, p, em); b.append(c, u, t); li.append(b); sosp.append(li); marca(i); });
      [0, 3, 1, 2, 4].forEach(k => { const li = document.createElement("li"), a = document.createElement("b"), t = document.createElement("span"); a.textContent = FUENTE[k]; const ya = h.pis[k]; li.className = ya ? "ya" + (nuevo === k ? " nuevo" : "") : Hotel.sabe(est, k) ? "sabe" : ""; t.textContent = ya ? dice(m, k) : Hotel.sabe(est, k) ? donde(k, ...lugar(m, k)) : TODAVIA[k]; li.append(a, t); pis.append(li); });
      const c = $(".ts-plano canvas"), yo = est.jug[est.yo]; plano(c, est, yo); s.scrollTop = 0; requestAnimationFrame(() => { const p = c.parentNode, w = c.offsetWidth; p.scrollLeft = yo.x / m.LADO * w - p.clientWidth / 2; p.scrollTop = yo.z / m.LADO * w - p.clientHeight / 2; });
    },
  };
}
