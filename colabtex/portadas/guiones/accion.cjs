/* Juegos de acción: el juego de verdad con un robot al mando. */
const QUITA = ".i18n-flota,.club-volumen,[data-volumen]{display:none!important}";
const toca = (s, re) => s.ev(x => { const b = [...document.querySelectorAll("button")].find(b => b.offsetParent && new RegExp(x, "i").test(b.textContent)); if (b) b.click(); return !!b; }, re);

const boxhead = (mapa, semilla) => ({ url: "juegos/boxhead/index.html", vista: [660, 495], dur: 6, foto: mapa === "patio" ? 4.8 : .6, asoma: { "boxhead/js/juego.js": "{D}" }, css: QUITA + ".panel,#ayuda,#aviso,#banner,#premios,#eleccion,#consejo,#marca{display:none!important}", azar: semilla,
  async prepara(s) { await s.espera(600); await s.ev(m => __boxhead.mapa(m), mapa); await s.ev(() => document.getElementById("jugar").click()); await s.espera(200); await s.para();
    await s.ev(() => { const B = __boxhead; B.inmortal(true); B.armas(); B.salta(8); let t = 0, arma = -1;
      window.robot = () => { if (B.estado().eleccion) document.querySelector("#elecCartas button").click(); const e = B.estado().yo, m = B.mundo(); t++; const cerca = m.E.map(z => [Math.hypot(z.x - e.x, z.y - e.y), z]).sort((a, b) => a[0] - b[0]); const z = cerca[0];
        const n = t % 200 < 120 ? 3 : 1; if (arma !== n) B.elige(arma = n);
        if (!z) return B.entrada({ dx: 0, dy: 0, vel: 0, mira: -1, fija: 0, disp: false });
        const a = Math.atan2(z[1].y - e.y, z[1].x - e.x), g = a + (z[0] < 110 ? Math.PI : Math.PI / 2 * (t % 300 < 150 ? 1 : -1)); B.entrada({ dx: Math.round(Math.cos(g)), dy: Math.round(Math.sin(g)), vel: z[0] < 110 ? 1 : .5, mira: __g.D.dirStick(Math.cos(a), Math.sin(a), -1), fija: 1, disp: z[0] < 330 }); }; });
    for (let i = 0; i < 700; i++) { await s.ev(() => { robot(); __R.pasa(16.67); }); } },
  cuadro: s => s.ev(() => robot()) });

module.exports = {
  boxheadclub: boxhead("patio", 5),
  boxhead: boxhead("fortaleza", 9),

  haxball: { url: "juegos/haxball/index.html", vista: [1100, 760], dur: 7, foto: 2, css: QUITA + "#ayuda,#btnFicha,#banner,#marcador{display:none!important}", asoma: { "haxball/js/juego.js": "{get m(){return m},teclas}" }, corte: [50, 0, 1000, 750],
    async prepara(s) { await s.espera(500); await s.ev(() => { const c = document.getElementById("novCerrar"); if (c) c.click(); document.querySelector('[data-n="3"]').click(); document.querySelector('[data-nivel="2"]').click(); document.getElementById("jugar").click(); }); await s.espera(200); await s.para(); await s.ev(() => { const T = __g.teclas; let k = 0;
      window.robot = () => { const yo = __g.m.J.get("yo"), b = __g.m.b; T.clear(); if (!yo) return; const dx = b.x - 14 - yo.x, dy = b.y - yo.y; if (dx > 5) T.add("KeyD"); if (dx < -5) T.add("KeyA"); if (dy > 5) T.add("KeyS"); if (dy < -5) T.add("KeyW"); if (Math.hypot(b.x - yo.x, dy) < 32 && k++ % 5 < 2) T.add("Space"); }; });
      for (let i = 0; i < 300; i++) await s.ev(() => { robot(); __R.pasa(16.67); }); }, cuadro: s => s.ev(() => robot()) },

  /* La Pinta: el tití pintado persigue a tres limpios en la plaza, visto por quien juega. */
  pinta: { url: "juegos/pinta/index.html", vista: [880, 660], corte: [150, 150, 640, 480], dur: 6, foto: 2, css: QUITA + "#arriba,#tabla,#aviso,#ayuda,#mira,#borde,#entra,#menu{display:none!important}",
    async prepara(s) { await s.espera(2500); await s.ev(() => { document.querySelector('[data-v="3"]').click(); document.getElementById("jugar").click(); }); await s.espera(400); await s.para();
      await s.ev(() => { const P = __pinta, J = [...P.J.values()], c = [["#ff3d81", 0], [null, .75], [null, 1.5], [null, 2.3]]; let k = 0;
        window.robot = () => { k++; const yo = J[0], b = J.slice(1); P.mira(Math.sin(k / 60 * Math.PI / 3) * .1, .02); Object.assign(yo.j, { x: 1, z: 3.6, y: .37, vx: 0, vy: 0, vz: 0 }); yo.v.pinta(null);
          b.forEach((o, i) => { const a = -k / 60 * Math.PI / 3 + i * 1.05, x = 1 + Math.cos(a) * 1.9, z = -.4 + Math.sin(a) * 1.15, p = { x, y: .4, z }; o.j.yaw = -a + Math.PI; o.j.nodo = null; o.j.arco = { a: p, b: p, t: (k / 26 + i * .4) % 1, dur: 1e9, k: null }; o.pintado = i === 0; o.v.pinta(i === 0 ? "#ff3d81" : null); if (o.rot) o.rot.scale.set(0, 0, 0); }); }; });
      for (let i = 0; i < 40; i++) { await s.ev(() => robot()); await s.pasa(33, 1); } }, cuadro: s => s.ev(() => { robot(); robot(); }) },

  worms: { url: "juegos/worms/index.html", vista: [1200, 900], dur: 7, foto: 3, css: QUITA + ".topbar,#hud{visibility:hidden!important}", asoma: { "worms/app.js": "{get game(){return game},renderer}" },
    async prepara(s) { await s.espera(600); await s.ev(() => { document.querySelector('[data-map="desert"]').click(); document.getElementById("start-btn").click(); }); await s.espera(300); await s.para(); await s.pasa(1500);
      /* Las dos cuadrillas frente a frente y un disparo que da en el blanco. */
      await s.ev(() => { const g = __g.game, C = __g.renderer.cam, suelo = x => { let y = 200; while (y < 1100 && !g.terrain.solid(x, y)) y++; return y; }; g.wind = 0;
        g.units.forEach((u, i) => { u.x = u.team === 0 ? 700 + i * 34 : 1130 + i * 26; u.y = suelo(u.x) - 2; u.facing = u.team ? -1 : 1; }); g.active.facing = 1;
        window.camara = () => { C.x = C.tx = 985; C.y = C.ty = 655; C.z = C.tz = 1.75; };
        const prueba = (a, p, v) => { const q = g.makeProjectile(g.active, a, p, g.weapon); for (let k = 0; k < 400; k++) { const r = g.traceStep(q, 1 / 60, true); if (q.y < 400) return 0; if (Math.hypot(q.x - v.x, q.y - v.y + 20) < 24) return 1; if (r) return 0; } return 0; };
        window.dispara = w => { const u = g.active, v = g.units.filter(v => v.team !== u.team && v.hp > 0)[1]; g.weapon = w; for (let a = 60; a > 20; a -= 2) for (let p = 25; p < 100; p += 1) { const A = v.x > u.x ? a : 180 - a; if (prueba(A, p, v)) return [A, p]; } return [60, 60]; }; window.tiro = dispara(0); camara(); }); await s.pasa(400); },
    cuadro: (s, t, i) => s.ev(i => { camara(); const g = __g.game; if (i < 30) g.setAim(20 + (tiro[0] - 20) * i / 30, 30 + (tiro[1] - 30) * i / 30); if (i === 34) g.fire(); }, i) },

  yemas: { url: "juegos/yemas/index.html", vista: [960, 720], dur: 5, foto: 2, pasos: 1, css: QUITA + "#bloqueo,#aviso,#marcador-mini,#meta,#mi-equipo,#feed,#vida,#arma,#danio,#vineta{display:none!important}", asoma: { "yemas/js/main.js": "{otorgar,camara,THREE}" },
    async prepara(s) { await s.espera(2500); await toca(s, "^Jugar$"); await s.espera(1500); await s.para(); await s.pasa(400, 4);
      await s.ev(() => { const Y = __yemas, yo = Y.yo; __g.otorgar(0); let k = 0; const c = yo.pos.clone(); window.robot = () => { yo.hp = 100; k++; yo.vel.set(0, 0, 0); yo.pos.x = c.x; yo.pos.z = c.z; const h = Math.hypot(c.x, c.z), ux = -c.x / h, uz = -c.z / h;
        Y.red.bots.forEach((b, i) => { const d = [5, 7, 3.6, 9][i], l = [-1.6, 1.2, 1.5, -2.6][i] + Math.sin(k / 22 + i * 2) * 1.6; b.pos.set(c.x + ux * d - uz * l, Math.max(0, Math.sin(k / 9 + i * 2)) * .9, c.z + uz * d + ux * l); }); const z = [...Y.otros.values()].filter(o => o.vivo).map(o => [o.mesh.position.distanceTo(yo.pos), o.mesh.position]).sort((a, b) => a[0] - b[0])[0]; if (!z) return; const d = z[1].clone().sub(yo.pos), a = Math.atan2(-d.x, -d.z); let e = a - yo.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); yo.yaw += e * .15; yo.pitch *= .8; if (Math.abs(e) < .06 && z[0] < 14) Y.disparar(); }; });
      for (let i = 0; i < 40; i++) { await s.ev(() => { robot(); __yemas.yo.mun[0] && (__yemas.yo.mun[0].c = 30); }); await s.pasa(50, 1); } }, cuadro: s => s.ev(() => robot()) },

  typeraceclub: { url: "juegos/club/typerace/index.html", vista: [760, 640], dur: 7, foto: 3, css: QUITA + ".tr-atajo,.trc-cab,.tr-modos{display:none!important}", asoma: { "typerace/juego.js": "{corre,get run(){return run}}" }, corte: { sel: ".trc", cubre: 1 },
    async prepara(s) { await s.espera(500); await s.ev(() => __g.corre({ modo: "viaje", parada: 3, nivel: "ruta" }, 11)); await s.espera(300); await s.para(); await s.pasa(3500);
      await s.ev(() => { const c = document.querySelector(".tr-campo"); window.robot = () => { const st = __g.run.s, p = st.pal[st.i]; if (!p) return; const n = st.esc.length; c.value = n < p.length ? p.slice(0, n + 1) : p + " "; c.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: c.value.slice(-1) })); }; });
      for (let i = 0; i < 90; i++) { await s.ev(() => robot()); await s.pasa(150, 5); } }, cuadro: (s, t, i) => i % 5 === 0 ? s.ev(() => robot()) : 0 },

  snaketd: { url: "juegos/club/snaketd/index.html", vista: [960, 720], dur: 5, pasos: 1, foto: 2, css: QUITA + "#nota,.hud{display:none!important}", asoma: { "snaketd/juego.js": "{empieza,pide,prog,mundo,M,get estado(){return estado}}" }, corte: { sel: "canvas", cubre: 1 },
    async prepara(s) { await s.espera(1500); await s.ev(() => __g.empieza()); await s.para(); await s.ev(() => { const { M } = __g; let plan = [], ult = -1; __snaketd.toca(E => { E.crece = 16; });
        const copia = E => ({ ...E, cuerpo: E.cuerpo.slice(), ev: [], cola: [], extras: [], vuelo: E.vuelo && { ...E.vuelo }, rival: null, az: E.az });
        /* Busca el camino a la fruta con el mismo motor del juego. */
        const busca = E => { let cola = [[copia(E), []]], visto = new Set(), mejor = []; for (let n = 0; cola.length && n < 6000; n++) { const [e, h] = cola.shift(); if (h.length > mejor.length) mejor = h; for (const c of [-1, 0, 1, 2, 3, 4]) { if (c >= 0 && c < 4 && (c === e.dir || c === M.OPUESTA[e.dir])) continue; if (c === 4 && e.vuelo) continue; const f = copia(e); if (c >= 0) M.entrada(f, c); M.paso(f); if (f.estado !== "jugando") continue; const h2 = [...h, c]; if (f.frutas > e.frutas) return h2; const q = f.cuerpo[0], k = [q.x, q.y, q.z, f.dir, f.vuelo ? f.vuelo.i : -1].join(); if (visto.has(k)) continue; visto.add(k); cola.push([f, h2]); } } return mejor; };
        window.robot = () => { const E = __snaketd.motor(); if (__g.estado !== "jugando" || E.tick === ult) return; ult = E.tick; if (!plan.length) plan = busca(E); const c = plan.shift(); if (c >= 0) __g.pide(c, { isTrusted: true }); }; });
      for (let i = 0; i < 300; i++) { await s.ev(() => { robot(); __R.pasa(33); }); } }, cuadro: s => s.ev(() => robot()) }
};
