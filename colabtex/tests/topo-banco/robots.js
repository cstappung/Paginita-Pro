/* Robots con cabeza para jugar El Topo solo (?juego=1): caminan a sus tareas,
   el topo robot caza cuando nadie mira y sabotea, los demás reportan, hablan y
   votan según a quién vieron cerca. No es parte del juego: vive en el banco. */
import { TP_MAPA, TP_TILE, TP_VEL, mueveTp, seVeTp, pxTp, salidaTp, salaEnTp } from "../../src/juegos/topo-mapa.js";
import { guiaTp } from "../../src/juegos/topo-guia.js";
import { misTareasTp, llaveTp, rolTp, porTp, antesTp, TP_T } from "../../src/juegos/motor.js";

const az = (a, b) => a + Math.random() * (b - a), uno = L => L[Math.floor(Math.random() * L.length)];
const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), VISTA = 7 * TP_TILE;
const SALA = q => (TP_MAPA.salas[salaEnTp(q.x, q.y)] || {}).n || "un pasillo";

export function crearRobots(H, YO, mete) {
  const B = {}; let tramo = -1, etapa = "", ultMuerte = 0, reporte = 0, chatT = [], votoT = {};
  const P = () => window.POS || (window.POS = {});
  const nombre = u => (H.est.jugadores.find(j => j.uid === u) || {}).nombre;
  const vivos = () => H.est.jugadores.map(j => j.uid).filter(u => H.est.vivos[u] && !H.est.fuera[u]);
  const donde = u => (u === YO ? window.__yo : P()[u]);
  function coloca() {
    const js = H.est.jugadores; tramo = H.est.tramo.n; ultMuerte = Date.now();
    js.forEach((j, i) => {
      if (j.uid === YO) return;
      const s = salidaTp(i, js.length), b = B[j.uid] || (B[j.uid] = { hechas: 0, sospecha: {} });
      if (!b.tareas) { const S = H.sec[j.uid]; b.rol = rolTp(H.est, j.uid, S); b.tareas = misTareasTp(llaveTp(S.sem, S.sal), H.est.T, TP_MAPA.estaciones); b.cola = b.tareas.slice().sort(() => Math.random() - 0.5); }
      b.meta = null; b.quieto = az(0.3, 2); b.vio = {};
      P()[j.uid] = { x: s.x, y: s.y, d: 1, dr: "s", m: 0, g: H.est.vivos[j.uid] ? 0 : 1, tn: 0, a: "quieto" };
    });
  }
  function piensa(u, b, q, dt) {
    const T = Date.now(), est = H.est, yaCae = !est.vivos[u];
    if (b.quieto > 0) { b.quieto -= dt; q.m = 0; if (b.quieto <= 0 && b.usa != null) { b.usa = null; if (b.rol !== "topo") b.hechas++; } if (b.gesto && T > b.gesto) { b.gesto = 0; q.a = "quieto"; } if (b.usa == null && !b.gesto) q.a = yaCae ? "fantasma" : "quieto"; return; }
    /* ¿Hay algo que arreglar? */
    const S = est.sabotaje;
    if (S && b.rol !== "topo" && !yaCae && b.arregla !== S.desde && Math.random() < (S.tipo === "gen" ? 0.2 : 0.02)) { b.arregla = S.desde; const L = S.tipo === "gen" ? TP_MAPA.paneles.map((p, i) => ({ ...p, r: { s: "gen", p: i } })) : S.tipo === "luces" ? [{ ...TP_MAPA.luces, r: { s: "luces" } }] : S.tipo === "radio" ? [{ x: 6, y: 7, r: { s: "radio" } }] : []; const m = L.length && (S.tipo === "gen" ? L[S.paneles[0] ? 1 : S.paneles[1] ? 0 : u.charCodeAt(0) % 2] : L[0]); if (m) b.meta = { ...pxTp(m), repara: m.r }; }
    if (!b.meta) {
      let i = b.cola.find(k => { const a = antesTp(k, TP_MAPA.estaciones); return a < 0 || !b.cola.includes(a); });
      if (i == null) i = Math.floor(Math.random() * TP_MAPA.estaciones.length);
      b.meta = { ...pxTp(TP_MAPA.estaciones[i]), i };
    }
    if ((b.rumboT || 0) < T) { b.rumboT = T + 220; b.rumbo = guiaTp(q.x, q.y, [b.meta], null, 2)[0]; }
    const g = b.rumbo;
    if (!g || g.d <= 1) {
      q.m = 0; q.dr = b.meta.y < q.y ? "n" : "s"; q.a = "usa"; b.quieto = az(4, 8);
      if (b.meta.repara) { const r = b.meta.repara; b.usa = null; b.quieto = 2.6; setTimeout(() => { if (H.est.sabotaje && H.est.vivos[u]) mete({ t: "repara", uid: u, ...r }); }, 2500); }
      else { b.cola = b.cola.filter(k => k !== b.meta.i); b.usa = b.meta.i; }
      b.meta = null; return;
    }
    const a = Math.atan2(g.hy - q.y, g.hx - q.x) + (b.desvia || 0), v = TP_VEL * 0.82 * dt, n = mueveTp(q.x, q.y, Math.cos(a) * v, Math.sin(a) * v, yaCae, null);
    if (Math.hypot(n.x - q.x, n.y - q.y) < v * 0.25) b.desvia = az(-1.6, 1.6); else if (Math.random() < 0.06) b.desvia = 0;
    q.dr = Math.abs(Math.cos(a)) > 0.72 ? (Math.cos(a) < 0 ? "o" : "e") : Math.sin(a) < 0 ? "n" : "s"; q.d = Math.cos(a) < 0 ? -1 : 1; q.x = n.x; q.y = n.y; q.m = 1; q.a = yaCae ? "fantasma" : "camina";
    if (!yaCae && Math.random() < 0.0012) { b.quieto = 1.4; b.gesto = T + 1400; q.a = uno(["saluda", "baila"]); q.m = 0; }
  }
  function caza(u, b, q) {
    const T = Date.now(), est = H.est, V = vivos().filter(x => x !== u);
    if (T - ultMuerte < TP_T.enfria + 6000 || b.quieto > 0 && b.usa == null) return;
    const presa = V.map(x => [x, donde(x)]).filter(([, o]) => o && lejos(o, q) < 46 && !o.tn).map(x => x[0])[0];
    if (!presa) { const c = V.map(x => [x, donde(x)]).filter(([, o]) => o && lejos(o, q) < VISTA && seVeTp(q.x, q.y, o.x, o.y, VISTA)); if (c.length === 1 && !b.usa) b.meta = { x: c[0][1].x, y: c[0][1].y, i: -1 };
      else if (T > (b.cazaT || 0)) { b.cazaT = T + 5000; const o = donde(uno(V)); if (o && b.usa == null) b.meta = { x: o.x, y: o.y, i: -1 }; }
      return; }
    /* Con testigos espera; con uno solo, a veces se arriesga. */
    const ven = V.filter(x => x !== presa && donde(x) && seVeTp(q.x, q.y, donde(x).x, donde(x).y, VISTA)).length;
    if (ven > 1 || (ven && Math.random() < 0.985)) return;
    ultMuerte = T; const o = donde(presa); q.x = o.x; q.y = o.y; q.a = "ataca"; b.quieto = 0.9; b.gesto = T + 850; b.usa = null; b.meta = null;
    if (presa === YO) window.MALLA.alDatos(u, { y: "mata", n: "r" + T.toString(36), px: Math.round(q.x), py: Math.round(q.y), tr: est.tramo.n });
    else cae(presa, u);
  }
  function cae(u, por) {
    const S = H.sec[u], q = donde(u); if (!H.est.vivos[u]) return;
    mete({ t: "muere", uid: u, x: Math.round(q.x), y: Math.round(q.y), por: porTp(llaveTp(S.sem, S.sal), H.est.idx[por]) });
    q.g = 1; q.a = "fantasma"; const b = B[u]; if (b) { b.usa = null; b.quieto = 1.5; b.meta = null; }
  }
  /* Si el topo eres tú: tu ataque llega por aquí. */
  window.ALENVIAR = (d, a) => { if (d && d.y === "mata" && a) for (const u of a) if (u !== YO) { if (B[u] && B[u].rol === "topo") window.MALLA.alDatos(u, { y: "nocae", n: d.n }); else setTimeout(() => cae(u, YO), 260); } };
  function mira() {
    const est = H.est, T = Date.now();
    for (const u of vivos()) {
      if (u === YO) continue; const q = P()[u], b = B[u]; if (!q || !b) continue;
      for (const v of vivos()) if (v !== u && donde(v) && !donde(v).tn && seVeTp(q.x, q.y, donde(v).x, donde(v).y, VISTA)) b.vio[v] = { t: T, s: SALA(donde(v)) };
      if (b.rol === "topo" && Math.random() < 0.995) continue;
      const c = est.cuerpos.find(k => seVeTp(q.x, q.y, k.x, k.y, 5.5 * TP_TILE));
      if (c && !reporte) { reporte = T; b.quieto = 0.9; b.usa = null; b.gesto = T + 800; q.a = "boton"; b.encontro = SALA(c); setTimeout(() => { if (H.est.etapa === "juego" && H.est.vivos[u]) mete({ t: "reunion", uid: u, cuerpo: c.uid }); reporte = 0; }, 800); }
    }
  }
  function empiezaReunion() {
    const R = H.est.reunion, T = Date.now(), V = vivos().filter(u => u !== YO); chatT = []; votoT = {};
    let t = 2600;
    const di = (u, txt) => { chatT.push([T + t, u, txt]); t += az(900, 1900); };
    if (R.cuerpo && R.uid !== YO) di(R.uid, "Lo encontré en " + (B[R.uid].encontro || "un pasillo"));
    for (const u of V.slice().sort(() => Math.random() - 0.5).slice(0, 5)) {
      const b = B[u], v = Object.keys(b.vio).filter(x => H.est.vivos[x]).sort((x, y) => b.vio[y].t - b.vio[x].t)[0];
      if (b.rol === "topo") di(u, uno(["Yo estaba haciendo mis tareas", "¿Alguien vio a " + (nombre(uno(vivos().filter(x => x !== u))) || "alguien") + "?", "Sospechoso todo esto…"]));
      else if (v && Math.random() < 0.75) di(u, (v === YO ? "A ti te vi" : "Vi a " + nombre(v)) + " en " + b.vio[v].s); else di(u, uno(["Yo no vi nada", "Estaba solo, qué miedo", "Yo digo saltar", "¿Quién no ha hablado?"]));
    }
    for (const u of V) votoT[u] = R.charla + az(1500, 12000);
  }
  function reunion() {
    const T = Date.now(), R = H.est.reunion;
    while (chatT.length && chatT[0][0] < T) { const [, u, x] = chatT.shift(); if (H.est.vivos[u]) window.H_CHAT && window.H_CHAT(u, nombre(u), x); }
    for (const u in votoT) if (votoT[u] < T && R.votos[u] === undefined && H.est.vivos[u]) {
      const b = B[u], V = vivos().filter(x => x !== u), topo = V.find(x => (x === YO ? H.rolYo : B[x].rol) === "topo"), vistos = V.filter(x => b.vio[x]);
      const a = b.rol === "topo" ? (Math.random() < 0.3 ? "" : uno(V)) : Math.random() < 0.34 ? "" : Math.random() < 0.42 && topo ? topo : uno(vistos.length ? vistos : V); delete votoT[u]; mete({ t: "vota", uid: u, a });
    }
  }
  let ant = performance.now();
  setInterval(async () => {
    const t = performance.now(), dt = Math.min(0.1, (t - ant) / 1000); ant = t; const est = H.est;
    if (!est || est.fase !== "jugando" || !est.tramo) return;
    if (H.rolYo == null) H.rolYo = rolTp(est, YO, H.sec[YO]);
    if (est.tramo.n !== tramo) coloca();
    if (est.etapa !== etapa) { etapa = est.etapa; if (etapa === "reunion") empiezaReunion(); if (etapa === "expulsion") { const V = est.votaciones[est.votaciones.length - 1], u = V && V.expulsado; if (u && u !== YO) setTimeout(() => mete({ t: "s", uid: u, ...H.sec[u] }), 300); } }
    if (etapa === "reunion") { reunion(); return; }
    if (etapa !== "juego" || Date.now() - est.tramo.desde < 1200) return;
    for (const u in B) { const b = B[u], q = P()[u]; if (!q) continue; piensa(u, b, q, dt); if (b.rol === "topo" && est.vivos[u]) { caza(u, b, q); if (!est.sabotaje && !window.SAB && Math.random() < 0.0009) { window.SAB = uno(["luces", "gen", "radio"]); setTimeout(() => { window.SAB = ""; }, 7000); } } }
    if (Math.random() < 0.3) mira();
  }, 33);
  return { hechas: u => (B[u] ? B[u].hechas : 0) };
}
