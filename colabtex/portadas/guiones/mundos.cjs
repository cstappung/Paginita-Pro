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
  rutas: async p => { await p.route("**/api/library*", r => r.fulfill({ json: { songs: [CANCION], scanning: false, progress: 1 } })); await p.route("**/songs/x/notes.chart*", r => r.fulfill({ body: chart(60) })); await p.route("**/songs/x/song.wav*", r => r.fulfill({ body: wav(60), contentType: "audio/wav" })); },
  async prepara(s) { await s.p.waitForFunction(() => window.app); await s.espera(500); await s.ev(async ([e, rock]) => { if (rock) (await import("./js/sitio/rock.js")).rockSitio.admin = true; await app.playLocal(e, [{ type: "local", bot: true, part: "guitar", diff: "expert", profileId: "kb1", mode: "normal" }]); }, [CANCION, rock]); await s.espera(1500); await s.para(); await s.pasa(9000, 180); } });

module.exports = {
  heroclub: hero(false), hero: hero(true),

  filo: { url: "juegos/club/filo/index.html?nivel=techos1&c=media&dpr=1&inmune", lento: 1, vista: [960, 720], dur: 5, foto: 2, css: QUITA,
    async prepara(s) { await s.p.waitForFunction(() => window.__filo && __filo.estado === "portada", null, { timeout: 120000 }); await s.p.addScriptTag({ url: "/juegos/club/filo/robot.js" });
      await s.ev(() => { __filo.para = true; __filo.accion("juega"); const r = FiloRobot.crea(__filo.ctx.trazado); window.lee = e => r.lee(e); __filo.avanza(120 * 4, lee); }); },
    cuadro: s => s.ev(() => __filo.avanza(4, lee)) },

  trastienda: { url: "juegos/trastienda/index.html?semilla=22&c=media&dpr=1", lento: 1, vista: [960, 720], dur: 5, foto: 2, css: QUITA + ".ts-meta,.ts-aviso{display:none!important}",
    async prepara(s) {
      const entra = async () => { await s.p.waitForFunction(() => window.__trastienda && __trastienda.estado === "portada", null, { timeout: 120000 }); for (const f of ["mapa", "motor", "robot"]) await s.p.addScriptTag({ url: `/juegos/trastienda/motor/${f}.js` });
        await s.ev(() => { const T = __trastienda; T.para = true; T.accion("solo"); T.accion("adentro"); const r = TrastiendaRobot(T.est, 0, 0); window.anda = n => { if (T.estado === "pausa") T.accion("sigue"); T.avanza(n, () => r()); }; T.ciego = true; }); };
      /* Primero a ciegas, para saber cuándo se ve al Inquilino de frente; después, otra vez hasta ahí. */
      await entra(); const [ini, dura] = await s.ev(() => { const T = __trastienda, M = TrastiendaMapa; let mejor = [600, 0], n0 = 0, c = 0; for (let i = 0; i < 60 * 170 / 2 && T.estado !== "fin"; i++) { anda(2); const e = T.est, j = e.jug[0], q = e.inq, dx = q.x - j.x, dz = q.z - j.z, d = Math.hypot(dx, dz), cs = (-Math.sin(j.giro) * dx - Math.cos(j.giro) * dz) / d; if (!q.fuera && d > 1.6 && d < 8 && cs > .85 && !j.caido && M.ve(e.mapa.s, j.x, j.z, q.x, q.z)) { if (!c) n0 = i; c++; if (c > mejor[1]) mejor = [n0, c]; } else c = 0; } return mejor; });
      console.log("  se ve en", ini / 30, "s, por", dura / 30); await s.p.reload(); await entra(); await s.ev(n => { for (let i = 0; i < n; i++) anda(2); __trastienda.ciego = false; __trastienda.sinNegro(); }, Math.max(0, ini - 60)); },
    cuadro: s => s.ev(() => anda(2)) },

  mascotas: { pagina: `<!doctype html><html lang="es"><body style="margin:0"><iframe id="f" src="juegos/mascotas/index.html" style="border:0;width:100vw;height:100vh;display:block"></iframe><script>
    const C = (k, i) => "ma:u~" + k + i, ahora = 1795014000000, E = (n, e, w) => ({ v: 1, n, e, g: 40, s: { hunger: 92, happiness: 95, energy: 90, hygiene: 96 }, ls: Date.now(), w });
    const DECO = [["rug", 0], ["bed", 0], ["lamp", 0], ["sunflower", 0], ["ball", 0], ["house", 0], ["duck", 0], ["table", 0], ["crown", 0, "hat"], ["cape", 0, "outfit"]];
    const datos = { uid: "u", saldo: 1500, parada: false, falta: 0, mascotas: [["cat", "adult", "Michi"], ["chicken", "adult", "Pía"], ["cat", "baby", "Luna"]].map(([e, et, n], i) => ({ c: C(e, i), o: "u", k: e + i, at: ahora - i * 1e6, e, frozen: false, venta: "", estado: { ...E(n, et), ...(i ? {} : { w: { hat: "ob:crown", outfit: "ob:cape" }, d: [["rug", 0, .1, 0], ["house", -1.25, -.75, 1], ["bed", 1.2, -.6, 7], ["lamp", .75, -1.1, 0], ["sunflower", -.55, -1.15, 0], ["ball", -1, .65, 0], ["duck", 1.15, .6, 7]].map(([i, x, z, rot]) => ({ i: "ob:" + i, x, z, rot })) }) } })), objetos: DECO.map(([id, tint, kind]) => ({ c: "ob:" + id, kind: kind || "decor", id, tint: tint || 0, leg: false, venta: "" })), comida: 8, comidas: {}, piezas: { quedan: 0, hoy: 0 }, fondos: [], adopciones: 3, prefs: {} };
    addEventListener("message", ev => { const x = ev.data; if (!x || x.canal !== "mascotas-child") return; const m = y => f.contentWindow.postMessage({ canal: "mascotas-parent", ...y }, location.origin); if (x.tipo === "listo") { m({ tipo: "tema", tema: "claro" }); m({ tipo: "datos", datos }); } else if (x.tipo === "pide") m({ tipo: "resp", id: x.id, ok: true, dato: null }); });
    </script></body></html>`, vista: [960, 720], dur: 5, foto: 2, corte: async s => { const b = await s.p.frames()[1].locator(".stage-wrap").boundingBox(); return { sel: "#f", cubre: 1 } && [b.x + (b.width - (b.height - 8) * 4 / 3) / 2, b.y + 4, (b.height - 8) * 4 / 3, b.height - 8]; }, async prepara(s) { await s.espera(4000); const f = s.p.frames()[1]; await f.locator(".pet-card").first().click(); await f.addStyleTag({ content: ".rotate-hint{display:none!important}" }); await s.espera(2500); await s.para(); await s.pasa(300, 3); } },

  prokingdoms: { url: "juegos/prokingdoms/index.html?dev&local&piloto=1&perfil=portada", vista: [1100, 825], dur: 5, foto: 2, pasos: 1, css: QUITA + "#hud{display:none!important}",
    async prepara(s) { await s.p.waitForFunction(() => window.PK && PK.Game && PK.Game.state && !document.getElementById("loading"), null, { timeout: 60000 }); await s.espera(1500); await s.para(); const t0 = Date.now();
      /* Diez minutos de juego del piloto, a saltos. */
      for (let k = 0; k < 15; k++) await s.ev(() => { for (let i = 0; i < 10; i++) { for (let j = 0; j < 40; j++) PK.Game.update(.1); __R.pasa(400); } }); console.log(await s.ev(() => JSON.stringify([PK.Game.state.era, PK.Game.buildings.length, pkPiloto.log.slice(-4)])), Date.now() - t0);
      await s.ev(() => { document.querySelectorAll(".modal-back").forEach(m => m.remove()); const tc = PK.Game.buildings.find(b => b.type === "tc" && b.owner === "p"); PK.Render.cam.z = 2; PK.Render.centerOn(tc.x + 2, tc.y + 2); }); await s.pasa(500, 5); } },

  pokelike: { url: "juegos/club/pokelike/index.html?debug=1", vista: [900, 760], dur: 6, foto: 2.5, gifs: 1, css: QUITA + "[class*=novedades],[id*=ovedades]{display:none!important}", asoma: { "pokelike/juego.js": "{M,opc,get run(){return run},set run(v){run=v},empiezaCombate,entrarNodo,cierraCapa}" }, corte: "#arena",
    async prepara(s) { await s.espera(800); await s.para(); console.log(await s.ev(() => { const { M, opc } = __g; opc.auto = true; opc.vel = 1; for (let q = 1; q < 60; q++) { const r = M.debugEmpezarEn(q, 6, 3), C = r.mapa.capas; for (let c = 2; c < C.length; c++) for (const n of C[c]) if (n.tipo === "salvaje" || n.tipo === "entrenador") for (const a of C[c - 1]) { r.pos = a.id; if (M.siguientes(r).includes(n.id)) { __g.run = r; __g.entrarNodo(n.id); return q + n.tipo; } } } })); await s.pasa(5200); } }
};
