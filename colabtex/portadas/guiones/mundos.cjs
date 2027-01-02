/* Los juegos con mundo propio: FILO, Trastienda, Mascotas, Pro Kingdoms,
   Pokelike y PRO HERO, jugados por su robot o por uno hecho aquí. */
const fs = require("fs"), path = require("path"), RAIZ = path.join(__dirname, "../../..");
const QUITA = ".i18n-flota,.club-volumen,[data-volumen]{display:none!important}";

/* PRO HERO sin Firebase: una canción de mentira (el reloj la manda, no se oye). */
const wav = seg => { const sr = 8000, n = sr * seg, b = Buffer.alloc(44 + n * 2); b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40); return b; };
const RIFF = [0, 2, 1, 3, 4, 3, 1, 2, 0, 1, 3, 2, 4, 2, 3, 1];
const chart = seg => { const L = []; for (let i = 8; i < seg * 4; i++) { const t = i * 96, n = RIFF[i % 16]; if (i % 7 === 6) continue; L.push([t, `N ${n} ${i % 16 === 12 ? 90 : 0}`]); if (i % 8 === 0) L.push([t, `N ${(n + 2) % 5} 0`]); } for (let k = 1; k < seg / 8; k++) L.push([k * 16 * 96, "S 2 768"]); return `[Song]\n{\n  Name = "Prueba"\n  Resolution = 192\n}\n[SyncTrack]\n{\n  0 = TS 4\n  0 = B 120000\n}\n[Events]\n{\n}\n[ExpertSingle]\n{\n${L.sort((a, b) => a[0] - b[0]).map(([t, x]) => `  ${t} = ${x}`).join("\n")}\n}\n`; };
const CANCION = { id: "x", folder: "x", v: 1, chartFile: "notes.chart", audio: { song: "song.wav" }, length: 60000, meta: { name: "Prueba", artist: "", charter: "", genre: "", year: "", album: "" }, parts: { guitar: { expert: 1 } }, diffs: {}, instruments: {} };
const hero = rock => ({ url: "juegos/hero/index.html?fuente=servidor", vista: [960, 720], dur: 5, foto: 2, pasos: 1, css: QUITA,
  /* El escenario siempre en su mejor nivel: aquí no hay tarjeta de video y se bajaría solo. */
  sirve: { "/juegos/hero/rock-trabajador.js": t => t.replace(/escala:[\d.]+,fps:\d+,bloom:![01],sombra:\d+,publico:\d+/g, "escala:1.2,fps:30,bloom:!0,sombra:3,publico:160") },
  rutas: async p => { await p.route("**/api/library*", r => r.fulfill({ json: { songs: [CANCION], scanning: false, progress: 1 } })); await p.route("**/songs/x/notes.chart*", r => r.fulfill({ body: chart(60) })); await p.route("**/songs/x/song.wav*", r => r.fulfill({ body: wav(60), contentType: "audio/wav" })); },
  async prepara(s) { await s.p.waitForFunction(() => window.app); await s.espera(500); await s.ev(async ([e, rock]) => { if (rock) (await import("./js/sitio/rock.js")).rockSitio.admin = true; await app.playLocal(e, [{ type: "local", bot: true, part: "guitar", diff: "expert", profileId: "kb1", mode: "normal" }]); }, [CANCION, rock]); await s.espera(1500); await s.para(); await s.pasa(11600, 232);
    /* El rockero de cerca se carga recién en su primera toma: se le da tiempo. */
    if (rock) for (let i = 0; i < 14; i++) { await s.pasa(16, 1); await s.espera(700); } },
  /* El escenario se pinta aparte, a su ritmo: se lo espera en cada cuadro. */
  cuadro: s => rock ? s.espera(700) : 0 });

/* El primer choque de espadas con el ronin, según el motor: si cambia el nivel, la escena lo sigue. */
function choque() {
  const J = "../../../juegos/club/filo/", M = require(J + "motor.js"), N = require(J + "niveles/indice.js").find(n => n.id === "techos1"), e = M.crea(N, {}), r = require(J + "robot.js").crea(N);
  for (let i = 1; i < 120 * 90; i++) { M.paso(e, r.lee(e)); if (e.ev.some(v => v[0] === "cruza" && e.malos[v[1]].tipo === "ronin")) return i / 120 + .14; }
  throw new Error("el robot no chocó espadas en techos1");
}
module.exports = {
  heroclub: hero(false), hero: hero(true),

  /* Mundos Partidos: el choque de rayos sobre la feria partida, y el Crupier que lo gana. */
  duelo: { url: "juegos/duelo/index.html?prueba", lento: 1, vista: [960, 720], dur: 5, foto: 1.6, css: QUITA + ".md-tec,.md-pista,.md-choque,.md-rotulo,.md-centro,.md-pie{display:none!important}", guarda: { "duelo.op": { calidad: 2 } },
    async prepara(s) { await s.p.waitForSelector("html.md-listo", { timeout: 120000 }); await s.ev(() => { const D = Duelo, { B } = D.MOT; D.para = true; D.pelea("dos", ["crupier", "payaso"], [true, true], 1); D.avanza(200, 0, 0, false); D.est.f.forEach((f, i) => { f.ki = 300; f.x = i ? 3.6 : -3.6; }); D.avanza(50, B.KI, B.KI, false); D.avanza(1, B.PODER, B.PODER); D.avanza(75, 0, 0); window.q = 0; }); },
    cuadro: s => s.ev(() => { q++; const { B } = Duelo.MOT; Duelo.avanza(2, q % 3 ? 0 : B.GOLPE, q % 5 ? 0 : B.GOLPE); }) },

  filo: { url: "juegos/club/filo/index.html?nivel=techos1&c=media&dpr=1&inmune", lento: 1, vista: [960, 720], dur: 5, foto: 2, css: QUITA,
    async prepara(s) { await s.p.waitForFunction(() => window.__filo && __filo.estado === "portada", null, { timeout: 120000 }); await s.p.addScriptTag({ url: "/juegos/club/filo/robot.js" });
      await s.ev(n => { __filo.para = true; __filo.accion("juega"); const r = FiloRobot.crea(__filo.ctx.trazado); window.lee = e => r.lee(e); __filo.avanza(n, lee); }, Math.round((choque() - 2) * 120)); },
    cuadro: s => s.ev(() => __filo.avanza(4, lee)) },

  /* Las zonas nuevas de «Sin fin»: La Fundición, cruzando las planchas sobre el metal. */
  filozonas: { url: "juegos/club/filo/index.html?nivel=sinfin&desde=10000&arma=katana&semilla=21&c=media&dpr=1&inmune", lento: 1, vista: [960, 720], dur: 5, foto: 1, css: QUITA + ".fi-zona,.fi-gana,.fi-racha,.fi-vidas,.fi-lleva,.fi-poder,.fi-falta{display:none!important}", solo: 1,
    async prepara(s) { await s.p.waitForFunction(() => window.__filo && __filo.estado === "portada", null, { timeout: 120000 }); await s.p.addScriptTag({ url: "/juegos/club/filo/robot.js" });
      await s.ev(n => { __filo.para = true; __filo.accion("juega"); const r = FiloRobot.crea(__filo.est.trazado); window.lee = e => { if (e.ev.some(q => q[0] === "tramo" || q[0] === "revive")) r.ubica(e); return r.lee(e); }; __filo.avanza(n, lee); }, 290); },
    cuadro: s => s.ev(() => __filo.avanza(4, lee)) },

  /* El pasillo iluminado más despejado del mapa, con el Inquilino acercándose. */
  trastienda: { url: "juegos/trastienda/index.html?semilla=22&c=media&dpr=1", lento: 1, vista: [960, 720], dur: 5, foto: 2.5, css: QUITA + ".ts-meta,.ts-aviso,.ts-usa{display:none!important}",
    async prepara(s) { await s.p.waitForFunction(() => window.__trastienda && __trastienda.estado === "portada", null, { timeout: 120000 }); for (const f of ["mapa", "motor"]) await s.p.addScriptTag({ url: `/juegos/trastienda/motor/${f}.js` });
      await s.ev(() => { const T = __trastienda; T.para = true; T.ciego = true; T.accion("solo"); T.accion("adentro"); T.avanza(60, {}); const M = TrastiendaMapa, m = T.est.mapa, S = m.s; let mejor = [-1e9];
        for (let x = 2; x < M.LADO - 2; x += .6) for (let z = 2; z < M.LADO - 2; z += .6) { if (S[Math.floor(z / M.CEL) * M.N + Math.floor(x / M.CEL)] === 1) continue; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const l = M.rayo(S, x, z, dx, dz, 18); if (l < 9 || l > 16) continue; let ancho = 0; for (let k = 1; k < 8; k++) ancho += Math.min(1.6, M.rayo(S, x + dx * k, z + dz * k, dz, dx, 3), M.rayo(S, x + dx * k, z + dz * k, -dz, -dx, 3)); if (ancho < 6) continue; const luz = m.tubos.filter(u => { const a = (u.x - x) * dx + (u.z - z) * dz, b = Math.abs((u.x - x) * dz - (u.z - z) * dx); return a > .5 && a < 9 && b < 1.6; }).length; const v = luz * 3 + ancho * .4 - Math.abs(l - 12) * .3; if (v > mejor[0]) mejor = [v, x, z, dx, dz, l, luz]; } }
        const [, x, z, dx, dz] = mejor; window.MEJOR = mejor; T.ciego = false; T.ctx.muestraInq = true; T.est.jug[0].linterna = 1; let d = 7;
        window.anda = () => { const q = T.est.inq, k = 1 / 30; d -= k; q.x = q.xa = x + dx * d; q.z = q.za = z + dz * d; q.giro = Math.atan2(dx, dz); q.anda = 1; q.est = "ronda"; q.fuera = false; T.est.t += k; T.pinta(k); }; T.pon(x, z, Math.atan2(-dx, -dz), .02); T.sinNegro(); for (let i = 0; i < 6; i++) anda(); }); },
    cuadro: s => s.ev(() => anda()) },
  /* Los niveles de abajo: el Farolero se acerca por el túnel más largo. Solo sale ancha, en Novedades. */
  trastiendahondo: { url: "juegos/trastienda/index.html?semilla=7&nivel=2&c=baja&dpr=1", lento: 1, vista: [960, 720], dur: 5, foto: 3, css: QUITA + ".ts-meta,.ts-aviso,.ts-usa{display:none!important}",
    async prepara(s) { await s.p.waitForFunction(() => window.__trastienda && __trastienda.estado === "portada", null, { timeout: 120000 });
      await s.ev(() => { const T = __trastienda, M = T.M; T.para = true; T.ciego = true; T.accion("solo"); T.accion("adentro"); T.avanza(60, {}); const m = T.est.mapa; let b = [0];
        for (const q of m.salas) if (q.c >= 0) for (const g of [0, 1, 2, 3]) { const x = (q.c % M.N + .5) * M.CEL, z = ((q.c / M.N | 0) + .5) * M.CEL, a = g * Math.PI / 2, d = M.rayo(m.s, x, z, -Math.sin(a), -Math.cos(a), 26); if (d > b[0]) b = [d, x, z, a]; }
        const [, x, z, a] = b; T.ciego = false; T.est.jug[0].linterna = 0; T.vista.s.on = 0; T.est.dir.calma = 99; T.ctx.ajustes.movimiento = false; let d = 5.4;
        window.anda = () => { const q = T.est.inq, k = 1 / 30; d -= k * .75; q.x = q.xa = x - Math.sin(a) * d; q.z = q.za = z - Math.cos(a) * d; q.giro = a + Math.PI; q.v = q.anda = .75; q.est = "ronda"; q.fuera = false; q.t = 3; T.est.t += k; T.est.dir.tension = 0; Object.assign(T.ctx.cuerpo, { miedo: 0, F: 0 }); T.pinta(k); }; T.pon(x, z, a, .02); T.sinNegro(); for (let i = 0; i < 6; i++) anda(); }); },
    cuadro: s => s.ev(() => anda()) },

  /* El Animador viene entre los invitados de la fila y la cabeza se le infla de tanto mirarlo. */
  trastiendafiesta: { url: "juegos/trastienda/index.html?semilla=4242&nivel=5&c=baja&dpr=1", lento: 1, vista: [960, 720], dur: 5, foto: 3.6, css: QUITA + ".ts-meta,.ts-aviso,.ts-dice,.ts-usa{display:none!important}",
    async prepara(s) { await s.p.waitForFunction(() => window.__trastienda && __trastienda.estado === "portada", null, { timeout: 120000 });
      await s.ev(() => { const T = __trastienda, M = T.M; T.para = true; T.ciego = true; T.accion("solo"); T.accion("adentro"); T.avanza(60, {});
        const x = 44.35, z = 29.41, a = Math.PI / 2; T.ciego = false; T.est.jug[0].linterna = 0; T.vista.s.on = 0; T.est.dir.calma = 99; T.ctx.ajustes.movimiento = false; let d = 2.95, ve = .25;
        window.anda = () => { const q = T.est.inq, k = 1 / 30; d -= k * .14; ve = Math.min(.96, ve + k * .16); q.x = q.xa = x - Math.sin(a) * d; q.z = q.za = z - Math.cos(a) * d; q.giro = a + Math.PI; q.v = q.anda = .22; q.ve = ve; q.est = "acecha"; q.fuera = false; q.t = 3; T.est.t += k; T.est.fila.inv.forEach((g, i) => { const l = (i % 2 ? 1 : -1) * (.62 + (i >> 1) * .92), h = d + .75 + (i >> 1) * .3; Object.assign(g, { vivo: 1, sale: 0, x: x - Math.sin(a) * h + Math.cos(a) * l, z: z - Math.cos(a) * h - Math.sin(a) * l, giro: a + Math.PI, v: .3 }); }); T.est.dir.tension = 0; Object.assign(T.ctx.cuerpo, { miedo: 0, F: 0 }); T.pinta(k); }; T.pon(x, z, a, .2); T.sinNegro(); for (let i = 0; i < 6; i++) anda(); }); },
    cuadro: s => s.ev(() => anda()) },
  trastiendaurgencias: { url: "juegos/trastienda/index.html?semilla=9&nivel=6&c=baja&dpr=1", lento: 1, vista: [960, 720], dur: 5, foto: 3.4, css: QUITA + ".ts-meta,.ts-aviso,.ts-dice,.ts-usa,.ts-pila{display:none!important}",
    async prepara(s) { await s.p.waitForFunction(() => window.__trastienda && __trastienda.estado === "portada", null, { timeout: 120000 });
      await s.ev(() => { const T = __trastienda; T.para = true; T.ciego = true; T.accion("solo"); T.accion("adentro"); T.avanza(60, {}); T.ciego = false;
        const m = T.est.mapa; let i0 = 0, n0 = 0; for (let i = 0; i < m.dirs.length; i++) { let n = 0; while (m.dirs[i + n] === m.dirs[i]) n++; if (n > n0) { n0 = n; i0 = i; } }
        const D = [[1, 0], [0, 1], [-1, 0], [0, -1]][m.dirs[i0]], a = m.ruta[i0], q = T.est.inq, e = T.est; let u = 4, d = 4.9, t = 0; e.hos.alarma = .01; e.hos.hito = 1; e.jug[0].linterna = 1; T.vista.s.on = 1; T.ctx.ajustes.movimiento = false;
        window.anda = () => { const k = 1 / 30; t += k; u += k * 1.5; d -= k * .4; const x = a.x + D[0] * u, z = a.z + D[1] * u; T.pon(x, z, Math.atan2(D[0], D[1]) + Math.sin(t * 2.5) * .02, .02 + Math.sin(t * 5) * .008);
          Object.assign(q, { fuera: false, est: "viene", x: x - D[0] * d, z: z - D[1] * d, giro: Math.atan2(-D[0], -D[1]), v: 2.05, anda: 2.05, ve: .9, t: 3 }); q.xa = q.x; q.za = q.z; e.t += k; e.dir.tension = 0; Object.assign(T.ctx.cuerpo, { miedo: 0, F: 0 }); T.pinta(k); };
        T.sinNegro(); for (let i = 0; i < 24; i++) anda(); }); },
    cuadro: s => s.ev(() => anda()) },
  trastiendacumbre: { url: "juegos/trastienda/index.html?semilla=4242&nivel=7&c=media&dpr=1", lento: 1, vista: [960, 720], dur: 5, foto: 3.4, css: QUITA + ".ts-meta,.ts-aviso,.ts-dice,.ts-usa,.ts-pila{display:none!important}",
    async prepara(s) { await s.p.waitForFunction(() => window.__trastienda && __trastienda.estado === "portada", null, { timeout: 120000 });
      await s.ev(() => { const T = __trastienda; T.para = true; T.ciego = true; T.accion("solo"); T.accion("adentro"); T.avanza(60, {}); T.ciego = false; T.ctx.ajustes.movimiento = false;
        const e = T.est, m = e.mapa, i = m.aves.findIndex(a => a.t === "canta"), a = e.nie.aves[i], u = a.u; let t = 0; e.jug[0].linterna = 0;
        /* Se sube hacia uno que canta; más atrás, en la huella, hay otro. */
        window.anda = () => { const k = 1 / 30; t += k; const p = m.ruta.en(u - .0225 + t * .0012, 0), x = p.x, z = p.z, g = Math.atan2(x - a.x, z - a.z); T.pon(x, z, g - .06 + Math.sin(t * 1.3) * .012, .24 + Math.sin(t * 2.6) * .006);
          e.t += k; e.nie.mt = 6; Object.assign(T.ctx.cuerpo, { miedo: 0, F: 0 }); T.pinta(k); };
        T.sinNegro(); for (let i = 0; i < 24; i++) anda(); }); },
    cuadro: s => s.ev(() => anda()) },

  mascotas: { pagina: `<!doctype html><html lang="es"><body style="margin:0"><iframe id="f" src="juegos/mascotas/index.html" style="border:0;width:100vw;height:100vh;display:block"></iframe><script>
    const C = (k, i) => "ma:u~" + k + i, ahora = 1795014000000, E = (n, e, w) => ({ v: 1, n, e, g: 40, s: { hunger: 92, happiness: 95, energy: 90, hygiene: 96 }, ls: Date.now(), w });
    const DECO = [["rug", 0], ["bed", 0], ["lamp", 0], ["sunflower", 0], ["ball", 0], ["house", 0], ["duck", 0], ["table", 0], ["crown", 0, "hat"], ["cape", 0, "outfit"]];
    const datos = { uid: "u", saldo: 1500, parada: false, falta: 0, mascotas: [["cat", "adult", "Michi"], ["chicken", "adult", "Pía"], ["cat", "baby", "Luna"]].map(([e, et, n], i) => ({ c: C(e, i), o: "u", k: e + i, at: ahora - i * 1e6, e, frozen: false, venta: "", estado: { ...E(n, et), ...(i ? {} : { w: { hat: "ob:crown", outfit: "ob:cape" }, d: [["rug", 0, .1, 0], ["house", -1.25, -.75, 1], ["bed", 1.2, -.6, 7], ["lamp", .75, -1.1, 0], ["sunflower", -.55, -1.15, 0], ["ball", -1, .65, 0], ["duck", 1.15, .6, 7]].map(([i, x, z, rot]) => ({ i: "ob:" + i, x, z, rot })) }) } })), objetos: DECO.map(([id, tint, kind]) => ({ c: "ob:" + id, kind: kind || "decor", id, tint: tint || 0, leg: false, venta: "" })), comida: 8, comidas: {}, piezas: { quedan: 0, hoy: 0 }, fondos: [], adopciones: 3, prefs: {} };
    addEventListener("message", ev => { const x = ev.data; if (!x || x.canal !== "mascotas-child") return; const m = y => f.contentWindow.postMessage({ canal: "mascotas-parent", ...y }, location.origin); if (x.tipo === "listo") { m({ tipo: "tema", tema: "claro" }); m({ tipo: "datos", datos }); } else if (x.tipo === "pide") m({ tipo: "resp", id: x.id, ok: true, dato: null }); });
    </script></body></html>`, vista: [960, 720], dur: 5, foto: 2, corte: async s => { const b = await s.p.frames()[1].locator(".stage-wrap").boundingBox(); return { sel: "#f", cubre: 1 } && [b.x + (b.width - (b.height - 8) * 4 / 3) / 2, b.y + 4, (b.height - 8) * 4 / 3, b.height - 8]; }, async prepara(s) { await s.espera(4000); const f = s.p.frames()[1]; await f.locator(".pet-card").first().click(); await f.addStyleTag({ content: ".rotate-hint,.stage-wrap button{display:none!important}" }); await s.espera(2500); await s.para(); await s.pasa(300, 3); } },

  prokingdoms: { url: "juegos/prokingdoms/index.html?dev&local&piloto=1&perfil=portada", vista: [1100, 825], dur: 5, foto: 2, pasos: 1, css: QUITA + "#hud{display:none!important}",
    async prepara(s) { const listo = () => s.p.waitForFunction(() => window.PK && PK.Game && PK.Game.state && !document.getElementById("loading"), null, { timeout: 60000 });
      await listo(); await s.espera(1500);
      /* «Mareas Profundas»: el mismo reino, en su isla del Archipiélago. */
      if (s.g.mar) { await s.ev(() => { PK.Game.state.flags.galeonDev = true; window.__tierra = 1; PK.Mar.viajar("mar"); }); await s.p.waitForFunction(() => !window.__tierra, null, { timeout: 30000 }); await listo(); await s.espera(2500); await s.p.addStyleTag({ content: s.g.css }); }
      await s.para();
      /* Diez minutos de juego del piloto, a saltos. */
      for (let k = 0; k < 15; k++) await s.ev(() => { for (let i = 0; i < 10; i++) { for (let j = 0; j < 40; j++) PK.Game.update(.1); __R.pasa(400); } });
      await s.ev(mar => { document.querySelectorAll(".modal-back").forEach(m => m.remove()); const tc = PK.Game.buildings.find(b => b.type === "tc" && b.owner === "p"); if (mar) PK.World.fog.fill(2); PK.Render.cam.z = mar ? 1.7 : 2; PK.Render.centerOn(tc.x + (mar ? 1 : 2), tc.y + (mar ? 6 : 2)); }, s.g.mar); await s.pasa(500, 5); } },

  pokelike: { url: "juegos/club/pokelike/index.html?debug=1", vista: [900, 760], dur: 6, foto: 2.5, gifs: 1, css: QUITA + "[class*=novedades],[id*=ovedades]{display:none!important}", asoma: { "pokelike/juego.js": "{M,opc,get run(){return run},set run(v){run=v},empiezaCombate,entrarNodo,cierraCapa}" }, corte: "#arena",
    async prepara(s) { await s.espera(800); await s.para(); await s.ev(() => { const { M, opc } = __g; opc.auto = true; opc.vel = 1; for (let q = 1; q < 60; q++) { const r = M.debugEmpezarEn(q, 6, 3), C = r.mapa.capas; for (let c = 2; c < C.length; c++) for (const n of C[c]) if (n.tipo === "salvaje" || n.tipo === "entrenador") for (const a of C[c - 1]) { r.pos = a.id; if (M.siguientes(r).includes(n.id)) { __g.run = r; __g.entrarNodo(n.id); return q + n.tipo; } } } }); await s.pasa(5200); } }
};
