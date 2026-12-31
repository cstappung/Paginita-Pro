/* El supermercado: góndolas con mercadería, congeladores, las cámaras de frío
   con sus cortinas y palancas, y las pisadas que ella va a seguir. */
import * as THREE from "three";
import M from "../../../../juegos/trastienda/motor/mapa.js";
import S from "../../../../juegos/trastienda/motor/super.js";
import { bola } from "../vapor.js";
const RUBROS = ["CONSERVAS", "PASTAS Y ARROZ", "LIMPIEZA", "BEBIDAS", "GALLETAS", "MASCOTAS", "DESAYUNO", "PAÑALES", "ACEITES", "SOPAS", "JUGOS", "ASEO PERSONAL", "SNACKS", "AZÚCAR Y SAL", "PAN ENVASADO"];
const REP = [0.16, 0.54, 0.90, 1.26], FILAS = ["filaCajas", "filaLatas", "filaBotellas", "filaBolsas"], NP = 420;
export function crea({ ctx, mapa, mat, G, pon, r, tela, metal, cartel }) {
  const { GIROS } = M, ALTO = mapa.ALTO, BL = metal(.60, .60, .56), COL = [[.36, .045, .035], [.46, .32, .06], [.05, .11, .26], [.06, .20, .09], [.46, .43, .36], [.38, .16, .045], [.17, .05, .13], [.09, .23, .24], [.44, .24, .25]].map(c => tela(...c));
  mat.X.mojado.value.forEach((v, i) => { const o = mapa.mojado[i]; if (o) v.set(o.x, o.z, o.a, o.b); else v.set(0, 0, 0, 0); });
  mapa.mojado.forEach((o, i) => { if (i % 2 === 0) pon("aviso", o.x + (i % 4 ? 0.75 : -0.75), 0, o.z + o.b * 0.6, r() * 3, tela(.72, .50, .03)); });
  const pasillo = x => Math.round((x - 1.2) / 3);
  mapa.camaras.forEach(c => { pon("persianaCaja", c.x, 0, c.za - 0.10, Math.PI, BL); pon("persianaCaja", c.x, 0, c.zb + 0.10, 0, BL); pon("evaporador", c.x, ALTO, c.z - 1.1, 0, BL); for (let k = 0; k < 5; k++) { const l = k % 2 ? 1 : -1; if (r() < 0.8) pon("colgante", c.x + l * (1.22 + r() * 0.16), ALTO - 0.4, c.za + 0.9 + k * 0.95, r() * 6, tela(.10 + r() * 0.05, .030, .026), [0.85, 1.15, 0.85]); } });

  const tapas = [], cortinas = [], mandos = [], hielos = []; let pisadas = null, rojo = null, azul = null, niebla = [], pT = 0;
  return {
    suyo(q) {
      const ry = q.g * Math.PI / 2;
      if (q.t === "gondola") {
        for (const k of ["gondola", "gondolaLejos"]) pon(k, q.x, 0, q.z, ry, BL); const a = pasillo(q.x), n = a * 3 + (q.z > 20 ? 1 : 0);
        for (const l of [-1, 1]) REP.forEach((y, i) => { if (r() < 0.17) return; const f = r() < 0.72 ? FILAS[(n + (l > 0 ? 1 : 0)) % 4] : FILAS[r.ent(0, 3)], d = (i ? 0.355 : 0.415) - 0.075, x = q.x + Math.sin(ry) * l * d, z = q.z + Math.cos(ry) * l * d; const g = ry + (l < 0 ? Math.PI : 0) + (r() - 0.5) * 0.012, c = COL[(n * 2 + i + r.ent(0, 2)) % COL.length]; for (const k of [f, f + "Lejos"]) pon(k, x, y + 0.002, z, g, c, [1, i === 3 ? 1.12 : 1, 1]); }); return true;
      }
      if (q.t === "nevera") { pon("neveraFondo", q.x, 0, q.z, ry, [1, 1, 1].map((_, i) => [1.45, 1.5, 1.9][i])); return true; }
      if (q.t === "vitrina") { pon("vitrina", q.x, 0, q.z, ry, BL); for (const y of [0.216, 0.596, 0.956, 1.316]) if (r() < 0.7) pon(r() < 0.6 ? "filaBotellas" : "filaCajas", q.x + Math.sin(ry) * 0.12, y, q.z + Math.cos(ry) * 0.12, ry, COL[r.ent(0, 8)], [0.96, 1, 1]); return true; }
      if (q.t === "cajera") { pon("cajera", q.x, 0, q.z, ry, metal(.50, .50, .46)); return true; } if (q.t === "carrito") { pon("carrito", q.x, 0, q.z, ry + (q.gira || 0), tela(.55, .05, .04)); return true; }
      if (q.t === "rack") { pon("rack", q.x, 0, q.z, ry, tela(.62, .22, .03)); return true; } if (q.t === "pallet") { pon("pallet", q.x, 0, q.z, ry); return true; } if (q.t === "mando") { pon("mando", q.x + Math.sin(ry) * 0.06, 0, q.z + Math.cos(ry) * 0.06, ry, metal(.58, .40, .04)); return true; }
      return false;
    },
    monta(h) {
      const suelta = h.suelta;
      // Tapas: la de un lado, fija; la otra corre al abrir
      mapa.neveras.forEach(o => { const g = new THREE.Group(), a = suelta("neveraTapa"), b = suelta("neveraTapa"); a.position.set(-0.42, 0.858, 0); b.position.set(0.42, 0.872, 0); g.add(a, b); g.position.set(o.m.x, 0, o.m.z); g.rotation.y = o.m.g * Math.PI / 2; G.add(g); tapas.push({ g, b, v: 0 }); });
      const gl = new THREE.CircleGeometry(0.054, 24), bo = bola();
      mapa.camaras.forEach((c, k) => {
        cortinas.push([c.za - 0.02, c.zb + 0.02].map((z, n) => { const g = new THREE.Group(), q = suelta("persiana", BL); g.add(q); g.position.set(c.x, 0, z); g.rotation.y = n ? 0 : Math.PI; G.add(g); return { g, q, v: 0, golpe: 0, pan: 0 }; }));
        c.mandos.forEach((o, n) => { const a = o.g * Math.PI / 2, s = Math.sin(a), co = Math.cos(a), zz = o.z + (n ? -0.04 : 0.04), q = suelta("mandoPalanca", [1, 1, 1]); q.rotation.order = "YXZ"; q.position.set(o.x + s * 0.045, 1.18, zz + co * 0.045); q.rotation.y = a; const l = new THREE.Mesh(gl, new THREE.MeshBasicMaterial({ color: 0 })); l.position.set(o.x + s * 0.022, 1.475, zz + co * 0.022); l.rotation.y = a; const ha = new THREE.Sprite(new THREE.SpriteMaterial({ map: bo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0 })); ha.position.set(o.x + s * 0.05, 1.475, zz + co * 0.05); ha.scale.setScalar(0.5); G.add(l, ha); mandos.push({ q, l, ha, k, v: 0, x: o.x + s * 0.7, z: zz + co * 0.7 }); });
      });
      rojo = new THREE.PointLight(0xff2a14, 0, 7, 1.6); azul = new THREE.PointLight(0x9fd4ff, 0, 9, 1.3); G.add(rojo, azul);
      niebla = Array.from({ length: 10 }, () => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: bo, depthWrite: false, transparent: true, color: 0x9fb4bd, opacity: 0 })); q.visible = false; G.add(q); return q; });
      // Carteles de pasillo, colgados al comienzo de cada uno, y ofertas en las puntas
      for (let a = 0; a < 15; a++) { const x = 1.2 + a * 3 + 0.0, q = cartel(1.3, 0.52, 520, 208, (c, w, al) => { c.fillStyle = "#7c0d0b"; c.fillRect(0, 0, w, al); c.fillStyle = "#f2e6c8"; c.fillRect(12, 12, 150, al - 24); c.fillStyle = "#7c0d0b"; c.font = "800 128px Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(a + 1, 87, al / 2 + 8, 136); c.fillStyle = "#f2e6c8"; c.textAlign = "left"; c.font = "800 44px Arial, sans-serif"; const [p, ...o] = RUBROS[a].split(" "); if (o.length) { c.fillText(p, 184, 78, 322); c.fillText(o.join(" "), 184, 134, 322); } else c.fillText(p, 184, al / 2, 322); }); { const rev = new THREE.Mesh(q.geometry, q.material); rev.rotation.y = Math.PI; q.add(rev); } // por detrás se lee igual, no al revés
        q.material.color.setScalar(0.34); q.position.set(x, 2.95, 8.4); q.rotation.y = Math.PI; if (a === 6) q.rotation.z = -0.16; G.add(q); hielos.push(q); for (const l of [-0.5, 0.5]) { const h2 = suelta("traba", metal(.2, .2, .2)); h2.scale.set(0.56, 0.12, 0.2); h2.rotation.z = Math.PI / 2; h2.position.set(x + l, 3.56, 8.4); h2.castShadow = false; } }
      hielos.length = 0;
      // Las pisadas: calcos en el piso, uno por paso. Lo que se desvanece ya no le sirve.
      const g = new THREE.PlaneGeometry(0.125, 0.31).rotateX(-Math.PI / 2), at = new THREE.InstancedBufferAttribute(new Float32Array(NP), 1); g.setAttribute("aVive", at);
      pisadas = new THREE.InstancedMesh(g, mat.hecho({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { vert: "attribute float aVive; varying float vVive; varying vec2 vU;\n", vertPos: "vVive = aVive; vU = uv;", decl: "varying float vVive; varying vec2 vU;\n", cuerpo: /* glsl */`
        vec2 q = (vU - .5) * vec2(.125, .31); float pl = length((q - vec2(0., .040)) / vec2(.047 - .010 * smoothstep(.02, -.06, q.y), .092)), ta = length((q - vec2(0., -.098)) / vec2(.036, .042)), f = min(pl, ta), a = smoothstep(1.04, .92, f), dib = mix(1., smoothstep(.30, .46, abs(fract(q.y / .0165) - .5)), step(pl, ta) * .75), me = texture2D(tMugre, vMun.xz * 3.1).b;
        diffuseColor = vec4(vec3(.030, .020, .014), a * (.5 + .5 * dib) * smoothstep(.0, .55, vVive) * (.55 + .7 * me)); if (diffuseColor.a < .01) discard; rug = .30; vec4 D, I; plano(vMun, 0., D, I); nMun = vec3(0., 1., 0.); E = irrad(D, I, vMun);` }), NP); pisadas.frustumCulled = false; pisadas.renderOrder = 1; pisadas.receiveShadow = true; pisadas.count = 0; G.add(pisadas); pisadas.userData.at = at;
    },
    golpea(k, boca) { const c = cortinas[k]; if (!c) return; const q = c[boca > 0 ? 1 : 0]; q.golpe = 1; q.pan = Math.min(1, q.pan + 0.16); },
    cuadro(est, T, dt, p) {
      const o = est.sup, e = (v, m, k) => v + (m - v) * (1 - Math.exp(-dt * k)), de = ctx.ajustes.destellos, m4 = this.m4 || (this.m4 = new THREE.Matrix4()), q4 = this.q4 || (this.q4 = new THREE.Quaternion()), Y = this.Y || (this.Y = new THREE.Vector3(0, 1, 0)), v3 = this.v3 || (this.v3 = new THREE.Vector3()), u3 = this.u3 || (this.u3 = new THREE.Vector3(1, 1, 1));
      const ab = []; for (const j of est.jug) if (j.haz > 0 && j.hazQ === "nevera") ab[j.hazI] = j.haz;
      tapas.forEach((t, i) => { t.v = e(t.v, o.nev[i] ? (ab[i] || 0) * 0.9 : 1, 10); t.b.position.x = 0.42 - t.v * 0.74; });
      let presa = -1; o.cam.forEach((c, k) => {
        const C = mapa.camaras[k], cer = c.st === 1 || c.st === 2 ? 1 : 0; if (c.st === 1 && est.inq.est === "encerrada" && est.inq.cam === k) presa = k;
        cortinas[k].forEach((q, n) => { q.v = c.st === 3 ? e(q.v, 0.42, 6) : cer ? Math.min(1, q.v + dt / 0.34 * (0.4 + q.v)) : e(q.v, 0, 2.4); q.golpe *= Math.exp(-dt * 7); if (c.st === 0) q.pan = 0; const s = 0.07 + 0.93 * q.v; q.q.scale.y = s; q.q.position.y = 2.12 * (1 - s); q.q.position.z = q.golpe * 0.16 * Math.abs(Math.sin(T * 38)); q.g.rotation.z = c.st === 3 ? (n ? 0.10 : -0.08) : 0; q.q.rotation.x = -q.pan * 0.05; });
        void C;
      });
      let cer = null, dm = 1e9; mandos.forEach(m => {
        const c = o.cam[m.k], hay = o.ocupa[m.k], frio = m.k === presa, d = Math.hypot(m.x - p.x, m.z - p.z); m.v = e(m.v, c.st ? 1 : 0, c.st ? 26 : 6); m.q.rotation.x = -0.95 + m.v * 1.9 + (frio ? Math.sin(T * 40) * 0.015 : 0);
        const w = c.st === 3 ? 0 : c.st === 2 ? 0.9 : frio ? 0.65 + 0.35 * Math.sin(T * 9) : 1, R = c.st === 2 || frio ? [0.6, 1.5, 2.6] : hay ? [3.4, 0.12, 0.05] : [0.08, 0.55, 0.16]; m.l.material.color.setRGB(R[0] * w, R[1] * w, R[2] * w); const hh = (hay || c.st === 2 || frio ? 0.16 : 0.03) * w; m.ha.material.color.setRGB(R[0] * hh, R[1] * hh, R[2] * hh); if (hay && c.st === 0 && d < dm) { dm = d; cer = m; }
      });
      rojo.intensity = e(rojo.intensity, cer && dm < 12 ? 1.1 : 0, 10); if (cer) rojo.position.set(cer.x, 1.6, cer.z);
      const k = presa >= 0 ? presa : o.cam.findIndex(c => c.st === 2), f = presa >= 0 ? o.cam[presa].frio : k >= 0 ? 1 : 0; if (k >= 0) { const C = mapa.camaras[k]; azul.position.set(C.x, 2.9, C.z); }
      azul.intensity = e(azul.intensity, k >= 0 ? 1.5 + f * 4 : 0, 4);
      niebla.forEach((q, i) => { const C = mapa.camaras[k]; if (!C) { q.visible = false; return; } const u = (T * 0.16 + i * 0.1) % 1, l = i % 2 ? 1 : -1, z = l > 0 ? C.zb + 0.15 + u * 1.3 : C.za - 0.15 - u * 1.3; q.visible = true; q.position.set(C.x + Math.sin(i * 2.4) * 0.8, 0.12 + u * 0.2, z); q.scale.set(1.2 + u * 1.4, 0.45 + u * 0.4, 1); q.material.opacity = 0.16 * (0.3 + f) * Math.sin(u * Math.PI); }); void de;
      for (const i in o.cam) if (o.cam[i].st === 2 && !hielos[i] && ctx.congela) { hielos[i] = 1; ctx.congela(G, mapa.camaras[i], +i, o.presas > 1 || o.gana ? (o.cam[i].quien || 0) : 0, est.inq.boca || 1); }
      if ((pT -= dt) < 0) { // las pisadas no cambian tan rápido: diez veces por segundo basta
        pT = 0.1; const at = pisadas.userData.at, vida = S.R.dura[o.madre]; let n = 0; for (let i = o.ras.length - 1; i >= 0 && n < NP; i--) { const u = o.ras[i], v = 1 - (est.t - u.t) / vida; if (v <= 0) break; if ((u.x - p.x) ** 2 + (u.z - p.z) ** 2 > 460) continue; const l = i % 2 ? 0.085 : -0.085, c = Math.cos(u.g), s = Math.sin(u.g); m4.compose(v3.set(u.x + c * l, 0.004, u.z - s * l), q4.setFromAxisAngle(Y, u.g), u3); pisadas.setMatrixAt(n, m4); at.array[n++] = v; } pisadas.count = n; pisadas.instanceMatrix.needsUpdate = true; at.needsUpdate = true;
      }
    },
    suelta() { mat.X.mojado.value.forEach(v => v.set(0, 0, 0, 0)); },
  };
}
