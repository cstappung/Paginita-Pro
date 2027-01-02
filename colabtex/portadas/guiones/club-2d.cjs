/* Los juegos de un jugador que se ven en 2D: la página del juego, jugada
   por un robot. */
const CLUB = k => ({ url: `juegos/club/${k}/index.html`, css: ".i18n-flota{display:none!important}" });
module.exports = {
  /* PRO TAMAGO GAME: un nido a medio llenar y un robot que suelta donde hay un huevo igual. */
  tamago: { ...CLUB("tamago"), vista: [900, 900], dur: 6, foto: 1, corte: async s => { const b = await s.p.locator("#lienzo").boundingBox(), h = b.width * .75; return [b.x, b.y + b.height - h, b.width, h]; },
    async prepara(s) {
      await s.espera(400);
      await s.ev(() => {
        window.robot = () => { const E = __tamago.motor(), ig = E.cuerpos.filter(o => o.t === E.actual).sort((a, b) => a.y - b.y)[0];
          __tamago.juega(ig ? ig.x : 40 + Math.random() * 340); };
        for (let i = 0; i < 100; i++) { robot(); __tamago.avanza(45); }
      });
      await s.para(); await s.pasa(1500);
    },
    cuadro: (s, t, i) => i % 24 === 2 ? s.ev(() => robot()) : 0 },

  dosmil: { ...CLUB("dosmil"), vista: [960, 900], dur: 5, foto: 1, corte: { sel: "#tablero", margen: 13 },
    async prepara(s) {
      await s.espera(300);
      await s.ev(() => {
        __dosmil.pon([1, 0, 2, 1, 3, 2, 4, 2, 7, 5, 4, 3, 8, 9, 10, 6]);
        /* Elige el movimiento que más junta y deja las grandes abajo. */
        window.robot = () => { const M = DosmilMotor, t = __dosmil.estado().t; let m = -1e9, d0 = 3;
          const v = (E, h) => { let x = 0; for (let i = 0; i < 16; i++) { const e = E.t[i]; x += e ? 2 ** e * [0, 0, 0, 0, .1, .1, .2, .2, 1, .9, .8, .7, 3, 4, 5, 6][i] : 40; } if (!h) return x; let b = -1e8; for (let d = 0; d < 4; d++) { const F = { ...E, t: [...E.t] }; if (M.mueve(F, d)) b = Math.max(b, v(F, h - 1)); } return b; };
          for (let d = 0; d < 4; d++) { const E = { t: [...t], puntos: 0, max: 0, n: 0, s: 1, u: "", gano: 1 }; let r = null; try { r = M.mueve(E, d); } catch (e) { continue; } if (r) { const x = v(E, 2); if (x > m) { m = x; d0 = d; } } }
          __dosmil.mueve(d0); };
      });
      await s.para(); await s.pasa(800);
    },
    cuadro: (s, t, i) => i % 11 === 5 ? s.ev(() => robot()) : 0 },

  snake: { ...CLUB("snake"), vista: [1100, 1000], dur: 6, foto: 2, guarda: { "snake-club-v1.cuenta.local": { size: "chico", speed: "normal" } }, corte: { sel: "#game", cubre: 1 }, asoma: { "snake/game.js": "{get m(){return m},get state(){return state},start,enqueue,step}" },
    async prepara(s) {
      await s.espera(300); await s.para();
      await s.ev(() => {
        __g.start();
        /* El camino más corto a la fruta que deja salida; si no hay, sigue su cola. */
        window.robot = () => { const m = __g.m; if (m.state !== "playing" || m.queue.length) return;
          const C = m.COLS, F = m.ROWS, D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, k = (x, y) => y * C + x, s = m.snake, cu = new Map(s.map((p, i) => [k(p.x, p.y), s.length - i]));
          const busca = (o, meta, lleno) => { const q = [[o.x, o.y, 0, ""]], v = new Set([k(o.x, o.y)]); for (let i = 0; i < q.length; i++) { const [x, y, n, d] = q[i]; if (meta && x === meta.x && y === meta.y) return d; for (const a in D) { const X = x + D[a][0], Y = y + D[a][1]; if (X < 0 || Y < 0 || X >= C || Y >= F || v.has(k(X, Y))) continue; if ((cu.get(k(X, Y)) || 0) > n + 1) continue; v.add(k(X, Y)); q.push([X, Y, n + 1, d || a]); } } return lleno ? q.length : ""; };
          let d = busca(s[0], m.fruit); const cabe = a => { const X = s[0].x + D[a][0], Y = s[0].y + D[a][1]; return X >= 0 && Y >= 0 && X < C && Y < F && (cu.get(k(X, Y)) || 0) <= 1 ? busca({ x: X, y: Y }, null, 1) : -1; };
          if (!d || cabe(d) < s.length) d = Object.keys(D).sort((a, b) => cabe(b) - cabe(a))[0];
          if (D[d][0] !== m.direction.x || D[d][1] !== m.direction.y) __g.enqueue(d); };
        for (let i = 0; i < 4000 && __g.m.eaten < 16 && __g.state === "playing"; i++) { robot(); __g.step(); }
      });
      for (let i = 0; i < 60; i++) { await s.ev(() => robot()); await s.pasa(1000 / 30, 2); }
    },
    cuadro: s => s.ev(() => robot()) },

  tetrisclub: { ...CLUB("tetris"), vista: [1100, 1000], dur: 6, foto: .5, corte: async s => { const b = await s.p.locator("#pozo").boundingBox(), h = b.height * .66; return [b.x + b.width / 2 - h * 2 / 3, b.y + b.height - h + 8, h * 4 / 3, h]; },
    asoma: { "tetris/game.js": "{get s(){return s},get estado(){return estado}}" },
    async prepara(s) {
      await s.espera(300); await s.ev(() => document.getElementById("jugar").click()); await s.espera(200); await s.para(); await s.pasa(4500);
      await s.ev(() => { const V = TetrisVS, W = 10, q = __g.s.pozo, F = ["JJJ....SSI", "JLLLZZSSOI", "TLIIIIZZOO", "TT.OOSSLLL", "T.JOOZSSLT", "JJJ.IIIITT", "LLLSS.ZZOO", "LSSTTTJZZO"];
        F.forEach((f, i) => [...f].forEach((c, x) => { q[q.length - W * (F.length - i) + x] = c === "." ? "" : c; }));
        window.bot = V.crearBot("dificil", 11, 1); window.robot = () => { if (__g.s && !__g.s.fin) V.pasoBot(bot, __g.s); }; });
    },
    cuadro: s => s.ev(() => { robot(); robot(); }), banner: { prop: 1.6, fondo: "0x070d1a", corte: async s => { const b = await s.p.locator("#pozo").boundingBox(), h = b.height * .6; return [b.x + b.width / 2 - h * .8, b.y + b.height - h + 8, h * 1.6, h]; } } },

  bbtan: { ...CLUB("bbtan"), vista: [1300, 1300], dur: 6, foto: 2.1, corte: async s => { const b = await s.p.locator("canvas").first().boundingBox(), h = b.width * .75; return [b.x, b.y + b.height * .2, b.width, h]; }, asoma: { "bbtan/game.js": "{get E(){return E},M,fire,sincroniza,get state(){return state},pon(a){ang=a;angle=a/M.ANG;aimDirty=true}}" },
    async prepara(s) { await s.espera(400); await s.para();
      await s.ev(() => { const { E, M } = __g; E.round = 21; E.count = 46; E.blocks = []; E.pickups = [];
        for (let i = 0; i < 6; i++) { E.state = "descend"; E.blocks.forEach(b => b.startY = b.y); E.pickups.forEach(p => p.startY = p.y); M.baja(E); }
        E.blocks.forEach((b, i) => { b.hp = Math.max(1, Math.round(b.hp * [1, .4, .8, .2, .6][i % 5])); }); __g.sincroniza(); __g.pon(-Math.round(1.07 * M.ANG)); }); await s.pasa(300); },
    cuadro: (s, t, i) => i === 9 ? s.ev(() => __g.fire()) : 0 },

  aleteo: { ...CLUB("aleteo"), vista: [1100, 1500], dur: 6, foto: 1.4, corte: async s => { const b = await s.p.locator("canvas").first().boundingBox(), h = b.width * .75; return [b.x, b.y + b.height * .26, b.width, h]; }, asoma: { "aleteo/juego.js": "{get E(){return E},M,get estado(){return estado}}" },
    async prepara(s) { await s.espera(400); await s.p.keyboard.press("Space"); await s.espera(120); await s.para();
      await s.ev(() => { window.robot = () => { const E = __g.E; if (!E || E.muerto) return; E.tubos.forEach(t => { if (!t.ok) { t.ok = 1; t.c = 300 + (t.k * 53 % 100) - 50; } }); const t = E.tubos.find(t => t.x + 64 > 80), m = t ? t.c + 26 : 300; if (E.y > m && E.vy > -1) dispatchEvent(new KeyboardEvent("keydown", { code: "Space", key: " ", bubbles: true })); dispatchEvent(new KeyboardEvent("keyup", { code: "Space", key: " " })); }; });
      for (let i = 0; i < 700; i++) { await s.ev(() => { for (let k = 0; k < 1; k++) { robot(); __R.pasa(1000 / 60); } }); } },
    async cuadro(s) { await s.ev(() => robot()); } },

  atasco: { ...CLUB("atasco"), vista: [1100, 1100], dur: 6.5, corte: async s => { const b = await s.p.locator("#lote").boundingBox(); return [b.x - 8, b.y - 8, b.width + 16, b.height + 16]; },
    cambia: { "**/atasco/motor.js*": t => t.replace(/nivelAbierto(\s*[:=(,}])/, "nivelAbierto$1").replace(/function nivelAbierto\([^)]*\) *\{/, "$& return true;") },
    async prepara(s) { await s.espera(300); await s.ev(() => { let m = null; for (let n = 40; n < 160; n += 4) { __atasco.abre(n); const r = __atasco.resuelve(); if (r && (!m || r.length > m[1])) { m = [n, r.length]; if (r.length > 15) break; } } __atasco.abre(m[0]); window.sol = __atasco.resuelve(); window.k = Math.max(0, sol.length - 8); for (let i = 0; i < k; i++) __atasco.mueve(...sol[i]); window.robot = () => { if (sol[k]) __atasco.mueve(...sol[k++]); }; }); await s.espera(600); await s.para(); await s.pasa(1500); },
    cuadro: (s, t, i) => i % 19 === 6 && i < 170 ? s.ev(() => robot()) : 0 },

  fanal: { ...CLUB("fanal"), vista: [1100, 1000], dur: 6, foto: 2, corte: async s => { const b = await s.p.locator("canvas").first().boundingBox(); return [b.x, b.y + b.height * .42, b.width, b.height * .57]; },
    async prepara(s) { await s.espera(500); await s.ev(() => { __fanal.salta(1); }); await s.espera(300); await s.para(); await s.pasa(1500); for (let i = 0; i < 8; i++) { await s.ev(() => { if (__fanal.estado().estado === "relato") __fanal.sigue(); }); await s.pasa(900); }
      /* La bandada baja hasta quedar cerca del fanal, y entonces se juega. */
      for (let i = 0; i < 160; i++) { const y = await s.ev(() => { __fanal.llamas(3); return Math.max(...__fanal.mundo().polillas.map(p => p.y)); }); if (y > 205) break; await s.pasa(500); }
      await s.ev(() => { window.robot = () => { const m = __fanal.mundo(), v = m.polillas.filter(p => p.e !== "muere").sort((a, b) => b.y - a.y)[0]; const T = __fanal.teclas; T.izq = T.der = false; if (v) { if (v.x < m.x - 6) T.izq = true; else if (v.x > m.x + 6) T.der = true; } __fanal.dispara(); }; }); for (let i = 0; i < 60; i++) { await s.ev(() => robot()); await s.pasa(1000 / 30, 2); } },
    cuadro: s => s.ev(() => robot()) },

  trigon: { ...CLUB("trigon"), vista: [1200, 1100], dur: 7, foto: 3, corte: { sel: "#tablero", margen: 6 }, asoma: { "trigon/juego.js": "{get E(){return E},M,juega,otra(){E=M.nueva(77,'local','facil');pintaTablero();pintaMano();pintaMarcador();}}" },
    async prepara(s) { await s.espera(400); await s.ev(() => { for (const b of document.querySelectorAll("button")) if (b.offsetParent && /^\W*Jugar/.test(b.textContent)) { b.click(); break; } __g.otra();
        window.mejor = () => { const { E, M } = __g; let m = null, v = -1; E.mano.forEach((p, s) => { if (!p) return; for (let x = -12; x <= 12; x++) for (let y = -12; y <= 12; y++) { const d = M.destino(E, p, x, y); if (!d) continue; const l = M.lineasQueCierra(E, d).length * 100 + d.length + d.reduce((a, i) => a + (M.alrededor ? 0 : 0) + (i * 7919 % 13) / 20, 0); if (l > v) { v = l; m = [s, x, y, v]; } } }); return m; };
        window.robot = () => { const m = mejor(); if (m) __g.juega(m[0], m[1], m[2], "x"); };
        for (let i = 0; i < 60; i++) { const m = mejor(); if (!m || (m[3] >= 100 && i > 7)) break; __g.M.coloca(__g.E, m[0], m[1], m[2], ["x", 0]); } }); await s.para(); await s.ev(() => window.__trigon.repinta()); await s.pasa(600); },
    cuadro: (s, t, i) => i % 34 === 20 ? s.ev(() => robot()) : 0 },

  propac: { ...CLUB("propac"), vista: [1100, 1500], dur: 6, foto: 3, corte: async s => { const b = await s.p.locator("canvas").first().boundingBox(), h = b.width * .75; return [b.x, b.y + b.height * .42, b.width, h]; }, asoma: { "propac/juego.js": "{get E(){return E},M,pide}" },
    async prepara(s) { await s.espera(300); await s.ev(() => document.getElementById("btnJugar").click()); await s.espera(100); await s.para();
      await s.ev(() => { const M = __g.M; let plan = "";
        const rumbo = (E, sx, sy) => { const m = E.mapa, W = m.ancho, pel = new Set(); for (const g of E.fantasmas) if (["caza", "disperso", "sale"].includes(g.estado)) { const gx = M.casilla(g.x), gy = M.casilla(g.y); for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3) pel.add((gy + dy) * W + ((gx + dx + W) % W)); }
          const ini = sy * W + sx, prev = new Map([[ini, null]]), q = [[sx, sy]]; while (q.length) { const [x, y] = q.shift(), k = y * W + x; if (k !== ini && m.comida[k]) { let c = k; while (prev.get(c)[0] !== ini) c = prev.get(c)[0]; return prev.get(c)[1]; } for (let d = 0; d < 4; d++) { const nx = (x + M.DIRS[d][0] + W) % W, ny = y + M.DIRS[d][1], nk = ny * W + nx; if (prev.has(nk) || !M.libre(E, nx, ny, E.pac) || pel.has(nk)) continue; prev.set(nk, [k, d]); q.push([nx, ny]); } } return M.OPUESTA[E.pac.dir]; };
        window.robot = () => { const E = __g.E; if (!E || E.estado !== "jugando") return; const p = E.pac, c = M.enCentro(p), tx = M.casilla(p.x), ty = M.casilla(p.y), [dx, dy] = M.DIRS[p.dir], off = dx * (p.x % M.U - M.C) + dy * (p.y % M.U - M.C), nx = off < 0 ? tx : (tx + dx + E.mapa.ancho) % E.mapa.ancho, ny = off < 0 ? ty : ty + dy; const d = c && !M.libre(E, tx + dx, ty + dy, p) ? rumbo(E, tx, ty) : rumbo(E, nx, ny); if (d !== p.dir) __g.pide(d, { type: "keydown", isTrusted: true, code: "ArrowUp" }); }; });
      await s.ev(() => { for (let i = 0; i < 60 * 24; i++) { robot(); __R.pasa(1000 / 60); } }); },
    cuadro: s => s.ev(() => robot()) },

  sudoku: { ...CLUB("sudoku"), vista: [1000, 1000], dur: 6, corte: { sel: ".tablero,#tablero,#tabla,.grilla", margen: 10 }, asoma: { "sudoku/game.js": "{get juego(){return juego},get tab(){return tab},elige,escribe,ponModo}" },
    async prepara(s) { await s.ev(() => __g.ponModo("arcade")); await s.espera(2500); await s.para(); await s.ev(() => { let k = 9; const az = () => (k = k * 16807 % 2147483647) / 2147483647; window.robot = () => { const v = [...Array(81).keys()].filter(i => !__g.tab[i]); if (!v.length) return; const cuesta = i => { const f = Math.floor(i / 9), c = i % 9; return v.filter(j => Math.floor(j / 9) === f).length * 1 + v.filter(j => j % 9 === c).length + az(); }; const i = v.sort((a, b) => cuesta(a) - cuesta(b))[0]; __g.elige(i); __g.escribe(__g.juego.solucion[i]); }; for (let i = 0; i < 20; i++) robot(); }); await s.pasa(2500); },
    cuadro: (s, t, i) => i % 22 === 8 ? s.ev(() => robot()) : 0 },

  sopa: { ...CLUB("sopa"), vista: [1000, 1100], dur: 6, foto: 1, corte: { sel: "#tablero", cubre: 1, margen: 0 }, asoma: { "sopa/game.js": "{get sopa(){return sopa},pon(a){encontradas=new Set(a);pinta()}}" },
    async prepara(s) { await s.espera(400); await s.para(); s.pal = await s.ev(() => { const n = __g.sopa.tam, w = __g.sopa.palabras.map((p, i) => [i, p.celdas]).filter(([, c]) => c.every(x => Math.floor(x / n) > n * .1 && Math.floor(x / n) < n * .88)); __g.pon(w.slice(0, 3).map(x => x[0])); return w.slice(3, 5).map(x => x[1]); }); s.n = await s.ev(() => __g.sopa.tam); s.b = await s.p.locator("#tablero").boundingBox(); await s.pasa(300); },
    async cuadro(s, t, i) { const c = s.pal[Math.floor(i / 80)], j = i % 80; if (!c) return; const q = await s.p.locator("#tablero").boundingBox(), pt = x => [q.x + (x % s.n + .5) * q.width / s.n, q.y + (Math.floor(x / s.n) + .5) * q.height / s.n]; if (j === 6) { await s.p.mouse.move(...pt(c[0])); await s.p.mouse.down(); } if (j > 6 && j <= 50) { const f = Math.min(c.length - 1, Math.floor((j - 6) / 44 * c.length)); await s.p.mouse.move(...pt(c[f])); } if (j === 54) await s.p.mouse.up(); } },

  minas: { ...CLUB("minas"), vista: [1000, 1500], dur: 6, foto: 3, corte: async s => { const b = await s.p.locator(".cell").first().boundingBox(), c = await s.p.locator(".cell").last().boundingBox(); return [b.x - 8, b.y - 8, c.x + c.width - b.x + 16, c.y + c.height - b.y + 16]; }, asoma: { "minas/game.js": "{get game(){return game},open,flag}" },
    async prepara(s) { await s.espera(400); await s.para(); await s.ev(() => { __g.open(33); window.robot = () => { const G = __g.game; const p = G.cells.map((c, i) => [c, i]); const m = p.find(([c, i]) => c.mine && !c.flag && G.neighbors(i).filter(n => G.cells[n].open).length >= 3); const q = p.filter(([c]) => !c.mine && !c.open).sort((a, b) => a[0].count - b[0].count)[0]; window.z = (window.z || 0) + 1; if (m && z % 2) __g.flag(m[1]); else if (q) { const k = p.filter(([c]) => !c.mine && !c.open); if (k.length > 2) __g.open(q[1]); } }; }); await s.pasa(1200); },
    cuadro: (s, t, i) => i % 26 === 10 ? s.ev(() => robot()) : 0 },

  electro: { ...CLUB("electro"), vista: [1000, 1300], dur: 6, foto: 4.6, corte: async s => { const b = await s.p.locator("#panel").boundingBox(); return [b.x, b.y + 45, b.width, b.width * .75]; }, asoma: { "electro/game.js": "{juego,intenta,ponModo,ponTipo,M}" },
    async prepara(s) { await s.espera(500); await s.para(); await s.ev(() => { const L = __g.M.MODOS[0].lista, o = __g.juego().obj, v = L.map(c => [c.id, __g.M.compara ? 0 : 0]); window.va = ["resistencia", "led", "zener"].map(x => (L.find(c => c.id === x) || L[(x.length * 7) % L.length]).id).concat(o); __g.intenta(va.shift()); }); await s.pasa(1800); await s.ev(() => document.querySelector("#panel") ? "" : [...document.querySelectorAll("[id]")].map(e => e.id).join()); },
    cuadro: (s, t, i) => i % 48 === 12 ? s.ev(() => { if (va.length) __g.intenta(va.shift()); }) : 0 },
  integral: { ...CLUB("integral"), vista: [640, 1200], dur: 6, foto: 2.8, corte: [0, 165, 640, 480], asoma: { "integral/juego.js": "{juego,pulsa,intenta,pon(t){const e=$('entrada');if(!e)return;e.value=t;cambia()}}" },
    async prepara(s) { await s.espera(500); await s.para(); await s.pasa(500); },
    cuadro: (s, t, i) => { const T = "atan(x^2)/2", n = Math.floor((i - 8) / 6); if (i >= 8 && (i - 8) % 6 === 0 && n < T.length) return s.ev(t => __g.pon(t), T.slice(0, n + 1)); if (i === 100) return s.ev(() => __g.intenta()); } },

  ajedrezclub: { ...CLUB("ajedrez"), vista: [1100, 1100], dur: 7, foto: 1, corte: { sel: "#tablero", cubre: 1, margen: 0 }, asoma: { "ajedrez/juego.js": "{M,juegaVisual,get P(){return P},empiezaBot,sinBot(){pideBot=()=>{}}}" },
    async prepara(s) { await s.espera(500); await s.ev(() => { __g.sinBot(); __g.empiezaBot(3, "blancas"); __g.empiezaBot(3, "b"); window.J = "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d4 e5d4 c3d4 c5b4 b1c3 f6e4 e1g1 b4c3 d4d5 c3f6 f1e1 c6e7 e1e4 d7d6 c1g5 f6g5 f3g5 e8g8 g5h7 g8h7 d1h5 h7g8 e4h4 f7f5".split(" "); window.robot = () => { const m = J.length && __g.M.deUci(__g.P, J.shift()); if (m) __g.juegaVisual(m); }; for (let i = 0; i < 16; i++) robot(); }); await s.espera(300); await s.para(); await s.pasa(1500); },
    cuadro: (s, t, i) => i % 30 === 12 ? s.ev(() => robot()) : 0 },

  protiles: { ...CLUB("protiles"), vista: [960, 720], dur: 6, foto: 4, css: ".i18n-flota{display:none!important}html,body,body *{background-color:#020d18!important;box-shadow:none!important}", corte: async s => { const b = await s.p.locator("canvas").filter({ visible: true }).first().boundingBox(); const h = b.height * .84, w = h * 4 / 3; return [b.x + (b.width - w) / 2, b.y + b.height - h, w, h]; }, asoma: { "protiles/juego.js": "{get G(){return G},startGame,tryHit,M,get ancho(){return laneW}}" },
    async prepara(s) { await s.espera(700); await s.ev(() => { __g.startGame("marea"); }); await s.espera(6000); await s.para(); await s.pasa(200);
      await s.ev(() => { window.robot = () => { const n = __protiles.siguiente(), e = __protiles.estado(); if (!n || !e || e.fin) return; if (!__g.G.E.started || n.pos > n.s - .75) __g.tryHit(n.carril, null, { type: "key", id: "x", fiable: true }); }; }); for (let i = 0; i < 90; i++) { await s.ev(() => robot()); await s.pasa(1000 / 30, 2); } },
    cuadro: s => s.ev(() => robot()) },

  sortem: { ...CLUB("sortem"), vista: [900, 760], dur: 6, foto: 1.4, corte: { sel: "canvas", cubre: 1 }, cambia: { "**/sortem/game.js*": t => t.replace("  empieza(ev) {", "  empieza(ev) { window.__s = this;") },
    async prepara(s) { await s.p.waitForSelector("canvas"); await s.espera(1500); await s.p.keyboard.press("ArrowRight"); await s.espera(300); await s.para();
      await s.ev(() => { let plan = []; window.robot = () => { const m = window.__s && __s.m; if (!m || m.ganado) return; if (!plan.length) { const b = m.bloques; let o = null; b.forEach((x, i) => b.forEach((y, j) => { if (y[0] === x[x.length - 1] + 1 || y[y.length - 1] === x[x.length - 1] + 1) { const h = i < j ? j - 1 : j; const c = Math.abs(m.sel - i) * .6 + Math.abs(h - i); if (h !== i && (!o || c < o.c)) o = { c, i, h }; } })); if (!o) { plan = ["R"]; return; } for (let k = m.sel; k !== o.i;) { const d = k < o.i; plan.push(d ? "R" : "L"); k += d ? 1 : -1; } plan.push("A"); for (let k = o.i; k !== o.h;) { const d = k < o.h; plan.push(d ? "R" : "L"); k += d ? 1 : -1; } plan.push("A"); } __s.juega(plan.shift()); }; }); },
    cuadro: (s, t, i) => i % 7 === 3 ? s.ev(() => robot()) : 0 },

  prodefender: { ...CLUB("prodefender"), vista: [1300, 900], dur: 6, foto: 1.5, corte: async s => { const b = await s.p.locator("#cv").boundingBox(); return [b.x + b.width * .16, b.y + b.height * .2, b.width * .66, b.width * .495]; }, asoma: { "prodefender/js/main.js": "{get game(){return game},startGame,startRound,ui}" }, css: ".i18n-flota,#toasts,.club-volumen{display:none!important}",
    async prepara(s) { await s.espera(900); await s.ev(li => { __g.startGame(li); const g = __g.game; g.money = 99999; g.round = 15;
        /* Torres junto al camino, algunas ya mejoradas. */
        const T = ["espinas", "voltaico", "heroeprado", "escarcha", "prisma", "dragon", "espinas", "mortero", "balista", "bumeran", "raices", "faro"]; let n = 0;
        for (const [x, y] of [[300, 250], [395, 330], [300, 410], [610, 250], [700, 330], [500, 420], [180, 250], [610, 480], [420, 180], [800, 400], [520, 330], [240, 520]]) for (let r = 0; r < 60; r += 6) { let t = null; for (let a = 0; a < 6.3 && !t; a += .5) { const X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (g.canPlace(T[n], X, Y)) t = g.place(T[n], X, Y); } if (t) { const a = n++ % 2; if (n % 2) g.upgrade(t, a); break; } } }, s.g.reino || 0);
      await s.espera(300); await s.para(); await s.ev(() => { __g.startRound(); const g = __g.game, ya = new Set(); window.dura = () => { for (const e of g.enemies) if (!ya.has(e)) { ya.add(e); e.hp *= 5; e.maxHp *= 5; } }; }); for (let i = 0; i < 48; i++) { await s.pasa(330, 20); await s.ev(() => dura()); } },
    cuadro: s => s.ev(() => dura()) },

  tulonesclub: { ...CLUB("tulones"), vista: [1100, 1000], dur: 6, foto: 1, corte: { sel: "canvas", cubre: 1 }, asoma: { "tulones/juego.js": "{M,get W(){return mundoW},get c(){return cuerpo},set c(v){cuerpo=v},arranca,get estado(){return estado}}" },
    async prepara(s) { await s.espera(700); await s.ev(() => { document.querySelectorAll("button").forEach(b => { if (b.offsetParent && /Jugar|Empezar|Entendido|Cerrar|^✕$/.test(b.textContent)) b.click(); }); }); await s.espera(400); await s.ev(() => document.getElementById("btnListo").click()); await s.espera(300); await s.para();
      await s.ev(() => { const { M } = __g, W = __g.W; const sube = (c, dy) => { for (let i = 0; i < M.N; i++) { c.p[i * 2 + 1] -= dy; c.q[i * 2 + 1] -= dy; } };
        /* La torre: cada uno cae donde puede y se queda congelado. */
        for (let k = 0; k < 3; k++) { const c = M.crea([0, 18, -30, 25, -12, 8][k], M.PRESETS[k + 1]); sube(c, M.alturaMundo(W) * 100 + 30); for (let i = 0; i < 500; i++) M.paso(c, W); if (M.valido(c)) M.congela(c, W); }
        const c = M.crea(-20, M.PRESETS[0]); sube(c, M.alturaMundo(W) * 100 + 230); __g.c = c; window.robot = i => { const c = __g.c; if (!c) return; M.mueve(c, 0, Math.sin(i / 7) * 16, -Math.cos(i / 7) * 16); M.mueve(c, 1, Math.cos(i / 8) * 16, Math.sin(i / 8) * 16); }; });
      await s.pasa(60); },
    cuadro: (s, t, i) => s.ev(i => robot(i), i) }
};
