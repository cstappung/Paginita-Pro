/* Juegos con pantalla propia fuera de una sala, y los de dibujar y escribir. */
const SALA = { sala: 1, vista: [900, 900] };

/* El campo de batalla y, debajo, los movimientos: lo que se ve al jugar. */
const CAMPO = async s => { const b = await s.p.locator("#pkCampo").boundingBox(); return [b.x, b.y, b.width, b.width * .75]; };

/* PRODROP corre dentro de un iframe y le habla a su página: esta le contesta
   con una cuenta inventada. `pon(motor)` devuelve lo que tiene. */
const prodrop = (query, pon) => `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#0b0d14;overflow:hidden}iframe{border:0;width:100vw;height:100vh;display:block}</style><iframe id="f"></iframe><script src="/juegos/prodrop/motor.js"></script><script src="/juegos/prodrop/retos.js"></script><script>
const M=ProdropMotor,D=Object.assign({uid:"u0",saldo:4250,mias:[],sobres:{},ofertas:[],gente:{u0:{n:"Cata",f:"",c:"#e8515f"}},exh:[]},(${pon})(M,window));
D.retos=Object.assign({subidas:{},cobrados:[],semana:ProdropRetos.semanaDe(Date.now()),podio:{semana:0,tablas:{},mio:null},albumes:{},albumesNota:{},historial:[]},D.retos||{});
const f=document.getElementById("f"),m=d=>f.contentWindow.postMessage(Object.assign({canal:"prodrop-parent"},d),location.origin);
addEventListener("message",e=>{const d=e.data;if(!d||d.canal!=="prodrop-child")return;if(d.tipo==="pide")m({tipo:"resp",id:d.id,ok:true,dato:{}});});
for(const k in D.sobres)localStorage.setItem("prodrop.pendiente.u0",k);
f.onload=()=>m(Object.assign({tipo:"datos"},D));f.src="/juegos/prodrop/index.html${query}";</script>`;

/* Un gato, trazo a trazo, para Dibuja Pro. */
const arco = (cx, cy, rx, ry, a, b, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180, z = 1 + .012 * Math.sin(i * 1.7); return [cx + Math.cos(t) * rx * z, cy + Math.sin(t) * ry * z]; }).flat();
const T = (c, w, p) => ({ h: "p", c, w, p });
const GATO = [T("#fb8c00", 60, arco(400, 235, 66, 52, 0, 720, 60)), T("#fb8c00", 70, arco(400, 440, 60, 80, 0, 720, 60)), T("#fb8c00", 26, [310, 190, 300, 105, 360, 150]), T("#fb8c00", 26, [490, 190, 500, 105, 440, 150]),
  T("#000000", 7, arco(400, 235, 104, 88, -60, 240, 40)), T("#000000", 7, [306, 205, 288, 82, 352, 156]), T("#000000", 7, [494, 205, 512, 82, 448, 156]), T("#000000", 7, arco(400, 440, 104, 128, -52, 232, 40)), T("#fb8c00", 26, arco(545, 470, 60, 90, 130, -60, 24)),
  T("#7cb342", 22, [362, 222, 363, 226]), T("#7cb342", 22, [438, 222, 439, 226]), T("#000000", 9, [362, 216, 362, 232]), T("#000000", 9, [438, 216, 438, 232]), T("#ff5d8f", 14, [396, 258, 404, 258]), T("#000000", 5, arco(385, 268, 15, 12, 10, 170, 10)), T("#000000", 5, arco(415, 268, 15, 12, 10, 170, 10)),
  T("#000000", 4, [340, 258, 262, 244]), T("#000000", 4, [340, 268, 262, 274]), T("#000000", 4, [460, 258, 538, 244]), T("#000000", 4, [460, 268, 538, 274]),
  T("#5d4037", 9, [340, 380, 366, 388]), T("#5d4037", 9, [338, 410, 368, 416]), T("#5d4037", 9, [460, 380, 434, 388]), T("#5d4037", 9, [462, 410, 432, 416]), T("#7cb342", 16, [60, 572, 740, 572])];

/* Dibujos de píxeles para el Lienzo: cada letra es un color de su paleta. */
const PIX = { ".": -1, k: 3, r: 5, w: 0, y: 8, o: 6, b: 12, g: 10, p: 4, m: 7, c: 11, v: 14, l: 9, a: 25, s: 32 };
const DIB = [
  [40, 26, "..kkkk...kkkk../.krrrrk.krrrrk./krwwrrrkrrrrrk/krwrrrrrrrrrrk/krrrrrrrrrrrrk/krrrrrrrrrrrrk/.krrrrrrrrrrk./..krrrrrrrrk../...krrrrrrk.../....krrrrk..../.....krrk...../......kk......"],
  [58, 24, "...yyyyy.../..yyyyyyy../.yykyyykyy./.yykyyykyy./.yyyyyyyyy./.ypyyyyypy./.yykyyykyy./..yykkkyy../...yyyyy..."],
  [73, 25, "....kkkkkk..../..kkrrrrwwkk../.krrwwrrwwwrk./.krwwwwrrrrrk./krrwwwwrrrwwrk/krrrwwrrrrwwrk/krrrrrrrrrrrrk/.kkkkkkkkkkkk./..kwwkwwkwwk../..kwwkwwkwwk../..kwwwwwwwwk../...kkkkkkkk..."],
  [38, 42, "cccccccccccccccc/cccyyccccccwwccc/ccyyyyccccwwwwcc/ccyyyyccccccccccc/cccyyccccccccccc/ccccccccgccccccc/cccccccgggcccccc/ccccccggggglcccc/gggcgggggggglcgg/gggggggggggggggg/mmmmmmmmmmmmmmmm"],
  [58, 40, "bbb.o..rr...yy/..b.ooo.rr..yy/..b...o......../.............../vv..ggg.cccc.bb/.vv..g.......bb"],
  [38, 8, "k..k.kkk.k...kkk/k..k.k.k.k...k.k/kkkk.k.k.k...kkk/k..k.k.k.k...k.k/k..k.kkk.kkk.k.k"],
  [60, 5, "bbbbwwwwwwwwww/bwwbwwwwwwwwww/bwwbwwwwwwwwww/bbbbwwwwwwwwww/rrrrrrrrrrrrrr/rrrrrrrrrrrrrr/rrrrrrrrrrrrrr/rrrrrrrrrrrrrr"],
  [80, 4, "...vvvv.../..vvvvvv../.vwwvvwwv./.vwbvvwbv./.vvvvvvvv./.vvvvvvvv./.vvvvvvvv./.v.vv.vv.v"],
  [40, 58, "gggggggggggggggggggggggggggggggggggggggggggggggggggg/llggllgggllggllgggllggllgggllggllgggllggllgggllggllgg/mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm/mmsmmmmmmsmmmmmmmsmmmmmmsmmmmmmsmmmmmmmsmmmmmmsmmmmm"],
  [58, 48, "c.c.c.c.c.c.c/.a.a.a.a.a.a./p.p.p.p.p.p.p/.v.v.v.v.v.v."],
  [92, 24, "..o..o../.oooooo./oykooyko/oooooooo/.orrrro./..oooo../.o.oo.o."], [92, 40, "yyyyyyyy/ykyyyyky/yyyyyyyy/ykkkkkky/yyyyyyyy"],
  [22, 26, ".rr.rr./rrrrrrr/rrrrrrr/.rrrrr./..rrr../...r..."], [22, 42, "gggggg/gkggkg/gggggg/ggkkgg/gkkkkg/gkggkg"],
  [76, 41, ".oo.....oo./.ooo...ooo./.ooooooooo./.ookoookoo./.oooopoooo./.oowwkwwoo./..ooooooo../...ooooo.o./...ooooo.oo/...oo.oo..."]];

module.exports = {
  garabato: { ...SALA, vista: [900, 900], dur: 8, foto: 7, corte: [13, 114, 590, 442.5],
    async prepara(s) { await s.ev(G => { let q = null;
      for (let sem = 1; sem < 9000 && !q; sem++) { const i = S.motor.opcionesGarabato(sem, 0).findIndex(x => /^(un |el )?gato$/i.test(x)); if (i >= 0) q = [sem, i]; }
      S.crea("garabato", 5, { semilla: q ? q[0] : 1, variante: "vivo", vueltas: 1, tiempo: 80 }); S.mete("u0", { t: "arranca" }); const e = S.est(); if (e.etapa === "elige") S.mete(e.dibuja, { t: "elige", k: e.k, o: q ? q[1] : 0 }); window.q = q; S.pon({ p: S.p(), uid: e.dibuja === "u1" ? "u2" : "u1" }, 99);
      const d = S.est().dibuja, k = S.est().k, L = []; for (const t of G) { const n = t.p.length / 2; if (n <= 14) L.push([t]); else for (let i = 0; i < n - 1; i += 9) L.push([{ ...t, p: t.p.slice(i * 2, (i + 10) * 2) }]); }
      window.lote = () => { const x = L.shift(); if (!x) return; S.mete(d, { t: "tz", k, d: S.codificaTrazos(x) }); if (window.lista) S.pinta(); }; for (let i = 0; i < 9; i++) lote(); window.lista = 1; S.monta(); }, GATO); await s.espera(500); await s.para(); await s.pasa(6000); },
    cuadro: (s, t, i) => i % 5 === 0 ? s.ev(() => lote()) : 0 },

  memazo: { ...SALA, vista: [900, 900], dur: 8, foto: 1, corte: [70, 127, 760, 570], css: "html,body,#pantalla,.jg-memazo,.jg-pie{background:#24104a!important;color:#cdbcf0!important;border-color:#24104a!important}.jg-pie{visibility:hidden}",
    async prepara(s) { await s.ev(() => { const X = { botones: ["Estudiar", "Una partidita más", "Yo, domingo 23:59"], mariposa: ["Yo", "5 minutos de siesta", "¿Esto es descansar?"], cachetada: ["Es solo un jueguito…", "¡ES EL RANKING!"], uno25: ["Decir quién se comió el pan", "Yo"], incendio: ["Tengo todo bajo control", "Mi cocina"], exito: ["Me dormí en la micro", "Desperté justo en mi paradero"], piensa: ["No hay que lavar la loza", "si pides pizza"], gritogato: ["¡¿Quién rompió esto?!", "El gato, obvio"], dolor: ["Modo difícil, dijo", "«Va a ser entretenido»"] };
      let ok = 0; for (let sem = 1; sem < 4000 && !ok; sem++) { S.crea("memazo", 4, { semilla: sem }); S.mete("u0", { t: "arranca" }); const r = S.est().r, usa = new Set(), M = []; for (let i = 0; i < 4; i++) { const o = S.motor.ofertasMemazo(sem, r, i).find(x => X[x] && !usa.has(x)); if (o) { usa.add(o); M.push(o); } } if (M.length === 4 && usa.has("mariposa") && usa.has("cachetada")) { ok = 1; M.forEach((o, i) => S.mete("u" + i, { t: "meme", r, p: o, x: X[o] })); } }
      window.robot = () => { const e = S.est(); if (e.etapa === "votar" && e.debe.length) { const u = e.debe[e.debe.length - 1]; S.mete(u, { t: "nota", r: e.r, m: e.m, v: 4 + (u === "u1") }); S.pinta(); } }; S.monta(); }); await s.espera(400); await s.para(); await s.pasa(2500); },
    cuadro: (s, t, i) => i > 60 && i % 22 === 0 ? s.ev(() => robot()) : 0 },

  lienzo: { ...SALA, vista: [1000, 900], dur: 7, foto: 5, corte: { sel: '.jg-lz-marco', cubre: 1 },
    async prepara(s) { await s.ev(({ D, P }) => { const L = S.lienzo, Q = []; for (const [x0, y0, t] of D) t.split("/").forEach((f, y) => [...f].forEach((c, x) => { if (P[c] >= 0) Q.push([x0 + x, y0 + y, P[c]]); }));
      /* Lo que ya estaba y lo que la gente va pintando mientras miras. */
      let a = 7; const az = () => (a = a * 16807 % 2147483647) / 2147483647; const ya = [], va = []; for (const q of Q) (az() < .62 ? ya : va).push(q); va.sort(() => az() - .5); let cb = null, n = 0; const manda = ([x, y, c]) => cb(L.claveDe(y * L.LADO + x), { c, t: Date.now() - 9000 + (n++) });
      window.pinta = k => { for (let i = 0; i < k; i++) { const q = va.shift(); if (q) manda(q); } };
      const no = () => Promise.resolve(null), fb = { ahora: () => Date.now(), watchLienzo: (d, f) => { cb = f; setTimeout(() => ya.forEach(manda), 0); return () => {}; }, desconecta() {}, leerTizasLienzo: no, leerPixelLienzo: no, claveHistoriaLienzo: () => "x", marcaServidor: () => 0, pintaLienzo: no };
      window.V = S.crearLienzo({ fb, usuario: () => ({ uid: "u0", name: "Cata" }), esAdmin: () => false, nombre: () => "Cata", volver() {}, suena() {}, silenciado: () => true, silenciar() {} }); V.montar(document.getElementById("jgHost")); }, { D: DIB, P: PIX }); await s.espera(700); 
      /* De una rueda: que el dibujo (64, 41) quede al centro, a `px` por píxel. */
      await s.ev(px => { const c = document.querySelector(".jg-lz-marco canvas"), b = c.getBoundingClientRect(), k = Math.min(b.width, b.height) / 500, f = px / k, C = [b.x + b.width / 2, b.y + b.height / 2], T = [C[0] + (64 - 250) * k, C[1] + (35 - 250) * k], P = T.map((t, i) => t + (t - C[i]) / (f - 1)); c.dispatchEvent(new WheelEvent("wheel", { deltaY: -Math.log(f) / .0018, clientX: P[0], clientY: P[1], bubbles: true, cancelable: true })); }, s.px || 11.5); await s.espera(200); await s.para(); await s.pasa(1500); },
    cuadro: (s, t, i) => i > 4 ? s.ev(() => pinta(2)) : 0 },

  frontera: { ...SALA, azar: 5, vista: [660, 1000], gifs: 1, dur: 8, foto: 2, corte: CAMPO,
    async prepara(s) { await s.ev(() => { window.F = S.crearFrontera({ usuario: { uid: "u0", name: "Cata", nombre: "Cata" }, guardar: async () => ({ estado: "ok" }), watch: (c, f) => { f([]); return () => {}; }, partida: null, volver() {} }); F.montar(document.getElementById("jgHost")); }); await s.p.waitForSelector('[data-x="nueva"][data-i="fabrica"]', { timeout: 20000 });
      const ya = q => s.ev(q => { const b = document.querySelector(q); b && b.click(); return !!b; }, q); await ya('[data-x="nueva"][data-i="fabrica"]'); await s.espera(500); for (let i = 0; i < 3; i++) { await s.ev(i => document.querySelectorAll('[data-x="toma"]')[i].click(), i); await s.espera(100); } await ya('[data-x="confirma"]'); await s.espera(400); await ya('[data-x="combate"]'); await s.espera(1500); await s.para(); await s.pasa(7000); },
    cuadro: (s, t, i) => i % 100 === 10 ? s.ev(() => { const b = [...document.querySelectorAll('.jg-pk-mov:not([disabled])')]; if (b[0]) b[0].click(); }) : 0 },

  /* Las torres: un cubito por partida. `esc` elige cuántas escenas se saltan. */
  anio: { ...SALA, vista: [800, 600], dur: 7, foto: 6, lento: 1, pasos: 1, css: ".jg-an-cab,.jg-an-barras,.jg-an-zona{visibility:hidden!important}",
    /* Sin la medición que baja la calidad en equipos lentos: aquí no hay tarjeta de video. */
    cambia: { "**/anio3d.js*": t => t.replace(/export\s*\{\s*(\w+) as creaMundo\s*\}/, "function __w(a,b){const m=$1(a,b);m.mide=()=>{};return m}export{__w as creaMundo}") },
    async prepara(s) { await s.ev(() => { const J = [["bbtan", "BBTAN", "Arcade", "#c4f568", "●", 312], ["tetrisclub", "Tetris Club", "Puzle", "#36c5f0", "▦", 180], ["cacho", "Cacho", "Dados", "#b5462c", "🎲", 122], ["sopa", "Sopa de letras", "Palabras", "#ffb070", "🔤", 95], ["uno", "UNO", "Cartas", "#e01e1e", "🟥", 70], ["yemas", "Yemas", "Acción", "#ffd23f", "🥚", 31], ["topo", "El Topo", "Deducción", "#7bd88f", "🐹", 28]];
        const SALAS = ["cacho", "uno", "yemas", "topo"], ranks = {}, club = {}; for (const x of J) if (SALAS.includes(x[0])) ranks[x[0]] = { u0: { jugadas: x[5], ganadas: Math.round(x[5] * .42), puntos: x[5] * 3, nombre: "Cata" }, u1: { jugadas: 9, ganadas: 3, puntos: x[5] * 3 - 2, nombre: "Tomás" } }; else club[x[0]] = { total: x[5] };
        S.abreTuAnio({ uid: "u0", ahora: () => Date.now(), datos: f => { setTimeout(() => f({ completo: true, ranks, clubJugadas: { u0: club, u1: { bbtan: { total: 20 } } }, diario: { u0: { dias: 143, mejor: 31 } } }), 10); return () => {}; },
          perfil: () => ({ nombre: "Cata", color: "#e8515f" }), colorDe: () => "#e8515f", est: () => ({ nombre: "Cata", partidas: 251, victorias: 105, nLogros: 87, totalLogros: 412, podios: 6, primeros: 2, logros: [{ j: "cacho", n: "Calzo", d: "Calzar justo", i: "🎯", pct: 4 }], tablas: [{ tipo: "s", j: "bbtan", c: "x", puesto: 1, de: 48, valor: "ronda 214" }] }), mon: () => ({ total: 25400, premios: 1200, saldo: 6300, partes: { records: 12000, club: 9000 }, casino: { rondas: 12 } }),
          info: j => { const x = J.find(q => q[0] === j); return x ? { ...S.archivosPortada(j), nombre: x[1], genero: x[2], color: x[3], icono: x[4] } : { nombre: j }; }, categoria: () => "BBTAN · Ronda máxima", orden: { ranks: f => f.sort((a, b) => b.puntos - a.puntos), club: (a, b) => b.puntos - a.puntos }, entrar() {}, alCerrar() {} }); });
      await s.espera(4000); await s.para(); await s.pasa(1000, 6); await s.ev(() => document.querySelector(".jg-an-boton").click()); await s.pasa(600, 4);
      for (let i = 0; i < 6 && (await s.ev(() => document.querySelector(".jg-an").dataset.tipo)) !== "torres"; i++) { await s.ev(() => document.querySelector('[data-an="sig"]').click()); await s.pasa(300, 3); await s.espera(200); }
      await s.pasa(1200, 6); } },

  prodrop: { pagina: prodrop("", `M=>{const at=Date.now()-60000;let mejor=null;for(let i=0;i<900;i++){const k="c-Port"+i,s=M.sobre("u0",k,at),v=Math.max(...s.cartas.map(c=>M.CARDS[c.id].tier*20+c.g));if(!s.dios&&(!mejor||v>mejor[0]))mejor=[v,k];}return{sobres:{[mejor[1]]:at}};}`), vista: [960, 720], corte: [140, 90, 680, 510], dur: 11, foto: 6,
    async prepara(s) { await s.espera(3500); await s.para(); await s.pasa(1500); },
    async cuadro(s, t, i) { if (i > 100) { if (i % 34 === 17) await s.p.mouse.click(480, 430); return; } if (i < 8 || i > 60) return; const f = s.p.frames()[1]; if (i === 8) s.r = await f.evaluate(() => { const r = document.getElementById("pack").getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }); const [x, y, w, h] = s.r, X = x + w * (.02 + (i - 8) / 34), Y = y + h * .13; if (i === 8) { await s.p.mouse.move(X, Y); await s.p.mouse.down(); } else if (i < 46) await s.p.mouse.move(X, Y); else if (i === 46) await s.p.mouse.up(); }
      },

  desafios: { pagina: prodrop("?abre=retos", `(M,W)=>{const P=W.ProdropRetos,F=Object.entries(M.CARDS).filter(([,c])=>M.esFutbol(c.col)).map(([id,c])=>Object.assign({id:+id},c)),A=M.formacionDe?M.formacionDe("433")||M.FORMACION:M.FORMACION,usa=new Set(),at=Date.now()-9e6;const pos=c=>c.pos||c.posiciones||[];const eq=(M.FORMACION).map((x,i)=>{const c=F.filter(c=>!usa.has(c.person)&&(c.posiciones||[]).includes(x.pos)).sort((a,b)=>(b.media||0)-(a.media||0))[i%2]||F[i];usa.add(c.person);return{c:"u0~g"+i+"~0",o:"u0",k:"g"+i,i:0,at,gr:false,rr:{id:c.id,g:8,w:.1}};});return{mias:eq,retos:{subidas:{[P.MEJOR.clave]:[{u:"u0",at,c:eq,f:"433"}]}}};}`), vista: [1200, 900], corte: [142, 192, 560, 420], dur: 7, foto: 6,
    async prepara(s) { await s.espera(3500); const f = s.p.frames()[1]; await f.evaluate(() => { const b = document.querySelector('#rtBody [data-clave="mejor"]'); b && b.click(); }); await s.espera(1500); await s.para(); },
    /* La plantilla se arma carta por carta, como al elegirlas. */
    cuadro: (s, t, i) => s.p.frames()[1].evaluate(i => [...document.querySelectorAll('#rtBody .pl-casilla')].forEach((c, n) => { const k = Math.max(0, Math.min(1, (i - 10 - n * 15) / 8)), e = c.querySelector('.card'); if (e) { e.style.opacity = k; e.style.transform = `scale(${1.35 - .35 * k})`; } }), i) }
};
