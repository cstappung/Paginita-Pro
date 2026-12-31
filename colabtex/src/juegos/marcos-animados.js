/* Los marcos animados: los de campeón (uno por juego, para quien es el n.º 1
 * de cualquiera de sus tablas), los cinco de la tienda y los de las tiendas
 * de Halloween y de Navidad (edición limitada).
 *
 * Cada uno es un SVG de 140×140 que se monta encima del avatar
 * (`<b class="jg-av-ad">`, inset −20 %): el centro es (70, 70) y la foto
 * llega al radio 50, así que el adorno vive entre 50 y 70 (y en las
 * esquinas, hasta ~95). El movimiento es CSS (juegos.html, `.jg-av-ad`):
 *
 *   .g / .gr   gira entero alrededor del centro (horario / antihorario)
 *   .l pulso · .f flota · .t titila · .b vaivén · .p aparece y se va
 *   .s gira sobre sí · .v voltea (scaleX) · .rv ficha de reversi
 *   .su sube y se apaga · .dr cae · .z tiembla · .hop salta · .ft pisada
 *   .hx destello · .wg aletea · .pp parpadea · .fl trazo que fluye
 *   .dw se dibuja y se borra (pathLength 100) · .ex onda que se expande
 *   .lt vela que titila · .fa se desvanece · .hl hilo que se estira (desde
 *   arriba) y .cu lo que cuelga de él, con la misma duración
 *
 * Reglas que lo sostienen:
 * - Nada lleva `id` ni `url(#…)`: el mismo marco sale veinte veces en una
 *   tabla y dos degradados con el mismo id se pisan.
 * - **Nunca se anima un elemento que tenga atributo `transform`**: la
 *   animación CSS lo reemplaza y la pieza saltaría a la esquina. Por eso
 *   `en()` posiciona con un `<g transform>` y lo que se mueve va dentro.
 * - Los locales (`.l`, `.s`…) usan `transform-box: fill-box`, así que giran
 *   y laten sobre su propio centro esté donde esté.
 * - Dentro de `en(r, a, …, a)` el eje −y apunta hacia afuera del anillo y
 *   +x en el sentido del reloj: `.f` y `.su` mueven hacia afuera.
 */

const n1 = x => Math.round(x * 10) / 10;
/* Ángulo 0 arriba, en el sentido del reloj. */
const pt = (r, a) => { const t = a * Math.PI / 180; return [n1(70 + r * Math.sin(t)), n1(70 - r * Math.cos(t))]; };
const en = (r, a, cuerpo, rot) => {
  const [x, y] = pt(r, a);
  return `<g transform="translate(${x} ${y})${rot != null ? ` rotate(${n1(rot)})` : ""}">${cuerpo}</g>`;
};
const cada = (n, f) => Array.from({ length: n }, (_, i) => f(i, i * 360 / n)).join("");
const aro = (r, c, w, extra = "") => `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const arco = (r, a1, a2) => {
  const [x1, y1] = pt(r, a1), [x2, y2] = pt(r, a2);
  const g = ((a2 - a1) % 360 + 360) % 360;
  return `M${x1} ${y1}A${r} ${r} 0 ${g > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};
const trazo = (r, a1, a2, c, w, extra = "") => `<path d="${arco(r, a1, a2)}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const gira = (d, cuerpo, rev) => `<g class="${rev ? "gr" : "g"}" style="--d:${d}s">${cuerpo}</g>`;
const an = (cls, d, cuerpo, ret) => `<g class="${cls}" style="--d:${d}s${ret ? `;animation-delay:${ret}s` : ""}">${cuerpo}</g>`;
const tx = (t, tam, c, extra = "") => `<text x="0" y="0" font-size="${tam}" font-weight="800" font-family="system-ui,sans-serif" text-anchor="middle" dominant-baseline="central" fill="${c}" ${extra}>${t}</text>`;
/* Destello de cuatro puntas. */
const chispa = (s, c = "#fff") => `<path d="M0 ${-s}Q${s * .18} ${-s * .18} ${s} 0Q${s * .18} ${s * .18} 0 ${s}Q${-s * .18} ${s * .18} ${-s} 0Q${-s * .18} ${-s * .18} 0 ${-s}Z" fill="${c}"/>`;
const chispas = (lista, c) => lista.map(([r, a, s, d, ret]) => en(r, a, an("t", d, chispa(s, c), ret))).join("");
const llama = (c, k = 1) => `<path d="M0 ${4 * k}C${-4 * k} ${k} ${-3 * k} ${-3 * k} 0 ${-7 * k}C${3 * k} ${-3 * k} ${4 * k} ${k} 0 ${4 * k}Z" fill="${c}"/>`;
const rect = (w, h, rx, fill, extra = "") => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;

/* ---------- Campeones ---------- */

function snake() {
  const cabeza = `<ellipse rx="7.5" ry="6" fill="#4ade80" stroke="#166534" stroke-width="1"/>
    <circle cx="2.5" cy="-3" r="1.9" fill="#fff"/><circle cx="2.5" cy="3" r="1.9" fill="#fff"/>
    <circle cx="3.2" cy="-3" r="1" fill="#111"/><circle cx="3.2" cy="3" r="1" fill="#111"/>
    ${an("t", .45, `<path d="M7 0h4.5m0 0l2-1.6m-2 1.6l2 1.6" stroke="#e11d48" stroke-width="1.1" fill="none" stroke-linecap="round"/>`)}`;
  const cuerpo = trazo(60, 22, 248, "#22c55e", 10, `stroke-linecap="round"`) +
    trazo(60, 22, 248, "#15803d", 10, `stroke-dasharray="1.6 5.4" opacity=".55"`) +
    trazo(60, 22, 248, "#bbf7d0", 2, `stroke-dasharray="3 9" opacity=".7"`) +
    trazo(60, 4, 24, "#22c55e", 5.5, `stroke-linecap="round"`) +
    en(60, 254, cabeza, 254);
  const manzana = `<circle r="5" fill="#ef4444" stroke="#7f1d1d" stroke-width=".8"/><path d="M0-5q1-3 3.5-3" stroke="#166534" stroke-width="1.2" fill="none"/><ellipse cx="2.6" cy="-6.6" rx="2" ry="1" fill="#22c55e"/><circle cx="-1.6" cy="-1.8" r="1.2" fill="#fff" opacity=".7"/>`;
  return aro(53, "#14532d", 3) + aro(67.5, "#14532d", 1, `stroke-dasharray="2 4" opacity=".6"`) +
    gira(6, cuerpo) + en(66, 135, an("l", 1.1, manzana));
}

/* Snake Club 3D: la serpiente da la vuelta a saltos sobre el aro de agua. */
function snaketd() {
  const isla = cada(4, (i, a) => en(57, a * 1, `<ellipse rx="8" ry="4" fill="#5cb85c" stroke="#2f6f3a" stroke-width=".8"/><circle cy="-2.4" r="1.6" fill="#ff5a5f"/>`, a + 90));
  const pasos = 26, piezas = Array.from({ length: pasos }, (_, i) => {
    const a = i * 7.2, alto = 60 + 6.5 * Math.abs(Math.sin(i / pasos * Math.PI * 2)), r = 3 + 2.2 * i / pasos;
    return en(alto, a, `<circle r="${r.toFixed(1)}" fill="${i % 4 < 2 ? "#a4ea4c" : "#7ccb2c"}"/>`);
  }).join("");
  const cabeza = en(60.5, pasos * 7.2 + 2, `<circle r="6.4" fill="#b9f562" stroke="#3f7d1e" stroke-width="1"/><circle cx="2.4" cy="-2.8" r="1.9" fill="#fff"/><circle cx="2.4" cy="2.8" r="1.9" fill="#fff"/><circle cx="3.1" cy="-2.8" r="1" fill="#142139"/><circle cx="3.1" cy="2.8" r="1" fill="#142139"/>`, pasos * 7.2 + 2);
  return aro(56, "#2f9be0", 5) + aro(56, "#8fdcff", 1.4, `stroke-dasharray="5 7"`) + isla + gira(5, piezas + cabeza) + chispas([[66, 40, 3, 1.6, 0], [66, 160, 2.4, 2, .5], [66, 280, 3, 1.8, 1]], "#e8fbff");
}

/* FILO: un tajo de luz da la vuelta al aro de neón y lo parte; llueve. */
function filo() {
  const hoja = trazo(60, 0, 64, "#ff4f8b", 7, `stroke-linecap="round" opacity=".28"`) + trazo(60, 22, 66, "#62d6e8", 4.4, `stroke-linecap="round" opacity=".7"`) + trazo(60, 42, 68, "#f4fdff", 2.6, `stroke-linecap="round"`) +
    en(60, 70, `<path d="M-15-1.7L6-1.2L10 0L6 1.4L-15 1.7Z" fill="#fff" stroke="#62d6e8" stroke-width=".6"/><rect x="-17.4" y="-3.6" width="2.4" height="7.2" rx=".8" fill="#ffb84d"/><rect x="-25" y="-1.4" width="7.6" height="2.8" rx="1" fill="#221d44" stroke="#8f83d6" stroke-width=".5"/>`, 70);
  const ciudad = cada(24, (i, a) => { const h = [5, 9, 6.5, 11, 7, 8.5][i % 6]; return en(51, a, `<rect x="-5.6" y="${-h}" width="11.2" height="${h}" fill="#17142f" stroke="#3b3470" stroke-width=".5"/><rect x="-2.8" y="${2 - h}" width="1.8" height="1.8" fill="${["#ffb84d", "#ff7fb0", "#62d6e8"][i % 3]}"/><rect x="1.2" y="${3.4 - h}" width="1.8" height="1.8" fill="${["#62d6e8", "#ffb84d", "#ff7fb0"][i % 3]}"/>`, a); });
  const lluvia = [[78, 20, 1.1, 0], [82, 52, 1.4, -.5], [76, 318, 1.2, -.8], [84, 292, 1.5, -.3], [80, 130, 1.3, -.9], [79, 226, 1.2, -.2]].map(([r, a, d, ret]) => en(r, a, an("dr", d, `<path d="M1-5L-1 4" stroke="#bfe6ff" stroke-width="1" stroke-linecap="round" opacity=".8"/>`, ret))).join("");
  return aro(51.5, "#0d0b1e", 3) + ciudad + aro(66, "#ff4f8b", 1.2, `opacity=".75" stroke-dasharray="26 5"`) + gira(2.6, hoja) + lluvia + chispas([[67, 45, 2.6, 1.3, 0], [67, 165, 2.2, 1.7, -.6], [67, 285, 2.6, 1.5, -1]], "#fff");
}

function minas() {
  const num = ["", "1", "", "2", "", "", "3", "", "1", "", "2", "", "", "1", "", ""];
  const col = { 1: "#2563eb", 2: "#16a34a", 3: "#dc2626" };
  const fichas = cada(16, (i, a) => {
    const abierta = num[i] !== "" || i % 5 === 2;
    const f = abierta
      ? rect(11.5, 11.5, 1.2, "#e5e7eb", `stroke="#9ca3af" stroke-width=".7"`) + (num[i] ? tx(num[i], 8, col[num[i]]) : "")
      : rect(11.5, 11.5, 1.2, "#9ca3af", `stroke="#6b7280" stroke-width=".7"`) + `<path d="M-5.2 4.6V-5.2H4.6" stroke="#f3f4f6" stroke-width="1.2" fill="none"/>`;
    return i === 0 || i === 8 ? "" : en(60, a, f, a);
  });
  const bandera = rect(11.5, 11.5, 1.2, "#9ca3af", `stroke="#6b7280" stroke-width=".7"`) +
    `<path d="M-1.5 4.5V-5" stroke="#111" stroke-width="1"/><rect x="-4" y="3.6" width="6" height="1.4" fill="#111"/>` +
    an("b", 1.4, `<path d="M-1.4-5L4.5-2.6L-1.4-.4Z" fill="#ef4444"/>`);
  const mina = `<circle r="3.8" fill="#111"/>` + an("s", 3, cada(8, (i, a) => `<path d="M0 0L0-6" transform="rotate(${a})" stroke="#111" stroke-width="1.3"/>`)) + `<circle cx="-1.2" cy="-1.2" r="1.1" fill="#fff"/>`;
  const boom = an("p", 2.6, cada(10, (i, a) => `<path d="M0 0L0-${i % 2 ? 6 : 9}" transform="rotate(${a})" stroke="${i % 2 ? "#fde047" : "#f97316"}" stroke-width="2" stroke-linecap="round"/>`), -1.2);
  return aro(53, "#4b5563", 2.5) + fichas + en(60, 0, bandera) +
    en(60, 180, rect(11.5, 11.5, 1.2, "#fecaca", `stroke="#ef4444" stroke-width=".8"`) + an("l", 1.3, `<circle r="7" fill="#ef4444" opacity=".35"/>`) + mina) +
    en(68, 200, boom);
}

function tetris() {
  const P = [
    ["#22d3ee", [[0, 0], [1, 0], [2, 0], [3, 0]]], ["#facc15", [[0, 0], [1, 0], [0, 1], [1, 1]]],
    ["#a855f7", [[0, 0], [1, 0], [2, 0], [1, 1]]], ["#22c55e", [[1, 0], [2, 0], [0, 1], [1, 1]]],
    ["#ef4444", [[0, 0], [1, 0], [1, 1], [2, 1]]], ["#3b82f6", [[0, 0], [0, 1], [1, 1], [2, 1]]],
    ["#f97316", [[2, 0], [0, 1], [1, 1], [2, 1]]]
  ];
  const L = 4.6;
  const pieza = ([c, cs]) => {
    const w = Math.max(...cs.map(q => q[0])) + 1, h = Math.max(...cs.map(q => q[1])) + 1;
    return cs.map(([x, y]) => {
      const X = n1((x - w / 2) * L), Y = n1((y - h / 2) * L);
      return `<rect x="${X}" y="${Y}" width="${L}" height="${L}" fill="${c}" stroke="#0008" stroke-width=".5"/><path d="M${X + .6} ${n1(Y + L - .6)}V${Y + .6}H${n1(X + L - .6)}" stroke="#fff8" stroke-width=".7" fill="none"/>`;
    }).join("");
  };
  return aro(60, "#0f172a", 19) + an("hx", 2.4, aro(60, "#fff", 18, `opacity=".9"`)) +
    aro(50.6, "#334155", 1.2) + aro(69.4, "#334155", 1.2) +
    `<g class="g paso" style="--d:12s">${P.map((p, i) => en(60, i * 360 / 7, pieza(p), i * 360 / 7)).join("")}</g>`;
}

function sortem() {
  const bloques = cada(10, (i, a) => en(61, a, an("f", 1.6, rect(11, 11, 2.2, `hsl(${i * 36} 85% 55%)`, `stroke="hsl(${i * 36} 80% 30%)" stroke-width=".8"`) + tx(i + 1, 6.5, "#fff"), n1(-i * .16)), a));
  return aro(53, "#334155", 2.5) + aro(60.5, "#1e293b", 14, `opacity=".35"`) + gira(40, bloques);
}

function bbtan() {
  const C = ["#ff3b6b", "#ffb800", "#3bd6ff", "#9b5cff", "#4dff88", "#ff3b6b", "#3bd6ff", "#ffb800", "#9b5cff"];
  const bloques = C.map((c, i) => {
    const a = i * 40 + 10;
    return en(63, a, an("hx", 2, `<rect x="-4.5" y="-4.5" width="9" height="9" fill="none" stroke="${c}" stroke-width="1.6"/>` + tx(((i * 7) % 9) + 1, 5.5, c, `font-family="monospace"`), n1(-i * .23)), a);
  }).join("");
  const mas = (o, k) => `<path d="M-1 -3h2v2h2v2h-2v2h-2v-2h-2v-2h2z" fill="#fff" opacity="${o}" transform="scale(${k})"/>`;
  const bola = en(54.5, 0, mas(1, 1)) + en(54.5, -8, mas(.5, .8)) + en(54.5, -15, mas(.25, .6)) + en(54.5, -21, mas(.12, .45));
  return aro(60, "#0a0a12", 20) + aro(51, "#ff3b6b", 1.2, `stroke-dasharray="3 3"`) + aro(69, "#3bd6ff", 1.2, `stroke-dasharray="3 3"`) +
    bloques + gira(2.6, bola);
}

function sopa() {
  const letras = "SOPA·DE·LETRAS·ABC·".split("");
  const n = letras.length;
  const ls = letras.map((l, i) => { const a = i * 360 / n; return en(60, a, tx(l, 8.5, "#334155", `font-family="monospace"`), a); }).join("");
  return aro(60, "#fdf6e3", 18) + aro(51, "#d6c7a1", 1) + aro(69, "#d6c7a1", 1) +
    gira(14, trazo(60, 10, 70, "#fde047", 10, `stroke-linecap="round" opacity=".75"`)) +
    gira(18, trazo(60, 160, 215, "#86efac", 10, `stroke-linecap="round" opacity=".75"`), true) +
    ls;
}

function electro() {
  const resistencia = rect(11, 4.2, 1.6, "#e7d3a8", `stroke="#8a6d3b" stroke-width=".5"`) +
    ["#a52a2a", "#111", "#f97316", "#d4a017"].map((c, i) => `<rect x="${-3.4 + i * 2}" y="-2.1" width="1" height="4.2" fill="${c}"/>`).join("");
  const led = (c, ret) => `<circle r="3.6" fill="#0008"/>` + an("t", .9, `<circle r="2.8" fill="${c}"/><circle r="5" fill="${c}" opacity=".35"/>`, ret);
  const rayo = `<path d="M1-7L-3 1h3L-1 7L4-1H1Z" fill="#fde047" stroke="#a16207" stroke-width=".6"/>`;
  return aro(60, "#0b3d2e", 19) + aro(56, "#c08a3e", 1.4) + aro(64, "#c08a3e", 1.4) +
    `<g class="fl" style="--d:1.2s">${aro(56, "#fde047", 1.8, `stroke-dasharray="2 10" stroke-linecap="round"`)}</g>` +
    `<g class="fl fr" style="--d:1.6s">${aro(64, "#67e8f9", 1.8, `stroke-dasharray="2 10" stroke-linecap="round"`)}</g>` +
    [45, 135, 225, 315].map(a => en(60, a, resistencia, a)).join("") +
    [90, 180, 270].map((a, i) => en(60, a, led(["#ef4444", "#22c55e", "#3b82f6"][i], -i * .3))).join("") +
    cada(12, (i, a) => en(60, a + 15, `<circle r="1.1" fill="#d4a017"/>`)) +
    en(64, 0, an("p", 2.2, rayo));
}

/* Integrodle: un anillo de papel cuadriculado con una cinta dorada, una
   corona de signos ∫ que gira despacio y un ✓ rojo que late arriba. */
function integral() {
  const signo = `<text y="5" font-size="15" font-weight="700" text-anchor="middle" font-family="Georgia,serif" fill="#d4a017" stroke="#7a5a10" stroke-width=".5">∫</text>`;
  const visto = `<circle r="6" fill="#fdf6e3" stroke="#c0392b" stroke-width="1.2"/><path d="M-3 0L-1 2.4L3.2-2.6" fill="none" stroke="#c0392b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  return aro(60, "#f8f6ee", 19) +
    cada(48, (i, a) => en(60, a, `<path d="M0-9V9" stroke="#8fb3e0" stroke-width=".5" opacity=".8"/>`)) +
    aro(60, "#8fb3e0", .5, `opacity=".8"`) + aro(55, "#8fb3e0", .4, `opacity=".7"`) + aro(65, "#8fb3e0", .4, `opacity=".7"`) +
    aro(51, "#d4a017", 1.6) + aro(69, "#d4a017", 1.6) +
    `<g class="fl" style="--d:1.8s">${aro(69, "#fde68a", 1.4, `stroke-dasharray="3 9" stroke-linecap="round"`)}</g>` +
    gira(40, cada(8, (i, a) => en(60, a + 22.5, signo, a + 22.5))) +
    en(62, 0, an("p", 2.4, visto));
}

/* Sudoku Arcade: un anillo de neón rosa con cuatro mini cuadrículas de
   3×3 (una casilla de cada una se enciende en cian por turnos), una
   corona de dígitos que gira despacio y un trazo cian que fluye. */
function sudoku() {
  // Una mini cuadrícula de 3×3 (12×12, casillas de 4): marco rosa, líneas
  // finas y una casilla `luz` que titila en cian con su propio retraso.
  const mini = (luz, ret) => rect(12, 12, 1.4, "#1a0620", `stroke="#ff2fb4" stroke-width="1"`) +
    `<path d="M-2-6V6M2-6V6M-6-2H6M-6 2H6" stroke="#ff2fb4" stroke-width=".45" opacity=".75"/>` +
    // La casilla encendida: su centro está en (−4, 0 o 4) según la posición 0..8.
    `<g transform="translate(${(luz % 3 - 1) * 4} ${(Math.floor(luz / 3) - 1) * 4})">` +
    an("t", 1.1, `<rect x="-1.8" y="-1.8" width="3.6" height="3.6" rx=".6" fill="#22e6ff"/>`, ret) + `</g>`;
  // Los nueve dígitos de la corona, en rosa y cian alternados.
  const corona = cada(9, (i, ang) => en(60, ang + 20, tx(String(i + 1), 6.5, i % 2 ? "#22e6ff" : "#ff8ad8"), ang + 20));
  return aro(60, "#14041c", 18) +                                       // la banda oscura del anillo
    aro(51.5, "#ff2fb4", 1.4) + aro(68.5, "#ff2fb4", 1.4) +             // los dos bordes de neón rosa
    `<g class="fl" style="--d:1.4s">${aro(68.5, "#22e6ff", 1.6, `stroke-dasharray="3 9" stroke-linecap="round"`)}</g>` + // trazo cian que corre
    gira(30, corona) +                                                  // la corona de dígitos gira despacio
    [0, 90, 180, 270].map((ang, i) => en(60, ang, mini([4, 0, 8, 2][i], n1(-i * .35)), ang)).join("") + // cuatro mini cuadrículas
    chispas([[66, 45, 2.4, 1.6, 0], [66, 225, 2.4, 1.6, -.8]], "#ffe3f4"); // dos destellos sueltos
}

/* FANAL: un anillo de noche índigo con estrellas que titilan, un farol
   abajo con su llama viva y tres polillas que dan vueltas hacia la luz. */
function fanal() {
  // Una polilla vista desde arriba, con las alas que aletean.
  const polilla = c => an("wg", .38, `<path d="M0 3.4L-1.2 .2L-5.6-3.4L-6.6 1.8L-1.4 2.4ZM0 3.4L1.2 .2L5.6-3.4L6.6 1.8L1.4 2.4Z" fill="${c}"/>`) +
    `<path d="M0-3.6V3.6" stroke="#3a2a22" stroke-width="1.6" stroke-linecap="round"/>`;
  // El farol: cuerpo de vidrio con marco de bronce, la llama y la barca.
  const farol = `<path d="M-8 9H8L6 12H-6Z" fill="#6b4a32"/>` +
    rect(9, 11, 1.4, "#2a1a10", `stroke="#d9a85b" stroke-width="1.3"`) +
    `<path d="M-5.5-6.5H5.5M-2.5-9H2.5" stroke="#d9a85b" stroke-width="1.5" stroke-linecap="round"/>` +
    an("t", .6, llama("#ffcf6b", .85)) + an("l", 1.3, `<circle r="2.2" cy="1" fill="#fff6d8"/>`);
  return aro(60, "#0b0a1c", 18) +                                        // la banda de noche
    aro(51.5, "#d9a85b", 1.2) + aro(68.5, "#6b4a32", 1.4) +              // bordes de bronce y madera
    `<g class="fl" style="--d:2.2s">${aro(68.5, "#ffcf6b", 1.3, `stroke-dasharray="2 10" stroke-linecap="round"`)}</g>` + // la luz que corre por el borde
    chispas([[60, 300, 2.2, 1.6, 0], [61, 330, 1.6, 2.1, -.6], [59, 20, 2, 1.8, -1.1], [60, 55, 1.5, 2.4, -.3], [61, 90, 1.8, 1.7, -1.5]], "#ffe8c2") +
    gira(9, [0, 120, 240].map((a, i) => en(60, a, polilla(["#b8a088", "#c47a3c", "#9a4a62"][i]), a + 90)).join("")) + // las polillas giran
    en(61, 180, farol);                                                  // el farol, abajo
}

/* Atasco: una pista de asfalto alrededor de la foto con su línea
   discontinua que corre, el auto rojo dando la vuelta, un semáforo arriba
   que pasa de rojo a amarillo a verde y el cartel azul de «P» abajo. */
function atasco() {
  // El auto rojo visto desde arriba (14×8): carrocería, parabrisas, techo y franjas.
  const auto = rect(14, 8, 2.6, "#e8322f", `stroke="#1d2330" stroke-width="1"`) +
    `<rect x="2" y="-3" width="2" height="6" rx=".6" fill="#9fd6ff"/><rect x="-3.5" y="-2.6" width="5.2" height="5.2" rx="1" fill="#b71f1d"/>` +
    `<path d="M-6.5-.9H6.5M-6.5 .9H6.5" stroke="#fff" stroke-width=".6" opacity=".85"/>`;
  // El semáforo: caja oscura y tres luces que se encienden por turnos.
  const luz = (y, c, ret) => an("t", 2.4, `<circle cy="${y}" r="2.1" fill="${c}"/>`, ret);
  const semaforo = rect(7, 19, 2, "#1d2330", `stroke="#f5b700" stroke-width=".9"`) +
    `<circle cy="-5.6" r="2.1" fill="#3a2020"/><circle r="2.1" fill="#3a3420"/><circle cy="5.6" r="2.1" fill="#1e3a26"/>` +
    luz(-5.6, "#ff4d4d", 0) + luz(0, "#ffd84d", -1.6) + luz(5.6, "#4dff8a", -.8);
  // El cartel de estacionamiento.
  const cartel = rect(12, 12, 2.4, "#2f6fde", `stroke="#fff" stroke-width="1.2"`) + tx("P", 9, "#fff");
  return aro(60, "#474c56", 18) +                                       // la pista de asfalto
    aro(51.5, "#f5b700", 1.4) + aro(68.5, "#f5b700", 1.4) +             // los bordes amarillos del cordón
    `<g class="fl" style="--d:1.6s">${aro(60, "#ffffffcc", 1.2, `stroke-dasharray="4 5"`)}</g>` + // la línea del carril que corre
    gira(5, en(60, 0, auto, 90)) +                                       // el auto rojo da la vuelta
    en(61, 0, semaforo) + en(61, 180, cartel) +                          // el semáforo arriba y la «P» abajo
    chispas([[66, 70, 2, 1.6, 0], [66, 290, 2, 1.9, -.7]], "#fff3b0");  // dos destellos de faros
}

/* ALETEO: un anillo de cielo que se oscurece de día a noche, dos tubos
   verdes con su boca, y el pajarito amarillo que da la vuelta aleteando;
   una luna roja abajo y dos plumas que caen. */
function aleteo() {
  const pajaro = `<ellipse rx="6.5" ry="5.2" fill="#ffd23f" stroke="#3a2a0a" stroke-width=".9"/>` +
    `<ellipse cx="1" cy="1.8" rx="3.6" ry="2.3" fill="#fff4c2"/>` +
    an("wg", .35, `<ellipse cx="-2.4" cy="-.4" rx="3.2" ry="2.1" fill="#ffae12" stroke="#3a2a0a" stroke-width=".6"/>`) +
    `<circle cx="2.6" cy="-2" r="1.9" fill="#fff"/><circle cx="3.2" cy="-2" r=".9" fill="#111"/>` +
    `<path d="M5.4 -.4L9.6 .6L5.4 1.8Z" fill="#ff7a1a" stroke="#3a2a0a" stroke-width=".5"/>`;
  const tubo = rect(10, 18, 1, "#6fd04b", `stroke="#24451a" stroke-width="1"`) +
    `<rect x="-6.5" y="-9" width="13" height="4.5" rx="1" fill="#86e05c" stroke="#24451a" stroke-width="1"/>` +
    `<rect x="-3" y="-4" width="2" height="12" fill="#c2f58a" opacity=".7"/>`;
  const pluma = `<path d="M0-3C2-1 2 1 0 3C-2 1-2-1 0-3Z" fill="#fff4c2" stroke="#9e7a2a" stroke-width=".4"/>`;
  return trazo(60, 270, 90, "#3fb6f5", 16) + trazo(60, 90, 270, "#1b244f", 16) +
    aro(51.5, "#24451a", 1.2) + aro(68.5, "#24451a", 1.2) +
    en(60, 0, an("l", 2.6, `<circle r="4.5" fill="#ffe46b"/>`)) +
    en(60, 180, an("l", 1.9, `<circle r="4.3" fill="#ff2b2b"/><circle cx="1.6" cy="-1" r="3.4" fill="#4c0a13"/>`)) +
    en(60, 60, tubo, 0) + en(60, 240, tubo, 180) +
    en(66, 125, an("dr", 2.8, pluma)) + en(64, 300, an("dr", 3.4, pluma, -1.2)) +
    gira(6, en(60, 0, an("f", .7, pajaro), 90)) +
    chispas([[66, 30, 2, 1.7, 0], [67, 210, 1.8, 2.1, -.8]], "#ffffff");
}

/* 2048: un anillo de fichas del tablero, del 2 al 2048 en sus colores,
   que da la vuelta despacio, con la ficha dorada latiendo arriba. */
function dosmil() {
  const cols = ["#eee4da", "#ede0c8", "#f2b179", "#f59563", "#f67c5f", "#f65e3b", "#edcf72", "#edcc61", "#edc850", "#edc53f", "#edc22e", "#b784d6"];
  const fichas = cada(12, (i, a) => en(60, a, rect(13, 13, 2, cols[i], `stroke="#8f7a66" stroke-width=".8"`), a));
  return gira(24, fichas) +
    en(60, 0, an("l", 1.6, `<rect x="-9" y="-9" width="18" height="18" rx="3" fill="#edc22e" stroke="#c9a21a" stroke-width="1.2"/><text y="2.6" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="6.5" fill="#fff">2048</text>`)) +
    chispas([[66, 40, 2, 1.7, 0], [66, 220, 1.8, 2.1, -.8]], "#fff3b0");
}

/* Trigon: un anillo de triángulos de la grilla, alternando punta arriba y
   punta abajo en los colores de las piezas, que gira despacio, con un
   hexágono (el tablero) latiendo arriba y dos destellos sueltos. */
function trigon() {
  // Los colores de las piezas, uno por triángulo, repetidos en el anillo.
  const cols = ["#ff5d73", "#ffb84d", "#ffe45c", "#5ee38a", "#4dc3ff", "#a77bff"];
  // Doce triángulos en el radio 60: los pares apuntan hacia afuera y los
  // impares hacia adentro, como quedan en una grilla triangular.
  const tri = i => `<path d="${i % 2 ? "M-7-6H7L0 6Z" : "M-7 6H7L0-6Z"}" fill="${cols[i % 6]}" stroke="#1d2340" stroke-width=".8" stroke-linejoin="round"/>`;
  const anillo = cada(12, (i, a) => en(60, a, tri(i), a));
  // El tablero: un hexágono con sus tres diagonales, que late arriba.
  const hexa = `<path d="M0-8L7-4V4L0 8L-7 4V-4Z" fill="#1d2340" stroke="#ffe45c" stroke-width="1.2"/>` +
    `<path d="M0-8V8M7-4L-7 4M-7-4L7 4" stroke="#ffe45c" stroke-width=".5" opacity=".7"/>`;
  return gira(26, anillo) +                                              // el anillo gira despacio
    en(60, 0, an("l", 1.6, hexa)) +                                      // el hexágono late arriba
    chispas([[66, 50, 2, 1.7, 0], [66, 230, 1.8, 2.1, -.8]], "#fff3b0"); // dos destellos sueltos
}

/* PRO TILES: un teclado de piano hecho anillo (teclas blancas con sus
   negras encima) que gira despacio, una ficha negra con su borde coral que
   late arriba y dos notas que destellan. */
function protiles() {
  // 36 blancas tocándose en el radio 61; la negra va entre una y la siguiente,
  // salvo después de la 3.ª y la 7.ª de cada octava (mi–fa y si–do).
  const blanca = `<rect x="-5.3" y="-8" width="10.6" height="16" rx="1.2" fill="#faf7f1" stroke="#141414" stroke-width=".7"/>`;
  const negra = `<rect x="2.6" y="-8" width="5.4" height="9" rx="1" fill="#141414"/>`;
  const teclas = cada(36, (i, a) => en(61, a, blanca + (i % 7 === 2 || i % 7 === 6 ? "" : negra), a));
  const ficha = `<rect x="-6" y="-9" width="12" height="18" rx="2.5" fill="#141414" stroke="#ff5a36" stroke-width="1.6"/><circle cy="4" r="2" fill="#ff5a36"/>`;
  const nota = c => `<path d="M1.5-5V2.2A2.4 2 0 1 1 .2 .5V-6.2L5-7.4V-5.3Z" fill="${c}"/>`;
  return gira(34, teclas) +
    en(61, 0, an("l", 1.3, ficha)) +
    en(67, 125, an("t", 1.8, nota("#ff5a36"))) + en(67, 235, an("t", 2.2, nota("#e7a21b"), -.9));
}

/* PRO HERO: la autopista hecha anillo — las cinco notas de los trastes
   (verde, rojo, amarillo, azul, naranja) dando la vuelta, una púa dorada
   que late arriba y dos estrellas, una dorada y una azul, que destellan. */
function hero() {
  const cols = ["#22c84a", "#e8312f", "#f5d21c", "#2f7bf0", "#f28a1c"];
  const nota = c => `<ellipse rx="6.5" ry="4.2" fill="${c}" stroke="#1a1000" stroke-width=".8"/><ellipse rx="3.2" ry="2" fill="#fff" opacity=".85"/>`;
  const anillo = cada(10, (i, a) => en(60, a, nota(cols[i % 5]), a));
  const pua = `<path d="M0-8C6-8 8-4 7 0C6 4 2 7 0 9C-2 7-6 4-7 0C-8-4-6-8 0-8Z" fill="#ffc443" stroke="#8a5a00" stroke-width="1"/><path d="M0-5L1.2-1.6H4.8L1.9 .6 3 4 0 1.9-3 4-1.9 .6-4.8-1.6H-1.2Z" fill="#fff3b0"/>`;
  const estrella = c => `<path d="M0-4L1.1-1.3H4L1.7.5 2.5 3.4 0 1.7-2.5 3.4-1.7.5-4-1.3H-1.1Z" fill="${c}"/>`;
  return gira(30, anillo) +
    en(60, 0, an("l", 1.4, pua)) +
    en(67, 120, an("t", 1.9, estrella("#ffc443"))) + en(67, 240, an("t", 2.3, estrella("#53a8ff"), -.9));
}

/* Metro Rush: un anillo de vía (balasto, durmientes de madera y dos rieles
   de acero) por el que da vueltas un trencito naranja, visto desde arriba,
   con los focos encendidos, persiguiendo una moneda dorada que gira; un
   brillo corre por el riel y salta un destello suelto. */
function metrorush() {
  // Los durmientes: tablas atravesadas bajo los dos rieles (el eje y del
  // dibujo es el radio, así que una tabla alta queda de través).
  const durmientes = cada(24, (i, a) => en(60, a, rect(3.2, 16, .6, "#8a5e3c", `stroke="#4a3020" stroke-width=".5"`), a));
  // Un foco que late; la posición va en un <g transform> aparte porque lo
  // animado no puede llevar su propio transform.
  const foco = y => `<g transform="translate(9.6 ${y})">${an("l", .8, `<circle r="1.4" fill="#fff6c2"/>`)}</g>`;
  // La locomotora: cuerpo naranja, techo claro con rejillas, el parabrisas
  // adelante (+x, que es el sentido en que gira), los dos focos y su haz.
  const loco = rect(20, 11, 2.6, "#ff6a3d", `stroke="#8a2a10" stroke-width=".8"`) +
    `<rect x="-8" y="-3" width="12" height="6" rx="1.2" fill="#ffb08f"/>` +
    `<path d="M-5.5-3V3M-2-3V3" stroke="#c94a24" stroke-width=".6"/>` +
    `<rect x="5.2" y="-4" width="3" height="8" rx="1" fill="#1f2a3a"/>` +
    foco(-3.4) + foco(3.4) +
    an("hx", 1, `<path d="M10.4-3.4L17-6.4V-.8ZM10.4 3.4L17 .8V6.4Z" fill="#fff6c2" opacity=".4"/>`);
  // El vagón de atrás, un poco más corto, con su enganche.
  const vagon = rect(17, 10, 2, "#e85a30", `stroke="#8a2a10" stroke-width=".8"`) +
    `<rect x="-6.5" y="-2.6" width="13" height="5.2" rx="1" fill="#ffd0bd"/>` +
    `<path d="M-2.2-2.6V2.6M2.2-2.6V2.6" stroke="#e85a30" stroke-width=".6"/>` +
    `<path d="M8.5 0H11" stroke="#4a3020" stroke-width="1.4"/>`;
  // La moneda: dorada, con su canto claro y una raya, girando sobre sí.
  const moneda = an("v", 1.2, `<circle r="4.6" fill="#ffc83d" stroke="#b07a10" stroke-width="1"/>` +
    `<circle r="2.9" fill="none" stroke="#fff1b8" stroke-width=".7"/><rect x="-.8" y="-2.2" width="1.6" height="4.4" fill="#d99a1c"/>`);
  return aro(60, "#2a2622", 19) +                                         // el balasto, gris oscuro
    durmientes +                                                          // los durmientes de madera
    aro(55, "#b8bec8", 1.8) + aro(65, "#b8bec8", 1.8) +                   // los dos rieles de acero
    aro(55, "#ffffff", .5, `opacity=".5"`) + aro(65, "#ffffff", .5, `opacity=".5"`) + // su filo brillante
    `<g class="fl" style="--d:1.6s">${aro(65, "#ffffff", 1, `stroke-dasharray="2 10" stroke-linecap="round" opacity=".8"`)}</g>` + // un brillo que corre por el riel
    aro(50.5, "#3a2a20", 1.2) + aro(69.5, "#ff6a3d", 1.3) +               // borde de adentro oscuro, el de afuera naranja
    gira(9, en(60, 0, loco, 0) + en(60, -20, vagon, -20) + en(60, 30, moneda)) + // el tren persigue a la moneda
    chispas([[66, 150, 2.6, 1.5, 0], [64, 255, 2, 1.9, -.7]], "#fff4d6"); // los destellos
}

function frontera() {
  const sim = [
    `<path d="M0-2.8L.8-.8L2.8-.8L1.2.5L1.8 2.6L0 1.3L-1.8 2.6L-1.2.5L-2.8-.8L-.8-.8Z"/>`,
    `<path d="M0-3L3 0L0 3L-3 0Z"/>`, `<path d="M0-3L2.8 2.4H-2.8Z"/>`,
    `<circle r="2.6"/>`, `<path d="M-2.6-1.5L0-3L2.6-1.5V1.5L0 3L-2.6 1.5Z"/>`,
    `<path d="M-1-3H1V-1H3V1H1V3H-1V1H-3V-1H-1Z"/>`, `<path d="M0 2.8L-2.8 0A1.6 1.6 0 0 1 0-2A1.6 1.6 0 0 1 2.8 0Z"/>`
  ];
  const medalla = (s, i) => `<circle r="6.2" fill="#f4c542" stroke="#8a5a0a" stroke-width="1"/><circle r="4.6" fill="none" stroke="#fff3b0" stroke-width=".6"/><g fill="#8a5a0a">${s}</g>` +
    an("hx", 2.8, `<circle r="6.2" fill="#fff" opacity=".55"/>`, n1(-i * .4));
  const torre = `<path d="M-4 7V-3L-5-3V-6H5V-3L4-3V7Z" fill="#1e3a8a" stroke="#f4c542" stroke-width=".8"/><path d="M-5-6V-8H-3V-6M-1-6V-8H1V-6M3-6V-8H5V-6" fill="#1e3a8a" stroke="#f4c542" stroke-width=".6"/>` +
    an("t", 1.4, `<rect x="-1.2" y="-1.5" width="2.4" height="3.2" fill="#fde047"/>`);
  return aro(54, "#1e3a8a", 5) + aro(60, "#0f1d4a", 8, `opacity=".45"`) + aro(66.5, "#f4c542", 1.6) +
    gira(24, sim.map((s, i) => en(60, i * 360 / 7 + 26, medalla(s, i))).join("")) + en(64, 0, torre);
}

function pokemon() {
  const anillo = trazo(60, 270, 90, "#ef4444", 15) + trazo(60, 90, 270, "#f8fafc", 15) +
    en(60, 90, rect(15, 2.4, 0, "#111"), 90) + en(60, 270, rect(15, 2.4, 0, "#111"), 270) +
    en(60, 90, `<circle r="5.6" fill="#f8fafc" stroke="#111" stroke-width="1.6"/>` + an("l", 1.2, `<circle r="2.6" fill="#e5e7eb" stroke="#111" stroke-width=".6"/>`)) +
    en(60, 270, `<circle r="5.6" fill="#f8fafc" stroke="#111" stroke-width="1.6"/><circle r="2.6" fill="#e5e7eb" stroke="#111" stroke-width=".6"/>`);
  const mini = `<path d="M-4 0A4 4 0 0 1 4 0Z" fill="#ef4444"/><path d="M-4 0A4 4 0 0 0 4 0Z" fill="#fff"/><circle r="4" fill="none" stroke="#111" stroke-width=".8"/><path d="M-4 0H4" stroke="#111" stroke-width=".8"/><circle r="1.2" fill="#fff" stroke="#111" stroke-width=".6"/>`;
  return aro(52.2, "#111", 1.8) + aro(67.8, "#111", 1.8) + gira(16, anillo) +
    gira(4.5, en(60, 0, an("s", 1.2, mini)) + en(60, 180, an("s", 1.2, mini)), true) +
    chispas([[69, 30, 3, 1.6, 0], [69, 150, 2.4, 1.9, -.5], [69, 220, 3, 1.4, -.9], [69, 320, 2.4, 2.1, -.3]], "#fde047");
}

function escondite() {
  const arbusto = (c) => `<circle cx="-4.5" cy="1" r="5" fill="${c}"/><circle cx="4.5" cy="1" r="5" fill="${c}"/><circle cx="0" cy="-2.5" r="6" fill="${c}"/><circle cx="-2" cy="-4" r="2" fill="#fff" opacity=".18"/>`;
  const ojos = (ret) => an("pp", 3.2, `<ellipse cx="-2" cy="-.5" rx="1.6" ry="2" fill="#fff"/><ellipse cx="2" cy="-.5" rx="1.6" ry="2" fill="#fff"/><circle cx="-1.6" cy="-.2" r=".9" fill="#111"/><circle cx="2.4" cy="-.2" r=".9" fill="#111"/>`, ret);
  const tonos = ["#3f7d20", "#4d8f2a", "#2f6b1a"];
  const matas = cada(9, (i, a) => en(61, a, arbusto(tonos[i % 3]) + (i % 3 === 1 ? ojos(n1(-i * .37)) : ""), a));
  const binoculares = `<circle cx="-3" r="3.4" fill="#1f2937"/><circle cx="3" r="3.4" fill="#1f2937"/><rect x="-1.2" y="-1.4" width="2.4" height="2.8" fill="#374151"/><circle cx="-3" r="2" fill="#60a5fa"/><circle cx="3" r="2" fill="#60a5fa"/><circle cx="-3.6" cy="-.7" r=".7" fill="#fff"/><circle cx="2.4" cy="-.7" r=".7" fill="#fff"/>`;
  return aro(53, "#365314", 3) + aro(61, "#a3e635", 16, `opacity=".25"`) + matas + gira(9, en(68, 20, binoculares, 20));
}

function cartas() {
  const fuego = an("l", .6, llama("#f97316", 1.1) + llama("#fde047", .55));
  const gota = an("f", 1.4, `<path d="M0-6C3-2 4 0 4 2A4 4 0 0 1-4 2C-4 0-3-2 0-6Z" fill="#bfdbfe" stroke="#1e40af" stroke-width=".8"/>`);
  const copo = an("s", 4, cada(3, (i, a) => `<path d="M0-6V6M-1.8-4.2L0-2.4L1.8-4.2M-1.8 4.2L0 2.4L1.8 4.2" transform="rotate(${a})" stroke="#0369a1" stroke-width="1" fill="none" stroke-linecap="round"/>`));
  const anillo = trazo(60, 2, 118, "#ef4444", 13, `stroke-linecap="round"`) +
    trazo(60, 122, 238, "#3b82f6", 13, `stroke-linecap="round"`) +
    trazo(60, 242, 358, "#bae6fd", 13, `stroke-linecap="round"`) +
    en(60, 60, `<circle r="7.5" fill="#7f1d1d"/>` + fuego) +
    en(60, 180, `<circle r="7.5" fill="#1e3a8a"/>` + gota) +
    en(60, 300, `<circle r="7.5" fill="#f0f9ff"/>` + copo);
  return aro(52.5, "#111827", 2) + aro(67.5, "#111827", 2) + gira(14, anillo);
}

function cuadritos() {
  const lado = [8, 30, 52, 74, 96, 118, 140].map(v => v - 4);
  const puntos = lado.flatMap(x => lado.map(y => (x === lado[0] || x === lado[6] || y === lado[0] || y === lado[6]) ? `<circle cx="${x}" cy="${y}" r="2" fill="#334155"/>` : "")).join("");
  const a = lado[0], b = lado[6];
  const cajas = [[a, a, "#ef4444"], [b - 22, a, "#3b82f6"], [b - 22, b - 22, "#22c55e"], [a, b - 22, "#f59e0b"]]
    .map(([x, y, c], i) => `<g class="p" style="--d:4s;animation-delay:${-i}s"><rect x="${x + 2}" y="${y + 2}" width="18" height="18" rx="2" fill="${c}" opacity=".85"/></g>`).join("");
  return `<rect x="${a}" y="${a}" width="${b - a}" height="${b - a}" rx="4" fill="#f8fafc" opacity=".14"/>` + cajas +
    `<g class="dw" style="--d:4s"><rect x="${a}" y="${a}" width="${b - a}" height="${b - a}" fill="none" stroke="#6366f1" stroke-width="2.4" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100"/></g>` +
    puntos + aro(52.5, "#334155", 2);
}

function reversi() {
  const fichas = cada(12, (i, a) => en(60, a, `<circle r="6" fill="#0006"/><circle class="rv" style="--d:4.8s;animation-delay:${n1(-i * .4)}s" r="5.3" fill="#111" stroke="#000" stroke-width=".6"/>`));
  return aro(60, "#166534", 20) + aro(50.5, "#052e16", 1.4) + aro(69.5, "#052e16", 1.4) +
    cada(12, (i, a) => en(60, a + 15, `<path d="M0-10V10" stroke="#052e16" stroke-width=".8"/>`, a + 15)) + fichas;
}

function orbita() {
  const estrellas = chispas([[67, 20, 1.8, 1.3, 0], [68, 80, 1.4, 1.7, -.4], [66, 140, 2, 2.1, -.8], [68, 200, 1.4, 1.5, -.2], [67, 260, 1.8, 1.9, -1], [68, 320, 1.4, 1.2, -.6]], "#fef9c3");
  const sonda = en(60, 0, `<path d="M-2.5-2L3 0L-2.5 2Z" fill="#e5e7eb"/><rect x="-5" y="-.5" width="3" height="1" fill="#93c5fd"/>`, 0) +
    trazo(60, -38, -4, "#e5e7eb", 1.2, `stroke-linecap="round" opacity=".5" stroke-dasharray="1 2"`);
  return aro(60, "#0b1026", 20) + aro(55, "#ffffff", .6, `opacity=".3" stroke-dasharray="1.5 2.5"`) + aro(65, "#ffffff", .6, `opacity=".3" stroke-dasharray="1.5 2.5"`) +
    aro(52, "#fbbf24", 2.5, `opacity=".8"`) + estrellas +
    gira(5, en(55, 0, `<circle r="3" fill="#60a5fa"/><circle cx="-.8" cy="-.8" r="1" fill="#fff" opacity=".6"/>`)) +
    gira(9, en(65, 120, `<circle r="4" fill="#f87171"/><ellipse rx="7" ry="1.6" fill="none" stroke="#fde68a" stroke-width=".9" transform="rotate(-25)"/>`)) +
    gira(13, en(65, 300, `<circle r="2.4" fill="#a78bfa"/>`), true) +
    gira(3.2, sonda);
}

function cadena() {
  const C = ["#ef4444", "#22c55e", "#3b82f6", "#f59e0b", "#a855f7", "#ec4899"];
  const grupo = (c, k, i) => {
    const pos = [[[0, 0]], [[-2.2, 0], [2.2, 0]], [[0, -2.4], [-2.2, 1.4], [2.2, 1.4]]][k];
    return an("z", .3 + k * .1, an("s", 3 - k * .7, pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/><circle cx="${x - .8}" cy="${y - .8}" r=".8" fill="#fff" opacity=".7"/>`).join("")), n1(-i * .1));
  };
  return aro(60, "#111827", 20) +
    cada(12, (i, a) => en(60, a + 15, `<path d="M0-10V10" stroke="#374151" stroke-width=".8"/>`, a + 15)) +
    aro(60, "#374151", .8) +
    cada(6, (i, a) => en(60, a + 30, an("ex", 2.4, `<circle r="5" fill="none" stroke="${C[i]}" stroke-width="1.6"/>`, n1(-i * .4)))) +
    cada(6, (i, a) => en(60, a, grupo(C[i], i % 3, i))) +
    aro(50.4, C[0], 1.2, `opacity=".8"`);
}

function flip() {
  const naipe = (k, i) => {
    const c = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#0ea5e9", "#ec4899"][i];
    return an("v", 2.4, rect(9.5, 13, 1.6, "#fff", `stroke="${c}" stroke-width="1.1"`) + tx(k, 7, c), n1(-i * .34));
  };
  const siete = tx("7", 17, "#fde047", `stroke="#7c2d12" stroke-width="1.2" paint-order="stroke" font-family="Georgia,serif"`);
  return aro(59, "#0f5132", 17) + aro(67.5, "#d4a017", 1.6) + aro(50.6, "#d4a017", 1.2) +
    gira(16, cada(7, (i, a) => en(59, a, naipe([1, 3, 5, 8, 10, 12, 2][i], i), a))) +
    en(65, 0, an("l", 1.4, `<circle r="9" fill="#fde047" opacity=".25"/>` + siete));
}

function cacho() {
  const pips = { 1: [[0, 0]], 2: [[-2, -2], [2, 2]], 3: [[-2, -2], [0, 0], [2, 2]], 4: [[-2, -2], [2, -2], [-2, 2], [2, 2]], 5: [[-2, -2], [2, -2], [0, 0], [-2, 2], [2, 2]], 6: [[-2, -2.2], [2, -2.2], [-2, 0], [2, 0], [-2, 2.2], [2, 2.2]] };
  const dado = (k) => rect(9, 9, 2, "#fff", `stroke="#78350f" stroke-width=".7"`) + pips[k].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${k === 1 ? 1.5 : .95}" fill="${k === 1 ? "#dc2626" : "#111"}"/>`).join("");
  const dados = [1, 5, 3, 6, 2, 4].map((k, i) => {
    const a = 30 + i * 50;
    return en(60, a, an("f", 1.8, an("s", 2.6 + i * .5, dado(k), n1(-i * .6)), n1(-i * .3)));
  }).join("");
  const cubilete = `<path d="M-6-7H6L4.6 7H-4.6Z" fill="#3b1d0b" stroke="#d6a76c" stroke-width=".8"/><rect x="-6.8" y="-8.6" width="13.6" height="2.4" rx="1" fill="#5c2d0e" stroke="#d6a76c" stroke-width=".6"/><path d="M-5-2.5H5" stroke="#d6a76c" stroke-width=".5" stroke-dasharray="1 1"/>`;
  return aro(60, "#7c4a1e", 19) + aro(54, "#f5deb3", .8, `stroke-dasharray="2.5 2"`) + aro(66, "#f5deb3", .8, `stroke-dasharray="2.5 2"`) +
    dados + en(62, 0, an("b", 1.6, cubilete));
}

function uno() {
  const cuarto = [["#ef4444", 315], ["#3b82f6", 45], ["#facc15", 135], ["#22c55e", 225]];
  const anillo = cuarto.map(([c, a]) => trazo(60, a, a + 90, c, 18)).join("") +
    cada(4, (i, a) => en(60, a + 45, rect(18, 1.6, 0, "#111"), a + 45));
  const flecha = `<path d="M-2-3L2 0L-2 3" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const carta = (c, t, i) => an("b", 2, rect(10, 14, 1.8, "#fff", `stroke="#111" stroke-width=".6"`) + rect(7.6, 11.6, 1.2, c) +
    `<ellipse rx="3.2" ry="4.8" fill="#fff" transform="rotate(25)"/>` + tx(t, 5, c), n1(-i * .5));
  return aro(52, "#111", 2) + aro(68, "#111", 2) + gira(30, anillo) + gira(5, cada(10, (i, a) => en(60, a, flecha, a))) +
    en(70, 45, carta("#ef4444", "+2", 0), 45) + en(70, 135, carta("#3b82f6", "↺", 1), 135) +
    en(70, 225, carta("#facc15", "7", 2), 225) + en(70, 315, carta("#22c55e", "+4", 3), 315);
}

function catan() {
  const T = ["#2f7d32", "#8bc34a", "#f2c94c", "#c0613b", "#8d99a6", "#e9d8a6"];
  const hex = (c) => `<path d="M0-7L6.1-3.5V3.5L0 7L-6.1 3.5V-3.5Z" fill="${c}" stroke="#f5e6c8" stroke-width=".9"/>`;
  const fichas = { 1: 6, 4: 8, 7: 5, 10: 9 };
  const hexes = cada(12, (i, a) => en(60, a, an("hx", 3.6, hex(T[i % 6]), n1(-i * .3)) + (fichas[i] ? `<circle r="2.8" fill="#fdf6e3" stroke="#78350f" stroke-width=".4"/>` + tx(fichas[i], 3.4, fichas[i] === 6 || fichas[i] === 8 ? "#dc2626" : "#111") : ""), a));
  const ladron = `<circle cy="-5" r="2.4" fill="#374151"/><path d="M-3.4 5C-3.4 0-2-2.6 0-2.6S3.4 0 3.4 5Z" fill="#374151"/><rect x="-4" y="4.4" width="8" height="1.6" rx=".6" fill="#1f2937"/>`;
  return aro(60, "#1d6fa5", 21) + aro(60, "#7dd3fc", .6, `opacity=".5" stroke-dasharray="1 4"`) + hexes + en(67, 0, an("f", 1.6, ladron));
}

function presidente() {
  const corona = `<path d="M-8 4L-9-5L-4-1L0-7L4-1L9-5L8 4Z" fill="#fde047" stroke="#a16207" stroke-width=".9" stroke-linejoin="round"/><circle cx="0" cy="1" r="1.4" fill="#dc2626"/><circle cx="-4.6" cy="1.6" r="1" fill="#2563eb"/><circle cx="4.6" cy="1.6" r="1" fill="#2563eb"/>`;
  const abanico = [-30, -15, 0, 15, 30].map((g, i) => `<g transform="rotate(${g})"><rect x="-3.6" y="-12" width="7.2" height="10" rx="1" fill="#fff" stroke="#4c1d95" stroke-width=".6"/><text x="0" y="-7" font-size="4.4" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="${i % 2 ? "#111" : "#dc2626"}">${["2", "A", "K", "Q", "J"][i]}</text></g>`).join("");
  return aro(60, "#5b21b6", 14) + aro(52.5, "#d4a017", 1.8) + aro(67.5, "#d4a017", 1.8) +
    gira(20, cada(16, (i, a) => en(60, a, `<circle r=".9" fill="#fde68a"/>`))) +
    en(65, 0, an("f", 1.8, corona)) + en(68, 180, an("b", 2.2, abanico)) +
    chispas([[64, 60, 3, 1.4, 0], [64, 120, 2.4, 1.8, -.5], [64, 240, 2.4, 1.6, -.8], [64, 300, 3, 2, -.2]], "#fde68a");
}

function spicy() {
  const llamas = cada(14, (i, a) => en(57, a, an("su", 1.3 + (i % 3) * .2, llama(["#ef4444", "#f97316", "#fde047"][i % 3], 1.2), n1(-i * .19)), a));
  const aji = `<path d="M-7 1C-4 6 4 5 8-2C5 1 0 2-6-1Z" fill="#dc2626" stroke="#7f1d1d" stroke-width=".7"/><path d="M-7 1C-8 0-9-1-9-3" stroke="#15803d" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-3 1.6C0 2.6 3 2 5-.4" stroke="#fca5a5" stroke-width=".8" fill="none"/>`;
  const wasabi = `<path d="M-6 3C-7-1-3-5 0-4C3-6 7-2 6 3Z" fill="#84cc16" stroke="#3f6212" stroke-width=".7"/><circle cx="-1.5" cy="-1.5" r="1" fill="#ecfccb"/>`;
  return llamas + an("hx", 1.2, aro(55, "#fb923c", 9, `opacity=".45"`)) + aro(53, "#7f1d1d", 4) +
    en(67, 45, an("b", .7, aji)) + en(67, 315, an("l", 1.3, wasabi));
}

function worms() {
  const tierra = trazo(62, 108, 252, "#8b5a2b", 14) + trazo(68.4, 108, 252, "#4ade80", 2.2) + trazo(57, 120, 240, "#6b4423", 3, `stroke-dasharray="2 3"`);
  const gusano = `<path d="M-6 6C-6 0-3-1-1-1C2-1 2-6 2-8" stroke="#f9a8d4" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M-.4-7.4H4.6" stroke="#dc2626" stroke-width="1.6"/><circle cx="2.8" cy="-8.6" r="1" fill="#fff"/><circle cx="3.1" cy="-8.6" r=".5" fill="#111"/>`;
  const misil = `<rect x="-5" y="-1.6" width="9" height="3.2" rx="1.2" fill="#9ca3af"/><path d="M4-1.6L7 0L4 1.6Z" fill="#ef4444"/><path d="M-5-1.6L-7-3.2V3.2L-5 1.6Z" fill="#4b5563"/>` +
    an("t", .2, `<path d="M-7-1.4L-11 0L-7 1.4Z" fill="#fb923c"/>`);
  const humo = cada(4, (i) => en(60, -9 - i * 6, an("su", 1, `<circle r="${2 + i * .5}" fill="#d1d5db" opacity=".6"/>`, n1(-i * .25))));
  const boom = an("p", 2.4, `<circle r="6" fill="#f97316"/><circle r="3.4" fill="#fde047"/>` + cada(8, (i, a) => `<path d="M0-5V-9" transform="rotate(${a})" stroke="#f97316" stroke-width="1.6" stroke-linecap="round"/>`));
  return aro(53, "#1e3a8a", 2.5) + tierra + en(64, 180, an("f", 1.4, gusano)) +
    gira(4, en(60, 0, misil, 0) + humo) + en(64, 140, boom) + en(64, 220, an("p", 2.4, `<circle r="5" fill="#f97316"/><circle r="2.8" fill="#fde047"/>`, -1.2));
}

function yemas() {
  const huevo = (c, i) => an("f", 1.5, `<ellipse rx="4.6" ry="6" fill="${c}" stroke="#0004" stroke-width=".6"/><ellipse cx="-1.4" cy="-2.2" rx="1.2" ry="1.8" fill="#fff" opacity=".6"/>`, n1(-i * .3));
  const mira = an("l", 1, `<circle r="5.6" fill="none" stroke="#ef4444" stroke-width="1.3"/><path d="M0-8.5V-3M0 3V8.5M-8.5 0H-3M3 0H8.5" stroke="#ef4444" stroke-width="1.3"/><circle r="1" fill="#ef4444"/>`);
  const frito = `<path d="M-8 1C-9-4-4-7 0-6C5-8 9-3 8 1C9 5 3 8-1 6C-5 8-9 5-8 1Z" fill="#fff" stroke="#e5e7eb" stroke-width=".5"/>` + an("l", 1.8, `<circle cx="1" r="3.4" fill="#f59e0b"/><circle cx="0" cy="-1" r="1" fill="#fde68a"/>`);
  const C = ["#ef4444", "#3b82f6", "#22c55e", "#a855f7", "#f59e0b"];
  return aro(53, "#f59e0b", 3) + aro(61, "#fef3c7", 14, `opacity=".3"`) +
    C.map((c, i) => en(62, 72 + i * 54, huevo(c, i))).join("") + en(64, 0, frito) + gira(7, en(60, 40, mira));
}

/* Yemas 2: paja trenzada, huevos rotos con los ojos prendidos y el sol que sale arriba. */
function yemas2() {
  const paja = cada(48, (i, a) => en(60, a, `<path d="M-3-7Q1 0-2 8" stroke="${i % 3 ? "#a8792f" : "#d9b35c"}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`, a + (i % 2 ? 24 : -20)));
  const podrido = i => an(i % 2 ? "f" : "hop", 1.9 + i * .2, `<path d="M-4.8 1L-3.6-4L-2-2.4L0-6L1.6-3L3.8-4.4L4.8 1C4.8 8-4.8 8-4.8 1Z" fill="#d8d3bd" stroke="#3b3320" stroke-width=".7"/><circle cx="-1.7" cy="1" r="1.1" fill="#ffb347"/><circle cx="1.7" cy="1" r="1.1" fill="#ffb347"/>`, n1(-i * .35));
  const sol = `<circle r="7.6" fill="#ffb347" opacity=".35"/><circle r="5.4" fill="#ffd57a" stroke="#c96a12" stroke-width=".8"/>` + cada(8, (i, a) => `<path d="M0-6.6V-9.4" transform="rotate(${a})" stroke="#ffb347" stroke-width="1.5" stroke-linecap="round"/>`);
  return aro(60, "#4a3012", 17) + paja + aro(51.5, "#2a1a08", 2) + aro(68.5, "#c96a12", 2) +
    [70, 125, 180, 235, 290].map((a, i) => en(61, a, podrido(i))).join("") + en(62, 0, an("l", 2.4, sol)) +
    chispas([[68, 40, 2.4, 1.5, 0], [68, 320, 2.4, 1.8, -.6]], "#ffe0a0");
}

/* Boxhead: cabezas cuadradas en el anillo, un barril que tiembla y
   casquillos que caen. */
function gato() {
  // Una pizarra en anillo con equis y círculos de tiza que se dibujan y se borran.
  const tiza = "#f1efe6";
  const x = `<path d="M-4.5-4.5L4.5 4.5M4.5-4.5L-4.5 4.5" stroke="${tiza}" stroke-width="1.6" stroke-linecap="round" fill="none" pathLength="100" stroke-dasharray="100 100"/>`;
  const o = `<circle r="4.6" stroke="#ffe08a" stroke-width="1.6" fill="none" pathLength="100" stroke-dasharray="100 100"/>`;
  const marcas = cada(8, (i, a) => en(60, a + 22.5, an("dw", 4, i % 2 ? o : x, n1(-i * .5))));
  const rejas = cada(8, (i, a) => en(60, a, `<path d="M0-8V8" stroke="${tiza}" stroke-width=".9" opacity=".55" stroke-linecap="round"/>`, a));
  return aro(60, "#2b4a3a", 20) + aro(50.5, "#7a4e2a", 2.4) + aro(69.5, "#7a4e2a", 2.4) + rejas + marcas;
}

function boxhead() {
  const cabeza = (c, i) => an("hop", 1.4, `<rect x="-5" y="-5" width="10" height="10" rx="1" fill="${c}" stroke="#3b2a12" stroke-width=".8"/><rect x="-3" y="-1.6" width="1.6" height="1.6" fill="#111"/><rect x="1.4" y="-1.6" width="1.6" height="1.6" fill="#111"/><rect x="-2" y="2" width="4" height=".9" fill="#3b2a12"/>`, n1(-i * .25));
  const barril = an("z", .5, `<rect x="-4" y="-6" width="8" height="12" rx="1.6" fill="#b91c1c" stroke="#450a0a" stroke-width=".8"/><path d="M-4-2H4M-4 2H4" stroke="#450a0a" stroke-width=".7"/>`);
  const casquillo = ret => an("dr", 1.6, `<rect x="-.7" y="-1.6" width="1.4" height="3.2" rx=".4" fill="#f2c14e"/>`, ret);
  const C = ["#e8c9a0", "#7fb069", "#d94b3d", "#e8c9a0"];
  return aro(53, "#c8892f", 3) + aro(60, "#2a2112", 10, `opacity=".5"`) + aro(66, "#f2c14e", 1.4, `stroke-dasharray="3 3"`) +
    C.map((c, i) => en(61, 45 + i * 70, cabeza(c, i))).join("") + en(62, 0, barril) +
    gira(9, en(67, 20, casquillo(0)) + en(67, 140, casquillo(-.6)) + en(67, 260, casquillo(-1.1)));
}

/* HaxBall: discos rojos y azules en la línea y una pelota que gira. */
function haxball() {
  const disco = (c, i) => an("hop", 1.5, `<circle r="5" fill="${c}" stroke="#111" stroke-width="1"/>`, n1(-i * .3));
  const pelota = `<circle r="3.6" fill="#fff" stroke="#111" stroke-width=".9"/>`;
  const C = ["#e56e56", "#5689e5", "#e56e56", "#5689e5"];
  return aro(60, "#5a8a4a", 16) + aro(52, "#e8f0e0", 1.2, `opacity=".8"`) + aro(68, "#e8f0e0", 1.2, `opacity=".8"`) +
    C.map((c, i) => en(60, 45 + i * 90, disco(c, i))).join("") + gira(6, en(60, 0, pelota));
}

/* La Pinta: manos de pintura que palmotean alrededor y gotas que caen. */
function pinta() {
  const palma = (c, i) => an("hop", 1.5, `<g fill="${c}" stroke="#2b2140" stroke-width=".5"><ellipse cy="2" rx="4" ry="3.7"/><ellipse cx="-4" cy="-2.4" rx="1.2" ry="2.9" transform="rotate(-20-4-2.4)"/><ellipse cx="-1.4" cy="-4" rx="1.2" ry="3.1"/><ellipse cx="1.4" cy="-4" rx="1.2" ry="3.1"/><ellipse cx="4" cy="-2.4" rx="1.2" ry="2.9" transform="rotate(20 4-2.4)"/></g>`, n1(-i * .25));
  const gota = ret => an("dr", 1.5, `<path d="M0-3Q2.4.4 0 2.2-2.4.4 0-3Z" fill="#ff3d81"/>`, ret);
  const C = ["#ff3d81", "#25c26e", "#ff8a1f", "#8b5cf6", "#12b5cb", "#ffd21f"];
  return aro(60, "#fff6e4", 15) + aro(52, "#ff3d81", 1.8) + aro(68, "#ff3d81", 1.8, `stroke-dasharray="14 5"`) +
    C.map((c, i) => en(60, i * 60, palma(c, i), i * 60)).join("") + [0, 1, 2].map(i => en(67, 30 + i * 120, gota(-i * .5))).join("");
}

/* Budokai Tenkaichi 3: un aura de ki que late y siete esferas naranjas con estrellas que giran. */
function bt3() {
  const esfera = (n, i) => an("hop", 1.8, `<circle r="5" fill="#f59e0b" stroke="#7c2d12" stroke-width=".9"/><circle cx="-1.6" cy="-1.8" r="1.4" fill="#fde68a" opacity=".8"/>` +
    Array.from({ length: n }, (_, k) => `<circle cx="${(Math.cos(k * 2.4) * 1.9).toFixed(2)}" cy="${(Math.sin(k * 2.4) * 1.9 + .6).toFixed(2)}" r=".75" fill="#b91c1c"/>`).join(""), n1(-i * .25));
  const rafaga = ret => an("dr", 1.4, `<path d="M0-5L1.4 0 0 5-1.4 0Z" fill="#fde047" opacity=".85"/>`, ret);
  return aro(60, "#f28c1e", 18, `opacity=".35"`) + aro(51, "#fde047", 1.6, `opacity=".9"`) + aro(69, "#fde047", 1.6, `opacity=".9"`) +
    gira(16, [1, 2, 3, 4, 5, 6, 7].map((n, i) => en(60, i * (360 / 7), esfera(n, i))).join("")) +
    [0, 1, 2, 3].map(i => en(60, 25 + i * 90, rafaga(-i * .35))).join("");
}

/* Tulones: calzoncillos que dan la vuelta al anillo y cabezas que se asoman. */
function tulones() {
  const calzon = (c, i) => an("hop", 1.6, `<path d="M-5-3H5L4.6 1Q2 2 1 4.4H-1Q-2 2-4.6 1Z" fill="${c}" stroke="#2a1e18" stroke-width=".8"/>`, n1(-i * .3));
  const cabeza = i => an("pp", 2.4, `<circle r="4" fill="#f6d2b8" stroke="#2a1e18" stroke-width=".8"/><circle cx="-1.4" cy="-.6" r=".6" fill="#2a1e18"/><circle cx="1.4" cy="-.6" r=".6" fill="#2a1e18"/>`, n1(-i * .4));
  const C = ["#f4f2ec", "#e2483d", "#3a6fd8", "#f2c230"];
  return aro(60, "#63b8ee", 16, `opacity=".5"`) + aro(52, "#2a1e18", 1.6) + aro(68, "#2a1e18", 1.6) +
    gira(14, C.map((c, i) => en(60, i * 90, calzon(c, i))).join("")) +
    [0, 1, 2, 3].map(i => en(60, 45 + i * 90, cabeza(i))).join("");
}

function zombis() {
  const gota = (ret) => an("dr", 2, `<path d="M0-2.4C1.6 0 2 1 2 2A2 2 0 0 1-2 2C-2 1-1.6 0 0-2.4Z" fill="#4ade80"/>`, ret);
  const mano = `<path d="M-3 7V0L-4.4-4.6L-3.2-5L-2-1V-6.4L-.8-6.6L-.4-1.4V-7L.8-7.1L1.2-1.4V-6.2L2.4-6L2.6-.6L4-3L5-2.4L3 3V7Z" fill="#65a30d" stroke="#1a2e05" stroke-width=".6"/>`;
  const ojos = (ret) => an("pp", 2.8, `<ellipse cx="-2" rx="1.4" ry=".9" fill="#ef4444"/><ellipse cx="2" rx="1.4" ry=".9" fill="#ef4444"/>`, ret);
  const frito = `<path d="M-8 1C-9-4-4-7 0-6C5-8 9-3 8 1C9 5 3 8-1 6C-5 8-9 5-8 1Z" fill="#a3e635" stroke="#3f6212" stroke-width=".6"/>` + an("l", 1.6, `<circle cx="1" r="3.2" fill="#f97316"/>`);
  return aro(60, "#0b0f0b", 20) + an("hx", 1.8, aro(51.5, "#4ade80", 2)) + aro(68.8, "#14532d", 1.4) +
    trazo(58, 120, 240, "#4ade80", 2.4, `stroke-dasharray="1 6" stroke-linecap="round" opacity=".7"`) +
    [140, 165, 195, 220].map((a, i) => en(64, a, gota(n1(-i * .5)))).join("") +
    en(63, 250, an("f", 1.8, mano), 250) + en(63, 110, an("f", 2.2, mano, -.7), 110) +
    en(62, 55, ojos(0), 55) + en(62, 305, ojos(-1.3), 305) + en(62, 180, ojos(-.6), 180) +
    en(64, 0, frito);
}

function clue() {
  const pisadas = cada(14, (i, a) => en(i % 2 ? 57 : 63, a, an("ft", 4.2, `<ellipse rx="2.4" ry="1.5" fill="#5b4636"/><circle cx="2.6" cy="-1" r=".6" fill="#5b4636"/><circle cx="2.6" cy="1" r=".6" fill="#5b4636"/>`, n1(i * .3 - 4.2)), a));
  const lupa = `<path d="M3.6 3.6L8.6 8.6" stroke="#7c4a1e" stroke-width="2.4" stroke-linecap="round"/><circle r="5" fill="#bae6fd" fill-opacity=".45" stroke="#374151" stroke-width="1.6"/><path d="M-2.6-1.6A3 3 0 0 1-1-3" stroke="#fff" stroke-width="1" fill="none"/>`;
  return aro(60, "#e8d5a3", 18) + aro(51, "#5b4636", 1.4) + aro(69, "#5b4636", 1.4) + pisadas +
    gira(10, en(60, 90, lupa)) + en(64, 0, an("l", 1.4, tx("?", 13, "#b91c1c", `font-family="Georgia,serif" stroke="#fde68a" stroke-width="1" paint-order="stroke"`)));
}

function cantapollo() {
  /* Una reja de calabozo, la ampolleta que se balancea y el pollo mirando, con las patas que se escaparon. */
  const barrotes = cada(12, (i, a) => en(60, a, `<rect x="-1.5" y="-8" width="3" height="16" rx="1.4" fill="#94a3b8" stroke="#334155" stroke-width=".6"/>`, a));
  const pata = `<path d="M0 3V-1M0-1L-3-4M0-1L0-5M0-1L3-4" stroke="#f59e0b" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  const pollo = `<ellipse cy="2" rx="8" ry="7.4" fill="#fde047" stroke="#a16207" stroke-width=".9"/><path d="M-3-6Q-2-10 0-6.6Q2-10 3-6" fill="#ef4444"/><circle cx="-3" cy="0" r="2.3" fill="#fff"/><circle cx="3" cy="0" r="2.3" fill="#fff"/>` +
    an("f", 1.8, `<circle cx="-3" r="1" fill="#1c1917"/><circle cx="3" r="1" fill="#1c1917"/>`) + `<path d="M-1.8 2.6H1.8L0 5.4Z" fill="#f97316"/>`;
  const foco = `<path d="M0-7V-3" stroke="#e2e8f0" stroke-width="1.2"/><path d="M-3.4-3H3.4L5.6 1H-5.6Z" fill="#15803d"/>` + an("l", 1.6, `<circle cy="2.4" r="2.8" fill="#fef9c3"/>`);
  return aro(60, "#292524", 19) + aro(50.6, "#e2592b", 1.8) + aro(69.4, "#e2592b", 1.8) + barrotes +
    gira(16, en(60, 95, an("ft", 2.4, pata), 95) + en(60, 130, an("ft", 2.4, pata, -.8), 130) + en(60, 265, an("ft", 2.4, pata, -1.4), 265)) +
    en(62, 180, foco) + en(64, 0, an("hop", 1.4, pollo));
}

function minigolf() {
  /* Un anillo de pasto a cuadros con su baranda, las aspas del molino, la bandera y la bola que da la vuelta. */
  const cuadros = cada(24, (i, a) => i % 2 ? "" : en(60, a, `<rect x="-7.8" y="-8" width="15.6" height="16" fill="#46b85a"/>`, a));
  const aspa = `<rect x="-1" y="-9" width="2" height="9" fill="#7a4e2a"/><rect x="1" y="-8.6" width="3.4" height="6.6" fill="#fffdf2" stroke="#7a4e2a" stroke-width=".5"/>`;
  const molino = `<path d="M-5 9L-3.4-2H3.4L5 9Z" fill="#f6ead2" stroke="#7a4e2a" stroke-width=".8"/><path d="M-4.4-2L0-7L4.4-2Z" fill="#d9534a"/>` +
    `<g transform="translate(0-2)">` + an("s", 5, `${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})">${aspa}</g>`).join("")}`) + "</g>";
  const bandera = `<ellipse cy="8" rx="5.4" ry="2.4" fill="#10241a"/><path d="M0 8V-9" stroke="#fff" stroke-width="1.6"/>` + an("f", 1.6, `<path d="M.8-9L10-5.8L.8-2.6Z" fill="#ff4d5e" stroke="#8f1d2a" stroke-width=".5"/>`);
  const bola = `<circle r="4" fill="#fff" stroke="#0006" stroke-width=".8"/><circle cx="-1.2" cy="-1.3" r="1.1" fill="#dfe8f2"/>`;
  return aro(60, "#2f9a49", 17) + cuadros + aro(51, "#f3e3bd", 2.6) + aro(69, "#f3e3bd", 2.6) + aro(49.4, "#a9743f", 1) + aro(70.6, "#a9743f", 1) +
    gira(12, en(60, 110, bola)) + en(62, 180, molino) + en(63, 0, bandera);
}

function ajedrez() {
  const c = 2 * Math.PI * 60 / 24;
  const caballo = `<path d="M-5 7H5L4 3C4.4 0 3.6-2.6 2-4.4C2.6-6 1.6-8-.4-8.4L-1.4-6.4C-4-5.6-6-2.6-6-.4L-3.6-.2L-1.6-1.6L-3.6 3Z" fill="#fde047" stroke="#8a5a0a" stroke-width=".9" stroke-linejoin="round"/><circle cx="-.4" cy="-4.6" r=".7" fill="#8a5a0a"/><rect x="-6" y="6.4" width="12" height="2" rx=".8" fill="#d4a017" stroke="#8a5a0a" stroke-width=".6"/>`;
  return aro(60, "#1f2937", 16) + gira(40, aro(60, "#f5f5f4", 16, `stroke-dasharray="${n1(c)} ${n1(c)}"`)) +
    aro(51.5, "#d4a017", 1.8) + aro(68.5, "#d4a017", 1.8) +
    en(64, 0, `<circle r="9" fill="#1f2937"/>` + an("hop", 1.6, caballo));
}

function pool() {
  const bola = (c, n, i) => an("l", 1.8, `<circle r="5.4" fill="${c}" stroke="#0008" stroke-width=".7"/><circle r="2.5" fill="#f7f5ee"/>` + tx(n, 3.4, "#111"), n1(-i * .35));
  return aro(60, "#14583a", 17) + aro(51.5, "#5a2e15", 2.4) + aro(68.5, "#5a2e15", 2.4) +
    gira(14, cada(6, (i, a) => en(60, a, bola(["#f7c612", "#d82828", "#161618", "#1452c4", "#0e7e42", "#6a2c92"][i], i === 2 ? "8" : String(i + 1), i)))) +
    gira(3, trazo(60, 0, 30, "#fff", 4, `opacity=".25" stroke-linecap="round"`)) +
    chispas([[68, 40, 2.4, 1.5, 0], [68, 160, 2, 1.9, -.5], [68, 280, 2.4, 1.7, -.9]], "#d1fae5");
}

function tapitas() {
  /* Tapitas dentadas que giran sobre el pasto, y la pelota que va al arco. */
  const tapa = (c, b, i) => an("l", 1.9, `<circle r="6" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-dasharray="1.6 1"/><circle r="4" fill="${c}" stroke="${b}" stroke-width=".7"/><path d="M0-2.6L.8-.8L2.6-.8L1.2.4L1.7 2.3L0 1.2L-1.7 2.3L-1.2.4L-2.6-.8L-.8-.8Z" fill="${b}"/>`, n1(-i * .4));
  return aro(60, "#2f9a4c", 17) + aro(51.5, "#4a2f1f", 2.4) + aro(68.5, "#f3bf2b", 2.4) + aro(60, "#ffffff66", 1) +
    gira(16, cada(5, (i, a) => en(60, a, tapa(["#c8372d", "#1c5fc4", "#f07a1a", "#6b3fc9", "#1d2433"][i], ["#fff3e0", "#ffffff", "#fff1d6", "#ffd84a", "#f4f4f0"][i], i)))) +
    gira(5, en(60, 36, `<circle r="4" fill="#fbfbf7" stroke="#1c222b" stroke-width=".8"/><circle r="1.5" fill="#1c222b"/>`)) +
    chispas([[68, 40, 2.4, 1.5, 0], [68, 160, 2, 1.9, -.5], [68, 280, 2.4, 1.7, -.9]], "#ffe9a8");
}

function topo() {
  /* Tierra de madriguera, ojos que asoman de los agujeros y la llave de quien repara. */
  const hoyo = i => `<ellipse rx="6.4" ry="3.6" fill="#1a1006"/>` + an("pp", 2.6, `<circle cx="-1.8" cy="-.6" r="1.1" fill="#fef08a"/><circle cx="1.8" cy="-.6" r="1.1" fill="#fef08a"/>`, n1(-i * .55));
  const llave = `<path d="M-7 1.4L3-1.4" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round"/><path d="M3-1.4C3-4 6-5.4 8-4L6-2L7 0L9-1C9.6 1.6 7 3.4 4.4 2.4Z" fill="#cbd5e1" stroke="#475569" stroke-width=".6"/>`;
  const rayo = `<path d="M1-6L-3 1H0L-1 6L3-1H0Z" fill="#fde047" stroke="#a16207" stroke-width=".6" stroke-linejoin="round"/>`;
  return aro(60, "#5b3a1a", 17) + aro(51.5, "#2f1d0b", 2) + aro(68.5, "#1f9e74", 2.2) +
    cada(5, (i, a) => en(60, a + 18, hoyo(i), a + 18)) +
    en(67, 180, an("b", 1.8, llave)) + en(66, 0, an("hx", 1.4, rayo)) +
    chispas([[68, 70, 2.2, 1.6, 0], [68, 250, 2.2, 1.9, -.6]], "#a7f3d0");
}

function trastienda() {
  /* Papel mural amarillo, tubos de luz que fallan de a uno y una sombra larga que asoma. */
  const tubo = i => rect(15, 4.2, 1.2, i % 3 === 1 ? "#6b6338" : "#fffbe0", `stroke="#7a6a24" stroke-width=".7"`);
  const sombra = `<path d="M-2.4 8L-2-2L-6 5L-5-3Q0-8 5-3L6 5L2-2L2.4 8Z" fill="#0b0a06"/><ellipse cy="-6.6" rx="2.3" ry="3.3" fill="#0b0a06"/><circle cx="-.9" cy="-7" r=".5" fill="#fff"/><circle cx=".9" cy="-7" r=".5" fill="#fff"/>`;
  return aro(60, "#b9a040", 17) + cada(36, (i, a) => en(60, a, `<path d="M0-8.4V8.4" stroke="#8d7826" stroke-width=".7" opacity=".7"/>`)) + aro(51.5, "#3f3510", 2) + aro(68.5, "#3f3510", 2.2) +
    cada(6, (i, a) => en(60, a + 30, an(i % 3 === 1 ? "pp" : "l", 2.2, tubo(i), n1(-i * .37)))) +
    en(60, 180, an("pp", 3.4, sombra)) + en(62, 0, rect(9, 13, 1, "#14532d", `stroke="#4ade80" stroke-width="1.1"`) + `<circle cx="2.4" cy="1" r=".9" fill="#4ade80"/>`);
}

function monedas() {
  const moneda = (i) => an("v", 1.8, `<circle r="5.6" fill="#ffd84d" stroke="#8a6100" stroke-width="1"/><circle r="4" fill="none" stroke="#fff3b0" stroke-width=".6"/>` + tx("$", 6, "#8a6100"), n1(-i * .3));
  return aro(60, "#b8860b", 17) + aro(52.5, "#fff3b0", 1.4) + aro(67.5, "#6b4a00", 1.4) +
    gira(3, trazo(60, 0, 40, "#fff", 15, `opacity=".35" stroke-linecap="round"`)) +
    gira(12, cada(8, (i, a) => en(60, a, moneda(i))), true) +
    chispas([[68, 25, 3, 1.3, 0], [68, 115, 2.4, 1.7, -.4], [68, 205, 3, 1.5, -.9], [68, 295, 2.4, 1.9, -.2]], "#fffbe6");
}

function prodrop() {
  const R = ["#9ca3af", "#3b82f6", "#a855f7", "#f59e0b"];
  const carta = (c, i) => an("f", 1.7, rect(9, 12.5, 1.5, "#111827", `stroke="${c}" stroke-width="1.4"`) + chispa(3, c), n1(-i * .4));
  return aro(53, "#111827", 3) +
    gira(10, R.map((c, i) => trazo(60, i * 90 + 4, i * 90 + 86, c, 5, `stroke-linecap="round"`)).join("")) +
    gira(16, aro(66, "#fff", 1, `stroke-dasharray="1 5" opacity=".6"`), true) +
    R.map((c, i) => en(64, 45 + i * 90, carta(c, i), 45 + i * 90)).join("") +
    chispas([[68, 0, 3, 1.4, 0], [68, 90, 2.4, 1.8, -.5], [68, 180, 3, 1.6, -.8], [68, 270, 2.4, 2, -.2]], "#fde68a");
}

/* ---------- Tienda ---------- */

function cometa() {
  const cola = Array.from({ length: 12 }, (_, i) => en(60, -i * 3.6, `<circle r="${n1(3.4 - i * .25)}" fill="#a5f3fc" opacity="${n1(.85 - i * .07)}"/>`)).join("");
  const cabeza = en(60, 0, `<circle r="8" fill="#22d3ee" opacity=".25"/><circle r="4.4" fill="#fff"/>`);
  return aro(53, "#0ea5e9", 6, `opacity=".22"`) + aro(53, "#38bdf8", 1.6) +
    chispas([[66, 30, 2.4, 1.4, 0], [67, 95, 1.8, 1.9, -.6], [65, 150, 2.4, 1.6, -.3], [67, 210, 1.8, 2.2, -1], [66, 270, 2.4, 1.5, -.8], [67, 330, 1.8, 1.8, -.4]], "#e0f2fe") +
    gira(3.6, cola + cabeza);
}

function vortice() {
  return aro(60, "#4c1d95", 18, `opacity=".25"`) +
    gira(3, aro(55, "#22d3ee", 3, `stroke-dasharray="14 8" stroke-linecap="round"`)) +
    gira(4.5, aro(61, "#e879f9", 3, `stroke-dasharray="20 10" stroke-linecap="round"`), true) +
    gira(6, aro(67, "#a78bfa", 2.4, `stroke-dasharray="6 6" stroke-linecap="round"`)) +
    an("hx", 2, aro(52, "#fff", 1.2));
}

function sakura() {
  const flor = (k) => `<g transform="scale(${k})">${cada(5, (i, a) => `<ellipse cy="-2.6" rx="1.9" ry="2.8" fill="#fbcfe8" stroke="#f472b6" stroke-width=".4" transform="rotate(${a})"/>`)}<circle r="1.2" fill="#f59e0b"/></g>`;
  const rama = `<path d="${arco(62, 190, 350)}" fill="none" stroke="#6b3f1d" stroke-width="2.6" stroke-linecap="round"/>` +
    [205, 228, 250, 272, 300, 330].map((a, i) => en(i % 2 ? 66 : 58, a, flor(i % 3 ? 1 : 1.3))).join("");
  const petalo = (ret) => an("dr", 3.2, an("s", 2, `<ellipse rx="1.7" ry="2.6" fill="#f9a8d4"/>`), ret);
  return aro(53, "#f9a8d4", 2) + an("b", 6, rama) +
    [[64, 20], [60, 60], [66, 100], [58, 140], [64, 175], [60, 35]].map(([r, a], i) => en(r, a, petalo(n1(-i * .55)))).join("");
}

function plasma() {
  const rayo = `<path d="M0 0L2.6-4L-1.6-7.4L2.2-11L-.4-15" fill="none" stroke="#e0f2fe" stroke-width="1.3" stroke-linejoin="round"/><path d="M0 0L2.6-4L-1.6-7.4L2.2-11L-.4-15" fill="none" stroke="#22d3ee" stroke-width="3" opacity=".35"/>`;
  return an("hx", 1.4, aro(57, "#22d3ee", 12, `opacity=".3"`)) + aro(52.5, "#a5f3fc", 2) +
    gira(8, aro(60, "#67e8f9", 1, `stroke-dasharray="1 3"`)) +
    cada(7, (i, a) => en(52, a + 10, an("t", .35 + (i % 3) * .12, rayo, n1(-i * .17)), a + 10 + (i % 2 ? 12 : -12)));
}

function mariposas() {
  const mariposa = (c1, c2) => an("wg", .35, `<path d="M0 0C-3-6-9-6-8-1C-8 2-4 3 0 0Z" fill="${c1}" stroke="#111" stroke-width=".5"/><path d="M0 0C3-6 9-6 8-1C8 2 4 3 0 0Z" fill="${c1}" stroke="#111" stroke-width=".5"/><path d="M0 0C-2 3-6 6-5 2Z" fill="${c2}"/><path d="M0 0C2 3 6 6 5 2Z" fill="${c2}"/>`) +
    `<ellipse rx=".8" ry="3.4" fill="#111"/>`;
  return aro(53, "#fbcfe8", 2) + aro(61, "#fde68a", 14, `opacity=".18"`) +
    gira(7, en(56, 0, mariposa("#f97316", "#7c2d12"), 90)) +
    gira(10, en(62, 140, mariposa("#3b82f6", "#1e3a8a"), 140 - 90), true) +
    gira(13, en(67, 250, mariposa("#ec4899", "#831843"), 250 + 90));
}

function memazo() {
  // Memes que orbitan (un cuadro con su texto arriba y abajo) y caras de risa que saltan.
  const meme = c => rect(15, 13, 1.2, "#fff", `stroke="#1c0b38" stroke-width=".8"`) + rect(11, 2.6, .6, c) +
    `<rect x="-5.5" y="3.4" width="11" height="2" rx=".6" fill="#111"/><rect x="-5.5" y="-5.6" width="11" height="2" rx=".6" fill="#111"/>`;
  const cara = i => an("hop", 1.3, `<circle r="5.2" fill="#ffd23f" stroke="#7a4a00" stroke-width=".7"/><path d="M-3-1.6l1.6-1M3-1.6l-1.6-1" stroke="#7a4a00" stroke-width=".9" stroke-linecap="round"/><path d="M-3 .6Q0 5 3 .6Z" fill="#7a4a00"/><path d="M-4.4-.6q-.8 1.6 0 2.6" stroke="#38bdf8" stroke-width="1" fill="none"/>`, n1(-i * .3));
  const C = ["#ff3d8b", "#38bdf8", "#4ade80"];
  return aro(60, "#4a1d8f", 18) + aro(51, "#ffd23f", 1.4, `stroke-dasharray="3 3"`) + aro(69, "#ffd23f", 1.4, `stroke-dasharray="3 3"`) +
    gira(16, cada(6, (i, a) => en(60, a, an("l", 1.6, meme(C[i % 3]), n1(-i * .25)), a))) +
    [0, 1, 2].map(i => en(60, 30 + i * 120, cara(i))).join("");
}

function basta() {
  // Hojas de Bachillerato con su letra que orbitan, y un megáfono que grita ¡Basta! arriba.
  const hoja = (l, c) => rect(13, 15, 1.4, "#fffdf3", `stroke="#7c2d12" stroke-width=".7"`) +
    `<path d="M-4.6-3.2h9.2M-4.6 0h9.2M-4.6 3.2h6" stroke="#93c5fd" stroke-width=".6"/>` + tx(l, 9, c, `y="-.4"`);
  const L = ["A", "B", "M", "P", "S", "C"], C = ["#e8553d", "#2563eb", "#16a34a"];
  const grito = an("hop", 1.1, `<path d="M-6-3l7-4v14l-7-4z" fill="#e8553d" stroke="#7c2d12" stroke-width=".7"/><rect x="-9" y="-3" width="3.4" height="6" rx="1" fill="#fbbf24"/>` +
    `<path d="M3-6q4 6 0 12M6-8q6 8 0 16" stroke="#fbbf24" stroke-width="1.2" fill="none" stroke-linecap="round"/>`);
  return aro(60, "#7c2d12", 17) + aro(51, "#fbbf24", 1.4, `stroke-dasharray="2 3"`) + aro(69, "#fbbf24", 1.4, `stroke-dasharray="2 3"`) +
    gira(18, cada(6, (i, a) => en(60, a, an("l", 1.8, hoja(L[i], C[i % 3]), n1(-i * .3)), a + 90))) + en(60, 0, grito);
}

function garabato() {
  // Crayones de colores que orbitan como rayos de sol y corazones que saltan entre ellos.
  const crayon = c => `<rect x="-2.6" y="-9" width="5.2" height="15" rx="1" fill="${c}" stroke="#2b0a1f" stroke-width=".6"/><path d="M-2.6 6L0 10.5L2.6 6Z" fill="${c}" stroke="#2b0a1f" stroke-width=".6"/><rect x="-2.6" y="-5" width="5.2" height="2" fill="#0003"/>`;
  const cora = i => an("hop", 1.2, `<path d="M0 3.6C-5.4 0-4.2-4.4-1.4-4.2C-.4-4.1 0-3.2 0-2.6C0-3.2.4-4.1 1.4-4.2C4.2-4.4 5.4 0 0 3.6Z" fill="#ff5d8f" stroke="#fff" stroke-width=".6"/>`, n1(-i * .35));
  const C = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa", "#ff5d8f", "#4dd0e1"];
  return aro(60, "#5b1340", 18) + aro(51, "#ff5d8f", 1.4, `stroke-dasharray="1 4" stroke-linecap="round"`) + aro(69, "#ffd1e1", 1.4, `stroke-dasharray="6 3"`) +
    gira(20, cada(8, (i, a) => en(60, a, crayon(C[i]), a + 90))) +
    [0, 1, 2].map(i => en(60, 60 + i * 120, cora(i))).join("");
}

/* ---------- Tienda de Halloween (edición limitada) ----------
   Seis marcos a la venta, por rareza, y el Rey Calabaza, que no se vende:
   se gana teniendo cinco artículos de la tienda de Halloween. No son un
   aro con adornos: cada uno se le pone a la foto (la capucha de la Parca,
   el sombrero de bruja, la corona, el fantasma que se asoma, el murciélago
   que la abraza), para que se note de lejos que es otra cosa. Detrás va un
   aura de color que gira (CSS, `.jg-marco-hw` en juegos.html, no SVG).
   Además de las clases de arriba usan .lt (vela que titila), .fa (se
   desvanece) y la pareja .hl/.cu (el hilo que se estira y la araña que
   baja con él). La foto ocupa el radio 50: lo que cae dentro la tapa. */

/* Una llama de verdad: la de fuera y, dentro, otra más clara y baja. */
const fuegoHw = (c1, c2, k = 1) => `<g transform="scale(${n1(.8 * k)} ${n1(1.3 * k)})">${llama(c1)}<g transform="translate(0 1.6) scale(.55)">${llama(c2)}</g></g>`;
/* Chispas que suben (hacia afuera) repartidas por un arco. */
const brasas = (n, r, a1, a2, c, d = 1.6) => Array.from({ length: n }, (_, i) => {
  const a = a1 + (a2 - a1) * (i + .5) / n;
  return en(r, a, an("su", n1(d + (i % 3) * .35), `<circle r="${n1(.9 + (i % 2) * .5)}" fill="${c}"/>`, n1(-i * .37)), a);
}).join("");
/* Fuego a lo largo de un arco, mirando hacia afuera. */
const llamarada = (n, r, a1, a2, cs, k = 1) => Array.from({ length: n }, (_, i) => {
  const a = a1 + (a2 - a1) * i / (n - 1), [c1, c2] = cs[i % cs.length];
  return en(r, a, an("l", n1(.42 + (i % 3) * .13), fuegoHw(c1, c2, n1(k * (1 + (i % 2) * .3))), n1(-i * .11)), a);
}).join("");

/* Calabaza tallada, con la cara encendida (`ret`: el retraso de su vela). */
const CARA = `M-5.4-1.2l2-2.8 2 2.8zM1.4-1.2l2-2.8 2 2.8zM-5.6 1.6q5.6 4.6 11.2 0l-1.8.5-1 1.3-1.4-1.1-1.4 1.1-1.4-1.1-1.4 1.1-1-1.3z`;
const calabazaHw = ret => an("lt", 1.3, `<ellipse rx="12" ry="10" fill="#fb923c" opacity=".3"/>`, ret) +
  `<ellipse rx="8.6" ry="7" fill="#f97316" stroke="#7c2d12" stroke-width=".8"/>` +
  `<path d="M-3.2-6.4c-2.2 3-2.2 9.8 0 12.8M3.2-6.4c2.2 3 2.2 9.8 0 12.8" stroke="#c2410c" stroke-width=".7" fill="none"/>` +
  `<ellipse cx="-4" cy="-3.6" rx="2" ry="1.2" fill="#fed7aa" opacity=".6"/>` +
  `<path d="M-.4-6.8c0-1.8.6-3 2-3.6" stroke="#4d7c0f" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
  `<path d="${CARA}" fill="#7c2d12"/>` + an("lt", 1.3, `<path d="${CARA}" fill="#fde047"/>`, ret);

function calabazas() {
  const hoja = `<path d="M0 0c-3-1-5-4-4-7 2 1 4 3 4 7z" fill="#22c55e" stroke="#14532d" stroke-width=".5"/>`;
  const rulo = `<path d="M0 0c2.4-1 3.6 1.2 2.2 2.6-1.2 1.2-3.2.2-2.6-1.6" fill="none" stroke="#4ade80" stroke-width=".8" stroke-linecap="round"/>`;
  const enreda = trazo(60, 0, 359.9, "#166534", 2.6) + trazo(60, 0, 359.9, "#4ade80", .7, `stroke-dasharray="3 7" opacity=".7"`) +
    cada(10, (i, a) => en(i % 2 ? 64 : 56, a + 18, hoja, a + 18 + (i % 2 ? 40 : -40)) + en(57, a + 6, rulo, a));
  const gran = `<g transform="scale(2)">${calabazaHw(0)}</g>` +
    `<g transform="translate(0 -21)">${an("l", .5, fuegoHw("#f97316", "#fef08a", .9))}</g>`;
  const luci = cada(8, (i, a) => en(74 + (i % 3) * 6, a + 20, an("f", n1(1.4 + (i % 3) * .4), an("t", n1(.9 + (i % 4) * .3), `<circle r="3.2" fill="#fde047" opacity=".25"/><circle r="1.4" fill="#fef9c3"/>`, n1(-i * .2)), n1(-i * .3))));
  return aro(60, "#1c0700", 22, `opacity=".7"`) + an("hx", 2.6, aro(60, "#f97316", 22, `opacity=".3"`)) +
    aro(50.6, "#fdba74", 2) + aro(70.4, "#7c2d12", 1.4) + aro(72, "#fb923c", .8, `stroke-dasharray="1 4" opacity=".7"`) +
    brasas(10, 66, 30, 330, "#fdba74") + gira(40, enreda) +
    [0, 62, 118, 242, 298].map((a, i) => en(60, a, calabazaHw(n1(-i * .4)), a)).join("") +
    luci + en(66, 180, an("f", 2.4, gran));
}

const ALA = `M-1 0C-3-4-8-5-12-2c1.6.4 2.4 1.6 2.2 3 1.4-.8 3-.6 3.6.8.8-1.2 2.4-1.4 3.4-.4.6-.9 1.4-1.3 1.8-1.4z`;
const murcielago = (c, borde, d = .3) => an("wg", d, `<path d="${ALA}" fill="${c}" stroke="${borde}" stroke-width=".5"/><path d="${ALA}" transform="scale(-1 1)" fill="${c}" stroke="${borde}" stroke-width=".5"/>`) +
  `<ellipse cy=".4" rx="2.2" ry="3.2" fill="${c}" stroke="${borde}" stroke-width=".4"/><path d="M-1.8-2l-.5-2.4 1.5 1.4zM1.8-2l.5-2.4-1.5 1.4z" fill="${c}"/>` +
  `<circle cx="-.8" cy="-.6" r=".6" fill="#facc15"/><circle cx=".8" cy="-.6" r=".6" fill="#facc15"/>`;

function murcielagos() {
  /* El grande abraza la foto por arriba, con las alas abiertas. */
  const rey = `<g transform="scale(3.1)">${an("wg", 1.1, `<path d="${ALA}" fill="#0b0614" stroke="#c084fc" stroke-width=".35"/><path d="${ALA}" transform="scale(-1 1)" fill="#0b0614" stroke="#c084fc" stroke-width=".35"/>` +
      `<path d="M-4-1.4L-10-2.6M-4 .2L-9 .8M4-1.4L10-2.6M4 .2L9 .8" stroke="#3b0764" stroke-width=".35"/>`)}` +
    `<ellipse cy=".6" rx="2.4" ry="3.4" fill="#0b0614" stroke="#c084fc" stroke-width=".35"/><path d="M-2-1.8l-.7-2.8 1.8 1.6zM2-1.8l.7-2.8-1.8 1.6z" fill="#0b0614" stroke="#c084fc" stroke-width=".3"/>` +
    an("pp", 3.2, `<circle cx="-.9" cy="-.4" r=".7" fill="#fde047"/><circle cx=".9" cy="-.4" r=".7" fill="#fde047"/>`) +
    `<path d="M-.7 1.6l.3.9.4-.9M.1 1.6l.3.9.4-.9" fill="#fff"/></g>`;
  const luna = `<circle r="15" fill="#fde68a" opacity=".14"/><circle r="10" fill="#fef3c7"/><circle cx="-3" cy="-2" r="2" fill="#fde68a"/><circle cx="3" cy="3" r="1.4" fill="#fde68a"/>`;
  const vuela = (r, a, d, ret, k = 1) => en(r, a, `<g transform="scale(${n1(k * 1.35)})">${an("f", d, murcielago("#0f0a1a", "#d8b4fe"), ret)}</g>`, a);
  return aro(60, "#1e0b3a", 22, `opacity=".75"`) + an("hx", 3, aro(60, "#7c3aed", 22, `opacity=".3"`)) +
    aro(50.6, "#c084fc", 1.8) + aro(70, "#a855f7", 1, `stroke-dasharray="1 5" opacity=".8"`) +
    en(76, 140, an("hx", 3.4, luna)) +
    chispas([[66, 70, 2, 1.6, 0], [68, 110, 1.6, 2.1, -.7], [64, 200, 2, 1.8, -.3], [68, 250, 1.6, 1.4, -1.1], [74, 290, 2.2, 1.7, -.5]], "#e9d5ff") +
    gira(5.5, vuela(57, 70, .9, 0) + vuela(57, 250, 1.1, -.4)) +
    gira(8, vuela(64, 150, 1, -.2, .8) + vuela(64, 330, .8, -.6, .8) + vuela(64, 30, .9, -.9, .7), true) +
    gira(12, vuela(72, 200, 1.2, -.3, .7) + vuela(72, 110, 1, -.8, .65) + vuela(72, 290, 1.1, -.5, .6)) +
    en(56, 0, an("f", 2.6, rey));
}

function telarana() {
  let d = "";
  for (let i = 0; i < 12; i++) {
    const a = i * 30, [x1, y1] = pt(50, a), [x2, y2] = pt(i % 3 === 1 ? 94 : 73, a);
    d += `M${x1} ${y1}L${x2} ${y2}`;
  }
  for (const r of [55, 61, 67]) for (let i = 0; i < 12; i++) {
    const a1 = i * 30, [x1, y1] = pt(r, a1), [x2, y2] = pt(r, a1 + 30), [cx, cy] = pt(r - 3.6, a1 + 15);
    d += `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
  }
  for (const a of [30, 120, 210, 300]) for (const r of [76, 83, 90]) {
    const [x1, y1] = pt(r, a - 22), [x2, y2] = pt(r, a + 22), [cx, cy] = pt(r - 6, a);
    d += `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
  }
  const tela = `<path d="${d}" fill="none" stroke="#e5e7eb" stroke-width=".75" opacity=".9"/>`;
  const brillo = an("hx", 2.8, `<path d="${d}" fill="none" stroke="#a3e635" stroke-width="2" opacity=".28"/>`);
  /* La seda brilla al recorrerla (.fl: el guion avanza 24 = dos periodos). */
  const seda = `<path class="fl" style="--d:2.2s" d="${d}" fill="none" stroke="#f5f3ff" stroke-width="1.1" stroke-dasharray="2 10" stroke-linecap="round"/>`;
  const gotas = cada(12, (i, a) => en(i % 2 ? 61 : 67, a + 15, an("t", n1(1.4 + (i % 4) * .4), `<circle r="1.2" fill="#e0f2fe"/>` + (i % 3 ? "" : chispa(2.6, "#fff")), n1(-i * .29))));
  const arana = k => `<g transform="scale(${k})"><g fill="none" stroke="#111" stroke-width="1" stroke-linecap="round"><path d="M-2-1L-7-5L-9-1M-2 0L-8 0L-10 4M-2 1L-7 4L-8 8M-1 2L-4 7L-4 10M2-1L7-5L9-1M2 0L8 0L10 4M2 1L7 4L8 8M1 2L4 7L4 10"/></g>` +
    `<ellipse cy="2.6" rx="4.2" ry="4.8" fill="#111" stroke="#a3e635" stroke-width=".5"/><circle cy="-2.6" r="2.8" fill="#111" stroke="#a3e635" stroke-width=".5"/>` +
    `<path d="M-1.4 1L1.4 1L0 3L1.4 5L-1.4 5L0 3Z" fill="#dc2626"/>` +
    an("pp", 3, `<circle cx="-1" cy="-3" r=".8" fill="#ef4444"/><circle cx="1" cy="-3" r=".8" fill="#ef4444"/><circle cx="-1" cy="-3" r="1.8" fill="#ef4444" opacity=".3"/><circle cx="1" cy="-3" r="1.8" fill="#ef4444" opacity=".3"/>`) + `</g>`;
  /* La grande cuelga encima de la foto: el hilo se estira (.hl, desde
     arriba) y la araña baja lo mismo (.cu), con la misma duración. */
  const cuelga = `<g transform="translate(92 -6)"><g class="hl" style="--d:4s;transform-origin:50% 0"><rect x="-.4" y="0" width=".8" height="24" fill="#e5e7eb"/></g>` +
    `<g transform="translate(0 30)"><g class="cu" style="--d:4s">${arana(1.5)}</g></g></g>`;
  const mosca = `<g class="z" style="--d:.5s"><ellipse rx="2.4" ry="1.6" fill="#1f2937"/><ellipse cx="-1.4" cy="-1.8" rx="1.6" ry="1" fill="#e0f2fe" opacity=".8"/><ellipse cx="1.4" cy="-1.8" rx="1.6" ry="1" fill="#e0f2fe" opacity=".8"/><circle cx="2" r=".9" fill="#7f1d1d"/></g>` +
    `<path d="M-3-3L3 3M3-3L-3 3" stroke="#e5e7eb" stroke-width=".4"/>`;
  return aro(60, "#0c1a07", 22, `opacity=".55"`) + an("hx", 3, aro(60, "#65a30d", 22, `opacity=".22"`)) +
    aro(51, "#bef264", 1.3, `opacity=".85"`) + brillo + tela + seda + gotas +
    en(84, 300, mosca) +
    gira(26, en(60, 200, arana(.6), 290)) + gira(34, en(66, 40, arana(.45), 130), true) + cuelga;
}

const fantasma = `<path d="M0-8.5C-5.2-8.5-7.4-4.4-7.4 0v8l2.5-2.2 2.4 2.2 2.5-2.2 2.5 2.2 2.4-2.2 2.5 2.2V0C7.4-4.4 5.2-8.5 0-8.5z" fill="#f8fafc" stroke="#94a3b8" stroke-width=".6"/>` +
  `<ellipse cx="-2.6" cy="-1.6" rx="1.2" ry="1.7" fill="#1e293b"/><ellipse cx="2.6" cy="-1.6" rx="1.2" ry="1.7" fill="#1e293b"/><ellipse cy="2.4" rx="1.3" ry="1.7" fill="#1e293b"/>` +
  `<ellipse cx="-4.4" cy=".8" rx="1.2" ry=".6" fill="#f9a8d4" opacity=".75"/><ellipse cx="4.4" cy=".8" rx="1.2" ry=".6" fill="#f9a8d4" opacity=".75"/>`;

function fantasmas() {
  const estela = Array.from({ length: 5 }, (_, i) => `<circle cx="${n1(-7 - i * 3.6)}" cy="${n1(3 + i * .4)}" r="${n1(2.6 - i * .42)}" fill="#a5f3fc" opacity="${n1(.5 - i * .09)}"/>`).join("");
  const uno = (a, ret, k) => en(62, a, `<g transform="scale(${n1(k * 1.2)})">${an("fa", 3, an("f", 1.3, estela + fantasma, ret), ret)}</g>`, a + 90);
  const bu = `<text x="0" y="0" font-size="9" font-weight="900" font-family="system-ui,sans-serif" text-anchor="middle" dominant-baseline="central" fill="#fff" stroke="#0e7490" stroke-width="1.6" paint-order="stroke">¡Bu!</text>`;
  /* El grande se asoma por encima de la foto y se agarra del borde. */
  const asoma = `<path d="M-23 8C-23-14-12-27 0-27S23-14 23 8Z" fill="#f8fafc" stroke="#94a3b8" stroke-width=".9"/>` +
    `<path d="M-23 8C-23-14-12-27 0-27" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>` +
    an("pp", 3.6, `<ellipse cx="-8" cy="-9" rx="4" ry="5.4" fill="#0f172a"/><ellipse cx="8" cy="-9" rx="4" ry="5.4" fill="#0f172a"/><circle cx="-6.6" cy="-11" r="1.4" fill="#fff"/><circle cx="9.4" cy="-11" r="1.4" fill="#fff"/>`) +
    `<ellipse cy="1.6" rx="3" ry="3.6" fill="#0f172a"/><ellipse cx="-14" cy="-2" rx="3" ry="1.5" fill="#f9a8d4" opacity=".8"/><ellipse cx="14" cy="-2" rx="3" ry="1.5" fill="#f9a8d4" opacity=".8"/>` +
    `<path d="M-30 10c-2-5 2-9 6-7l6 5c1 2-1 4-3 3z" fill="#f8fafc" stroke="#94a3b8" stroke-width=".8"/><path d="M30 10c2-5-2-9-6-7l-6 5c-1 2 1 4 3 3z" fill="#f8fafc" stroke="#94a3b8" stroke-width=".8"/>`;
  const CIAN = [["#0891b2", "#cffafe"], ["#06b6d4", "#ecfeff"], ["#0e7490", "#a5f3fc"]];
  return an("hx", 3.2, aro(60, "#a5f3fc", 22, `opacity=".16"`)) + aro(60, "#082f49", 18, `opacity=".55"`) +
    llamarada(13, 61, 105, 255, CIAN, .95) +
    aro(50.8, "#e0f2fe", 1.4, `stroke-dasharray="2 3"`) + aro(69.6, "#a5f3fc", .9, `opacity=".7"`) +
    chispas([[68, 60, 1.8, 1.8, 0], [66, 300, 1.6, 2.2, -.8], [74, 95, 1.6, 1.6, -.4], [74, 265, 1.6, 2, -1.2]], "#e0f2fe") +
    gira(10, uno(90, 0, 1) + uno(210, -1, .9) + uno(330, -2, .9)) +
    en(80, 120, an("p", 3.6, bu, -1.2)) + en(80, 240, an("p", 3.6, bu, -3)) +
    en(42, 0, an("f", 2.2, asoma));
}

function caldero() {
  const burbuja = r => `<circle r="${r}" fill="#14532d" fill-opacity=".35" stroke="#86efac" stroke-width=".8"/><circle cx="${n1(-r * .35)}" cy="${n1(-r * .35)}" r="${n1(r * .3)}" fill="#dcfce7"/>`;
  const RUNAS = ["M-2-3.5V3.5M-2-3.5L2-1.5M-2 0L2 2", "M-2.5 3.5L0-3.5L2.5 3.5M-1.4.6H1.4", "M-2.5-3.5L2.5 3.5M2.5-3.5L-2.5 3.5M0-3.5V3.5",
    "M-2 3.5V-3.5L2 0L-2 3.5", "M0-3.5L2.5 0L0 3.5L-2.5 0Z", "M-2.5-3.5H2.5L-2.5 3.5H2.5"];
  const olla = `<ellipse cy="-3" rx="16" ry="6" fill="#4ade80" opacity=".25"/>` +
    `<path d="M-12-3h24c0 9-5.4 14-12 14S-12 6-12-3z" fill="#111827" stroke="#6b7280" stroke-width=".8"/>` +
    `<path d="M-8 3c2 3 6 4 9 3" stroke="#374151" stroke-width="1.2" fill="none" stroke-linecap="round"/>` +
    `<path d="M-8 10l-2 4M8 10l2 4" stroke="#111827" stroke-width="2" stroke-linecap="round"/>` +
    `<ellipse cy="-3" rx="13" ry="3.2" fill="#1f2937" stroke="#6b7280" stroke-width=".8"/><ellipse cy="-3.4" rx="10.6" ry="2.2" fill="#16a34a"/>` +
    an("hx", .9, `<ellipse cy="-3.4" rx="10.6" ry="2.2" fill="#86efac"/>`) +
    [[-5, -6, .9, 0], [1, -7, 1.2, -.4], [6, -6, .8, -.8], [-1, -5, 1, -1.1]].map(([x, y, d, r]) => `<g transform="translate(${x} ${y})">${an("su", d, burbuja(1.5), r)}</g>`).join("") +
    [[-6, 15], [0, 16], [6, 15]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${an("l", n1(.4 + i * .1), fuegoHw(i % 2 ? "#fbbf24" : "#f97316", "#fef08a", .8), n1(-i * .13))}</g>`).join("");
  /* El humo verde sube por los dos lados del aro. */
  const humo = cada(10, (i) => {
    const a = i < 5 ? 200 + i * 22 : 160 - (i - 5) * 22;
    return en(64, a, an("su", n1(2.6 + (i % 3) * .5), `<circle r="${n1(3.4 + (i % 3))}" fill="#86efac" opacity=".28"/>`, n1(-i * .45)), a);
  });
  /* El sombrero de bruja, puesto sobre la foto. */
  const sombrero = `<path d="M-15 0C-12-14-6-30 4-40C10-44 17-42 21-37C15-37 10-33 8-27C6-17 10-8 15 0Z" fill="#3b0764" stroke="#c084fc" stroke-width=".9"/>` +
    `<path d="M-8-18C-4-26 0-33 5-38" stroke="#6d28d9" stroke-width="1.2" fill="none"/>` +
    `<path d="M-15 0C-14-3-14-5-13-7H13.4C13.6-5 14-3 15 0Z" fill="#16a34a"/>` +
    `<rect x="-4" y="-7" width="8" height="6" rx="1" fill="none" stroke="#fbbf24" stroke-width="1.4"/>` +
    `<path d="M-32 2C-20-5 20-5 32 2C20 9-20 9-32 2Z" fill="#2e1065" stroke="#c084fc" stroke-width=".9"/>` +
    `<g transform="translate(20 -38)">${an("t", 1.2, chispa(3.4, "#fde047"))}</g><g transform="translate(-6 -20)">${an("t", 1.7, chispa(2, "#e9d5ff"), -.6)}</g>`;
  return aro(60, "#052e16", 22, `opacity=".75"`) + an("hx", 1.8, aro(60, "#22c55e", 17, `opacity=".38"`)) +
    gira(9, aro(60, "#4ade80", 6, `stroke-dasharray="3 5" stroke-linecap="round" opacity=".55"`)) +
    aro(50.8, "#4ade80", 2.2) + aro(70, "#a855f7", 1.4) +
    gira(18, cada(8, (i, a) => en(65, a + 22, an("hx", 1.5, `<path d="${RUNAS[i % 6]}" stroke="#e9d5ff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, n1(-i * .25)), a + 22)), true) +
    humo +
    cada(10, (i, a) => i === 5 ? "" : en(56 + (i % 3) * 3, a + 13, an("su", n1(1.6 + (i % 4) * .3), burbuja(n1(1.3 + (i % 3) * .6)), n1(-i * .31)), a + 13)) +
    chispas([[72, 60, 1.8, 1.5, 0], [70, 120, 1.4, 1.9, -.6], [72, 240, 1.8, 1.7, -.2], [70, 300, 1.4, 1.3, -1]], "#d8b4fe") +
    en(70, 180, `<g transform="scale(1.45)">${olla}</g>`) +
    `<g transform="translate(64 22) rotate(-14)">${sombrero}</g>`;
}

function parca() {
  /* La capucha envuelve la foto: un manto con la punta caída hacia un lado
     y un agujero redondo justo del tamaño de la cara (evenodd). Dentro, una
     sombra alrededor de la cara le da hondura. */
  const MANTO = "M90-20C72-17 42-8 24 18C11 38 7 64 11 92C14 114 9 130 3 142H137C131 130 126 114 129 92C133 64 130 38 118 18C111 6 104-6 96-12C99-16 98-19 90-20Z";
  const capucha = `<path fill-rule="evenodd" d="${MANTO} M121 70A51 51 0 1 0 19 70A51 51 0 1 0 121 70Z" fill="#0d0718" stroke="#7c3aed" stroke-width="1.2"/>` +
    `<path d="M88-14C66-8 44 4 32 22M96-12C104 0 112 10 117 22M18 70C16 92 18 114 22 134M122 70C124 92 122 114 118 134M40 124C46 132 52 138 54 142M100 124C94 132 88 138 86 142" fill="none" stroke="#2e1065" stroke-width="2.4" stroke-linecap="round"/>` +
    aro(57, "#000", 13, `opacity=".55"`) + aro(52.2, "#4c1d95", 2.2) +
    an("hx", 2.2, `<path d="M90-20C72-17 42-8 24 18C11 38 7 64 11 92C14 114 9 130 3 142M90-20C98-19 99-16 96-12C104-6 111 6 118 18C130 38 133 64 129 92C126 114 131 130 137 142" fill="none" stroke="#c084fc" stroke-width="1.6" opacity=".75"/>`);
  /* La guadaña cruza por detrás de la cara: solo se dibuja lo que queda
     fuera de la foto, encima del manto. La hoja es una media luna de acero
     que sale de la punta del mango y se curva por encima de la capucha. */
  const HOJA = "M136 0C124-17 98-25 70-18C94-14 114-6 128 9Z";
  const guadana = `<path d="M-4 150L33 107M107 33L136 0" stroke="#1c1917" stroke-width="4.6" stroke-linecap="round"/><path d="M-4 150L33 107M107 33L136 0" stroke="#78350f" stroke-width="1.4" stroke-dasharray="3 3"/>` +
    `<path d="M133-3l6 6" stroke="#57534e" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="${HOJA}" fill="#cbd5e1" stroke="#334155" stroke-width="1"/><path d="M134-2C122-13 100-19 80-17C100-12 116-5 127 6Z" fill="#94a3b8" opacity=".55"/>` +
    an("hx", .8, `<path d="M136 0C124-17 98-25 70-18" fill="none" stroke="#fff" stroke-width="1.6"/>`) +
    `<g transform="translate(72 -18)">${an("t", 1.6, chispa(4.5, "#f5d0fe"))}</g>` +
    `<path d="M22 118c-3 0-5 3-4 5l4 1M24 121c-3 0-5 3-4 5l4 1M27 124c-3 0-4 3-3 5l4 1" fill="none" stroke="#e7e5e4" stroke-width="1.6" stroke-linecap="round"/>`;
  const alma = `<path d="M0 4C-3 2-3-2 0-6C3-2 3 2 0 4Z" fill="#e0e7ff" opacity=".9"/><circle cx="-.9" cy="0" r=".5" fill="#312e81"/><circle cx=".9" cy="0" r=".5" fill="#312e81"/>`;
  const VIOLETA = [["#7c3aed", "#f0abfc"], ["#a21caf", "#f5d0fe"], ["#6d28d9", "#e9d5ff"]];
  return capucha + guadana +
    aro(51, "#e9d5ff", 1.4) + aro(53, "#7c3aed", .9, `stroke-dasharray="1 3"`) +
    llamarada(11, 60, 118, 242, VIOLETA, 1.1) +
    gira(9, cada(4, (i, a) => en(60, a + 45, an("fa", 2, alma, n1(-i * .6)), a + 135)), true) +
    brasas(12, 66, 100, 260, "#f0abfc", 1.3) +
    chispas([[78, 300, 2.2, 1.6, 0], [80, 60, 1.8, 2, -.7], [74, 330, 1.6, 1.3, -.4]], "#e9d5ff");
}

function reycalabaza() {
  const corona = `<path d="M-13 6L-15-7L-7.5-1L0-11L7.5-1L15-7L13 6Z" fill="#facc15" stroke="#92400e" stroke-width=".9" stroke-linejoin="round"/>` +
    `<path d="M-12 4L-13.5-4.5L-7.5 1L0-7.5L7.5 1L13.5-4.5L12 4Z" fill="#fde047" opacity=".6"/>` +
    `<rect x="-13" y="4" width="26" height="4.4" rx="1" fill="#eab308" stroke="#92400e" stroke-width=".8"/>` +
    `<circle cx="-15" cy="-7.6" r="1.5" fill="#fef9c3"/><circle cx="0" cy="-11.6" r="1.7" fill="#fef9c3"/><circle cx="15" cy="-7.6" r="1.5" fill="#fef9c3"/>` +
    an("t", 1.2, `<circle cy="6.2" r="1.6" fill="#ef4444"/>`) + an("t", 1.5, `<circle cx="-7" cy="6.2" r="1.2" fill="#22c55e"/>`, -.5) + an("t", 1.7, `<circle cx="7" cy="6.2" r="1.2" fill="#a855f7"/>`, -.9) +
    an("hx", 1.4, `<path d="M-13 6L-15-7L-7.5-1L0-11L7.5-1L15-7L13 6Z" fill="none" stroke="#fff" stroke-width=".7"/>`) +
    `<g transform="translate(0 -12)">${an("t", 1.1, chispa(3, "#fff"))}</g>`;
  const hoja = `<path d="M0 0c-3-1-5-4-4-7 2 1 4 3 4 7z" fill="#22c55e" stroke="#14532d" stroke-width=".5"/>`;
  const ORO = [["#ea580c", "#fef08a"], ["#f59e0b", "#fef9c3"], ["#dc2626", "#fde68a"]];
  return aro(60, "#2a1300", 22, `opacity=".75"`) + an("hx", 2, aro(60, "#f59e0b", 19, `opacity=".32"`)) +
    llamarada(13, 61, 112, 248, ORO, 1.05) +
    aro(50.6, "#fde047", 2.4) + aro(70, "#fde047", 1.4) +
    gira(14, aro(66, "#fbbf24", 1.6, `stroke-dasharray="2 3"`)) +
    gira(40, cada(8, (i, a) => en(i % 2 ? 64 : 57, a + 20, hoja, a + 20 + (i % 2 ? 40 : -40)))) +
    [58, 112, 248, 302].map((a, i) => en(60, a, calabazaHw(n1(-i * .3)), a)).join("") +
    brasas(8, 70, 120, 240, "#fde68a") +
    chispas([[74, 70, 2.4, 1.4, 0], [74, 290, 2.4, 1.6, -.2], [80, 30, 1.8, 1.2, -.9], [80, 330, 1.8, 1.8, -.5]], "#fef08a") +
    `<g transform="translate(70 18) scale(1.55)">${an("f", 1.8, corona)}</g>`;
}

/* ---------- La tienda de Navidad ----------
   Siete marcos a la venta y dos premios: el Ángel (5 artículos) y
   «Envuelto para regalo» (regalar 2). Como los de Halloween, cada uno se le
   pone a la foto (el gorro, las astas con la collera de cascabeles, la bola
   de cristal con su base, el trineo que da la vuelta entera) y lleva el
   aura que gira detrás (`.jg-marco-nv`, CSS). Además de las clases de
   arriba usan: .pd (péndulo colgado de arriba: campanas, la etiqueta),
   .cz (copo que cae y se mece), .lz (foco que se enciende y se apaga; con
   retrasos seguidos hace la guirnalda «que corre»), .al/.ar (ala izquierda y
   derecha que baten desde el hombro). */

/* Un copo de seis puntas, con sus ramitas. */
const copo = (s, c = "#fff", w = .7) => `<g stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none">` +
  cada(6, (i, a) => `<path transform="rotate(${a})" d="M0 0V${n1(-s)}M0 ${n1(-s * .55)}l${n1(-s * .3)} ${n1(-s * .24)}M0 ${n1(-s * .55)}l${n1(s * .3)} ${n1(-s * .24)}"/>`) + `</g>`;
/* Una bola del árbol, con su tapa dorada y el reflejo. */
const bola = (c, r = 4, c2 = "#fde68a") => `<path d="M0 ${n1(-r - 2.6)}a1 1 0 1 1 .01 0" fill="none" stroke="#d4d4d8" stroke-width=".5"/>` +
  `<rect x="${n1(-r * .32)}" y="${n1(-r - 1.8)}" width="${n1(r * .64)}" height="2" rx=".5" fill="#eab308" stroke="#92400e" stroke-width=".3"/>` +
  `<circle r="${r}" fill="${c}"/><path d="M${-r} 0Q0 ${n1(r * .5)} ${r} 0" fill="none" stroke="${c2}" stroke-width="${n1(r * .22)}" opacity=".85"/>` +
  `<ellipse cx="${n1(-r * .38)}" cy="${n1(-r * .38)}" rx="${n1(r * .3)}" ry="${n1(r * .2)}" fill="#fff" opacity=".7" transform="rotate(-35 ${n1(-r * .38)} ${n1(-r * .38)})"/>`;
/* Un cascabel dorado: cuerpo, ranura y la bolita. */
const cascabel = (k = 1) => `<g transform="scale(${k})"><circle r="3.4" fill="#facc15" stroke="#92400e" stroke-width=".5"/><path d="M-3.2 .4h6.4" stroke="#92400e" stroke-width=".5"/><path d="M-1.4 1.6h2.8" stroke="#713f12" stroke-width="1" stroke-linecap="round"/><circle cx="-1.2" cy="-1.3" r=".9" fill="#fff" opacity=".8"/></g>`;
/* Una campana con su badajo. */
const campana = (k = 1) => `<g transform="scale(${k})"><path d="M0-6.6v1.4" stroke="#92400e" stroke-width="1"/><path d="M-4.6 3.6C-4.6-.8-3.4-5.4 0-5.4S4.6-.8 4.6 3.6L5.6 4.8H-5.6Z" fill="#fbbf24" stroke="#92400e" stroke-width=".6"/>` +
  `<path d="M-2.6 2.6C-2.6-.6-1.6-3.6 0-4" fill="none" stroke="#fef3c7" stroke-width=".9" stroke-linecap="round" opacity=".8"/><circle cy="5.6" r="1.4" fill="#b45309"/></g>`;
/* La hoja de acebo, con la punta hacia −y. */
const HOJA_AC = "M0 0C-1.5-1-3.2-1.6-2.6-3.2C-3.8-3.6-4-5-3.2-5.8C-4.2-6.6-3.6-8.2-2.4-8.2C-2-9.6-.8-10 0-11C.8-10 2-9.6 2.4-8.2C3.6-8.2 4.2-6.6 3.2-5.8C4-5 3.8-3.6 2.6-3.2C3.2-1.6 1.5-1 0 0Z";
const acebo1 = (c, borde) => `<path d="${HOJA_AC}" fill="${c}" stroke="${borde}" stroke-width=".45"/><path d="M0-.5V-10" stroke="${borde}" stroke-width=".45"/>`;
const bayas = (ret) => an("hx", 1.8, `<circle cx="-1.6" cy=".6" r="1.9" fill="#dc2626" stroke="#7f1d1d" stroke-width=".4"/><circle cx="1.7" cy=".8" r="1.9" fill="#ef4444" stroke="#7f1d1d" stroke-width=".4"/><circle cy="-1.6" r="1.9" fill="#b91c1c" stroke="#7f1d1d" stroke-width=".4"/><circle cx="-2.1" cy="0" r=".6" fill="#fff" opacity=".8"/><circle cx="-.5" cy="-2.2" r=".6" fill="#fff" opacity=".8"/>`, ret);
/* Estrella de cinco puntas. */
const estrella5 = (r, c, borde = "none", w = 0) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; return (i ? "L" : "M") + n1(q * Math.cos(a)) + " " + n1(q * Math.sin(a)); }).join("")}Z" fill="${c}" stroke="${borde}" stroke-width="${w}" stroke-linejoin="round"/>`;
/* Copos que caen alrededor (cz), repartidos por un arco. */
const nevando = (n, r1, r2, c = "#fff", d = 3.2) => Array.from({ length: n }, (_, i) => {
  const a = (i * 137.5) % 360, r = r1 + (i * 7.3) % (r2 - r1);
  return en(r, a, an("cz", n1(d + (i % 4) * .55), i % 3 ? `<circle r="${n1(.8 + (i % 2) * .5)}" fill="${c}"/>` : copo(n1(2 + (i % 2)), c, .5), n1(-i * .43)));
}).join("");
const COLORES_LUZ = ["#ef4444", "#22c55e", "#facc15", "#3b82f6", "#ec4899"];

function luces() {
  /* La guirnalda de pino, la cuerda que cuelga entre ganchos y un foco en
     cada caída; se encienden en fila, así que la luz «corre». */
  const N = 14, pino = aro(60, "#14532d", 15) + aro(60, "#166534", 11, `stroke-dasharray="1.2 1.6"`) + aro(60, "#22c55e", 6, `stroke-dasharray=".6 2.4" opacity=".6"`) +
    aro(53.4, "#052e16", 1.2) + aro(66.6, "#052e16", 1.2);
  let cuerda = "";
  for (let i = 0; i < N; i++) {
    const a1 = i * 360 / N, a2 = (i + 1) * 360 / N, [x1, y1] = pt(61, a1), [x2, y2] = pt(61, a2), [cx, cy] = pt(70, (a1 + a2) / 2);
    cuerda += `${i ? "" : `M${x1} ${y1}`}Q${cx} ${cy} ${x2} ${y2}`;
  }
  const foco = (c, ret) => `<rect x="-1.3" y="-1.6" width="2.6" height="2.6" rx=".5" fill="#14532d"/>` +
    an("lz", 1.4, `<circle cy="5.2" r="5.6" fill="${c}" opacity=".35"/><path d="M0 1C-2.4 1.6-2.6 6.6 0 8.6C2.6 6.6 2.4 1.6 0 1Z" fill="${c}"/><ellipse cx="-.7" cy="3.6" rx=".6" ry="1.4" fill="#fff" opacity=".85"/>`, ret);
  const focos = cada(N, (i, a) => en(65.4, a + 180 / N, foco(COLORES_LUZ[i % 5], n1(-i * .1)), a + 180 / N));
  const ganchos = cada(N, (i, a) => en(61, a, `<circle r="1.3" fill="#facc15" stroke="#854d0e" stroke-width=".4"/>`));
  return an("hx", 2.4, aro(60, "#fde047", 24, `opacity=".12"`)) + gira(60, pino) + aro(51, "#fef9c3", 1.4) +
    `<path d="${cuerda}" fill="none" stroke="#1c1917" stroke-width="1"/>` + ganchos + focos +
    chispas([[78, 30, 2, 1.6, 0], [80, 150, 1.6, 2, -.6], [78, 250, 2, 1.4, -1.1], [82, 320, 1.6, 1.8, -.3]], "#fef9c3");
}

function gorro() {
  /* El gorro de duende: verde, con el puño de picos rojos y blancos sobre
     el arco de arriba de la foto, la punta que se enrosca con un cascabel
     que se mece, y dos orejas puntiagudas que asoman a los lados. */
  const puno = (() => {
    let d = "", d2 = "";
    for (let i = 0; i <= 12; i++) {
      const a = -66 + i * 11, [x, y] = pt(i % 2 ? 52 : 63, a);
      d += `${i ? "L" : "M"}${x} ${y}`;
    }
    const [x1, y1] = pt(58, -66), [x2, y2] = pt(58, 66);
    d2 = `M${pt(57.5, -66).join(" ")}${arco(57.5, -66, 66).replace(/^M[^A]+/, "")}`;
    return `<path d="${d2}" fill="none" stroke="#dc2626" stroke-width="9"/><path d="${d2}" fill="none" stroke="#7f1d1d" stroke-width=".8" transform="translate(0 -4.4)"/><path d="M0 0" fill="#dc2626" stroke="#7f1d1d" stroke-width=".8"/>` +
      `<path d="${d}" fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#dc2626" stroke-width="1.2" stroke-linejoin="round" stroke-dasharray="2 3"/>`;
  })();
  const [bx1, by1] = pt(58, -64), [bx2, by2] = pt(58, 64);
  const tela = `<path d="M${bx1} ${n1(by1 - 6)}C${bx1 - 2} ${by1 - 34} 60 -30 90 -24C112 -20 126 -6 128 12C129 22 124 30 118 32C118 22 112 12 102 10C108 22 ${bx2 + 4} ${by2 - 24} ${bx2} ${n1(by2 - 6)}L${bx2} ${by2}A58 58 0 0 0 ${bx1} ${by1}Z" fill="#16a34a" stroke="#14532d" stroke-width="1"/>` +
    `<path d="M${bx1 + 8} ${by1 - 16}C34 -6 60 -20 88 -18C106 -16 118 -6 122 8" fill="none" stroke="#4ade80" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>` +
    `<path d="M50 -8C70 -8 92 -2 104 12" fill="none" stroke="#facc15" stroke-width="1.4" stroke-dasharray="3 3" opacity=".9"/>`;
  const punta = `<g transform="translate(118 32)"><g class="pd" style="--d:1.8s"><path d="M0 0v3.6" stroke="#facc15" stroke-width="1"/><g transform="translate(0 8.4)">${cascabel(1.7)}</g></g></g>`;
  const oreja = esp => `<g transform="scale(${esp} 1)"><path d="M0-8C-8-10-18-16-24-24C-22-12-16-2-2 6Z" fill="#fcd9b6" stroke="#b45309" stroke-width=".8"/><path d="M-3-4C-9-6-15-11-19-17C-17-9-12-3-3 2Z" fill="#f9a8d4" opacity=".7"/></g>`;
  return aro(60, "#052e16", 20, `opacity=".55"`) + an("hx", 2.4, aro(60, "#22c55e", 20, `opacity=".26"`)) +
    aro(51, "#bbf7d0", 1.6) + gira(14, aro(65, "#facc15", 1.6, `stroke-dasharray="1 5" stroke-linecap="round"`)) + aro(69.6, "#86efac", .8) +
    gira(24, cada(6, (i, a) => en(72, a + 30, an("s", 6, copo(4, "#ecfccb", .8)))), true) +
    nevando(12, 58, 88) +
    `<g transform="translate(19 84) rotate(-8)">${an("b", 3, oreja(1))}</g><g transform="translate(121 84) rotate(8)">${an("b", 3, oreja(-1), -1.5)}</g>` +
    tela + puno + punta +
    chispas([[76, 210, 2, 1.6, 0], [78, 150, 1.6, 2.2, -.8], [74, 180, 1.8, 1.4, -.4]], "#fef9c3");
}

function bastones() {
  /* El aro es un bastón de caramelo que gira (las franjas corren), con
     dos bastones cruzados y un moño abajo, caramelos de menta que dan
     vueltas y un hombre de jengibre que se asoma y saluda. */
  const anillo = aro(60, "#fff", 12) + gira(4, aro(60, "#dc2626", 12, `stroke-dasharray="5 5"`) + aro(60, "#16a34a", 2.2, `stroke-dasharray="1.6 8.4" stroke-dashoffset="-6.8"`)) +
    aro(54, "#991b1b", .8) + aro(66, "#991b1b", .8) + trazo(62.6, 300, 60, "#fff", 1.6, `opacity=".6" stroke-linecap="round"`);
  const baston = rot => `<g transform="rotate(${rot})"><path d="M0 26V-14C0-22 12-22 12-14" fill="none" stroke="#7f1d1d" stroke-width="7.4" stroke-linecap="round"/>` +
    `<path d="M0 26V-14C0-22 12-22 12-14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M0 26V-14C0-22 12-22 12-14" fill="none" stroke="#dc2626" stroke-width="6" stroke-dasharray="3.4 3.4"/>` +
    `<path d="M-1.6 22V-13" stroke="#fff" stroke-width="1" opacity=".7"/></g>`;
  const mono = `<path d="M0 0C-6-8-16-8-15-1C-14 5-5 3 0 0ZM0 0C6-8 16-8 15-1C14 5 5 3 0 0Z" fill="#16a34a" stroke="#14532d" stroke-width=".7"/>` +
    `<path d="M-1 1L-7 12L-3 11L-2 14ZM1 1L7 12L3 11L2 14Z" fill="#15803d" stroke="#14532d" stroke-width=".5"/><circle r="3" fill="#22c55e" stroke="#14532d" stroke-width=".6"/>`;
  const menta = `<circle r="5.4" fill="#fff" stroke="#e5e7eb" stroke-width=".4"/>` + an("s", 3, cada(6, (i, a) => `<path transform="rotate(${a})" d="M0 0L-1.8-5.1A5.4 5.4 0 0 1 1.8-5.1Z" fill="${i % 2 ? "#16a34a" : "#dc2626"}"/>`)) +
    `<circle r="1.2" fill="#fff"/><path d="M-5.4 0l-2.6-2v4zM5.4 0l2.6-2v4z" fill="#fca5a5" opacity=".8"/>`;
  const jengibre = `<g class="hop" style="--d:2.4s"><circle cy="-9" r="5" fill="#b45309" stroke="#78350f" stroke-width=".6"/><path d="M-3-3h6l6-2c2 0 2 3 0 3.4L5 0v6l3 7c.6 2-2 2.6-3 1L0 8l-5 6c-1 1.6-3.6 1-3-1l3-7V0L-9-1.6c-2-.4-2-3.4 0-3.4z" fill="#b45309" stroke="#78350f" stroke-width=".6"/>` +
    `<circle cx="-1.8" cy="-10" r=".8" fill="#1c1917"/><circle cx="1.8" cy="-10" r=".8" fill="#1c1917"/><path d="M-2-7.6q2 1.6 4 0" stroke="#fff" stroke-width=".7" fill="none"/>` +
    `<circle cy="0" r=".9" fill="#ef4444"/><circle cy="3" r=".9" fill="#22c55e"/><path d="M-8.6-3.4l1.4 1M8.6-3.4l-1.4 1M-6 12l1-1.4M6 12l-1-1.4" stroke="#fff" stroke-width=".7"/></g>`;
  return an("hx", 2.2, aro(60, "#fda4af", 22, `opacity=".22"`)) + anillo + aro(51, "#fff", 1.6) +
    gira(10, cada(4, (i, a) => en(74, a + 20, menta, a)), true) +
    chispas([[78, 300, 1.8, 1.4, 0], [80, 60, 1.6, 1.8, -.5], [76, 110, 1.4, 1.2, -.9], [76, 250, 1.8, 1.6, -.2]], "#fff") +
    `<g transform="translate(70 126)">${baston(-28)}${baston(28)}<g transform="translate(0 -6)">${an("l", 1.6, mono)}</g></g>` +
    `<g transform="translate(18 28) rotate(-28)">${jengibre}</g>`;
}

function acebo() {
  /* Una corona de acebo de verdad: dos capas de hojas, racimos de bayas,
     un poco de nieve encima, un moño de terciopelo con las cintas que se
     mecen y una campana dorada que suena (las ondas salen de ella). */
  const hojas = cada(20, (i, a) => en(i % 2 ? 63 : 57, a, acebo1(i % 2 ? "#15803d" : "#166534", "#052e16"), a + (i % 2 ? 62 : -62))) +
    cada(20, (i, a) => en(60, a + 9, acebo1(i % 3 ? "#22c55e" : "#4ade80", "#14532d"), a + 9 + (i % 2 ? 110 : -110)));
  const racimos = cada(8, (i, a) => en(60, a + 22, bayas(n1(-i * .4)), 0));
  const nieve = [300, 320, 340, 0, 20, 40, 60].map((a, i) => en(64 + (i % 2) * 2, a, `<ellipse rx="${3 + (i % 3)}" ry="1.6" fill="#f8fafc" opacity=".92"/>`, a)).join("");
  const cinta = (s) => `<path d="M0 0C${2 * s} 6 ${s} 14 ${4 * s} 22L${7 * s} 20C${4 * s} 13 ${5 * s} 6 ${2 * s} 0Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width=".6"/>`;
  const mono = `<g class="b" style="--d:3.4s;transform-origin:50% 0">${cinta(-1)}${cinta(1)}</g>` +
    `<path d="M0 0C-8-10-22-10-20 0C-18 8-6 5 0 0ZM0 0C8-10 22-10 20 0C18 8 6 5 0 0Z" fill="#dc2626" stroke="#7f1d1d" stroke-width=".8"/>` +
    `<path d="M-3-2C-8-7-16-7-16-1M3-2C8-7 16-7 16-1" fill="none" stroke="#fca5a5" stroke-width="1.2" opacity=".75"/><ellipse rx="4" ry="4.4" fill="#b91c1c" stroke="#7f1d1d" stroke-width=".7"/>`;
  const suena = `<g transform="translate(0 14)">${an("ex", 1.6, `<circle r="7" fill="none" stroke="#fde68a" stroke-width=".8"/>`)}${an("ex", 1.6, `<circle r="7" fill="none" stroke="#fde68a" stroke-width=".8"/>`, -.8)}</g>`;
  return an("hx", 2.6, aro(60, "#22c55e", 24, `opacity=".18"`)) + aro(60, "#052e16", 16, `opacity=".7"`) + aro(51, "#bbf7d0", 1.2) +
    hojas + racimos + nieve + nevando(10, 70, 90) +
    chispas([[72, 60, 1.8, 1.6, 0], [70, 300, 1.6, 2, -.7], [74, 120, 1.4, 1.4, -.3]], "#fef9c3") +
    `<g transform="translate(70 120)">${mono}${suena}<g transform="translate(0 5)"><g class="pd" style="--d:1.6s">${campana(1.5)}</g></g></g>`;
}

function reno() {
  /* Las astas y las orejas sobre la foto, enredadas en lucecitas; abajo, la
     collera de cuero con cascabeles que se mecen, y la nariz roja de
     Rodolfo, que alumbra el aro cuando late. */
  const asta = esp => `<g transform="scale(${esp} 1)"><path d="M0 0C-2-10-6-18-14-24M-6-14C-12-14-17-11-19-6M-10-19C-11-26-9-31-6-35M-14-24C-20-26-25-25-29-21" fill="none" stroke="#5c3317" stroke-width="5.2" stroke-linecap="round"/>` +
    `<path d="M0 0C-2-10-6-18-14-24M-6-14C-12-14-17-11-19-6M-10-19C-11-26-9-31-6-35M-14-24C-20-26-25-25-29-21" fill="none" stroke="#a16207" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M-1-2C-3-11-7-18-13-23" fill="none" stroke="#fde68a" stroke-width=".8" stroke-linecap="round" opacity=".6"/>` +
    [[-4, -10, 0], [-13, -15, 1], [-9, -26, 2], [-21, -23, 3], [-17, -8, 4], [-7, -32, 0]].map(([x, y, c], i) => `<g transform="translate(${x} ${y})">${an("lz", 1.2, `<circle r="2.4" fill="${COLORES_LUZ[c]}" opacity=".4"/><circle r="1.2" fill="${COLORES_LUZ[c]}"/>`, n1(-i * .2))}</g>`).join("") + `</g>`;
  const oreja = esp => `<g transform="scale(${esp} 1)"><path d="M0 0C-8-2-15 2-17 7C-10 9-4 6 0 0Z" fill="#8b5a2b" stroke="#3f2410" stroke-width=".7"/><path d="M-2 1C-7 0-12 3-13 6C-8 7-4 5-2 1Z" fill="#f9a8d4"/></g>`;
  const collera = trazo(57, 118, 242, "#3f2410", 9, `stroke-linecap="round"`) + trazo(57, 118, 242, "#7c2d12", 6.4, `stroke-linecap="round"`) +
    trazo(57, 118, 242, "#facc15", .8, `stroke-dasharray="1.4 2.4"`);
  const cascabeles = [130, 150, 210, 230].map((a, i) => en(62, a, `<g class="pd" style="--d:${n1(1 + i * .13)}s"><path d="M0 0v2.4" stroke="#facc15" stroke-width=".8"/><g transform="translate(0 5.4)">${cascabel(1.15)}</g></g>`, 0)).join("");
  const nariz = `${an("l", 1.4, `<circle r="12" fill="#ef4444" opacity=".28"/>`)}<circle r="6.6" fill="#dc2626" stroke="#7f1d1d" stroke-width=".7"/>` +
    an("hx", 1.4, `<circle r="6.6" fill="#f87171"/>`) + `<ellipse cx="-2.2" cy="-2.2" rx="2" ry="1.3" fill="#fff" opacity=".85"/>`;
  return an("hx", 1.4, aro(60, "#ef4444", 22, `opacity=".22"`)) + aro(60, "#2a1709", 18, `opacity=".6"`) + aro(51, "#fcd34d", 1.4) + aro(69.6, "#a16207", .9) +
    nevando(16, 54, 88) + collera + cascabeles +
    `<g transform="translate(48 30) rotate(-16) scale(1.45)">${asta(1)}</g><g transform="translate(92 30) rotate(16) scale(1.45)">${asta(-1)}</g>` +
    `<g transform="translate(30 42) rotate(-24) scale(1.25)">${an("b", 4, oreja(1))}</g><g transform="translate(110 42) rotate(24) scale(1.25)">${an("b", 4, oreja(-1), -2)}</g>` +
    `<g transform="translate(70 124)">${nariz}</g>` +
    chispas([[78, 90, 1.8, 1.6, 0], [78, 270, 1.8, 1.4, -.6]], "#fef9c3");
}

function globonieve() {
  /* La foto queda dentro de una bola de nieve: el cristal con sus
     reflejos, la nieve que da vueltas dentro del vidrio (en dos
     corrientes) y cae, un montículo abajo con dos pinos y la base de
     madera con su placa dorada y una cinta roja. */
  const vidrio = aro(61, "#bae6fd", 22, `opacity=".16"`) + aro(72, "#e0f2fe", 1.4, `opacity=".9"`) + aro(50.8, "#e0f2fe", 1.2, `opacity=".8"`) +
    trazo(67, 290, 345, "#fff", 3, `stroke-linecap="round" opacity=".75"`) + trazo(67, 352, 362, "#fff", 3, `stroke-linecap="round" opacity=".75"`) +
    trazo(56, 300, 330, "#fff", 1.6, `stroke-linecap="round" opacity=".55"`) + an("hx", 3, trazo(69, 40, 100, "#fff", 1.4, `stroke-linecap="round" opacity=".5"`));
  const remolino = (n, r, k) => cada(n, (i, a) => en(r + (i % 3) * 3, a, i % 3 ? `<circle r="${n1(k + (i % 2) * .4)}" fill="#fff"/>` : copo(n1(2 + k), "#fff", .55)));
  const pino = k => `<g transform="scale(${k})"><path d="M0-14L-6-4H-3L-8 3H-4L-9 9H9L4 3H8L3-4H6Z" fill="#166534" stroke="#052e16" stroke-width=".6"/><path d="M0-14L-3-8M-6-4L-2-4M-8 3L-3 3" stroke="#f8fafc" stroke-width="1.2" stroke-linecap="round"/><rect x="-1.4" y="9" width="2.8" height="3" fill="#78350f"/></g>`;
  const base = `<path d="M-30 0H30L36 16H-36Z" fill="#7c2d12" stroke="#431407" stroke-width=".9"/><path d="M-30 0H30L31.6 4H-31.6Z" fill="#9a3412"/>` +
    `<path d="M-36 16H36V20H-36Z" fill="#431407"/><rect x="-11" y="5" width="22" height="7" rx="1.4" fill="#facc15" stroke="#92400e" stroke-width=".6"/>` +
    an("hx", 1.6, `<rect x="-11" y="5" width="22" height="7" rx="1.4" fill="#fef9c3" opacity=".7"/>`) + `<path d="M-6 8.5h12" stroke="#92400e" stroke-width=".8" stroke-dasharray="1.4 1"/>` +
    `<path d="M-34 10C-20 13 20 13 34 10" fill="none" stroke="#dc2626" stroke-width="2.6"/><path d="M28 8l6 6-2 3-4-4z" fill="#b91c1c"/>`;
  const monticulo = `<path d="M24 108C40 98 100 98 116 108C104 120 36 120 24 108Z" fill="#f8fafc" opacity=".95"/>`;
  return an("hx", 3, aro(61, "#7dd3fc", 26, `opacity=".14"`)) + vidrio +
    gira(7, remolino(12, 56, .9)) + gira(11, remolino(9, 63, .7), true) +
    cada(10, (i, a) => en(56 + (i % 4) * 4, a + 18, an("cz", n1(2.6 + (i % 3) * .5), `<circle r=".9" fill="#fff"/>`, n1(-i * .37)))) +
    monticulo + `<g transform="translate(34 104)">${pino(.9)}</g><g transform="translate(108 104)">${pino(.75)}</g>` +
    `<g transform="translate(70 122)">${base}</g>` +
    chispas([[78, 320, 2.2, 1.4, 0], [80, 40, 1.6, 1.9, -.6], [76, 70, 1.4, 1.2, -1]], "#fff");
}

/* El reno del trineo, mirando hacia +x (el sentido en que gira). */
const RENO_T = (nariz, ret) => an("f", .5, `<path d="M-6 0C-6-3-3-4 1-4C5-4 7-3 7-1C7 1 5 2 1 2C-3 2-6 2-6 0Z" fill="#8b5a2b" stroke="#3f2410" stroke-width=".5"/>` +
  `<path d="M-5 1L-8 5M-3 2L-4 6M3 2L6 5M5 1L8 4" stroke="#3f2410" stroke-width="1.1" stroke-linecap="round"/>` +
  `<path d="M6-2L9-6C10-7 12-7 12-5L11-3Z" fill="#8b5a2b" stroke="#3f2410" stroke-width=".5"/>` +
  `<path d="M9-6L8-10M8-9L6-10M10-6L12-10M11.6-8.6L13.6-9" stroke="#a16207" stroke-width=".7" stroke-linecap="round"/>` +
  `<path d="M-6-1C-8-2-9-1-9 0" stroke="#f5f5f4" stroke-width="1" fill="none"/><path d="M-1-4C1-3 4-3 6-2" stroke="#dc2626" stroke-width="1.1" fill="none"/>` +
  (nariz ? an("l", .9, `<circle cx="12.4" cy="-4.4" r="2.6" fill="#ef4444" opacity=".4"/>`) + `<circle cx="12.4" cy="-4.4" r="1.2" fill="#ef4444"/>` : `<circle cx="12.2" cy="-4.4" r=".7" fill="#1c1917"/>`), ret);
const TRINEO = `<path d="M-14 4H10C14 4 15 0 13-2" fill="none" stroke="#facc15" stroke-width="1.2" stroke-linecap="round"/>` +
  `<path d="M-12 3V-4C-12-7-10-8-8-6L-6-3H6C8-3 10-5 10-8L12-8C12-2 10 2 6 2H-10Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width=".6"/>` +
  `<path d="M-8-3H8" stroke="#facc15" stroke-width=".7"/>` +
  `<circle cx="-11" cy="-10" r="4.6" fill="#92400e" stroke="#451a03" stroke-width=".5"/><path d="M-13-13l2 2 2-3" stroke="#fde68a" stroke-width=".6" fill="none"/>` +
  `<rect x="-14" y="-12" width="3" height="3" fill="#22c55e"/><rect x="-10" y="-14" width="2.6" height="2.6" fill="#3b82f6"/>` +
  `<path d="M-4-3V-9C-4-11-1-12 1-11C3-12 4-10 3-8L2-3Z" fill="#dc2626"/>` +
  `<circle cx="1.6" cy="-12.6" r="2.4" fill="#fcd9b6"/><path d="M-.6-12C-.6-9 2-8 3.6-10.6C3-9 2-8.6 1-8.4" fill="#fff"/>` +
  `<path d="M-.4-14C0-17 4-17 5-14.6L7-15.4" fill="#dc2626" stroke="#dc2626" stroke-width=".4"/><circle cx="7.4" cy="-15.4" r="1.1" fill="#fff"/><path d="M-.8-14H4.6" stroke="#fff" stroke-width="1.2"/>`;

function trineo() {
  /* El de mayor rareza: te conviertes en Santa, y se lee como una sola
     silueta (como la capucha de la Parca). Arriba, el gorro rojo de
     terciopelo con su vuelta de piel lisa y el pompón que se mece; abajo,
     la barba blanca que cuelga por debajo del anillo, ondulada y con sus
     mechones, y el bigote apoyado en el borde de la foto sin taparle la
     cara. Alrededor da la vuelta un trineo grande con Rodolfo delante (la
     nariz encendida) y una estela de polvo de estrellas; va por detrás del
     gorro y de la barba, así que se pierde tras la cabeza de Santa y
     vuelve a salir por el otro lado. */
  const R = 75;
  const equipo = en(R, 0, `<g transform="rotate(-90) scale(1.7)">${TRINEO}</g>`, 90) +
    [[33, false], [61, true]].map(([a, nariz], i) => en(R + 1, a, `<g transform="rotate(-90) scale(1.5)">${RENO_T(nariz, n1(-i * .2))}</g>`, a + 90)).join("") +
    `<path d="${arco(R - 3, 10, 56)}" fill="none" stroke="#facc15" stroke-width=".9"/>` +
    [19, 28, 37, 46].map(a => en(R - 3, a, cascabel(.5))).join("");
  const estela = Array.from({ length: 16 }, (_, i) => en(R + (i % 3 - 1) * 3, -9 - i * 6.5, an("t", n1(.6 + (i % 3) * .25), i % 2 ? chispa(n1(3.4 - i * .14), "#fde68a") : `<circle r="${n1(1.8 - i * .08)}" fill="#fff"/>`, n1(-i * .08)))).join("");
  /* La barba: de patilla a patilla (75° a 285°), angosta en las patillas y
     larga abajo, con el borde de afuera en rizos. */
  const largo = a => 56 + 26 * Math.cos((a - 180) * Math.PI / 210) ** 2;
  const borde = (dr, paso = 10) => {
    let d = "";
    for (let a = 75; a < 285; a += paso) {
      const [x2, y2] = pt(largo(a + paso) + dr, a + paso), [cx, cy] = pt(largo(a + paso / 2) + dr + 5.5, a + paso / 2);
      d += `Q${cx} ${cy} ${x2} ${y2}`;
    }
    const [x0, y0] = pt(largo(75) + dr, 75);
    const [xa, ya] = pt(51.5, 285), [xb, yb] = pt(51.5, 75);
    return `M${x0} ${y0}${d}L${xa} ${ya}A51.5 51.5 0 1 0 ${xb} ${yb}Z`;
  };
  const mechones = [120, 140, 160, 180, 200, 220, 240].map(a => {
    const [x1, y1] = pt(56, a), [x2, y2] = pt(largo(a) - 2, a + (a < 180 ? 4 : a > 180 ? -4 : 0)), [cx, cy] = pt((56 + largo(a)) / 2, a + (a < 180 ? -5 : 5));
    return `<path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}"/>`;
  }).join("");
  const rizos = [100, 130, 155, 180, 205, 230, 260].map((a, i) => en(largo(a) - 3, a, an("f", n1(2.4 + i % 3 * .4), `<path d="M-2.6 1.2C-3.4-1.6-.4-3.2 1.6-1.8C3-.8 2.4 1.4.6 1.4" fill="none" stroke="#cbd5e1" stroke-width=".9" stroke-linecap="round"/>`, n1(-i * .3)), a)).join("");
  const bigote = [1, -1].map(k => `<path transform="translate(70 0) scale(${k} 1)" d="M0 117C5 110 16 108 25 112C29 114 31 111 30 107C34 112 32 121 24 123C15 125 7 123 0 120Z" fill="#f8fafc" stroke="#94a3b8" stroke-width=".8"/>` +
    `<path transform="translate(70 0) scale(${k} 1)" d="M3 117C9 113 17 112 23 115" fill="none" stroke="#cbd5e1" stroke-width=".9" stroke-linecap="round"/>`).join("");
  const barba = `<path d="${borde(2.6)}" fill="#cbd5e1"/><path d="${borde(0)}" fill="#f8fafc" stroke="#94a3b8" stroke-width=".9" stroke-linejoin="round"/>` +
    `<g fill="none" stroke="#e2e8f0" stroke-width="1.4" stroke-linecap="round">${mechones}</g>` + rizos + bigote;
  /* El gorro: la copa de terciopelo cae hacia la derecha y la vuelta de
     piel es una franja lisa y gruesa justo por fuera de la foto. */
  const [bx1, by1] = pt(55, -72), [bx2, by2] = pt(55, 72);
  const gorroS = `<path d="M${bx1} ${by1}C${bx1 + 2} ${by1 - 34} 52 -22 86 -20C112 -18 130 -4 134 18C136 30 132 42 126 48C122 36 116 26 106 20C110 32 ${bx2 + 2} ${by2 - 18} ${bx2} ${by2}A55 55 0 0 0 ${bx1} ${by1}Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="1.1"/>` +
    `<path d="M${bx1 + 10} ${by1 - 12}C30 0 56 -12 86 -12C106 -10 122 0 128 18" fill="none" stroke="#f87171" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>` +
    `<path d="M66 -2C80 4 98 10 110 22" fill="none" stroke="#7f1d1d" stroke-width="2" stroke-linecap="round" opacity=".6"/>` +
    trazo(57.5, -76, 76, "#94a3b8", 15.4, `stroke-linecap="round"`) + trazo(57.5, -76, 76, "#f8fafc", 13.4, `stroke-linecap="round"`) +
    trazo(61, -70, 70, "#e2e8f0", 2.4, `stroke-linecap="round" stroke-dasharray="2 3.4"`) + trazo(54, -68, 68, "#e2e8f0", 1.6, `stroke-linecap="round" stroke-dasharray="1.4 3"`) +
    `<g transform="translate(126 48)"><g class="pd" style="--d:2.6s"><path d="M0 0v5" stroke="#fff" stroke-width="2"/><circle cy="10.6" r="9" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".8"/><circle cx="-3" cy="7.4" r="2.8" fill="#fff"/><circle cx="3" cy="13.6" r="2.2" fill="#e2e8f0"/></g></g>` +
    en(58, -46, `<g transform="rotate(-28)">${acebo1("#15803d", "#14532d")}</g><g transform="rotate(34)">${acebo1("#16a34a", "#14532d")}</g>${bayas()}`) +
    `<g transform="translate(40 2)">${an("t", 1.4, chispa(3.4, "#fef9c3"))}</g>`;
  return an("hx", 2.2, aro(R, "#3b82f6", 26, `opacity=".16"`)) + aro(62, "#0b1437", 22, `opacity=".85"`) +
    aro(51, "#facc15", 2) + aro(53.4, "#fde68a", .7, `stroke-dasharray="1 2.4"`) + aro(73, "#facc15", 1.4, `opacity=".9"`) +
    gira(30, cada(16, (i, a) => en(62 + (i % 2) * 5, a, an("t", n1(1 + (i % 4) * .4), i % 4 ? `<circle r=".8" fill="#fff"/>` : chispa(2, "#fff"), n1(-i * .2))))) +
    gira(14, equipo + estela) + barba + gorroS;
}

function angel() {
  /* Alas de plumas que nacen detrás de la foto y baten despacio, una
     aureola dorada que flota encima y rayos de luz. */
  const ala = `<path d="M0 0C-10-14-28-22-46-18C-38-12-34-8-32-2C-40 0-44 4-46 10C-36 8-30 10-26 14C-32 18-34 24-34 30C-24 24-14 20-6 12Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".8"/>` +
    `<path d="M-6 4C-14-6-26-12-40-14M-8 8C-16 4-26 2-38 6M-8 11C-14 12-22 16-28 24" fill="none" stroke="#e2e8f0" stroke-width="1.2"/>` +
    `<path d="M-2 0C-10-10-22-16-34-17" fill="none" stroke="#fde68a" stroke-width=".9" opacity=".7"/>`;
  const aureola = an("l", 2.4, `<ellipse rx="26" ry="8" fill="#fde047" opacity=".25"/>`) + `<ellipse rx="20" ry="5.4" fill="none" stroke="#facc15" stroke-width="3.4"/>` +
    `<ellipse rx="20" ry="5.4" fill="none" stroke="#fef9c3" stroke-width="1.2"/>` + an("hx", 1.4, `<path d="M-14-3.6A20 5.4 0 0 1 14-3.6" fill="none" stroke="#fff" stroke-width="1.6"/>`);
  const rayos = an("s", 30, cada(16, (i, a) => `<path transform="rotate(${a})" d="M-2 -52L0 -${i % 2 ? 80 : 92}L2 -52Z" fill="#fef3c7" opacity=".35"/>`));
  return `<g transform="translate(70 70)">${rayos}</g>` + an("hx", 3, aro(60, "#fef3c7", 22, `opacity=".25"`)) +
    `<g transform="translate(30 74)"><g class="al" style="--d:3s">${ala}</g></g><g transform="translate(110 74) scale(-1 1)"><g class="al" style="--d:3s">${ala}</g></g>` +
    aro(51, "#fde68a", 2) + aro(55, "#fff", .8, `stroke-dasharray="1 3"`) +
    nevando(10, 60, 86, "#fef9c3") +
    chispas([[74, 20, 2.4, 1.4, 0], [74, 340, 2, 1.8, -.6], [80, 180, 2, 1.6, -.3], [72, 150, 1.6, 1.2, -1]], "#fff") +
    `<g transform="translate(70 12)">${an("f", 2.6, aureola)}</g>`;
}

function envuelto() {
  /* La foto envuelta para regalo: una cinta de raso roja da la vuelta,
     sube y baja por fuera de la cara, un moño enorme arriba y una
     etiqueta «Para ti» que cuelga y se mece; confeti alrededor. */
  const cinta = aro(60, "#b91c1c", 13) + aro(60, "#ef4444", 9) + aro(54, "#facc15", 1) + aro(66, "#facc15", 1) +
    gira(6, aro(60, "#fecaca", 2, `stroke-dasharray="2 14" opacity=".8"`));
  const vertical = `<path d="M64 0H76V10H64ZM64 130H76V140H64Z" fill="#dc2626" stroke="#7f1d1d" stroke-width=".6"/><path d="M66 0V10M66 130V140" stroke="#fca5a5" stroke-width="1"/>`;
  const lazo = `<path d="M0 0C-6-14-26-20-28-8C-30 2-12 4 0 0Z" fill="#dc2626" stroke="#7f1d1d" stroke-width=".9"/><path d="M0 0C6-14 26-20 28-8C30 2 12 4 0 0Z" fill="#dc2626" stroke="#7f1d1d" stroke-width=".9"/>` +
    `<path d="M-4-2C-10-10-20-13-22-8M4-2C10-10 20-13 22-8" fill="none" stroke="#fca5a5" stroke-width="1.6" opacity=".8"/>` +
    `<path d="M-2 2L-12 18L-7 17L-5 22ZM2 2L12 18L7 17L5 22Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width=".6"/>` +
    `<ellipse rx="5.4" ry="5" fill="#ef4444" stroke="#7f1d1d" stroke-width=".8"/><ellipse cx="-1.6" cy="-1.6" rx="1.8" ry="1.2" fill="#fff" opacity=".6"/>`;
  const etiqueta = `<g class="pd" style="--d:2.4s"><path d="M0 0V8" stroke="#facc15" stroke-width=".8"/><g transform="translate(0 8) rotate(8)"><path d="M-12 4L-8 0H12V16H-12Z" fill="#fef3c7" stroke="#92400e" stroke-width=".7"/>` +
    `<circle cx="-8" cy="4" r="1" fill="#92400e"/><text x="2" y="10.6" font-size="5.6" font-weight="800" font-family="system-ui,sans-serif" text-anchor="middle" fill="#b91c1c">Para ti</text></g></g>`;
  const CONF = ["#facc15", "#22c55e", "#3b82f6", "#ec4899", "#fff"];
  const confeti = cada(12, (i, a) => en(76 + (i % 3) * 5, a + 10, an("cz", n1(2.2 + (i % 4) * .4), `<rect x="-1.2" y="-.6" width="2.4" height="1.2" fill="${CONF[i % 5]}" transform="rotate(${i * 37})"/>`, n1(-i * .3))));
  return an("hx", 2, aro(60, "#facc15", 24, `opacity=".2"`)) + vertical + cinta + aro(51, "#fff", 1.2) + confeti +
    chispas([[80, 60, 2, 1.4, 0], [80, 300, 2, 1.8, -.7]], "#fef9c3") +
    `<g transform="translate(116 110)">${etiqueta}</g>` +
    `<g transform="translate(70 12)">${an("l", 2.2, lazo)}</g>`;
}

const DIBUJOS = {
  tsnake: snake, tsnaketd: snaketd, tfilo: filo, tminas: minas, ttetris: tetris, tsortem: sortem, tbbtan: bbtan, tsopa: sopa,
  telectro: electro, tintegral: integral, tfrontera: frontera, tpokemon: pokemon, tescondite: escondite, tcartas: cartas,
  tcuadritos: cuadritos, treversi: reversi, tgato: gato, torbita: orbita, tcadena: cadena, tflip: flip, tcacho: cacho,
  tuno: uno, tcatan: catan, tpresidente: presidente, tspicy: spicy, tworms: worms, tyemas: yemas,
  tzombis: zombis, tclue: clue, tajedrez: ajedrez, tmonedas: monedas, tprodrop: prodrop, tsudoku: sudoku, tfanal: fanal, tboxhead: boxhead, thaxball: haxball, tpinta: pinta, tbt3: bt3, ttulones: tulones, tatasco: atasco, taleteo: aleteo, tdosmil: dosmil,
  tmetrorush: metrorush, ttrigon: trigon, tprotiles: protiles, thero: hero, tmemazo: memazo, tbasta: basta, tgarabato: garabato, tpool: pool, ttapitas: tapitas, ttopo: topo, ttrastienda: trastienda, tyemas2: yemas2, tcantapollo: cantapollo, tminigolf: minigolf,
  cometa, vortice, sakura, plasma, mariposas,
  calabazas, murcielagos, telarana, fantasmas, caldero, parca, reycalabaza,
  luces, gorro, bastones, acebo, reno, globonieve, trineo, angel, envuelto
};

/* Se dibuja una vez por marco y se guarda: las tablas repintan seguido. */
const hechos = {};
export const tieneAdorno = id => Object.prototype.hasOwnProperty.call(DIBUJOS, id);
export function adorno(id) {
  if (!tieneAdorno(id)) return "";
  return hechos[id] || (hechos[id] = `<b class="jg-av-ad" aria-hidden="true"><svg viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">${DIBUJOS[id]()}</svg></b>`);
}
export const MARCOS_ANIMADOS = Object.keys(DIBUJOS);
