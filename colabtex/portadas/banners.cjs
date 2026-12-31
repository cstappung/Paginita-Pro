/* Las imágenes anchas de Novedades (1920×672): la misma partida que graba la
   tarjeta, con otro encuadre. El texto va a la izquierda, bajo un velo, así
   que lo que importa queda a la derecha.
   Con `prop` la toma ocupa solo ese ancho, pegada a la derecha, y se funde a
   la izquierda con `fondo` (los juegos de tablero, que no son apaisados);
   sin `prop`, la escena llena el banner entero. Ojo: el computador muestra
   solo los tres cuartos de la derecha y el texto tapa la mitad de eso, así que
   lo que va al centro de la pantalla del juego necesita `prop` para verse. */
const el = (sel, cubre = 1, mas = {}) => ({ sel, cubre, ...mas });
const ancha = (vista = [1440, 504], mas = {}) => ({ vista, corte: null, ...mas });
const BANNERS = {
  anio: ancha([1200, 420], { css: ".jg-an-cab,.jg-an-barras,.jg-an-zona,.jg-an-esc{visibility:hidden!important}" }),
  basta: { prop: 1.6, fondo: "0xd9ccb6", corte: [22, 76, 780, 488] },
  boxhead: ancha([1000, 588], { prop: 1.7, fondo: "0x8f9a72" }),
  cantapollo: ancha([1000, 588], { prop: 1.7, fondo: "0x17363c", dur: 6, foto: 5.5, cuadro: (s, t, i) => i === 6 ? s.ev(() => gag("micro", "a")) : 0 }),
  desafios: { prop: 1.7, fondo: "0x14672f", corte: [112, 192, 620, 365] },
  electro: { prop: 1.4, fondo: "0x0c1a20" },
  fanal: { prop: 1.45, fondo: "0x0f0a1c", corte: async s => { const b = await s.p.locator("canvas").first().boundingBox(); return [b.x, b.y + b.height * .99 - b.width / 1.45, b.width, b.width / 1.45]; } },
  filo: ancha([1200, 706], { prop: 1.7, fondo: "0x120812" }),
  filozonas: ancha([1200, 706], { prop: 1.7, fondo: "0x140805" }),
  garabato: { prop: 1.5, fondo: "0x1f7a80", corte: [8, 84, 700, 467] },
  haxball: { prop: 1.9, fondo: "0x5b7f4a", corte: [50, 60, 1000, 526] },
  hero: ancha([1200, 706], { prop: 1.7, fondo: "0x160a24" }),
  lienzo: { prop: 1.8, fondo: "0xf4f4f4", corte: el(".jg-lz-marco") },
  mascotas: { prop: 1.7, fondo: "0xbfe3c0" },
  memazo: { prop: 1.6, fondo: "0x2c1257", corte: [70, 127, 760, 475] },
  prodefender: { prop: 1.9, fondo: "0x2f7d26", corte: async s => { const b = await s.p.locator("#cv").boundingBox(); return [b.x + b.width * .16, b.y + b.height * .2, b.width * .8, b.width * .42]; } },
  prodrop: { prop: 1.7, fondo: "0x130b2b", corte: [80, 100, 800, 470] },
  protiles: { prop: 1.5, fondo: "0x0b0d1a" },
  snaketd: { vista: [1440, 504], corte: el("canvas") },
  topo: { prop: 1.9, fondo: "0x2a1a45", vista: [1100, 760], corte: el(".jg-tp2-escena") },
  trastienda: ancha([1200, 706], { prop: 1.7, fondo: "0x0c0b07" }),
  trastiendahondo: ancha([1200, 706], { prop: 1.7, fondo: "0x0c0805" }),
  trastiendaurgencias: ancha([1200, 706], { prop: 1.7, fondo: "0x0a0f0e" }),
  trastiendacumbre: ancha([1200, 706], { prop: 1.7, fondo: "0x39444f" }),
  trastiendafiesta: ancha([1200, 706], { prop: 1.7, fondo: "0x120b0a" }),
  uno: ancha([1200, 706], { prop: 1.7, fondo: "0x0d0818", css: ".on-hist,.on-alto,.on-pie,.on-grito.turno{display:none!important}.jg-ono{border-radius:0!important}.on-escena{height:700px!important}", corte: { sel: ".on-escena", cubre: 1 } }),
  yemas2: ancha([1200, 706], { prop: 1.7, fondo: "0x140c06" }),
  trigon: { prop: 1.15, fondo: "0x352f45" }
};
/* Los que se anuncian con otro nombre que su tarjeta, o no tienen tarjeta. */
const SOLOS = {
  tulones: ["tulonesclub", { prop: 1.7, fondo: "0x8fd3f0" }],
  typerace: ["typeraceclub", { prop: 1.7, fondo: "0x0e2233" }],
  mundosvivos: ["prodefender", { reino: 20, fondo: "0x2a4a8c" }],
  casino: ["_casino", { prop: 2.1, fondo: "0x2a0d14", corte: async s => { const b = await s.p.locator(".jg-cs-hero canvas,.jg-cs-hero").first().boundingBox(); return [b.x, b.y, b.width, b.width / 2.1]; } }],
  mareas: ["prokingdoms", ancha([1440, 504], { mar: 1 })]
};
/* El salón del casino, con sus seis mesas girando. */
const CASINO = { sala: 1, vista: [1200, 900], dur: 6, foto: 1, lento: 1, pasos: 1, css: ".jg-cs-hero-txt,.jg-cs-flecha{display:none!important}",
  async prepara(s) { await s.ev(() => { localStorage.setItem("jg.casino.graficos", "alta"); const no = async () => null; S.crearCasino({ uid: "u0", fb: { apuestaCasino: no, marcaCasino: no, leeRondaCasino: no }, datos: f => { setTimeout(() => f({ completo: true, ranks: {} }), 0); return () => {}; }, ahora: () => Date.now(), nombreDe: () => "Cata", ir() {} }).montar(document.getElementById("jgHost")); });
    await s.p.waitForSelector(".jg-cs-hero canvas", { timeout: 60000 }); await s.espera(3000); await s.para(); await s.pasa(500, 5); },
  cuadro: (s, t, i) => i === 70 ? s.ev(() => document.querySelector('.jg-cs-flecha.der').click()) : 0 };
module.exports = G => {
  for (const [id, b] of Object.entries(BANNERS)) if (G[id] && !G[id].banner) G[id].banner = b;
  for (const [id, [de, b]] of Object.entries(SOLOS)) if (!G[id]) G[id] = { ...G[de] || CASINO, banner: { ...((G[de] || {}).banner || {}), ...b }, solo: 1 };
};
