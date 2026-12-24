/* Los juegos de un jugador que se ven en 2D: la página del juego, jugada
   por un robot. */
const CLUB = k => ({ url: `juegos/club/${k}/index.html`, css: ".i18n-flota{display:none!important}" });
module.exports = {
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
    cuadro: (s, t, i) => i === 9 ? s.ev(() => __g.fire()) : 0 }
};
