/* Juegos de sala de a dos o de a varios: tablero, mesa y fiesta. */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process"), ROB = require("../robots.cjs");
const SALA = { sala: 1, vista: [900, 900] };
/* La Ópera de París, 1858: las últimas jugadas hasta el mate. */
const OPERA = "e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8".split(" ");
/* Equipos con sprites animados de los dos lados. */
const EQ = L => L.map(x => { const [n, h, ...m] = x.split("|"); return `${n} @ Leftovers\nAbility: ${h}\nEVs: 252 HP / 252 SpA / 4 SpD\n${m.map(a => "- " + a).join("\n")}`; }).join("\n\n");
module.exports = {
  ajedrez: { ...SALA, dur: 7, foto: 2, corte: async s => { const b = await s.p.locator('#ajSvg').boundingBox(); return [b.x, b.y + b.height / 4, b.width, b.height * .75]; },
    async prepara(s) { await s.ev(L => { S.crea("ajedrez", 2, { reloj: 0 }); window.robot = () => { const m = L.shift(); if (!m) return; S.mete(S.est().turno, { t: "m", de: m.slice(0, 2), a: m.slice(2, 4), ...(m === "e1c1" ? {} : {}) }); if (window.lista) S.pinta(); }; for (let i = 0; i < 26; i++) robot(); window.lista = 1; S.monta(); }, OPERA); await s.espera(400); await s.para(); await s.pasa(1500); },
    cuadro: (s, t, i) => i % 28 === 10 ? s.ev(() => robot()) : 0 },

  orbita: { ...SALA, dur: 7, foto: 3, corte: { sel: '.jg-orb-lienzo canvas', cubre: 1 },
    async prepara(s) { await s.ev(() => { S.crea("orbita", 2, { semilla: 123 }); const L = [[2.5, 2.2], [-2.4, 2], [3, 1.4], [-2, 2.8], [2.2, 2.6], [-2.8, 1.8]]; window.robot = () => { const [x, y] = L.shift(); S.mete(S.est().turno, { t: "lanza", vx: Math.round(x * 100), vy: Math.round(y * 100) }); if (window.lista) S.pinta(); }; for (let i = 0; i < 3; i++) robot(); window.lista = 1; S.monta(); }); await s.espera(400); await s.para(); await s.pasa(6000); },
    cuadro: (s, t, i) => i === 8 ? s.ev(() => robot()) : 0 },

  pool: { ...SALA, vista: [1200, 900], dur: 7, foto: 1.5, corte: { sel: '#plCv', cubre: 1, dx: 90 },
    async prepara(s) { const m = ROB.de("pool.test.cjs", "sala,jugar,azar:typeof azar==='function'?azar:null"), p = m.sala(7, 2); let x = 5; m.jugar(p, () => (x = x * 16807 % 2147483647) / 2147483647, 5);
      await s.ev(p => { S.pon({ p, uid: "u0" }, 3); S.monta(); }, JSON.parse(JSON.stringify(p))); await s.espera(600); await s.para(); await s.pasa(9000); },
    cuadro: (s, t, i) => i === 8 ? s.ev(() => S.sigue()) : 0 },

  /* Un partido de robots hasta un gol de u0: se graba el tiro que termina en la red. */
  tapitas: { ...SALA, vista: [1000, 760], dur: 6, foto: 1.2, corte: { sel: '.tp-escena canvas', cubre: 1, dx: 90 },
    async prepara(s) { const m = ROB.de("tapitas.test.cjs", "sala,jugar,lista,reducir,rng"); let p, n; for (let k = 2; k < 60; k += 2) { p = m.sala(k); p.turno = 0; m.lista(p, 1000, [0, 1], [0, 2]); const e = m.jugar(p, m.rng(k * 13), ["dificil", "normal"], 30), h = e.hist.find(h => h.b === 0 && !h.contra && h.tiro > 4); if (h) { n = h.tiro + 1; break; } }
      await s.ev(([p, n]) => { S.pon({ p, uid: "u0" }, n); S.monta(); }, [JSON.parse(JSON.stringify(p)), n]); await s.espera(600); await s.para(); await s.pasa(9000); },
    cuadro: (s, t, i) => i === 8 ? s.ev(() => S.sigue()) : 0 },

  escondite: { ...SALA, vista: [1100, 1100], dur: 6, foto: 2, corte: { sel: '#escCanvas', cubre: 1 },
    async prepara(s) { await s.ev(() => { S.crea("escondite", 2, { semilla: 9 }); S.mete("u0", { t: "c", h: "a" }); S.mete("u1", { t: "c", h: "b" }); S.mete("u0", { t: "r", x: .3, y: .6, traje: 3 }); S.mete("u1", { t: "r", x: .62, y: .66, traje: 5 }); S.monta(); }); await s.espera(800); await s.para(); await s.pasa(3000); } },

  cartas: { ...SALA, vista: [800, 900], dur: 6, foto: 3.4, corte: async s => { const b = await s.p.locator(".jg-mesa").boundingBox(); return [b.x, b.y + b.height - b.width * .75, b.width, b.width * .75]; },
    async prepara(s) { await s.ev(async () => { const M = S.motor; S.crea("cartas", 2, { semilla: 5 }); let vez = -1; const juega = async (a, b) => { const n = ++vez; const e = S.est(), r = e.ronda, C = [a, b]; for (let i = 0; i < 2; i++) { const c = C[i]; S.mete("u" + i, { t: "c", h: await M.compromiso([n, c.e, c.c, c.v], "s" + i) }); } if (window.lista) S.pinta(); window.muestra = () => { for (let i = 0; i < 2; i++) { const c = C[i]; S.mete("u" + i, { t: "r", i: n, sal: "s" + i, e: c.e, c: c.c, v: c.v }); } if (window.lista) S.pinta(); }; };
        const c = (e, c, v) => ({ e, c, v }), E = M.ELEMENTOS ? Object.keys(M.ELEMENTOS) : ["fuego", "agua", "nieve"], K = ["rojo", "azul", "verde"]; await juega(c(E[0], K[0], 5), c(E[2], K[1], 4)); muestra(); await juega(c(E[1], K[2], 7), c(E[1], K[1], 3)); muestra(); window.otra = () => juega(c(E[2], K[1], 9), c(E[1], K[0], 6)); window.lista = 1; S.monta(); }); await s.espera(400); await s.para(); await s.pasa(6000); },
    cuadro: (s, t, i) => i === 6 ? s.ev(() => otra()) : i === 40 ? s.ev(() => muestra()) : 0 },

  pokemon: { ...SALA, vista: [660, 1000], gifs: 1, dur: 7, foto: 2, corte: async s => { const b = await s.p.locator("#pkCampo").boundingBox(); return [b.x, b.y, b.width, b.width * .75]; },
    async prepara(s) { const m = ROB.de("pokemon.test.cjs", "juega,EQ1,EQ2,PM"); m.EQ1 = EQ(["Charizard|Blaze|Flamethrower|Air Slash|Dragon Pulse|Roost", "Lucario|Inner Focus|Close Combat|Meteor Mash|Extreme Speed|Bullet Punch", "Gengar|Cursed Body|Shadow Ball|Sludge Bomb|Focus Blast|Thunderbolt"]); m.EQ2 = EQ(["Venusaur|Overgrow|Giga Drain|Sludge Bomb|Earth Power|Synthesis", "Blastoise|Torrent|Hydro Pump|Ice Beam|Flash Cannon|Dark Pulse", "Dragonite|Multiscale|Dragon Claw|Extreme Speed|Earthquake|Fire Punch"]); let x = 7; const { p } = m.juega("gen9ou", [m.EQ1, m.EQ2], q => { const o = m.PM.opciones(q).filter(o => /^move/.test(o.c)), L = o.length ? o : m.PM.opciones(q); x = x * 16807 % 2147483647; return L[x % L.length].c; });
      await s.p.addScriptTag({ url: "/juegos-pokemon.js" }); await s.ev(p => { S.pon({ p, uid: "a", sec: { sem: 11, sal: "xa" } }, 8); S.monta(); }, JSON.parse(JSON.stringify(p))); await s.espera(1500); await s.para(); await s.pasa(9000); },
    cuadro: (s, t, i) => i % 100 === 6 ? s.ev(() => { for (let k = 0; k < 4; k++) S.sigue(); }) : 0 },

  basta: { ...SALA, vista: [900, 800], dur: 7, foto: 4, corte: [22, 76, 651, 488],
    async prepara(s) { await s.ev(() => { S.crea("basta", 5, { semilla: 4242, rondas: 3 }); S.mete("u0", { t: "arranca" }); S.mete("u0", { t: "empieza" }); S.monta(); }); await s.espera(300); await s.para(); await s.pasa(9000);
      /* Letra A: el robot las escribe de corrido. */
      await s.ev(() => { const R = ["Antonia", "Araya", "Alpaca", "Antofagasta", "Arándano", "Amarillo", "Anillo", "Ajiaco"], I = [...document.querySelectorAll(".jg-ba-campos input,.jg-ba-campos textarea")]; let k = 0; const T = R.flatMap((r, i) => [...r].map((_, n) => [i, r.slice(0, n + 1)])); window.robot = () => { const q = T[k++]; if (!q || !I[q[0]]) return; if (document.activeElement !== I[q[0]]) I[q[0]].focus(); I[q[0]].value = q[1]; I[q[0]].dispatchEvent(new Event("input", { bubbles: true })); }; for (let i = 0; i < 12; i++) robot(); }); },
    cuadro: (s, t, i) => i % 5 === 0 ? s.ev(() => robot()) : 0 },

  topo: { pagina: () => { const d = path.join(os.tmpdir(), "portadas-topo"); execFileSync("node", ["tests/topo-banco/arma.mjs", d], { cwd: path.join(__dirname, "../..") }); const h = fs.readFileSync(path.join(d, "index.html"), "utf8"); return h.replace("<script src=app.js></script>", () => "<script>" + fs.readFileSync(path.join(d, "app.js"), "utf8").replace(/<\/script/g, "<\\/script") + "</script>"); }, query: "&juego=1&s=5&n=7", vista: [1000, 860], dur: 6, foto: 2, css: ".jg-tp2-hud{display:none!important}", corte: { sel: ".jg-tp2-escena", cubre: 1 },
    async prepara(s) { await s.p.waitForFunction(() => window.H && H.est && H.est.etapa === "juego", null, { timeout: 40000 }); await s.espera(6500); await s.para(); },
    cuadro: (s, t, i) => i % 45 === 5 ? s.p.keyboard.down('sdwa'[(i / 45 | 0) % 4]) : i % 45 === 40 ? s.p.keyboard.up('sdwa'[(i / 45 | 0) % 4]) : 0 },

  clue: { url: "juegos/clue/index.html", vista: [1000, 750], dur: 6, foto: 2, corte: [14, 12, 568, 426], css: ".i18n-flota{display:none!important}",
    async prepara(s) { await s.espera(700); await s.ev(() => document.getElementById("in-jugar").click()); await s.espera(1200); await s.ev(() => { const p = document.querySelector(".pers:not(.tomado)"); if (p) p.click(); const c = document.querySelector('[data-act="confirma-pers"]'); if (c) c.click(); }); await s.espera(3500); await s.para(); await s.pasa(1500); },
    cuadro: (s, t, i) => i === 8 ? s.ev(() => document.querySelector('[data-act="tirar"]').click()) : i === 80 ? s.ev(() => { const d = [...document.querySelectorAll('[data-act="mover"]')]; const e = d.find(x => x.classList.contains("sala-d")) || d[0]; if (e) e.dispatchEvent(new MouseEvent("click", { bubbles: true })); }) : 0 }
};
