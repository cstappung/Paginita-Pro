/* Type Race — el dibujo de sus portadas en SVG: la misma tecla con ruedas y
   el mismo desierto que pinta `juegos/typerace/pista.js` en su lienzo, para
   la tarjeta de la sala, la del Solo Club y el banner de Novedades. Puro
   (sin DOM). Lo que se mueve lleva clases: `tr-bota` (el auto) y `tr-raya`
   (la demarcación); quién las anima y cuándo lo dice juegos.html. */

/* Una tecla mirando a la derecha, con el piso en y = 0. `k` es su orden (para
   que no reboten todas a la vez). */
export function teclaAuto(x, y, e, { c, osc, cla, t, w = 84, l, llama, k = 0, corona }) {
  const m = w / 2, rueda = q => `<g transform="translate(${q} -10.5)"><circle r="11.5" fill="#17121d"/><circle r="6.4" fill="#d9d4e2"/><path d="M0-6V6M-6 0H6" stroke="#6e6780" stroke-width="1.8"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${e})"><ellipse cy="1" rx="${m + 7}" ry="5" fill="#000" opacity=".28"/>
    <g class="tr-bota" style="animation-delay:${-k * 0.13}s">
    ${llama ? `<path d="M${-m - 4}-29Q${-m - 34}-27 ${-m - 54}-17Q${-m - 34}-7 ${-m - 4}-5Z" fill="#ff6a2b"/><path d="M${-m - 4}-25Q${-m - 22}-24 ${-m - 34}-17Q${-m - 22}-10 ${-m - 4}-9Z" fill="#ffc53d"/>` : ""}
    <rect x="${-m - 2}" y="-16" width="${w + 6}" height="8" rx="4" fill="#231d2b"/><path d="M${-m + 7}-44L${-m - 1}-56" stroke="${osc}" stroke-width="3"/><rect x="${-m - 11}" y="-60" width="19" height="5" rx="2.5" fill="${osc}"/>
    <rect x="${-m}" y="-49" width="${w}" height="39" rx="10" fill="${osc}"/><rect x="${-m}" y="-49" width="${w}" height="33" rx="10" fill="${c}"/><rect x="${-m + 6}" y="-52" width="${w - 12}" height="29" rx="8" fill="${cla}"/>
    <text x="${-m + 13}" y="-29" font-family="Overpass,Arial,sans-serif" font-size="13" font-weight="800" fill="#1c1524">${t}</text><rect x="${m - 6}" y="-32" width="8" height="8" rx="3" fill="#fff1b0"/>
    <circle cx="8" cy="-63" r="17" fill="${osc}"/><circle cx="8" cy="-63" r="13.6" fill="#fff9ec"/><text x="8" y="-57" text-anchor="middle" font-family="Overpass,Arial,sans-serif" font-size="17" font-weight="900" fill="#1c1524">${l}</text>
    ${corona ? `<g transform="translate(8 -96)"><rect x="-15" y="-13" width="30" height="20" rx="4" fill="#1a1420"/><text y="3" text-anchor="middle" font-family="Overpass,Arial,sans-serif" font-size="15" font-weight="900" fill="#ffcf3f">${corona}</text></g>` : ""}
    </g>${rueda(-m + 17)}${rueda(m - 15)}</g>`;
}
export const AUTOS = {
  esc: { c: "#eab02c", osc: "#a97a12", cla: "#ffcb52", t: "ESC", w: 78, l: "P" },
  tab: { c: "#6fb4ee", osc: "#3f76a8", cla: "#93cdff", t: "TAB", w: 84, l: "C" },
  shift: { c: "#83cc64", osc: "#4d8a35", cla: "#a4e986", t: "SHIFT", w: 104, l: "T" },
  enter: { c: "#ec7a9d", osc: "#a64463", cla: "#ff9dbb", t: "ENTER", w: 104, l: "B" }
};

/* El atardecer del norte, de `x0` a `x1`, con la calle desde `y`. */
export function paisajeNorte(u, x0, x1, alto, y, sol) {
  const w = x1 - x0, cerro = (x, a, h, col, luz) => `<path d="M${x - a} ${y - 26}L${x - a * 0.18} ${y - 26 - h}L${x + a * 0.16} ${y - 26 - h * 0.96}L${x + a} ${y - 26}Z" fill="${col}"/><path d="M${x + a * 0.16} ${y - 26 - h * 0.96}L${x + a} ${y - 26}H${x + a * 0.2}Z" fill="${luz}"/>`;
  const cactus = (x, e) => `<g transform="translate(${x} ${y - 6}) scale(${e})" fill="#2f7a52"><rect x="-5" y="-52" width="10" height="54" rx="5"/><path d="M-5-20h-9a5 5 0 0 1-5-5v-12h7v9h7zM5-28h9a5 5 0 0 0 5-5v-10h-7v7H5z"/></g>`;
  let r = "";
  for (let x = x0; x < x1 + 60; x += 74) r += `<path d="M${x + 4} ${y + 38}h38l-3 5h-39z"/>`;
  return `<defs><linearGradient id="tc${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1650"/><stop offset=".5" stop-color="#8b2f6b"/><stop offset="1" stop-color="#ff9a4d"/></linearGradient></defs>
    <rect x="${x0}" width="${w}" height="${y}" fill="url(#tc${u})"/>
    <circle cx="${sol}" cy="${y - 84}" r="78" fill="#ffd27a" opacity=".22"/><circle cx="${sol}" cy="${y - 84}" r="46" fill="#ffe3a0"/>
    ${cerro(x0 + w * 0.2, w * 0.24, 92, "#7b3a78", "#5f2b66")}${cerro(x0 + w * 0.82, w * 0.26, 108, "#7b3a78", "#5f2b66")}${cerro(x0 + w * 0.53, w * 0.2, 60, "#93446f", "#77345f")}
    <path d="M${x0} ${y - 34}Q${x0 + w * 0.25} ${y - 52} ${x0 + w * 0.5} ${y - 34}T${x1} ${y - 36}V${y}H${x0}Z" fill="#d9773f"/><rect x="${x0}" y="${y - 14}" width="${w}" height="16" fill="#b85a30"/>
    ${cactus(x0 + w * 0.09, 0.9)}${cactus(x0 + w * 0.63, 0.7)}${cactus(x0 + w * 0.95, 1)}
    <rect x="${x0}" y="${y}" width="${w}" height="${alto - y}" fill="#4a4152"/><rect x="${x0}" y="${y + 4}" width="${w}" height="2.4" fill="#fff" opacity=".6"/>
    <g class="tr-raya" fill="#ffd76a">${r}</g>`;
}
/* El letrero de carretera con la palabra a medio escribir. */
export function letrero(x, y, e, hecha, falta) {
  const an = (hecha.length + falta.length) * 21 + 34;
  return `<g transform="translate(${x} ${y}) scale(${e})"><rect x="24" y="40" width="7" height="190" fill="#c9c3d6"/><rect x="${an - 32}" y="40" width="7" height="190" fill="#c9c3d6"/>
    <rect width="${an}" height="56" rx="9" fill="#0b7a4b"/><rect x="4" y="4" width="${an - 8}" height="48" rx="6" fill="none" stroke="#fff" stroke-width="2.6"/>
    <text x="17" y="39" font-family="'Overpass Mono',ui-monospace,Consolas,monospace" font-size="35" font-weight="700" xml:space="preserve"><tspan fill="#ffcf3f">${hecha}</tspan><tspan fill="#ffffff">${falta}</tspan></text><rect class="a-late" x="${17 + hecha.length * 21}" y="11" width="3.4" height="35" rx="1.5" fill="#fff"/></g>`;
}
/* El escudo de ruta con el lugar. */
export const escudo = (x, y, e, n, col = "#f3b51b", tinta = "#231c2c") => `<g transform="translate(${x} ${y}) scale(${e})"><path d="M43 3C54 9 66 10 78 7c6 13 8 25 5 40-4 22-20 37-40 46C23 84 7 69 3 47 0 32 2 20 8 7c12 3 24 2 35-4z" fill="#fff"/><path d="M43 8c11 5 22 7 32 5 4 11 6 22 3 33-4 20-17 33-35 41C25 79 12 66 8 46 5 35 7 24 11 13c10 2 21 0 32-5z" fill="${col}"/><text x="41" y="60" text-anchor="middle" font-family="Overpass,Arial,sans-serif" font-size="46" font-weight="900" fill="${tinta}">${n}º</text></g>`;

let nPortada = 0;
/* La tarjeta de la sala: cuatro teclas peleando el puesto. */
export function portadaSala() {
  const u = "s" + (++nPortada);
  return `<svg class="jg-art-tr" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${paisajeNorte(u, 0, 400, 220, 148, 250)}
    ${teclaAuto(92, 172, 0.72, { ...AUTOS.shift, k: 1, corona: "4" })}${teclaAuto(186, 180, 0.8, { ...AUTOS.enter, k: 2, corona: "3" })}${teclaAuto(322, 176, 0.8, { ...AUTOS.tab, k: 3, corona: "1" })}${teclaAuto(258, 212, 1, { ...AUTOS.esc, k: 4, llama: true, corona: "2" })}</svg>`;
}
