/* El hospital: lo que se bota, los cortafuegos, los letreros y las balizas. */
import * as THREE from "three";
import M from "../../../../juegos/trastienda/motor/mapa.js";
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]], sua = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
export function crea({ ctx, mapa, luz, G, pon, r, NOR, tela, metal, cartel }) {
  const { CEL, N, GIROS } = M, ALTO = mapa.ALTO, s = mapa.s, BLANCO = metal(.56, .57, .50), TIN = { camilla: tela(.075, .10, .095), ruedas: tela(.045, .05, .055), carro: metal(.50, .58, .55), catre: tela(.52, .55, .47), repisa: BLANCO, biombo: tela(.40, .50, .43), percha: [1, 1, 1] };
  let suelta;
  /* --- lo que no se mueve --- */
  // Pasamanos en los muros largos, donde no hay nada apoyado
  for (const t of luz.hoja.lista) { if (t.tipo !== 1 || t.n < 12) continue; const n = NOR[t.g], p = (t.a + (t.g < 2 ? 1 : 0)) * CEL; for (let b = 0.7; b < t.n * CEL - 0.6; b += 1) { const e = t.b0 * CEL + b, x = t.g % 2 ? p : e, z = t.g % 2 ? e : p; if (!mapa.muebles.some(q => !q.mio && Math.abs(q.x - x - n[0] * 0.2) < q.hx + 0.45 && Math.abs(q.z - z - n[2] * 0.2) < q.hz + 0.45)) pon("baranda", x, 0, z, t.g * Math.PI / 2, [1, 1, 1]); } }
  // Las balizas rojas: una cada tantos metros, a mano derecha de quien corre
  const balizas = []; mapa.ruta.forEach((o, i) => { if (i % 5 !== 2 || i >= mapa.dirs.length) return; const D = DIR[mapa.dirs[i]], n = [-D[1], D[0]]; let l = 0; while (l < 12 && s[Math.floor((o.z + n[1] * l * 0.1) / CEL) * N + Math.floor((o.x + n[0] * l * 0.1) / CEL)] !== 1) l++; if (l >= 12 && D[1] === 0) return; let k = 0; while (k < 2) { const a = Math.floor((o.x + n[0] * k) / CEL), b = Math.floor((o.z + n[1] * k) / CEL); if (s[b * N + a] === 1) break; k += 0.05; } if (k >= 1.9) return; const x = (n[0] ? (n[0] > 0 ? Math.floor((o.x + k) / CEL) * CEL : Math.floor((o.x - k) / CEL + 1) * CEL) : o.x), z = (n[1] ? (n[1] > 0 ? Math.floor((o.z + k) / CEL) * CEL : Math.floor((o.z - k) / CEL + 1) * CEL) : o.z), g = Math.atan2(-n[0], -n[1]); pon("sirena", x, 2.32, z, g, metal(.35, .07, .05)); balizas.push({ x: x - n[0] * 0.12, z: z - n[1] * 0.12, i }); });
  const marcos = mapa.cortes.map(c => ({ c, D: DIR[c.d], ry: Math.atan2(DIR[c.d][0], DIR[c.d][1]), e: c.ancho / 1.66 }));
  marcos.forEach(o => pon("marcoFuego", o.c.x, 0, o.c.z, o.ry, metal(.36, .10, .075), [o.e, 1, 1]));
  { const p = mapa.pabellon, D = DIR[p.d]; pon("marcoFuego", p.x + D[0] * 0.02, 0, p.z + D[1] * 0.02, Math.atan2(D[0], D[1]), metal(.36, .10, .075)); }
  mapa.letreros.forEach(o => { const D = DIR[o.d]; pon("letrero", o.x, ALTO, o.z, Math.atan2(-D[0], -D[1]), BLANCO, 1, 0, o.miente ? 0.13 : 0); });

  const botes = [], puertas = [], signos = []; let pab = null, luces = [], ojo = null;
  return {
    suyo(q) { if (q.mio) return true; const t = TIN[q.t]; if (!t) return false; pon(q.t, q.x, 0, q.z, q.g * Math.PI / 2 + (q.t === "ruedas" ? q.v * 1.6 - 0.8 : 0), t); return true; },
    monta(h) {
      suelta = h.suelta;
      // Cada cosa que se bota gira sobre el canto que da al pasillo
      mapa.tumbables.forEach(t => { const q = suelta(t.t, TIN[t.t]), piv = new THREE.Group(), g = new THREE.Group(), f = M.MUEBLES[t.t][1]; q.position.z = -f; piv.position.z = f; piv.add(q); g.add(piv); g.position.set(t.x, 0, t.z); g.rotation.y = t.g * Math.PI / 2; G.add(g); botes.push({ g, piv, t, va: 0, corre: 0, baja: { percha: 0.10, repisa: 0, biombo: 0 }[t.t] }); });
      const hojas = (o, x, z, ry, e) => [-1, 1].map(l => { const g = new THREE.Group(), q = suelta("hojaFuego", metal(.42, .13, .09)); if (l > 0) { q.rotation.y = Math.PI; } g.add(q); g.scale.x = e; const c = Math.cos(ry), se = Math.sin(ry), a = l * 0.80 * e; g.position.set(x + c * a, 0, z - se * a); G.add(g); return { g, q, l }; });
      marcos.forEach(o => { const t = suelta("traba", metal(.62, .44, .05)); t.scale.x = o.e; t.visible = false; puertas.push({ ...o, hs: hojas(o, o.c.x, o.c.z, o.ry, o.e), traba: t, v: 0, rota: 0, golpe: 0 }); });
      { const p = mapa.pabellon, D = DIR[p.d], ry = Math.atan2(D[0], D[1]); pab = { hs: hojas(null, p.x + D[0] * 0.05, p.z + D[1] * 0.05, ry, 1), ry, v: 0 }; }
      // Los letreros: caja de luz verde con la flecha. El que miente cuelga chueco, titila y trae una letra cambiada.
      const FL = ["M0 -46 L40 0 L16 0 L16 46 L-16 46 L-16 0 L-40 0 Z"], cara = (hacia, miente) => cartel(1.42, 0.27, 852, 162, (c, w, a) => { c.fillStyle = miente ? "#0a3d20" : "#04512a"; c.fillRect(0, 0, w, a); c.fillStyle = "#e9ffe9"; c.save(); c.translate(hacia > 0 ? w - 78 : 78, a / 2); c.rotate(hacia * Math.PI / 2); c.fill(new Path2D(FL[0])); c.restore(); c.font = "800 88px Arial, sans-serif"; c.textBaseline = "middle"; c.textAlign = "center"; c.fillText(miente ? "URGENCAIS" : "URGENCIAS", hacia > 0 ? w / 2 - 50 : w / 2 + 50, a / 2 + 6, w - 200); });
      mapa.letreros.forEach(o => { const D = DIR[o.d], g = new THREE.Group(), a = cara(o.hacia, o.miente); a.position.set(0, -0.25, 0.047); g.add(a); g.position.set(o.x, ALTO, o.z); g.rotation.set(0, Math.atan2(-D[0], -D[1]), o.miente ? 0.13 : 0, "YXZ"); G.add(g); signos.push({ m: a.material, o }); });
      { const q = cartel(0.62, 0.19, 372, 114, (c, w, a) => { c.fillStyle = "#021a0a"; c.fillRect(0, 0, w, a); c.fillStyle = "#c8ffd8"; c.font = "800 66px Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("URGENCIAS", w / 2, a / 2 + 4, w - 20); }); h.letrero.material.map = q.material.map; h.letrero.scale.x = 0.62 / 0.42; }
      // Dos luces rojas que saltan a las balizas más cercanas, y un vidrio encendido en cada una
      luces = [0, 1].map(() => { const l = new THREE.PointLight(0xff2210, 0, 13, 1.5); G.add(l); return l; }); const gl = new THREE.SphereGeometry(0.047, 12, 8); ojo = new THREE.InstancedMesh(gl, new THREE.MeshBasicMaterial({ color: 0x000000 }), balizas.length); const m4 = new THREE.Matrix4(); balizas.forEach((b, i) => ojo.setMatrixAt(i, m4.makeTranslation(b.x, 2.32, b.z))); ojo.frustumCulled = false; G.add(ojo);
    },
    golpea(k, f) { if (puertas[k]) puertas[k].golpe = f; },
    cuadro(est, T, dt, p) {
      const o = est.hos, des = ctx.ajustes.destellos, on = o.alarma ? 1 : 0; void N;
      botes.forEach((b, i) => {
        const d = Math.hypot(b.t.x - p.x, b.t.z - p.z); b.g.visible = d < 26; const v = o.tum[i]; if (!v && !b.va) return;
        const u = Math.max(0, Math.min(1, (est.t - o.tumT[i]) / 0.55)), A = b.t.t === "biombo" ? 1.50 : 1.52, reb = u >= 1 ? 0 : 0, k = u * u; b.va = 1; b.piv.rotation.x = A * k + reb; b.piv.position.y = b.baja * k; if (b.t.t === "biombo") b.piv.position.y = 0.05 * k;
        if (v === 2) { b.corre = Math.min(1, b.corre + dt * 2.2); } const c = sua(b.corre), l = i % 2 ? 1 : -1; b.g.rotation.y = b.t.g * Math.PI / 2 + c * l * 1.05; const n = [Math.cos(b.t.g * Math.PI / 2), -Math.sin(b.t.g * Math.PI / 2)]; b.g.position.set(b.t.x + n[0] * l * 0.35 * c - GIROS[b.t.g][0] * 0.10 * c, 0, b.t.z + n[1] * l * 0.35 * c - GIROS[b.t.g][1] * 0.10 * c);
      });
      const usa = [0, 0, 0], abre = [0, 0, 0]; for (const j of est.jug) if (j.haz > 0 && j.mira) { if (j.hazQ === "cortafuego") usa[j.hazI] = j.haz; else if (j.hazQ === "destraba") abre[j.hazI] = j.haz; }
      puertas.forEach((q, i) => {
        const st = o.cor[i], meta = st === 1 ? 1 : st === 2 ? q.v : sua(usa[i] * 1.15) * 0.98; q.v += (meta - q.v) * (1 - Math.exp(-dt * (st === 1 ? 30 : usa[i] ? 24 : 7))); q.golpe *= Math.exp(-dt * 6); if (st === 2) q.rota = Math.min(1, q.rota + dt * 2.6); else q.rota = 0;
        const g = Math.sin(T * 47) * q.golpe; q.hs.forEach((h, n) => { const ab = -h.l * 1.53 * (1 - q.v), te = g * 0.05 * h.l; h.g.rotation.set(0, q.ry + ab + te, 0, "YXZ"); h.g.position.y = 0;
          if (q.rota) { const u = q.rota * q.rota; if (n) { h.g.rotation.set(u * 1.5, q.ry, 0, "YXZ"); h.g.position.y = 0.03 * u; } else h.g.rotation.set(0, q.ry - h.l * -1.25 * u, u * 0.07, "YXZ"); } });
        const pu = st === 1 ? 1 : usa[i]; q.traba.visible = (pu > 0.45 || abre[i] > 0) && st !== 2; if (q.traba.visible) { const b = st === 1 ? 1 - sua(abre[i] * 1.1) : sua((pu - 0.45) / 0.5); q.traba.position.set(q.c.x + q.D[0] * 0.13 + g * 0.012, 1.24 + (1 - b) * 0.35, q.c.z + q.D[1] * 0.13); q.traba.rotation.set(0, q.ry, (1 - b) * 0.5, "YXZ"); }
      });
      if (pab) { pab.v += (on - pab.v) * (1 - Math.exp(-dt * 9)); pab.hs.forEach(h => { h.g.rotation.y = pab.ry + h.l * 1.45 * pab.v; }); }
      signos.forEach((q, i) => { let v = 1.15; if (q.o.miente) { const a = Math.sin(Math.floor(T * 11 + i * 7) * 12.9898) * 43758.5453, f = a - Math.floor(a); v = des ? (f > 0.72 ? 0.12 : 0.55) : 0.5; } q.m.color.setScalar(v); });
      // Las balizas laten despacio (una vuelta por segundo): nada de destellos secos
      const la = on ? (des ? Math.pow(0.5 + 0.5 * Math.sin(T * 5.6), 2) : 0.4) : 0; ojo.material.color.setRGB(0.05 + 7 * la, 0.01 + 0.35 * la, 0.008 + 0.18 * la);
      let a = null, b = null, da = 1e9, db = 1e9; for (const q of balizas) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < da) { b = a; db = da; a = q; da = d; } else if (d < db) { b = q; db = d; } } [a, b].forEach((q, i) => { if (!q) return; luces[i].position.set(q.x, 2.2, q.z); luces[i].intensity = 3.0 * la * Math.min(1, Math.max(0, (13 - (i ? db : da)) / 3)); });
    },
  };
}
