// El arma en primera persona. La cámara está fija en el origen mirando a -z;
// aquí se mueven el arma, las manos y lo que sale de ellas. No decide nada del
// juego: recibe el estado `e` de cada cuadro (el trato está en ../ARMAS.md).
import * as THREE from 'three';
import { ARSENAL, LANZABLES } from 'yemas2/arsenal';
const sello = new URL(import.meta.url).search, trae = (r) => import(new URL(r + sello, import.meta.url).href);
const [{ baja, arma, listo, tomas }, { Mano, tomaNueva, copia, mezcla, lleva }, { Particulas, Caidos, HUMO, CHISPA, ESTRELLA, HALO, LENGUA }, { evalua, tramo, suave, tope, hacia, Resorte }, { guion, SACA, BAJA }] = await Promise.all(['./modelos.js', './manos.js', './efectos.js', './pistas.js', './guiones.js'].map(trae));

const G = Math.PI / 180, V3 = () => new THREE.Vector3(), CERO = [0, 0, 0, 0, 0, 0], IDENT = new THREE.Quaternion(), azar = (a, b) => a + (b - a) * Math.random();
// Por dónde queda el codo izquierdo: al tirar de algo el brazo viene de lado y no tapa el arma.
const CODO = [-.25, -.46, .02], CODOS = { tira: [-.62, -.30, -.16], tiraya: [-.60, -.34, -.10] };
const FUEGO = new THREE.Color(5, 2.1, .55), FUEGO_M = new THREE.Color(4.6, 1.0, 2.4), HUMOC = new THREE.Color(.30, .29, .28);
// La malla de unos huesos sueltos (un cargador que cae, un cartucho): comparte vértices con el arma.
export function trozo(M, nombres) {
  const k = nombres.join(); M.trozos ??= {}; if (M.trozos[k]) return M.trozos[k]; const s = new Set(M.huesos.flatMap((h, i) => (nombres.includes(h.n) ? [i] : []))), h = M.geo.attributes.skinIndex.array, w = M.geo.attributes.skinWeight.array, I = M.geo.index.array, r = [];
  for (let i = 0; i < I.length; i += 3) { const v = I[i]; if (s.has(h[v * 4]) && w[v * 4] > 127) r.push(I[i], I[i + 1], I[i + 2]); }
  const g = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'materia', 'uvA']) if (M.geo.attributes[n]) g.setAttribute(n, M.geo.attributes[n]); g.setIndex(r); g.boundingSphere = M.geo.boundingSphere; g.userData.compartido = true; return (M.trozos[k] = g);
}
let latonera = null; const vainas = new Map();
function vaina(r, l, color) {
  const k = `${r},${l},${color}`; if (!vainas.has(k)) { const c = color ? .3 : 1; vainas.set(k, new THREE.LatheGeometry([[0, -.5], [r * .92, -.5], [r, -.47], [r, -.42], [r * .82, -.40], [r * .82, -.37], [r * .98, -.34], [r * .96, .3], [r * .86, .5 * c + .3 * (1 - c)], [r * .78, .5], [r * .74, .2], [0, .1]].map(([a, b]) => new THREE.Vector2(a, b * l)), 14).rotateX(-Math.PI / 2)); }
  latonera ??= new Map(); if (!latonera.has(color)) latonera.set(color, new THREE.MeshStandardMaterial({ color: color || 0xd8a548, metalness: color ? .1 : 1, roughness: color ? .5 : .24 })); return new THREE.Mesh(vainas.get(k), latonera.get(color));
}

export function crearVista({ escena, camara, calidad = 'media', alSonar = () => {} }) {
  const raiz = new THREE.Group(), cuerpo = new THREE.Group(); raiz.add(cuerpo); escena.add(raiz); const luz = new THREE.PointLight('#ffb35a', 0, 2.2, 1.7); escena.add(luz);
  const par = new Particulas(calidad === 'baja' ? 36 : 80), caidos = new Caidos(raiz); raiz.add(par.m);
  const armas = new Map(); let id = null, clave = '', a = null, g = null, d = null, T = null, der = null, izq = null, vivo = true;
  const golpe = new Resorte(6, 330, 25), vaiven = new Resorte(6, 120, 15), arrastre = new Resorte(2, 90, 13); vaiven.x[1] = 0;
  let saca = 1, bajando = -1, ap = 0, t = 0, fase = 0, rec = null, recPeso = 0, pAntes = 0, suelta = false, ciclo = 9, abierto = false, aprieta = 0, calor = 0, humea = 0, mejorada = false, tiro = 0, enElAire = false, atras = 0, luzT = 9;
  const capa = new Float64Array(6), w6 = new Float64Array(6), h6 = new Float64Array(6), P = V3(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), B = new THREE.Matrix4(), codo = V3(), u = V3(), w = V3();
  const tI = tomaNueva(), tA = tomaNueva(), tB = tomaNueva(), tD = tomaNueva(), tUlt = tomaNueva(); let vuelve = 0;

  function manos() { const M = listo('manos'); if (!M || der) return; der = new Mano(M, false); izq = new Mano(M, true); raiz.add(der.fuera, izq.fuera); }
  function muestra() {
    const M = listo(id); if (!M) { baja(id).then(() => vivo && !a && muestra(), () => {}); return; } manos();
    const k = id + (mejorada ? '+' : ''); if (!armas.has(k)) { const x = arma(M, mejorada); cuerpo.add(x.grupo); armas.set(k, x); } a = armas.get(k); a.grupo.visible = true; T = tomas(id); golpe.k = g.k ?? 330; golpe.c = g.c ?? 25; for (const b of Object.values(a.huesos)) { b.position.copy(b.userData.reposo); b.quaternion.identity(); b.scale.setScalar(1); }
  }
  const punto = (n, s) => { const p = a?.puntos[n]; return p ? s.fromArray(p).applyMatrix4(cuerpo.matrixWorld) : s.set(.06, -.06, -.6); };
  // La toma `n` llevada al espacio de la cámara, siguiendo al hueso del que cuelga.
  function toma(n, s) { const o = T[n] ?? T.apoyo ?? T.gatillo; copia(s, o); const h = a.huesos[o.h]; return h ? lleva(s, h.matrixWorld) : s; }
  function hueso(n, K, p) { const b = a.huesos[n]; if (!b) return; evalua(K, p, h6); const r = b.userData.reposo; b.position.set(r.x + h6[0], r.y + h6[1], r.z + h6[2]); b.quaternion.setFromEuler(E.set(h6[3] * G, h6[4] * G, h6[5] * G)); }

  const ACCION = {
    suelta() { if (!a?.huesos.cargador) return; const M = a.M, mat = a.mat, h = a.huesos.cargador, r = h.userData.reposo; cuerpo.updateMatrixWorld(true); B.copy(h.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(-r.x, -r.y, -r.z)); u.set(0, -1, 0).transformDirection(cuerpo.matrixWorld); caidos.echa(clave + 'c', () => new THREE.Mesh(trozo(M, ['cargador', ...(g.conCargador ?? [])]), mat), B, w.copy(u).multiplyScalar(1.1), new THREE.Vector3(azar(-1, 1), azar(-1, 1), azar(-2, 2)), .8); },
    'suelta-corredera'() { abierto = false; },
    casquete() { casquete(); },
  };
  function casquete() {
    if (!g.vaina || !a) return; const [r, l, c] = g.vaina, q = cuerpo.quaternion; punto('expulsa', u); w.set(azar(1.0, 1.5), azar(1.0, 1.5), azar(-.1, .45)).applyQuaternion(q);
    caidos.echa(`${r},${l},${c}`, () => vaina(r, l, c), B.compose(u, q, new THREE.Vector3(1, 1, 1)), w, new THREE.Vector3(azar(-18, 18), azar(10, 26), azar(-14, 14)), .9);
  }
  function fogon() {
    punto('boca', u); const f = g.fuego ?? .17, c = mejorada ? FUEGO_M : (g.color && new THREE.Color(...g.color)) || FUEGO; w.set(0, 0, -1).applyQuaternion(cuerpo.quaternion);
    if (f) {
      par.echa({ t: ESTRELLA, p: u, vida: .055, tam: f * azar(.85, 1.2), crece: f * .3, color: c, alfa: 1 }); par.echa({ t: HALO, p: u, vida: .07, tam: f * 2.2, color: c, alfa: .045 });
      u.addScaledVector(w, f * .3); par.echa({ t: LENGUA, p: u, vida: .045, tam: f * .4, largo: 2.2, crece: f * .15, color: c, alfa: .8, giro: Math.atan2(w.y - u.y * w.z / u.z, w.x - u.x * w.z / u.z) }); punto('boca', u);
      for (let i = 0, n = calidad === 'baja' ? 2 : 5; i < n; i++) par.echa({ t: CHISPA, p: u, v: V3().copy(w).multiplyScalar(azar(2, 6)).add(new THREE.Vector3(azar(-1, 1), azar(-.6, 1.2), azar(-1, 1))), vida: azar(.06, .18), tam: .0022, largo: azar(8, 18), color: c, alfa: 1, cae: 5 });
      luz.color.setRGB(c.r / 5, c.g / 5, c.b / 5); luz.position.copy(u).addScaledVector(w, .06); luz.position.y += .05; luzT = 0;
    }
    for (let i = 0; i < (g.humo ? 2 : 0); i++) par.echa({ t: HUMO, p: u, v: V3().copy(w).multiplyScalar(azar(.4, 1.3)).add(new THREE.Vector3(azar(-.1, .1), azar(.05, .3), 0)), vida: azar(.35, .7), tam: .05, crece: .22, color: HUMOC, alfa: .34 * g.humo, gira: azar(-1, 1), freno: 4 });
  }

  const vista = {
    raiz, par, get arma() { return a; },
    equipa(n, { mejorada: m = false } = {}) {
      if (!ARSENAL[n]) return; if (a) a.grupo.visible = false; a = null; id = n; mejorada = m; clave = n + (m ? '+' : ''); g = guion(n); d = { ...ARSENAL[n], ...(m ? ARSENAL[n].mejorada : null) };
      saca = 0; bajando = -1; rec = null; recPeso = 0; abierto = false; ciclo = 9; calor = 0; humea = 0; atras = 0; vuelve = 0; golpe.quieto(); muestra(); alSonar('sacar');
    },
    guarda() { if (bajando < 0) { bajando = 0; alSonar('guardar'); } },
    dispara({ ultima = false } = {}) {
      if (!a || !g) return; tiro++; ciclo = 0; aprieta = 1; calor = Math.min(1, calor + (d.modo === 'auto' ? .035 : .09)); humea = .9; if (ultima && g.abre) abierto = true;
      const s = 1 - ap * .45, q = 1 - ap * .72, l = azar(-1, 1), K = g.pat; golpe.empuja([l * .3 * q + K[0] * q, K[1] * (1 - ap * .8), K[2] * s, K[3] * q * azar(.85, 1.1), K[4] * q * (l * .8 + .2), K[5] * q * (l * .7 - .3)]);
      cuerpo.updateMatrixWorld(true); fogon(); if (g.vaina && d.modo !== 'bomba' && d.modo !== 'cerrojo' && !g.guardaVaina) casquete(); g.alTiro?.(vista);
    },
    enSeco() { aprieta = 1; golpe.empuja([0, 0, .06, 12, 0, 4]); alSonar('seco'); },
    golpea() { golpe.empuja([-.2, .1, -.9, -60, 60, 30]); },
    lanza(tipo) { golpe.empuja([.2, -.6, .1, -30, 0, 60]); void LANZABLES[tipo]; },
    bebe() { golpe.empuja([.2, -.9, .1, -60, 0, 60]); },
    aterriza(f = 1) { vaiven.empuja([0, -.62 * f, .05 * f, -34 * f, 0, 10 * f]); },
    paso(dt, e) {
      dt = Math.min(dt, .1); t += dt; if (!a && id && listo(id)) muestra(); const ver = !!e.ver && !!a && bajando < 1; raiz.visible = ver; luzT += dt; luz.intensity = ver && luzT < .07 ? 1.5 * (g.fuego ?? .17) / .17 * (1 - luzT / .07) ** 2 : 0; if (!a) return;
      ap = e.apunta || 0; const A = suave(ap), L = 1 - A, mov = (e.mov || 0), spr = suave(e.sprint || 0) * L, des = suave(e.desliz || 0) * L, dgr = Math.max(dt, 1 / 240);
      // --- capas suaves: andar, girar, respirar, caer ---
      fase += dt * (5.2 + 3.6 * mov + 3.2 * spr) * (mov > .02 ? 1 : 0); const am = mov * (L * .92 + .08) * (e.aire || des > .5 ? .15 : 1), s1 = Math.sin(fase), s2 = Math.sin(fase * 2), c2 = Math.cos(fase * 2), r = L * .93 + .07;
      arrastre.m[0] = tope((e.dyaw || 0) / dgr, -5, 5); arrastre.m[1] = tope((e.dpitch || 0) / dgr, -4, 4); arrastre.paso(dt); const gx = arrastre.x[0], gy = arrastre.x[1], la = e.lado || 0, ad = e.adelante || 0;
      const M = vaiven.m; M[0] = -la * .006 * L; M[1] = (e.aire ? .010 : 0) - (e.agachado || 0) * .006 * L; M[2] = ad * .007 * L; M[3] = e.aire ? 2.2 * L : 0; M[4] = 0; M[5] = -la * 2.6 * (L * .8 + .2) - (e.agachado || 0) * 4 * L; vaiven.paso(dt); golpe.paso(dt); const X = vaiven.x, K = golpe.x, C = g.cadera, an = tope((camara?.aspect || 1.78) / 1.6, .55, 1);
      const mi = a.puntos.mira ?? [0, .09, 0], ar = Math.sin(Math.PI * A);
      P.set(C[0] * an * L - mi[0] * A, C[1] * L - mi[1] * A - ar * .008, C[2] * L + (-g.ojo - mi[2]) * A);
      P.x += s1 * .0062 * am * (1 + spr) + X[0] + gx * .0042 * r + Math.sin(t * .9) * .0011 * r; P.y += -Math.abs(c2) * .0052 * am * (1 + spr) + .003 * am + X[1] - gy * .0040 * r + Math.sin(t * 1.7) * .0013 * r; P.z += X[2] + s2 * .002 * am;
      let rx = C[3] * L + X[3] + s2 * .55 * am + gy * 1.15 * r + Math.sin(t * 1.7 + .6) * .22 * r, ry = C[4] * L + X[4] - gx * 1.25 * r + s1 * .7 * am, rz = C[5] * L + X[5] + s1 * 1.1 * am + gx * 1.5 * L - ar * 5;
      // --- correr y deslizarse ---
      const S = g.corre ?? [-.035, -.035, .055, -14, 34, 16]; if (spr > 0) { P.x += S[0] * spr + s1 * .016 * spr; P.y += S[1] * spr - Math.abs(s1) * .012 * spr; P.z += S[2] * spr; rx += S[3] * spr + c2 * 2.4 * spr; ry += S[4] * spr + s1 * 4 * spr; rz += S[5] * spr + s1 * 3 * spr; }
      if (des > 0) { P.x -= .03 * des; P.y += .012 * des; rx += 4 * des; rz += 24 * des; ry += 5 * des; }
      // --- sacar y guardar ---
      const suma = (Z, f = 1) => { P.x += Z[0] * f; P.y += Z[1] * f; P.z += Z[2] * f; rx += Z[3] * f; ry += Z[4] * f; rz += Z[5] * f; };
      if (saca < 1) { saca = Math.min(1, saca + dt / (d.sacar || .4)); suma(evalua(SACA, saca, w6)); } if (bajando >= 0) { bajando = Math.min(1, bajando + dt / (d.guardar || .3)); suma(evalua(BAJA, bajando, w6)); }
      // --- recarga: todo sale de e.recarga.p ---
      const R = e.recarga; let pista = null, p = 0;
      if (R) { const n = R.fase === 'entera' ? (R.vacia ? 'vacia' : 'entera') : R.fase; pista = g.recarga?.[n] ?? null; p = tope(R.p, 0, 1); if (rec !== pista) { pAntes = 0; rec = pista; suelta = false; } }
      if (pista) {
        recPeso = 1; evalua(pista.arma, p, capa); for (const [n, H] of Object.entries(pista.huesos ?? {})) hueso(n, H, p); for (const v of pista.ev ?? []) if (v[0] > pAntes && v[0] <= p) { v[1] && alSonar(v[1]); v[2] && golpe.empuja(v[2]); v[3] && ACCION[v[3]]?.(); } if (R.vacia && p < .5) abierto = !!g.abre; pAntes = p; atras = p;
      } else {
        if (rec) { rec = null; vuelve = atras > .9 ? 0 : 1; copia(tUlt, tI); for (const [n, b] of Object.entries(a.huesos)) if (n !== 'raiz' && n !== g.abre) { b.position.copy(b.userData.reposo); b.quaternion.identity(); } if (atras > .9) abierto = false; }
        recPeso *= Math.exp(-dt * 16);
      }
      if (recPeso > .001) suma(capa, recPeso * (1 - A * .15));
      suma(K);
      cuerpo.position.copy(P); cuerpo.quaternion.setFromEuler(E.set(rx * G, ry * G, rz * G));
      // --- mecanismos: corredera, martillo, gatillo ---
      ciclo += dt; aprieta = Math.max(e.gatillo ? 1 : 0, aprieta - dt * 9); const tc = ciclo / (g.ciclo ?? .08), co = tc < 1 ? (tc < .35 ? suave(tc / .35) : 1 - suave((tc - .35) / .65)) : 0, z = Math.max(abierto && tc > .35 ? 1 : 0, co);
      if (g.abre && !pista?.huesos?.[g.abre]) { const b = a.huesos[g.abre], q = b.userData.reposo; b.position.set(q.x, q.y, q.z + z * (a.M.recorrido ?? .034)); }
      const h = a.huesos; if (h.gatillo) h.gatillo.rotation.x = aprieta * (g.gatillo ?? .32); if (h.martillo) h.martillo.rotation.x = (g.abre ? (tc < .12 ? 0 : .62) : .5) * (g.martillo ?? 1); if (h.bala) h.bala.scale.setScalar(e.balas === 0 && !(R && p > .2) ? 0 : 1);
      g.mueve?.(a, { t, dt, e, p, pista, ciclo, tiro, calor, aprieta, THREE, d });
      calor *= Math.exp(-dt * .55); a.mat.userData.u.caliente.value = Math.max(0, calor - .35) * 1.2; cuerpo.updateMatrixWorld(true);
      // --- humo que queda saliendo del cañón ---
      if (humea > 0) { const antes = humea; humea -= dt; if (g.humo && calor > .25 && Math.floor(antes * 14) !== Math.floor(humea * 14)) { punto('boca', u); par.echa({ t: HUMO, p: u, v: new THREE.Vector3(azar(-.03, .03), azar(.12, .24), azar(-.03, .03)), vida: .8, tam: .012, crece: .07, color: HUMOC, alfa: .30 * Math.min(1, humea * 2), freno: 1 }); } }
      par.paso(dt); caidos.paso(dt);
      // --- manos ---
      if (der && T) {
        const qa = pista?.der ? tramo(pista.der, p) : null; if (qa) { toma(qa[0][1], tD); if (qa[2] > 0) mezcla(tD, toma(qa[1][1], tB), suave(qa[2])); } else { toma(spr > .5 || (R && !g.recarga?.dedo) ? 'fuera' : 'gatillo', tD); }
        const fu = Math.max(spr, recPeso, bajando >= 0 ? 1 : 0); toma('gatillo', tA); mezcla(tA, toma('aprieta', tB), 0, aprieta); mezcla(tA, tD, qa ? recPeso : 0, qa ? recPeso : suave(fu * 1.4)); der.pon(tA, codo.set(.27, -.44, .02));
        if (T.apoyo) {
            codo.fromArray(CODO);
          if (pista?.izq) { const [k0, k1, q] = tramo(pista.izq, p); toma(k0[1], tI); codo.fromArray(CODOS[k0[1]] ?? CODO).lerp(u.fromArray(CODOS[k1[1]] ?? CODO), suave(q)); if (q > 0 && k0[1] !== k1[1]) { toma(k1[1], tB); const s = suave(q), ab = Math.sin(Math.PI * q); mezcla(tI, tB, s, suave(q * 1.25 - .12)); tI.p.x += (k1[2] || 0) * ab; tI.p.y += (k1[3] || 0) * ab; tI.p.z += (k1[4] || 0) * ab; for (const f of tI.d) f.slerp(IDENT, ab * .42); } }
          else { toma('apoyo', tI); if (vuelve > 0) { vuelve = Math.max(0, vuelve - dt * 4.5); mezcla(tI, tUlt, suave(vuelve)); } }
          izq.fuera.visible = true; izq.pon(tI, codo);
        } else izq.fuera.visible = false;
      }
    },
    boca(s) { cuerpo.updateMatrixWorld(true); return punto('boca', s); },
    destruir() { vivo = false; caidos.limpia(); par.limpia(); escena.remove(raiz, luz); par.g.dispose(); par.m.material.dispose(); },
  };
  return vista;
}
