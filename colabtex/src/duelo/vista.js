/* Mundos Partidos: junta todo lo que se ve. Cada paso del motor deja sucesos;
   aquí se convierten en chispas, ondas, tinta, sacudones y sonido. */
import * as THREE from "three";
import { Personaje, AURAS, MASCARA, LUCES } from "./personajes.js";
import { Escena } from "./escena.js";
import { Aura } from "./aura.js";
import { Post } from "./post.js";
import { Efectos } from "./efectos.js";
import { Camara, toma } from "./camara.js";
import { Cosas } from "./cosas.js";
import { Estelas } from "./estelas.js";

const R = (a, b) => a + Math.random() * (b - a), suave = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const LUGAR = ["feria", "islas", "espacio"], PISO = { feria: ["#18a0b0", "#ffe6b8", "#a01030", "#5a0a20"], islas: ["#18a0b0", "#ffe6b8", "#9a4a7c", "#7a3070"], espacio: ["#3a3ac8", "#6ae0ff", "#2a1a8c", "#a04af0"] };
const TEC = { crupier: { rayo: ["#ffe23a", "#ff9a12"], tinte: "#ffb02a", tinta: "#ffb050" }, payaso: { rayo: ["#7af0ff", "#2a5cff"], tinte: "#e03ae8", tinta: "#8ae8ff" } };
const TEC2 = { crupier: { rayo: ["#fff6a0", "#ffb51a"], tinte: "#ffc83a", tinta: "#ffd91f" }, payaso: { rayo: ["#ffb03a", "#ff1e4a"], tinte: "#ff3040", tinta: "#ff5a4a" } };

export class Vista {
  constructor(lienzo, op = {}) {
    this.cal = op.calidad == null ? 2 : op.calidad; this.son = op.sonido || { toca() {} };
    const r = this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: "high-performance", alpha: false, stencil: false }); r.autoClear = false; r.setPixelRatio(1); r.info.autoReset = true;
    this.escena = new THREE.Scene(); this.cam = new Camara(); this.lugar = new Escena(this.escena, this.cal); this.aura = new Aura(r); this.escena.add(this.aura.quad); this.post = new Post(r, this.cal); this.fx = new Efectos(this.escena, this.cal); this.cosas = new Cosas(this.escena, this.fx); this.estelas = new Estelas(this.escena); this.luz = 0;
    this.per = {}; this.p = [null, null]; this.reloj = 0; this.fza = [0, 0]; this.an = [{}, {}]; this.grieta = 0; this.escala = 1; this.ray = [null, null]; this.menu = false;
  }
  suave(v) { this.post.suave = this.cam.suave = v; }
  quienes(ids) { ids.forEach((id, i) => { const k = id + i; if (!this.per[k]) { this.per[k] = new Personaje(id, i, { fantasmas: this.cal ? 4 : 2 }); this.escena.add(this.per[k].grupo); } }); for (const k in this.per) this.per[k].grupo.visible = false; this.p = ids.map((id, i) => this.per[id + i]); this.p.forEach((p, i) => { p.grupo.visible = true; p.act = null; p.forma = 0; p.muestra(true); this.aura.colores(i, AURAS[p.id][0]); }); this.fza = [0, 0]; this.an = [{}, {}]; }
  tam(w, h, dpr) { this.w = w; this.h = h; const m = this.cal > 1 ? 1.5 : this.cal ? 1.25 : 1; this.dpr = Math.min(dpr || 1, m); this.ajusta(); }
  ajusta() { const e = this.dpr * this.escala, w = Math.max(16, Math.round(this.w * e)), h = Math.max(16, Math.round(this.h * e)); if (w === this.W && h === this.H) return; this.W = w; this.H = h; this.r.setSize(w, h, false); this.post.tam(w, h); const a = this.cal > 1 ? 2.2 : 3; this.aura.tam(w / a, h / a); this.cam.c.aspect = w / h; this.cam.c.updateProjectionMatrix(); if (this.lugar.uh) this.lugar.uh.value = h / (2 * Math.tan(18 * Math.PI / 180)); for (const k in this.per) this.per[k].u.uAspecto.value = w / h; }
  /* Si el equipo no da, baja la resolución de a poco; si sobra, la sube. */
  ritmo(ms) { this.med = (this.med || 16) * .96 + ms * .04; this.cada = (this.cada || 0) + 1; if (this.cada < 90) return; this.cada = 0; if (this.med > 21 && this.escala > .5) { this.escala = Math.max(.5, this.escala - .12); this.ajusta(); } else if (this.med < 14.5 && this.escala < 1) { this.escala = Math.min(1, this.escala + .06); this.ajusta(); } }
  nuevaPelea(est) { this.quienes(est.f.map(f => f.id)); this.lugar.pon(LUGAR[0]); this.grieta = 0; this.lugar.up.uGrieta.value = 0; this.fx.limpia(); this.aura.limpia(); this.cam.ultima = null; }
  /* fogonazo que pinta a los dos desde donde cayó el golpe */
  fogon(x, y, fz, c) { if (fz < this.luz * .8) return; this.luz = fz; LUCES.uPunto.value.set(x, y, .9, fz); LUCES.uPuntoC.value.set(c); }
  col(i) { const q = this.est.f[i]; return AURAS[q.id][q.desp ? 1 : 0][0]; }
  tec(f) { return (f.desp ? TEC2 : TEC)[f.id]; }
  aPantalla(x, y, z = 0) { const v = new THREE.Vector3(x, y, z).project(this.cam.c); return new THREE.Vector2(v.x * .5 + .5, v.y * .5 + .5); }

  /* ---------- un suceso del motor ---------- */
  suceso(est, e) {
    const fx = this.fx, po = this.post, ca = this.cam, f = est.f, q = f[e.q], T = q ? this.tec(q) : null, cen = e.x != null ? this.aPantalla(e.x, e.y == null ? .5 : e.y) : null, piso = PISO[this.lugar.lugar], s = (n, o) => this.son.toca(n, o), lado = e.x != null ? Math.max(-1, Math.min(1, e.x / 12)) : 0;
    const centra = k => { if (cen) po.u.cen.value.copy(cen); po.u.radial.value = Math.max(po.u.radial.value, k); };
    const impacto = (n, c, seg) => po.impacto(n === 1 ? [[seg || .05, c, "#12051c", 1]] : n === 2 ? [[.05, "#fffdf4", "#08030c", 1], [.055, c, "#160622", 2]] : [[.055, "#fffdf4", "#08030c", 1], [.05, "#0a0410", c, 2], [.07, c, "#12051c", 3]], cen);
    if (this.especial(est, e, s, centra, impacto, lado)) return;
    switch (e.k) {
      case "tira": { const G = { g1: 0, g2: 0, g3: 1, barrida: 1 }[e.n]; s(G === 0 ? "aire" : "aireG", { lado: q.x / 12 }); break; }
      case "golpe": {
        const o = f[1 - e.q], A = AURAS[q.id][q.desp ? 1 : 0], fz = e.fza; this.p[1 - e.q].dest = e.multi ? .35 : .85; this.fogon(e.x, e.y, e.multi ? .5 : .6 + fz * .35, A[0]); const dir = Math.atan2(e.dy, e.dx || .01);
        if (e.multi) { fx.explota(e.x, e.y, 9, A[0], 7, { dir, abre: .9 }); fx.sello(0, e.x, e.y, .3, .7, .2, A[0], R(0, 6)); ca.sacude(.12); s("golpeC", { lado, tono: R(.9, 1.2) }); if (e.nom === "ki") fx.sello(1, e.x, e.y, .2, .7, .3, A[0]); break; }
        fx.sello(0, e.x, e.y, .4, fz > 1 ? 2.5 : 1.35, fz > 1 ? .34 : .24, A[0], R(0, 6)); fx.sello(1, e.x, e.y, .2, fz > 1 ? 2.7 : 1.1, fz > 1 ? .5 : .32, A[0]); if (fz > 1) fx.sello(4, e.x, e.y, .5, 3.4, .3, A[2], R(-.3, .3));
        fx.explota(e.x, e.y, fz > 1 ? 44 : 16, A[0], fz > 1 ? 17 : 9, { dir, abre: fz > 1 ? 1.1 : .9, tam: fz > 1 ? .13 : .09 }); fx.explota(e.x, e.y, fz > 1 ? 16 : 5, "#ffffff", 12, { tam: .07 });
        if (fz > 1) fx.estallidoRayos(e.x, e.y, fz > 2 ? 9 : 6, fz > 2 ? 4.2 : 2.6, fz > 2 ? "#ff2038" : A[1], true, .3, fz > 2 ? .2 : .13); else if (Math.random() < .5) fx.estallidoRayos(e.x, e.y, 3, 1.2, A[0], false, .18, .07);
        if (e.tipo === "lanza" || fz > 1) { fx.polvo(e.x, e.y, 3, 3, "#c8b0e0", .5); if (q.id === "crupier") fx.cartas(e.x, e.y, 7, 7); else fx.trozos(e.x, e.y, 0, 0, ["#fff"]); }
        ca.sacude(fz > 2 ? .85 : fz > 1 ? .6 : .28); ca.golpe(fz > 2 ? 1.1 : fz > 1 ? .8 : .3); centra(fz > 1 ? 1 : .3); if (fz > 1) { po.u.abe.value = .8; ca.gira(Math.sign(e.dx || 1) * R(.18, .4)); }
        if (fz > 1) { po.tinte(Math.random() < .5 ? T.tinte : ["#ff3a4a", "#38a8ff", "#d838e8", "#58e07a"][Math.floor(R(0, 4))], fz > 2 ? .92 : .62, 3.6); po.u.lin.value = .9; po.u.linC.value.set("#fff6e0"); } if (fz > 2) impacto(fz > 3 ? 3 : 2, T.tinta); else if (fz > 1 && (e.combo > 3 || Math.random() < .4)) impacto(1, T.tinta);
        s(fz > 2 ? "golpeX" : fz > 1 ? "golpeF" : "golpe", { lado, tono: R(.92, 1.1) }); if (fz > 1) s("trueno", { lado, vol: .5 }); if (fz > 1 && Math.random() < .5 || fz > 2) s("quejido", { quien: o.id, lado }); break;
      }
      case "bloqueo": fx.sello(1, e.x, e.y, .3, .9 + e.fza * .2, .3, "#a8c8ff"); fx.sello(3, e.x, e.y, .3, 1, .2, "#cfe0ff"); fx.explota(e.x, e.y, 9, "#cfe0ff", 7); ca.sacude(.14 * e.fza); s("bloqueo", { lado }); break;
      case "roto": fx.sello(1, e.x, e.y, .3, 2.6, .6, "#ffffff"); fx.estallidoRayos(e.x, e.y, 8, 2.4, "#fff", false, .35, .12); fx.explota(e.x, e.y, 30, "#bcd4ff", 12); po.tinte("#8ab0ff", .7); ca.sacude(.6); s("vidrio", { lado }); break;
      case "embiste": fx.sello(1, e.x, e.y, 0, 1.5, .4, AURAS[q.id][q.desp ? 1 : 0][0]); if (q.y < .6) { fx.polvo(e.x, 0, 6, 5, ["#e8c8d8", "#b890c8"], .7, { plano: 1 }); fx.piedras(e.x, .1, 5, 5, piso, .2); } po.u.lin.value = 1; po.u.linC.value.set(AURAS[q.id][q.desp ? 1 : 0][2]); if (cen) po.u.cen.value.copy(cen); ca.sacude(.2); s("embiste", { lado }); break;
      case "dash": fx.polvo(e.x, e.y - 1, 4, 3, "#d8b8e0", .5, { plano: 1 }); this.p[e.q].estela(null, .9); s("dash", { lado }); break;
      case "salto": fx.polvo(e.x, 0, 4, 3, ["#e8c8d8", "#b890c8"], .45, { plano: 1 }); fx.sello(5, e.x, .05, 0, 1, .35, "#ffffff"); s("salto", { lado }); break;
      case "recupera": fx.sello(1, e.x, e.y, 0, 1, .3, "#ffffff"); s("dash", { lado }); break;
      case "tele": fx.sello(4, e.x, e.y, .2, 1.8, .25, "#ffffff", .4); fx.explota(e.x, e.y, 12, "#ffffff", 6); this.p[e.q].estela("#ffffff", 1.3); s("tele", { lado }); break;
      case "llega": fx.sello(1, e.x, e.y, .2, 1.3, .3, AURAS[q.id][q.desp ? 1 : 0][0]); fx.sello(4, e.x, e.y, .2, 2, .25, "#ffffff", -.4); s("tele", { lado, tono: 1.3 }); break;
      case "carga": fx.sello(5, e.x, .06, 0, 2.2, .6, AURAS[q.id][q.desp ? 1 : 0][0]); s("prende", { lado }); break;
      case "tiro": fx.sello(3, e.x, e.y, .3, .8, .2, AURAS[q.id][q.desp ? 1 : 0][0]); s(q.id === "crupier" ? "carta" : "globito", { lado, tono: R(.9, 1.15) }); break;
      case "finki": if (q.id === "crupier") fx.cartas(e.x, e.y, 2, 3, { tam: .3 }); else { fx.explota(e.x, e.y, 9, ["#ff2a4c", "#18c8e0", "#ffc01f"][Math.floor(R(0, 3))], 6, { grav: 3 }); fx.sello(1, e.x, e.y, .2, .8, .28, "#fff"); s("plop", { lado, tono: R(.8, 1.3) }); } break;
      case "desvia": fx.sello(0, e.x, e.y, .3, .9, .2, "#fff"); s("bloqueo", { lado, vol: .5 }); break;
      case "pared": { const sg = Math.sign(e.x); fx.sello(1, e.x + sg * .4, e.y, 0, 3, .55, "#ffffff", 0, .55); fx.sello(0, e.x, e.y, .2, 2, .3, "#fff"); fx.estallidoRayos(e.x + sg * .3, e.y, 8, 2.8, "#ff8ae0", false, .35, .12); fx.piedras(e.x, e.y, 10, 8, piso, .28); fx.polvo(e.x, e.y, 6, 4, ["#b890c8", "#8a5aa0"], .8); ca.sacude(.6); centra(.5); s("choque", { lado }); break; }
      case "suelo": {
        const v = e.fza, c = this.p[e.q].id === "crupier" ? "#ffa82a" : "#3ad0ff"; if (v > 14) { this.crater(e.x, 2.6 + v * .05, v, this.tec(f[1 - e.q]).tinte); } else if (v > 5) { fx.polvo(e.x, 0, 5, 4, ["#e8c8d8", "#b890c8"], .6, { plano: 1 }); fx.sello(5, e.x, .05, 0, 1.6, .4, "#fff"); ca.sacude(.22); s("caida", { lado }); } break;
      }
      case "poder": {
        const A = AURAS[q.id][q.desp ? 1 : 0]; fx.sello(1, e.x, e.y, 0, 1.8, .45, A[0]); s(e.n === "desp" ? "despPre" : e.n === "defin" ? "definPre" : e.n === "rayo" ? "rayoPre" : "prende", { lado }); if (e.n === "defin" || e.n === "desp") { po.destello(.5, A[2]); fx.sello(4, e.x, e.y + .5, .6, 4.5, .5, A[2]); this.osc = 1; } if (e.n !== "desp") s("grito", { quien: q.id, lado }); this.rotulo && this.rotulo(e.q, e.n); break;
      }
      case "rayo": fx.sello(1, e.x + q.mira, e.y, .2, 3, .55, T.rayo[0]); fx.sello(5, e.x, .05, 0, 3.4, .6, T.rayo[0]); fx.polvo(e.x, 0, 8, 6, ["#e8c8d8", "#b890c8"], .8, { plano: 1 }); po.destello(.55, T.rayo[0]); po.tinte(T.tinte, .5, 2); ca.sacude(.7); centra(.8); s("rayo", { lado, quien: q.id }); break;
      case "finrayo": s("finrayo"); break;
      case "aviso": this.av = { x: e.x, t: 0 }; s("aviso", { lado }); break;
      case "castillo": fx.castillo(e.x); this.crater(e.x, 2.8, 18, "#ffc02a"); fx.cartas(e.x, .5, 20, 9, { arriba: 7 }); fx.sello(0, e.x, .6, .3, 2.6, .35, "#ffd21f"); s("naipes", { lado }); this.av = null; break;
      case "globo": { fx.sello(1, e.x, e.y, .2, 4.2, .6, "#ff5a8c"); fx.sello(0, e.x, e.y, .3, 3.2, .35, "#ffd23a"); for (const c of ["#ff2a4c", "#18c8e0", "#ffc01f", "#7a3cff"]) fx.explota(e.x, e.y, 22, c, 15, { grav: 9, tam: .13 }); fx.trozos(e.x, e.y, 22, 8, ["#ff2a4c", "#ff6a8c", "#c8102e"], .35); po.tinte("#ff4a9a", .8); impacto(1, "#ff9ad0"); ca.sacude(.8); centra(1); s("globazo", { lado }); break; }
      case "giro": s("giro", { lado: q.x / 12 }); break;
      case "rafaga": fx.sello(1, e.x, e.y, .2, 4, .7, "#ffffff"); fx.estallidoRayos(e.x, e.y, 10, 4, "#ffe23a", false, .5, .16); impacto(2, "#ffd91f"); ca.sacude(.9); s("golpeX", { lado }); s("rafaga"); this.rotulo && this.rotulo(-1, "rafaga"); break;
      case "cruce": { const c = e.n % 2 ? "#ffd21f" : "#5fe6ff"; fx.sello(0, e.x, e.y, .4, R(1, 1.9), .2, c, R(0, 6)); fx.sello(2, e.x, e.y, .3, R(1.1, 1.7), .24, c, R(0, 6)); fx.explota(e.x, e.y, 12, c, 12); if (e.n % 3 === 0) { fx.sello(1, e.x, e.y, .2, 2.6, .4, "#fff"); fx.estallidoRayos(e.x, e.y, 4, 2.6, e.n % 2 ? "#ff2038" : "#8a5aff", true, .25, .13); po.tinte(c, .35, 6); } ca.sacude(.3); centra(.35); s("golpe", { lado, tono: R(.85, 1.3) }); break; }
      case "duelo": fx.sello(1, e.x, e.y, .2, 5, .8, "#ffffff"); impacto(3, "#ffffff"); ca.sacude(1); s("golpeX", { lado }); s("duelo"); this.rotulo && this.rotulo(-1, "duelo"); break;
      case "finduelo": s("finrayo"); this.megaExplosion(e.x, e.y, T, 1); break;
      case "despierta": {
        const A = AURAS[q.id][1], c = T.rayo[0]; for (let i = 0; i < 3; i++) setTimeout(() => fx.sello(1, e.x, e.y, .1, 4 + i * 2.5, .8, A[0]), i * 90); fx.sello(0, e.x, e.y, -.2, 3.2, .5, A[1]); fx.explota(e.x, e.y, 60, A[0], 22, { tam: .15 }); fx.estallidoRayos(e.x, e.y, 12, 5, A[0], false, .6, .2); this.crater(e.x, 4, 24, A[0]); fx.piedras(e.x, .1, 22, 13, PISO[this.lugar.lugar], .4, { grav: 9 });
        impacto(3, TEC2[q.id].tinta); po.destello(.5, A[2]); po.tinte(T.tinte, .7, 1.4); ca.sacude(1); ca.golpe(-.6); this.osc = 0; if (q.id === "crupier") fx.cartas(e.x, e.y, 34, 12); this.p[e.q].ener = 1; s("despierta", { quien: q.id }); s("grito", { quien: q.id, largo: 1 }); this.rotulo && this.rotulo(e.q, "despierta"); break;
      }
      case "cine": impacto(2, T.tinta); ca.sacude(.8); this.osc = 0; s("golpeX", { lado }); fx.sello(0, e.x, e.y, .3, 3, .4, "#fff"); this.cin = {}; break;
      case "cinegolpe": {
        if (e.fza >= 4) { this.megaExplosion(e.x, e.y, T, 1.6); break; }
        const c = e.n ? ["#ffd21f", "#ff3a4a", "#3adf7a"][e.n % 3] : T.rayo[0]; fx.sello(0, e.x, e.y, .4, 2.4, .32, c, R(0, 6)); fx.sello(1, e.x, e.y, .2, 2.6, .45, c); fx.explota(e.x, e.y, 30, c, 15); if (q.id === "crupier") fx.cartas(e.x, e.y, 6, 9); fx.polvo(e.x, e.y, 4, 4, "#d8b0e0", .8); ca.sacude(e.fza > 1 ? .8 : .45); centra(.6); this.p[1 - e.q].dest = .9; if (e.fza > 1) { impacto(1, T.tinta); this.crater(q.x, 2, 14, T.tinte); } else po.tinte(c, .5, 5); s(e.fza > 1 ? "golpeF" : "boom", { lado, tono: R(.9, 1.2) }); break;
      }
      case "ko": this.fogon(e.x, e.y, 2.4, "#ffe23a"); impacto(3, "#ff2a3a"); po.destello(.8, "#fff"); po.tinte("#ff3040", 1, 1.1); fx.sello(1, e.x, e.y, .2, 6, 1, "#fff"); fx.sello(0, e.x, e.y, .3, 4.5, .7, "#ffe23a"); fx.estallidoRayos(e.x, e.y, 12, 6, "#ff2038", true, .6, .26); fx.explota(e.x, e.y, 90, "#ffd21f", 22, { tam: .16 }); ca.sacude(1); ca.golpe(1.3); s("ko"); s("golpeX", {}); break;
      case "tiempo": s("campana"); break;
      case "pelea": s("gong"); if (est.ronda === 1) this.parte(); break;
      case "ronda": this.cambia(est); break;
      case "fin": s("victoria"); break;
    }
  }
  /* Los sucesos de las combinaciones, los objetos y el fatality. */
  especial(est, e, s, centra, impacto, lado) {
    const fx = this.fx, po = this.post, ca = this.cam, q = est.f[e.q], T = q ? this.tec(q) : null, A = q ? AURAS[q.id][q.desp ? 1 : 0] : null, piso = PISO[this.lugar.lugar], conf = ["#ff2a4c", "#18c8e0", "#ffc01f", "#7a3cff", "#3ddc5a", "#ff7ac0"], ti = (a, b) => setTimeout(() => { if (this.est === est) a(); }, b);
    switch (e.k) {
      case "golpe": {
        if (!e.serie) return false; const g = q.id === "crupier", a = q.paso % 2 ? .75 : -.6, fin = e.fza > 2, L = fin ? 5 : 2.5; ca.gira((q.paso % 2 ? 1 : -1) * R(.25, .5));
        if (g && (e.serie === "c1" || fin)) fx.relampago([e.x - Math.cos(a) * L * .7, e.y - Math.sin(a) * L * .7, .5], [e.x + Math.cos(a) * L * .7, e.y + Math.sin(a) * L * .7, .5], "#ffd21f", fin ? .34 : .16, fin ? .2 : .1, .03); if (fin) { fx.cartas(e.x, e.y, 10, 11); if (!g) fx.confeti(e.x, e.y, 40, 10, conf, .3); return false; }      // el último lleva además todo lo de un golpazo
        /* los de al medio van livianos: si cada uno brilla entero, no se ve a nadie */
        const dir = Math.atan2(e.dy, e.dx || .01); fx.sello(0, e.x, e.y, .45, e.fza > 1 ? 1.25 : .8, .15, A[0], R(0, 6)); fx.sello(1, e.x, e.y, .3, e.fza > 1 ? 1.7 : 1, .3, A[0]); fx.explota(e.x, e.y, e.fza > 1 ? 18 : 9, A[0], 12, { dir, abre: 1 }); if (g) fx.cartas(e.x, e.y, 3, 8); else fx.confeti(e.x, e.y, 9, 7, conf, .24); if (e.fza > 1) { fx.estallidoRayos(e.x, e.y, 4, 1.8, A[1], true, .22, .1); po.tinte(T.tinte, .34, 5); centra(.28); }
        this.p[1 - e.q].dest = .45; this.fogon(e.x, e.y, .9, A[0]); ca.sacude(e.fza > 1 ? .5 : .25); ca.golpe(e.fza > 1 ? .6 : .25); s(e.fza > 1 ? "golpeF" : "golpe", { lado, tono: R(.9, 1.1) + q.paso * .05 }); s(g ? "carta" : "aireG", { lado }); if (e.y < .9 && e.dy < -3) this.crater(e.x, 1.5, 8, T.tinte); return true;
      }
      case "serie": po.destello(.12, A[2]); fx.sello(1, e.x, e.y, .2, 2.2, .4, A[0]); fx.sello(4, e.x, e.y + .5, .5, 2.2, .25, A[0], .3); this.p[e.q].ener = .35; s("serie", { lado, quien: q.id }); this.rotulo && this.rotulo(e.q, e.n); return true;
      case "salta": fx.sello(4, e.x, e.y, .2, 1.6, .2, "#ffffff", .4); this.p[e.q].estela("#ffffff", 1.2); s("tele", { lado, tono: R(.9, 1.2) }); return true;
      case "remate": { const c = A[0]; for (let i = 0; i < 3; i++) ti(() => fx.sello(1, e.x, e.y, .2, 3.4 + i * 1.8, .7, i % 2 ? "#fff" : c), i * 80); fx.sello(0, e.x, e.y, .4, 3.8, .5, c); fx.estallidoRayos(e.x, e.y, 12, 5, "#ff2038", true, .5, .24); fx.explota(e.x, e.y, 70, c, 22, { tam: .16 }); if (q.id === "crupier") fx.cartas(e.x, e.y, 22, 14); else fx.trozos(e.x, e.y, 26, 12, conf, .36); impacto(3, T.tinta); po.tinte(T.tinte, .95, 1.6); ca.sacude(1); ca.golpe(1.2); this.fogon(e.x, e.y, 2, c); s("golpeX", { lado }); s(q.id === "crupier" ? "naipes" : e.n === "c2" ? "campana" : "globazo", { lado }); this.remato && this.remato(e.q); return true; }
      case "remata": impacto(3, "#ff2a3a"); po.destello(.7, "#ff5a5a"); fx.sello(0, e.x, e.y, .4, 4, .6, "#ff2a3a"); fx.sello(1, e.x, e.y, .2, 5, .9, "#fff"); fx.explota(e.x, e.y, 60, "#ffd21f", 18); ca.sacude(1); s("golpeX"); s("remata"); return true;
      case "cae": fx.polvo(e.x, 0, 5, 3, ["#e8c8d8", "#b890c8"], .6, { plano: 1 }); s("caida", { lado }); s("ko"); return true;
      case "ficha": fx.sello(1, e.x, e.y, .2, 2, .4, A[0]); fx.sello(0, e.x, e.y, .4, 1.5, .25, "#fff6d0"); ca.sacude(.35); s("ficha", { lado }); return true;
      case "finficha": fx.trozos(e.x, e.y, 12, 8, ["#d8142f", "#fff8e6", "#ffc93a"], .3); fx.sello(1, e.x, e.y, .2, 1.6, .35, "#ffe23a"); s("vidrio", { lado, vol: .4 }); return true;
      case "dados": s("dados", { lado }); this.av = { x: e.x, t: 0 }; return true;
      case "dadocae": this.crater(e.x, 1.5 + e.num * .22, 8 + e.num * 2, e.num > 4 ? "#ffd21f" : "#ff3a4a"); fx.sello(1, e.x, 1.1, .6, 1.4 + e.num * .25, .6, "#fff"); this.letrero && this.letrero(e.num, this.aPantalla(e.x, 2.1)); s("dadocae", { lado, tono: 1.3 - e.num * .07 }); return true;
      case "caja": fx.polvo(e.x, 0, 4, 3, "#e8c8d8", .4, { plano: 1 }); fx.sello(5, e.x, .06, 0, 1.3, .5, A[0]); s("caja", { lado }); return true;
      case "resorte": fx.sello(1, e.x, e.y + 1, .3, 3.2, .5, "#ffd23a"); fx.sello(0, e.x, e.y + 1, .3, 2.6, .35, "#ff3a5c"); fx.trozos(e.x, e.y + .6, 34, 11, conf, .32); fx.estallidoRayos(e.x, e.y + 1, 6, 2.4, "#ffd23a", false, .3, .12); po.tinte("#ff4a9a", .7); ca.sacude(.7); this.fogon(e.x, e.y + 1, 1.8, "#ffd23a"); s("resorte", { lado }); return true;
      case "fincaja": fx.explota(e.x, e.y, 16, "#ffc01f", 7); fx.trozos(e.x, e.y, 8, 6, ["#d8142f", "#ffc01f", "#3a1a8c"], .25); return true;
      case "auto": fx.polvo(e.x, 0, 8, 6, ["#e8c8d8", "#b890c8"], .8, { plano: 1 }); fx.sello(5, e.x, .06, 0, 2.2, .5, A[0]); po.u.lin.value = 1; po.u.linC.value.set(A[2]); ca.sacude(.4); s("bocina", { lado }); s("embiste", { lado }); return true;
      case "choca": fx.sello(1, e.x, e.y, .3, 3, .5, "#7af0ff"); fx.sello(0, e.x, e.y, .4, 2.6, .35, "#fff"); fx.trozos(e.x, .4, 22, 11, ["#d8142f", "#ffc01f", "#fff8e6", "#3a1a8c"], .4); fx.estallidoRayos(e.x, e.y, 7, 2.6, "#7af0ff", false, .35, .13); ca.sacude(.8); centra(.7); s("choque", { lado }); s("vidrio", { lado, vol: .5 }); return true;
      case "fatal": impacto(3, T.tinta); po.destello(1, A[2]); ca.sacude(.6); this.fi = { v: 0, m: 0 }; s("fatal"); this.rotulo && this.rotulo(e.q, "fatal"); return true;
      case "finfatal": this.cosas.limpia(); return true;
      case "hito": this.hito(est, e, s, impacto, conf, ti); return true;
    } return false;
  }
  hito(est, e, s, impacto, conf, ti) {
    const fx = this.fx, po = this.post, ca = this.cam, F = est.fatal, x = F.x, m = F.mira, n = e.n, polvo = (a, k) => { fx.polvo(a, 0, 6, 5, ["#e8c8d8", "#b890c8"], .7, { plano: 1 }); fx.sello(5, a, .06, 0, k, .5, "#ffe23a"); ca.sacude(.5); };
    if (/^naipe/.test(n)) { const a = x + { naipe1: -1, naipe2: 1, naipe3: 0, naipe4: 2.3 }[n]; polvo(a, 2); fx.estallidoRayos(a, .2, 4, 1.6, "#ffd21f", false, .25, .1); s("muro"); }
    else if (n === "techo") { s("muro", { tono: .7 }); ca.sacude(.4); }
    else if (n === "chasquido") { const h2 = this.p[F.q].manos(m).t; fx.sello(4, h2.x, h2.y, .5, 2, .4, "#fff"); fx.sello(1, h2.x, h2.y, .4, 1.5, .5, "#ffe23a"); po.destello(.4, "#fff6d0"); s("chasquido"); }
    else if (n === "encierra") { impacto(2, "#ffd21f"); po.destello(1, "#fff6d0"); for (let i = 0; i < 3; i++) ti(() => fx.sello(1, x, 1.5, .3, 3 + i * 1.6, .7, i % 2 ? "#fff" : "#ffd21f"), i * 90); fx.sello(0, x, 1.5, .4, 4, .5, "#ffe23a"); fx.cartas(x, 1.5, 34, 13); fx.explota(x, 1.5, 80, "#ffd21f", 20, { tam: .15 }); this.fogon(x, 1.5, 2.5, "#ffd21f"); ca.sacude(.9); s("encierra"); }
    else if (n === "muestra") { const a = this.p[F.q].manos(m).t; fx.sello(4, a.x + .2, a.y + .6, .5, .9, .4, "#ffe23a"); s("carta"); s("siete"); }
    else if (n === "lanza") { s("dash"); s("giro"); }
    else if (n === "corta") { const cx = x - m * .7, cy = 2.25; impacto(3, "#fff6d0"); fx.relampago([cx - 4.4, cy - 2.7, .6], [cx + 4.4, cy + 2.7, .6], "#ffffff", .55, .3, .015); fx.relampago([cx - 4.4, cy - 2.7, .6], [cx + 4.4, cy + 2.7, .6], "#ffe23a", .7, .5, .02); fx.sello(4, cx, cy, .6, 6, .5, "#fff", .55); ca.sacude(.8); s("tajo"); }
    else if (n === "estalla") { const cx = x - m * .7, cy = 2.25; fx.explota(cx, cy, 130, "#ffb02a", 17, { tam: .17 }); fx.explota(cx, cy, 60, "#ff5a1c", 12, { tam: .2, vida: 1.7, grav: 1 }); fx.cartas(cx, cy, 46, 12, { arriba: 2 }); fx.polvo(cx, cy, 16, 6, ["#ffb04a", "#ff6a2a", "#a04ac8"], 1.3, { sube: 2 }); for (let i = 0; i < 4; i++) ti(() => fx.sello(1, cx, cy, .3, 3 + i * 2, .9, i % 2 ? "#fff" : "#ffd21f"), i * 100); fx.sello(0, cx, cy, .4, 5, .8, "#ffe23a"); fx.estallidoRayos(cx, cy, 9, 5, "#ffb02a", false, .5, .09); impacto(2, "#ffb050"); po.tinte("#ffb02a", .8, 1.6); po.destello(.35, "#fff6d0"); this.fogon(cx, cy, 2.6, "#ffb02a"); ca.sacude(1); s("explosion"); s("monedas"); }
    else if (n === "agarra") s("risa");
    else if (/^sopla/.test(n)) { this.fi.m += .36; this.fi.v += 3.2; const a = this.p[1 - F.q].hueso("pecho"); fx.sello(1, a.x, a.y, .5, 1.6 + this.fi.m, .4, "#ff8ab0"); ca.sacude(.25); ca.golpe(.4); s("sopla", { tono: .8 + this.fi.m * .5 }); }
    else if (n === "nudo") { s("nudo"); ca.sacude(.2); }
    else if (n === "suelta") s("sube");
    else if (n === "pincha") s("carta");
    else if (n === "revienta") { const a = this.p[1 - F.q].hueso("pecho"), X = a.x, Y = a.y; impacto(3, "#ff5a9a"); for (let i = 0; i < 3; i++) ti(() => fx.sello(1, X, Y, .3, 3 + i * 1.7, .9, conf[i]), i * 80); fx.sello(0, X, Y, .5, 5.5, .7, "#ffe23a"); for (const c of conf) { fx.explota(X, Y, 34, c, 19, { tam: .16, grav: 8 }); } fx.confeti(X, Y, 130, 11, conf, .34); ti(() => fx.confeti(X, Y + 1, 70, 6, conf, .3), 160); fx.estallidoRayos(X, Y, 14, 5, "#ff2a6c", false, .5, .2); po.tinte("#ff4a9a", .9, 1); po.destello(.9, "#fff"); this.fogon(X, Y, 2.6, "#ff8ac0"); ca.sacude(1); s("globazo"); s("explosion", { vol: .6 }); s("vitoreo"); }
    else if (n === "cae") { fx.polvo(x, 0, 3, 2, "#e8c8d8", .4, { plano: 1 }); s("bocina2"); s("risa"); }
  }
  /* El inflado: cada soplido empuja un resorte. */
  remata(est, dt, pos) {
    const F = est.fatal, I = this.fi || (this.fi = { v: 0, m: 0 }), el = this.p[1 - F.q]; I.a = I.a || 0; for (let i = 0; i < 2; i++) { const d = dt / 2; I.v += ((I.m - I.a) * 190 - I.v * 11) * d; I.a += I.v * d; } const k = Math.max(0, I.a); this.cosas.inf = k;
    if (F.id === "payaso" && F.t > 60) { const z = el.infla = el.infla || {}; z[0] = 1 + k * 1.35; z[1] = 1 + k * 1.75; z[2] = 1 + k * 1.3; z[3] = 1 + k * .6; z[4] = 1 + k * .22; for (const n of [5, 6, 9, 10]) z[n] = 1 + k * .5; for (const n of [7, 8, 11, 12]) z[n] = 1 + k * .2; for (let n = 13; n < 19; n++) z[n] = 1 + k * .35; el.dest = Math.max(el.dest, F.t > 270 && F.t < 304 && F.t % 6 < 3 ? .3 : 0); }
    return F.id === "crupier" ? (F.t < 300 ? .62 : .45) : F.t < 196 ? .45 : .3;
  }
  crater(x, r, v, c) { const fx = this.fx, piso = PISO[this.lugar.lugar]; this.lugar.crater(x, r, c); fx.sello(5, x, .06, 0, r * 1.6, .6, "#ffffff"); fx.sello(1, x, .3, .1, r * 1.2, .5, c); fx.sello(0, x, .35, .3, r * 1.05, .38, c); fx.piedras(x, .05, 16, 9 + v * .2, piso, .42); fx.trozos(x, .1, 12, 7, piso, .45); fx.polvo(x, 0, 12, 7, ["#c8a0d8", "#9a6ab8", "#e8c0d0"], 1.15, { plano: 1 }); fx.polvo(x, .2, 5, 4, ["#8a5aa8"], 1, { sube: 3 }); fx.explota(x, .2, 34, c, 15, { dir: Math.PI / 2, abre: 1.2 }); this.cam.sacude(.85); this.cam.golpe(.5); this.post.u.cen.value.copy(this.aPantalla(x, .3)); this.post.u.radial.value = 1; this.post.tinte(c, .6, 3.4); this.son.toca("crater", { lado: x / 12 }); }
  megaExplosion(x, y, T, k) {
    const fx = this.fx, c = T.rayo[0]; for (let i = 0; i < 4; i++) setTimeout(() => { fx.sello(1, x, y, .1, (4 + i * 2.4) * k, .95, i % 2 ? "#ffffff" : c); fx.sello(5, x, .06, 0, (4 + i * 2) * k, .8, c); }, i * 110);
    fx.sello(0, x, y, .3, 4 * k, .7, c); fx.sello(3, x, y, .4, 3.4 * k, .5, c); fx.explota(x, y, 130, c, 26, { tam: .18 }); fx.explota(x, y, 50, "#fff", 20, { tam: .12 }); fx.polvo(x, y, 34, 11, ["#a06ac8", "#d898c0", "#6a4a9c", "#ffc89a"], 1.9 * k, { vida: 1.9, sube: 2 }); fx.piedras(x, Math.min(y, 1), 30, 15, PISO[this.lugar.lugar], .55, { grav: 11 }); fx.trozos(x, .2, 34, 13, PISO[this.lugar.lugar], .7); fx.cartas(x, y, 20, 12); fx.estallidoRayos(x, y, 14, 7 * k, "#ff2038", true, .7, .28); if (y < 3) this.lugar.crater(x, 5.5 * k, c);
    this.post.impacto([[.06, "#fffdf4", "#08030c", 1], [.05, "#08030c", "#fffdf4", 2], [.09, T.tinta, "#12051c", 3]], this.aPantalla(x, y)); this.post.destello(1, "#fffbe6"); this.post.tinte(T.tinte, .85, 1); this.post.u.radial.value = 1.4; this.cam.sacude(1); this.son.toca("explosion", {}); this.son.toca("trueno", {});
  }
  /* El mundo se parte en dos: la grieta se abre al empezar. */
  parte() { this.grieta = 1; const fx = this.fx; this.post.impacto([[.05, "#fffdf4", "#08030c", 1], [.06, "#ffb050", "#12051c", 2]], this.aPantalla(0, 0)); this.cam.sacude(1); for (let z = -6; z < 4; z += 1.1) { fx.relampago([0, .1, z], [R(-2, 2), R(1, 3.5), z + R(-1, 1)], z % 2 > .5 ? "#ffc23a" : "#4ac8ff", .7, .13, .6); } for (let i = 0; i < 5; i++) fx.sello(5, 0, .06, -5 + i * 2, 2.4, .7, i % 2 ? "#ffc23a" : "#4ac8ff"); fx.piedras(0, 0, 22, 11, PISO.feria, .4, { grav: 10 }); fx.polvo(0, 0, 10, 6, ["#c8a0d8", "#9a6ab8"], 1, { plano: 1 }); this.son.toca("grieta", {}); }
  cambia(est) { const n = LUGAR[Math.min(2, est.ronda - 1)]; this.fx.limpia(); this.fx.rayos.forEach(r => { r.fuera.visible = r.dentro.visible = r.cabeza.visible = false; }); this.lugar.pon(n); this.aura.limpia(); this.fx.trozos(0, 1, 90, 16, [...PISO.feria, ...PISO[n]], 1); this.post.destello(1.2, "#fff6e0"); this.post.tinte(n === "islas" ? "#ffb070" : "#9a5aff", .8, 1.2); this.cam.ultima = null; this.grieta = n === "feria" ? 1 : 0; this.p.forEach(p => { p.act = null; }); this.son.toca("explosion", { vol: .5 }); }

  /* ---------- lo que dura: auras, rayos, escenas ---------- */
  sigue(est, dt, pos, MOT) {
    const f = est.f, fx = this.fx, cfg = MOT.LUCHADORES, P = MOT.PODERES, u = this.post.u; u.lin.value *= Math.exp(-5 * dt); let osc = est.pausa ? .8 : 0; const luces = this.lugar.up;
    for (let i = 0; i < 2; i++) {
      const q = f[i], p = this.p[i], o = f[1 - i], A = AURAS[q.id][q.desp ? 1 : 0], T = this.tec(q), [x, y] = pos[i], H = cfg[q.id].alto, m = p.manos(q.mira), an = this.an[i], hx = (m.a.x + m.t.x) / 2, hy = (m.a.y + m.t.y) / 2;
      let z = q.desp ? .78 : .0, sube = q.desp ? 3.1 : 2.4; if (["golpe", "embiste", "tira", "atras", "arriba", "dolor", "bloquea"].includes(q.e)) z = Math.max(z, .55); if (q.e === "embiste") { z = 1; sube = 1.6; if (Math.random() < dt * 30) p.estela(null, .8); } if (q.e === "vuela") z = Math.max(z, q.fuerte ? .8 : .5); if (["rayo", "duelo", "abajo", "rafaga", "cine"].includes(q.e)) { z = Math.max(z, .95); sube = 3.6; } if (q.e === "carga" || q.e === "desp" || q.e === "defin") { z = 1.05; sube = 4.6; } if (q.combo > 2) z = Math.max(z, Math.min(1.12, .7 + q.combo * .022)); if (q.e === "serie") { z = 1.15; sube = 4.2; if (Math.random() < dt * 16) p.estela(null, .7); } if (q.e === "adel" || q.e === "retr") z = Math.max(z, .9); if (o.e === "serie") z = Math.min(z, .4); if (est.fatal) z = Math.min(z, .26); if (q.e === "mareado" || q.e === "fuera" || est.fatal && i !== est.fatal.q) z = 0; if (est.fase === "entrada" && est.tf < 80 || q.e === "ko" || est.fase === "fin" && i !== est.ganador) z = 0; if (q.ki >= 300) z = Math.max(z, .7);
      an.z = z; p.viento += ((z > .3 ? Math.min(1, z) : .08) - p.viento) * (1 - Math.exp(-5 * dt)); this.fza[i] += (z - this.fza[i]) * (1 - Math.exp(-(z > this.fza[i] ? 12 : 3.2) * dt)); an.s = (an.s || 3) + (sube - (an.s || 3)) * (1 - Math.exp(-6 * dt)); this.aura.colores(i, A, 1 - Math.exp(-9 * dt)); p.filo += ((z > .3 ? 1 : .12) - p.filo) * (1 - Math.exp(-10 * dt)); p.ener *= Math.exp(-2.6 * dt); p.muestra(q.e !== "fuera" && (q.e !== "tele" || q.t < 2));
      luces.uLuzP.value[i].set(x, 0, this.fza[i] * Math.max(.1, 1 - y * .16), 0); luces.uLuzC.value[i].set(A[1]);
      if (Math.random() < dt * 26 * this.fza[i] * fx.q) fx.chispas.echa(fx.t, x + R(-.6, .6), y + R(0, H * .8), R(-.3, .3), R(-.4, .4), R(1.5, 4), 0, R(.35, .8), new THREE.Color(A[0]), R(.05, .12), .8, -1, .6);
      if (q.desp && Math.random() < dt * 5) fx.relampago([x + R(-.4, .4), y + R(.3, H), .3], [x + R(-.9, .9), y + R(0, H + .4), .3], A[0], .16, .05, .7);
      if (q.e === "carga") { if (Math.random() < dt * 14) fx.relampago([x + R(-.5, .5), y + R(.2, H), .3], [x + R(-1.5, 1.5), y + R(-.2, H + .7), .2], A[0], .18, .07, .6); if (Math.random() < dt * 9 * fx.q) fx.piedras(x + R(-1.2, 1.2), .05, 1, 5, PISO[this.lugar.lugar], .22, { grav: 3 }); if (Math.random() < dt * 2.6) { fx.sello(5, x, .06, 0, 2.4, .6, A[0]); fx.polvo(x, 0, 3, 5, "#d8b8e0", .5, { plano: 1 }); } this.cam.sacude(dt * 1.5); this.son.sigue && this.son.sigue("carga" + i, .5); }
      if (q.e === "golpe" && q.t === (cfg[q.id].golpes[q.ata].ini + 1) && an.arco !== est.t && cfg[q.id].golpes[q.ata].arco) { an.arco = est.t; const c = A[0], g = { fArr: 1.3, g4: 1.3, fAba: -1.3, f: 0 }[q.ata] || 0; fx.sello(2, x + q.mira * .7, y + 1.15, .25, q.ata === "f" ? 1.75 : 1.6, .26, c, q.mira > 0 ? g : Math.PI - g, 1); }
      if (q.e === "arriba" && q.t > P.arriba.ini && q.t < P.arriba.ini + P.arriba.act && est.t % 4 === 0 && an.gi !== est.t) { an.gi = est.t; if (q.id === "crupier") { fx.sello(2, x, y + .95, .2, 1.5, .22, A[0], R(0, 6.28), .55); fx.cartas(x, y + 1, 2, 7); } else { fx.sello(0, x + q.mira * R(1.2, 2), y + R(.8, 1.9), .3, .8, .16, A[0]); } p.estela(null, .5); }
      // rayos
      const Py = y + H * .66, r0 = q.desp ? .62 : .48;
      if (q.e === "rayo") {
        if (q.t < P.rayo.ini) { const k = q.t / P.rayo.ini; fx.bola(i, hx, hy, .08 + k * .34 * (q.desp ? 1.3 : 1), T.rayo); osc = Math.max(osc, k * .55); if (Math.random() < dt * 60 * fx.q) { const a = R(0, 6.28), d = R(1, 2.2); fx.chispas.echa(fx.t, hx + Math.cos(a) * d, hy + Math.sin(a) * d, 0, -Math.cos(a) * d * 5, -Math.sin(a) * d * 5, 0, .28, new THREE.Color(T.rayo[0]), .1, 2.2, 0, .8); } if (Math.random() < dt * 16) fx.relampago([hx, hy, .2], [hx + R(-1, 1), hy + R(-1, 1), .2], T.rayo[0], .12, .06, .6); this.cam.sacude(dt * 1.4 * k); }
        else if (q.t <= P.rayo.ini + P.rayo.act + 7) { const k = q.t > P.rayo.ini + P.rayo.act ? Math.max(0, 1 - (q.t - P.rayo.ini - P.rayo.act) / 7) : Math.min(1, (q.t - P.rayo.ini + 1) / 5), L = Math.max(.8, q.largo); fx.rayo(i, x + q.mira * .75, y + H * .66, q.ang, q.mira, L, r0 * 1.15, T.rayo, k); const fin = fx.rayos[i].fin; if (Math.random() < dt * 40) { const t = R(0, 1); fx.relampago([x + q.mira * .8, Py, .3], [x + q.mira * (1 + L * t), Py + Math.sin(q.ang) * L * t + R(-1, 1), .4], T.rayo[0], .12, .08, .5); } fx.explota(fin[0], fin[1], 2, T.rayo[0], 12); this.cam.sacude(dt * 3.4); u.radial.value = Math.max(u.radial.value, .18); this.son.sigue && this.son.sigue("rayo", .7, q.id); luces.uLuzP.value[i].z = 2.4; if (q.ang < -.05 || y < .5) { if (Math.random() < dt * 20 * fx.q) fx.piedras(x + q.mira * R(1, L), .05, 1, 5, PISO[this.lugar.lugar], .2); } if (q.id === "crupier" && Math.random() < dt * 22 * fx.q) fx.cartas(x + q.mira * R(1, Math.min(9, L)), Py, 1, 4, { tam: .4 }); }
      }
      if (q.e === "abajo" && q.id === "payaso" && q.t < P.abajo.ini) { const k = suave(q.t / P.abajo.ini); fx.globo.visible = true; fx.globo.position.set(x, y + 1, 0); fx.globo.scale.setScalar(.4 + k * 1.5); fx.globo.material.uniforms.c.value.set(k > .7 && Math.floor(q.t / 2) % 2 ? "#ffffff" : "#ff3b6c"); this.cam.sacude(dt * 2); }
    }
    if (!f.some(q => q.e === "abajo" && q.id === "payaso" && q.t < P.abajo.ini)) fx.globo.visible = false;
    if (this.av) { this.av.t += dt; const k = Math.min(1, this.av.t / .25); luces.uAviso.value.set(this.av.x, 0, .6 + .4 * Math.sin(this.av.t * 40), 2.2 - k * .9); if (this.av.t > .6) this.av = null; } else luces.uAviso.value.z = 0;
    for (const q of f) { if (q.e === "serie") osc = Math.max(osc, .46); else if (q.combo > 9 && est.fase === "pelea") osc = Math.max(osc, Math.min(.34, .12 + q.combo * .008)); } if (est.fase === "remate") osc = Math.max(osc, .5); if (est.fatal) osc = Math.max(osc, this.remata(est, dt, pos)); else if (this.fi) { this.fi = null; this.p.forEach(p => { p.infla = null; }); }
    this.luz *= Math.exp(-9 * dt); for (const q of f) if (q.e === "rayo" && q.t > P.rayo.ini && q.t < P.rayo.ini + P.rayo.act) this.fogon(q.x + q.mira * 1.4, q.y + 1.2, 1.3, this.tec(q).rayo[0]); LUCES.uPunto.value.w = this.luz;
    this.cosas.cuadro(est, this.p, pos, dt, i => this.col(i)); this.estelas.cuadro(est, this.p, i => this.col(i), dt);
    if (est.duelo) this.choque(est, pos, cfg, dt); if (est.cine) osc = Math.max(osc, this.cinema(est, dt, pos)); else { fx.cabezon.visible = false; if (this.rc) { fx.ruedaC.forEach(c => c.visible = false); this.rc = 0; } }
    u.osc.value += (osc - u.osc.value) * (1 - Math.exp(-9 * dt)); fx.tiros(est.pr, f, dt);
  }
  choque(est, pos, cfg, dt) {
    const fx = this.fx, D = est.duelo, i0 = est.f[0].x <= est.f[1].x ? 0 : 1, iz = est.f[i0], de = est.f[1 - i0], k = i0 ? 1 - D.p : D.p, ini = pos[i0][0] + .8, fin = pos[1 - i0][0] - .8, px = ini + (fin - ini) * (.08 + k * .84), ya = pos[i0][1] + cfg[iz.id].alto * .66, yb = pos[1 - i0][1] + cfg[de.id].alto * .66, py = (ya + yb) / 2, g = 1 + Math.sin(est.t * .7) * .08;
    fx.rayo(i0, ini, ya, Math.atan2(py - ya, px - ini), 1, Math.max(.6, Math.hypot(px - ini, py - ya)), .6 * g, this.tec(iz).rayo); fx.rayo(1 - i0, fin, yb, Math.atan2(py - yb, fin - px), -1, Math.max(.6, Math.hypot(px - fin, py - yb)), .6 * g, this.tec(de).rayo);
    if (Math.random() < dt * 22) { const a = R(0, 6.28), l = R(2, 4.6); fx.relampago([px, py, .4], [px + Math.cos(a) * l, py + Math.sin(a) * l, .3], Math.random() < .5 ? this.tec(iz).rayo[0] : this.tec(de).rayo[0], .22, .13, .5, Math.random() < .3); } if (Math.random() < dt * 9) { fx.sello(1, px, py, .2, R(1.6, 3.4), .45, Math.random() < .5 ? "#fff" : this.tec(iz).rayo[0]); fx.sello(0, px, py, .5, R(1.3, 2.2), .22, Math.random() < .5 ? this.tec(iz).rayo[0] : this.tec(de).rayo[0], R(0, 6)); } if (est.t % 3 === 0) fx.sello(3, px, py, .5, R(1.1, 1.5), .08, est.t % 2 ? this.tec(iz).rayo[0] : this.tec(de).rayo[0]); fx.explota(px, py, 3, Math.random() < .5 ? this.tec(iz).rayo[0] : this.tec(de).rayo[0], 17); if (Math.random() < dt * 8 * fx.q) fx.piedras(px + R(-3, 3), .05, 1, 8, PISO[this.lugar.lugar], .35, { grav: 6 });
    this.cam.sacude(dt * 4.4); this.post.u.cen.value.copy(this.aPantalla(px, py)); this.post.u.radial.value = Math.max(this.post.u.radial.value, .4); this.post.u.lin.value = Math.max(this.post.u.lin.value, .45); this.son.sigue && this.son.sigue("rayo", 1, iz.id); this.px = px; const L = this.lugar.up.uLuzP.value; L[0].z = L[1].z = 2.6;
  }
  cinema(est, dt, pos) {
    const C = est.cine, t = C.t, fx = this.fx, o = est.f[1 - C.q], y = est.f[C.q], T = this.tec(y), ci = this.cin || (this.cin = {}), una = (k, c) => { if (c && !ci[k]) { ci[k] = 1; return true; } return false; }, s = C.mira, ox = pos[1 - C.q][0], oy = pos[1 - C.q][1] + 1;
    if (C.id === "crupier") {
      if (t > 50 && t < 212) {
        this.rc = 1; const k = suave((t - 52) / 24), ci2 = suave((t - 196) / 15); fx.ruedaC.forEach((c, i) => { c.visible = true; const a = i / 12 * Math.PI * 2 + this.reloj * (.9 + (t > 148 ? 2.4 : 0)), r = (5.4 - k * 2.6) * (1 - ci2 * .85); c.position.set(ox + Math.cos(a) * r, oy + Math.sin(a) * r * .96, .2 + Math.sin(a * 2) * .3); c.rotation.set(0, (1 - k) * 9, a - Math.PI / 2); c.scale.setScalar(Math.max(.01, Math.min(1, (t - 50 - i * 1.3) / 9)) * (1 + .06 * Math.sin(this.reloj * 20 + i))); }); if (una("ab", t > 53)) this.son.toca("naipes", {}); if (Math.random() < dt * 9) { const a = R(0, 6.28); fx.relampago([ox + Math.cos(a) * 2.8, oy + Math.sin(a) * 2.8, .4], [ox, oy, .2], "#ffe23a", .2, .09, .5); }
        if (una("gira", t > 60)) this.son.toca("giro", {});
      }
      if (una("chas", t >= 130)) { const m = this.p[C.q].manos(y.mira); fx.sello(4, m.t.x, m.t.y, .4, 1.8, .4, "#fff"); fx.sello(1, m.t.x, m.t.y, .3, 1.4, .5, "#ffe23a"); this.son.toca("chasquido", {}); this.rotulo && this.rotulo(C.q, "siete"); }
      return t < 205 ? .5 : 0;
    }
    if (t < 62 && una("ag", t > 2)) this.son.toca("grito", { quien: "payaso" });
    if (t > 66 && t < 212) {
      const k = suave((t - 66) / 80), m = this.p[C.q], r = .2 + k * 2.5; fx.cabezon.visible = true; const hx = y.x, hy = y.y + 3 + r, v = Math.max(0, (t - 170) / 42), a = v * v; fx.cabezon.position.set(hx + (ox - hx) * a, hy + (oy - .2 - hy) * a, 0); fx.cabezon.scale.setScalar(r * (1 + Math.sin(this.reloj * 22) * .012)); fx.cabezon.rotation.set(Math.sin(this.reloj * 2) * .06, s * (.35 - .1) + Math.PI * 0, v * -s * .6); fx.cabezon.material.uniforms.e.value = .1 + k * .25 + .1 * Math.sin(this.reloj * 16);
      const c = fx.cabezon.position; if (t < 168) { if (Math.random() < dt * 90 * fx.q) { const q = R(0, 6.28), d = r + R(1.5, 3.5); fx.chispas.echa(fx.t, c.x + Math.cos(q) * d, c.y + Math.sin(q) * d, 0, -Math.cos(q) * d * 2.6, -Math.sin(q) * d * 2.6, 0, .4, new THREE.Color(Math.random() < .5 ? "#ff7a1c" : "#ff3a6c"), .16, 1.5, 0, .9); } if (Math.random() < dt * 14) { const q = R(0, 6.28); fx.relampago([c.x + Math.cos(q) * r, c.y + Math.sin(q) * r, .5], [c.x + Math.cos(q + R(-.6, .6)) * (r + 1.8), c.y + Math.sin(q) * (r + 1.8), .3], "#ff2a4a", .2, .12, .6, Math.random() < .5); } if (Math.random() < dt * 5) fx.sello(1, c.x, c.y, -.3, r * 1.9, .5, "#ff5a3a"); this.post.tinte("#ff2a48", .22 + k * .2, 3); this.son.sigue && this.son.sigue("rayo", .55, "payaso"); } else { fx.explota(c.x, c.y, 4, "#ff7a1c", 12); this.cam.sacude(dt * 5); this.post.u.radial.value = .5; }
      if (una("risa", t > 84)) this.son.toca("risa", {}); if (una("tira", t >= 170)) { this.son.toca("embiste", {}); this.son.toca("grito", { quien: "payaso", largo: 1 }); fx.sello(1, c.x, c.y, .2, 5, .6, "#fff"); this.rotulo && this.rotulo(C.q, "risa"); } if (t >= 211) fx.cabezon.visible = false; this.cam.sacude(dt * 1.6);
    } else fx.cabezon.visible = false;
    return t > 60 && t < 168 ? .28 : 0;
  }

  dibuja(est, dt, k, MOT) {
    /* La pelea se corre hacia donde no tapan el menú ni los botones del teléfono. */
    const c = this.cam.c, ancha = this.W > this.H, ox = this.menu && ancha ? -.17 : 0, oy = this.menu ? (ancha ? 0 : .16) : this.tactil ? (ancha ? .05 : .2) : 0; this.cam.aire = this.tactil && !this.menu && ancha ? 1.5 : 0;
    if (ox || oy) c.setViewOffset(this.W, this.H, ox * this.W, oy * this.H, this.W, this.H); else if (c.view && c.view.enabled) c.clearViewOffset();
    this.est = est; this.reloj += dt; const f = est.f, pos = f.map((q, i) => { const a = this.an[i]; const x = a.px == null || Math.abs(q.x - a.px) > 1.5 ? q.x : a.px + (q.x - a.px) * k, y = a.py == null || Math.abs(q.y - a.py) > 1.5 ? q.y : a.py + (q.y - a.py) * k; return [x, y]; }), pausa = est.hs > 0;
    f.forEach((q, i) => { const tem = pausa && (q.e === "vuela" || q.e === "dolor" || q.e === "bloquea") ? (est.hs % 2 ? .07 : -.07) * Math.min(1, est.hs / 8) : 0; this.p[i].pinta(q, f[1 - i], est, MOT.LUCHADORES[q.id], MOT.PODERES, this.reloj, pausa ? dt * .25 : dt, pos[i][0] + tem, pos[i][1], false); });
    const ps = f.map((q, i) => ({ x: pos[i][0], y: pos[i][1], e: q.e, t: q.t, mira: q.mira, id: q.id, ver: q.e !== "tele" }));
    this.sigue(est, dt, pos, MOT); this.cam.anima(dt, ps, est, toma(est, ps, 0), this.menu); this.lugar.anima(dt, this.cam.c, ps, this.grieta); this.fx.anima(dt); this.post.anima(dt);
    this.aura.calcula(this.escena, this.cam.c, dt, this.fza[0], this.fza[1], this.an[0].s || 3, this.an[1].s || 3, f.map((q, i) => this.llama(q, i, pos[i], MOT))); const r = this.r; r.setRenderTarget(this.post.rt); r.setClearColor(0x120628, 1); r.clear(); r.render(this.escena, this.cam.c); this.post.saca(this.aura.a.texture); r.setRenderTarget(null);
  }
  /* Dónde está el cuerpo que arde: el medio sale de los huesos, así que una voltereta también se lleva su fuego. */
  llama(q, i, p, MOT) { const H = MOT.LUCHADORES[q.id].alto, c = this.p[i].hueso("torso"), a = this.an[i], salto = Math.abs(p[0] - (a.lx == null ? p[0] : a.lx)) > 1.2, largo = q.e === "embiste" || q.e === "vuela"; a.lx = p[0]; return [c.x, c.y, H * .55, H * (largo ? .95 : .55), salto ? 1 : q.e === "embiste" || q.e === "atras" ? .8 : .95]; }
  guarda(est) { est.f.forEach((q, i) => { this.an[i].px = q.x; this.an[i].py = q.y; }); }
  /* Fotos de cada uno para el menú y los marcadores: el mismo modelo, en su propia escena. */
  retratos(MOT) {
    const r = this.r, out = {}; for (const id of MOT.ORDEN) {
      const p = new Personaje(id, 0, { fantasmas: 0 }), e = new THREE.Scene(), est = MOT.nueva({ quien: [id, id] }); e.add(p.grupo); est.fase = "pelea"; est.f[0].x = 0; est.f[1].x = 4; p.filo = .2;
      const H = MOT.LUCHADORES[id].alto, foto = (w, h, cam, mir, fov) => { const c = new THREE.PerspectiveCamera(fov, w / h, .1, 50), rt = new THREE.WebGLRenderTarget(w, h, { samples: 4 }), px = new Uint8Array(w * h * 4); c.position.set(...cam); c.lookAt(...mir); c.updateMatrixWorld(); p.u.uAspecto.value = w / h; for (let i = 0; i < 2; i++) p.pinta(est.f[0], est.f[1], est, MOT.LUCHADORES[id], MOT.PODERES, .4, .5, 0, 0, false); r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(e, c); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); rt.dispose(); const q = document.createElement("canvas"); q.width = w; q.height = h; const g = q.getContext("2d"), im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (y * w + x) * 4, b = ((h - 1 - y) * w + x) * 4; for (let k = 0; k < 3; k++) { const v = Math.min(1, px[a + k] / 255); im.data[b + k] = 255 * (v < .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055); } im.data[b + 3] = px[a + 3]; } g.putImageData(im, 0, 0); return q.toDataURL("image/png"); };
      out[id] = { cara: foto(160, 160, [1.7, H - .1, 2.3], [.05, H - .24, 0], 19), cuerpo: foto(460, 620, [2.2, H * .62, 4.2], [.02, H * .52, 0], 29) };
    } return out;
  }
  libera() { this.r.dispose(); this.r.forceContextLoss && this.r.forceContextLoss(); }
}
