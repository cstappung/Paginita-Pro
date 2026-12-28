// El arma en primera persona. La cámara está fija en el origen mirando a -z;
// aquí se mueven el arma, las manos y lo que sale de ellas. No decide nada del
// juego: recibe el estado `e` de cada cuadro (el trato está en ../ARMAS.md).
import * as THREE from 'three';
import { ARSENAL, LANZABLES } from 'yemas2/arsenal';
const sello = new URL(import.meta.url).search, trae = (r) => import(new URL(r + sello, import.meta.url).href);
const [{ baja, arma, listo, tomas }, { Mano, RestoMano, tomaNueva, copia, mezcla, lleva }, { Particulas, Caidos, HUMO, CHISPA, ESTRELLA, HALO, ONDA, LENGUA }, { evalua, tramo, suave, tope, Resorte, Resto }, { guion }, { SACA, BAJA, ACCIONES }] = await Promise.all(['./modelos.js', './manos.js', './efectos.js', './pistas.js', './guiones.js', './acciones.js'].map(trae));

const G = Math.PI / 180, V3 = () => new THREE.Vector3(), CERO = [0, 0, 0, 0, 0, 0], IDENT = new THREE.Quaternion(), azar = (a, b) => a + (b - a) * Math.random(), NADA = 1e-4, UNO = new THREE.Vector3(1, 1, 1);
const entre = (L, p) => L.some(([a, b]) => p >= a && p < b), dentro = (b) => { const v = V3(); for (let x = b; x?.isBone; x = x.parent) v.add(x.userData.reposo); return v; };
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
  let saca = 1, bajando = -1, ap = 0, t = 0, fase = 0, rec = null, recS = 0, recV = 0, pAntes = 0, ciclo = 9, abierto = false, aprieta = 0, calor = 0, humea = 0, mejorada = false, tiro = 0, enElAire = false, atras = 0, luzT = 9, tr = null, ex = null, sube = null, cola = null, seVe = false, teniaObj = false; const vuelven = [];
  const capa = new Float64Array(6), w6 = new Float64Array(6), h6 = new Float64Array(6), P = V3(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), B = new THREE.Matrix4(), codo = V3(), u = V3(), w = V3();
  const tI = tomaNueva(), tA = tomaNueva(), tB = tomaNueva(), tD = tomaNueva(), restoArma = new Resto(6), restoIzq = new RestoMano(.24), restoDer = new RestoMano(.2); let amS = 0, sacaD = .4;

  function manos() { const M = listo('manos'); if (!M || der) return; der = new Mano(M, false); izq = new Mano(M, true); raiz.add(der.fuera, izq.fuera); }
  function muestra() {
    const M = listo(id); if (!M) { baja(id).then(() => vivo && !a && muestra(), () => {}); return; } manos();
    const k = id + (mejorada ? '+' : ''); if (!armas.has(k)) { const x = arma(M, mejorada); cuerpo.add(x.grupo); armas.set(k, x); } a = armas.get(k); a.grupo.visible = true; T = tomas(id); golpe.k = g.k ?? 330; golpe.c = g.c ?? 25; for (const b of Object.values(a.huesos)) { b.position.copy(b.userData.reposo); b.quaternion.identity(); b.scale.setScalar(1); }
  }
  const punto = (n, s) => { const p = a?.puntos[n]; return p ? s.fromArray(p).applyMatrix4(cuerpo.matrixWorld) : s.set(.06, -.06, -.6); };
  // La toma `n` llevada al espacio de la cámara, siguiendo al hueso del que cuelga.
  function toma(n, s) { const o = T[n] ?? T.apoyo ?? T.gatillo; copia(s, o); return sigue(s, o, a.huesos[o.h], cuerpo); }
  // Un hueso escondido (casi sin tamaño) no achica la mano; con `g` la mano sigue al mango pero no gira con él.
  function sigue(s, o, h, base) {
    if (!h) return s; h.matrixWorld.decompose(u, Q, w); if (!o.g) return lleva(s, B.compose(u, Q, UNO));
    u.add(w.copy(o.g).applyQuaternion(Q)); Q.setFromRotationMatrix(base.matrixWorld); s.p.sub(o.g).applyQuaternion(Q).add(u); s.q.premultiply(Q); return s;
  }
  function hueso(n, K, p, x = a) { const b = x.huesos[n]; if (!b) return; evalua(K, p, h6); const r = b.userData.reposo; b.position.set(r.x + h6[0], r.y + h6[1], r.z + h6[2]); b.quaternion.setFromEuler(E.set(h6[3] * G, h6[4] * G, h6[5] * G)); }

  const ACCION = {
    suelta() { for (const [L, v] of g.sueltos ?? [[['cargador', ...(g.conCargador ?? [])], [0, -1.1, 0]]]) echa(a, clave, L, v, cuerpo); },
    casquillos() { cuerpo.updateMatrixWorld(true); const b = a.huesos.casquillos, [r, l, c, R, n] = g.casquillos; for (let i = 0; i < n; i++) { const f = i * 2 * Math.PI / n + Math.PI / 2; u.set(R * Math.cos(f), R * Math.sin(f), .004).applyMatrix4(b.matrixWorld); b.matrixWorld.decompose(w, Q, V3()); w.set(azar(-.25, .25), azar(-.1, .3), azar(.7, 1.3)).applyQuaternion(Q); caidos.echa(`${r},${l},${c}`, () => vaina(r, l, c), B.compose(u, Q, UNO), w, new THREE.Vector3(azar(-9, 9), azar(-9, 9), azar(-9, 9)), .8); } },
    'suelta-corredera'() { abierto = false; },
    casquete() { casquete(); },
  };
  // Unos huesos del arma (o de lo que trae la mano) que salen volando con la velocidad `v`.
  function echa(x, k, L, v, base) {
    const b = x?.huesos[L[0]]; if (!b) return; raiz.updateMatrixWorld(true); b.matrixWorld.decompose(u, Q, w); B.compose(u, Q, UNO).multiply(new THREE.Matrix4().makeTranslation(dentro(b).negate())); w.fromArray(v).applyQuaternion(base.quaternion);
    caidos.echa(k + L[0], () => new THREE.Mesh(trozo(x.M, L), x.mat), B, w, new THREE.Vector3(azar(-3, 3), azar(-3, 3), azar(-3, 3)), .8);
  }
  function casquete() {
    if (!g.vaina || !a) return; const [r, l, c] = g.vaina, q = cuerpo.quaternion; punto('expulsa', u); w.set(azar(1.0, 1.5), azar(1.0, 1.5), azar(-.1, .45)).applyQuaternion(q);
    caidos.echa(`${r},${l},${c}`, () => vaina(r, l, c), B.compose(u, q, UNO), w, new THREE.Vector3(azar(-18, 18), azar(10, 26), azar(-14, 14)), .9);
  }
  function fogon() {
    punto('boca', u); const f = g.fuego ?? .17, c = mejorada ? FUEGO_M : (g.color && new THREE.Color(...g.color)) || FUEGO; w.set(0, 0, -1).applyQuaternion(cuerpo.quaternion);
    if (f) {
      par.echa({ t: ESTRELLA, p: u, vida: .055, tam: f * azar(.85, 1.2), crece: f * .3, color: c, alfa: 1 }); par.echa({ t: HALO, p: u, vida: .07, tam: f * 2.2, color: c, alfa: .045 });
      u.addScaledVector(w, f * .3); par.echa({ t: LENGUA, p: u, vida: .045, tam: f * .4, largo: 2.2, crece: f * .15, color: c, alfa: .8, giro: Math.atan2(w.y - u.y * w.z / u.z, w.x - u.x * w.z / u.z) }); punto('boca', u);
      for (let i = 0, n = calidad === 'baja' ? 2 : 5; i < n; i++) par.echa({ t: CHISPA, p: u, v: V3().copy(w).multiplyScalar(azar(2, 6)).add(new THREE.Vector3(azar(-1, 1), azar(-.6, 1.2), azar(-1, 1))), vida: azar(.06, .18), tam: .0022, largo: azar(8, 18), color: c, alfa: 1, cae: 5 });
      luz.color.setRGB(c.r / 5, c.g / 5, c.b / 5); luz.position.copy(u).addScaledVector(w, .06); luz.position.y += .05; luzT = 0;
    }
    if (g.ondas) for (let i = 0; i < 3; i++) par.echa({ t: ONDA, p: V3().copy(u).addScaledVector(w, .05 + i * .10), vida: .16 + i * .07, tam: .06 + i * .03, crece: .55, color: c, alfa: .55 - i * .12 });
    for (let i = 0; i < (g.humo ? 2 : 0); i++) par.echa({ t: HUMO, p: u, v: V3().copy(w).multiplyScalar(azar(.4, 1.3)).add(new THREE.Vector3(azar(-.1, .1), azar(.05, .3), 0)), vida: azar(.35, .7), tam: .05, crece: .22, color: HUMOC, alfa: .34 * g.humo, gira: azar(-1, 1), freno: 4 });
  }

  // Golpear, lanzar o beber: la mano izquierda trae algo, lo usa y vuelve al arma.
  function haz(n, extra) { if (ex?.o) ex.o.grupo.visible = false; const K = ACCIONES[n]; if (K) ex = { K, t: 0, antes: 0, dura: LANZABLES[n]?.lanzar ?? K.dura, o: null, extra }; }
  function objeto() {
    const { K } = ex, M = listo(K.que); if (!M || !tomas(K.que)?.[K.toma]) { if (!ex.pide) { ex.pide = 1; baja(K.que).catch(() => {}); } return; }
    let o = armas.get('=' + K.que); if (!o) { o = arma(M, false); raiz.add(o.grupo); armas.set('=' + K.que, o); } ex.o = o; ex.T = tomas(K.que)[K.toma];
    if (ex.extra) { const i = M.nombres.indexOf('yema'), c = new THREE.Color(ex.extra); if (i >= 0) { const U = o.mat.userData.u; for (const k of ['pA', 'pB']) { const v = U[k].value[i]; v.set(c.r, c.g, c.b, v.w); } } }
  }
  function mueveObjeto(q) {
    const { K, o } = ex; if (!o) return; const G0 = o.grupo; evalua(K.obj, q, h6); G0.position.set(h6[0], h6[1], h6[2]); G0.quaternion.setFromEuler(E.set(h6[3] * G, h6[4] * G, h6[5] * G)); for (const [n, H] of Object.entries(K.huesos ?? {})) hueso(n, H, q, o);
    G0.visible = !K.ve?.[''] || entre(K.ve[''], q); for (const n in K.ve) if (n && o.huesos[n]) o.huesos[n].scale.setScalar(entre(K.ve[n], q) ? 1 : NADA); G0.updateMatrixWorld(true);
  }

  const LARGO_COLA = .15;
  function monta(n, m, gastado) {
    if (a) a.grupo.visible = false; a = null; id = n; mejorada = m; clave = n + (m ? '+' : ''); g = guion(n); d = { ...ARSENAL[n], ...(m ? ARSENAL[n].mejorada : null) };
    saca = 0; sacaD = Math.max(.22, (d.sacar || .4) - gastado); bajando = -1; rec = null; tr = null; recS = recV = 0; abierto = false; ciclo = 9; calor = 0; humea = 0; atras = 0; vuelven.length = 0; golpe.quieto(); restoArma.quieto(); restoIzq.quieto(); restoDer.quieto(); muestra();
  }

  const vista = {
    raiz, par, get arma() { return a; },
    equipa(n, { mejorada: m = false } = {}) {
      if (!ARSENAL[n]) return; alSonar('sacar', n);
      // Con un arma a la vista, primero baja esa (un instante) y después sube la nueva.
      if (cola || (a && seVe && bajando < 0 && saca > .4)) cola = { n, m, t: cola?.t ?? 0 }; else monta(n, m, 0);
    },
    guarda() { if (bajando < 0) { bajando = 0; alSonar('guardar', id); } },
    dispara({ ultima = false } = {}) {
      if (cola) { monta(cola.n, cola.m, LARGO_COLA); cola = null; saca = 1; }
      if (!a || !g) return; tiro++; ciclo = 0; aprieta = 1; calor = Math.min(1, calor + (d.modo === 'auto' ? .035 : .09)); humea = .9; if (ultima && g.abre && !g.noQueda) abierto = true; if (g.tras && !(ultima && g.trasNoUltima)) { const L = [g.tras].flat(); tr = { K: L[tiro % L.length], t: 0 }; rec = null; }
      const s = 1 - ap * .45, q = 1 - ap * .72, l = azar(-1, 1), K = g.pat; golpe.empuja([l * .3 * q + K[0] * q, K[1] * (1 - ap * .8), K[2] * s, K[3] * q * azar(.85, 1.1), K[4] * q * (l * .8 + .2), K[5] * q * (l * .7 - .3)]);
      cuerpo.updateMatrixWorld(true); fogon(); if (g.vaina && !g.guardaVaina) casquete(); g.alTiro?.(vista);
    },
    enSeco() { aprieta = 1; golpe.empuja([0, 0, .06, 12, 0, 4]); alSonar('seco', id); },
    golpea() { if (g?.golpe) { tiro = ciclo < 1.1 ? tiro + 1 : 0; ciclo = 0; tr = { K: g.tras[tiro % g.tras.length], t: 0 }; rec = null; } else haz('golpea'); },
    lanza(tipo) { haz(tipo); },
    bebe(color) { haz('bebe', color); },
    despega() { vaiven.empuja([0, -.24, .03, -9, 0, 3]); },
    trepa(dura = .4) { sube = { t: 0, dura }; },
    aterriza(f = 1) { vaiven.empuja([0, -.62 * f, .05 * f, -34 * f, 0, 10 * f]); },
    paso(dt, e) {
      dt = Math.min(dt, .1); t += dt; if (cola && (cola.t += dt / LARGO_COLA) >= 1) { const c = cola; cola = null; monta(c.n, c.m, LARGO_COLA); } if (!a && id && listo(id)) muestra(); const ver = !!e.ver && !!a && bajando < 1; raiz.visible = seVe = ver; luzT += dt; luz.intensity = ver && luzT < .07 ? (1.5 - ap * 1.05) * (g.fuego ?? .17) / .17 * (1 - luzT / .07) ** 2 : 0; if (!a) return;
      ap = e.apunta || 0; const A = suave(ap), L = 1 - A, mov = (e.mov || 0), spr = suave(e.sprint || 0) * L * (1 - recS), des = (e.desliz || 0) * L, gac = (e.agachado || 0) * L, cae = tope(-(e.vAlto || 0), -4, 4), dgr = Math.max(dt, 1 / 240);
      // --- capas suaves: andar, girar, respirar, caer ---
      // Con la zancada del jugador, el arma pisa junto con los pies y con la cámara.
      if (e.fase !== undefined) fase = e.fase + Math.PI / 2; else fase += dt * (5.2 + 3.6 * mov + 3.2 * spr) * (mov > .02 ? 1 : 0);
      amS += (Math.min(1, mov) * (e.aire || des > .5 ? .12 : 1) - amS) * Math.min(1, dt * 11); const am = amS * (e.vaiven ?? 1) * (L * .92 + .08), s1 = Math.sin(fase), s2 = Math.sin(fase * 2), c2 = Math.cos(fase * 2), r = L * .93 + .07;
      arrastre.m[0] = tope((e.dyaw || 0) / dgr, -5, 5); arrastre.m[1] = tope((e.dpitch || 0) / dgr, -4, 4); arrastre.paso(dt); const gx = arrastre.x[0], gy = arrastre.x[1], la = e.lado || 0, ad = e.adelante || 0;
      const M = vaiven.m; M[0] = -la * .006 * L; M[1] = (e.aire ? .010 : 0) - gac * .006 + cae * .009 * (L * .75 + .25); M[2] = ad * .007 * L; M[3] = (e.aire ? 2.2 * L : 0) + cae * 1.5 * L; if (e.vy) { const q = tope(-e.vy, -7, 9) * L; M[1] += q * .0024; M[3] += q * .55; } M[4] = 0; M[5] = -la * 2.6 * (L * .8 + .2) - gac * 4 - cae * 1.6 * L; vaiven.paso(dt); golpe.paso(dt); const X = vaiven.x, K = golpe.x, C = g.cadera, an = tope((camara?.aspect || 1.78) / 1.6, .55, 1);
      const mi = a.puntos.mira ?? [0, .09, 0], ar = Math.sin(Math.PI * A);
      P.set(C[0] * an * L - mi[0] * A, C[1] * L - mi[1] * A - ar * .008, C[2] * L + (-g.ojo - mi[2]) * A);
      P.x += s1 * .0062 * am * (1 + spr) + X[0] + gx * .0042 * r + Math.sin(t * .9) * .0011 * r; P.y += (c2 - 1) * .0042 * am * (1 + spr * .9) + .003 * am + X[1] - gy * .0040 * r + Math.sin(t * 1.7) * .0013 * r; P.z += X[2] + s2 * .002 * am;
      let rx = C[3] * L + X[3] + s2 * .75 * am + gy * 1.15 * r + Math.sin(t * 1.7 + .6) * .22 * r, ry = C[4] * L + X[4] - gx * 1.25 * r + s1 * .7 * am, rz = C[5] * L + X[5] + s1 * 1.1 * am + gx * 1.5 * L - ar * 5;
      // --- correr y deslizarse ---
      const S = g.corre ?? [-.035, -.035, .055, -14, 34, 16]; if (spr > 0) { P.x += S[0] * spr + s1 * .016 * spr; P.y += S[1] * spr - (1 - c2) * .007 * spr; P.z += S[2] * spr; rx += S[3] * spr + c2 * 2.4 * spr; ry += S[4] * spr + s1 * 4 * spr; rz += S[5] * spr + s1 * 3 * spr; }
      // Deslizarse: el arma se recuesta hacia adentro y tiembla con el roce del suelo.
      if (des > .001) { const z = (e.roce || 0) * L * (e.vaiven ?? 1), r1 = Math.sin(t * 83) + Math.sin(t * 127 + 1), r2 = Math.sin(t * 101 + 2) + Math.sin(t * 61); P.x += -.034 * des + r2 * .0005 * z; P.y += .006 * des + r1 * .0009 * z; P.z += .018 * des; rx += 5 * des + r2 * .22 * z; ry += 8 * des; rz += 25 * des + r1 * .3 * z; }
      // Al encaramarse el arma se hace a un lado: las manos van al borde.
      if (sube) { sube.t += dt / sube.dura; if (sube.t >= 1.25) sube = null; else { const q = suave(sube.t / .42) * suave((1.25 - sube.t) / .55); P.x += .05 * q; P.y -= .17 * q; P.z += .07 * q; rx -= 22 * q; ry += 16 * q; rz -= 30 * q; } }
      // --- sacar y guardar ---
      const suma = (Z, f = 1) => { P.x += Z[0] * f; P.y += Z[1] * f; P.z += Z[2] * f; rx += Z[3] * f; ry += Z[4] * f; rz += Z[5] * f; };
      if (saca < 1) { saca = Math.min(1, saca + dt / sacaD); suma(evalua(SACA, saca, w6)); } if (bajando >= 0) { bajando = Math.min(1, bajando + dt / (d.guardar || .3)); suma(evalua(BAJA, bajando, w6)); } if (cola) suma(evalua(BAJA, suave(cola.t), w6));
      // --- recarga: todo sale de e.recarga.p ---
      const R = e.recarga; let pista = null, p = 0, flojo = .15;
      if (R) { const n = R.fase === 'entera' ? (R.vacia ? 'vacia' : 'entera') : R.fase; pista = (R.vacia && g.recarga?.[n + '-vacia']) || (g.recarga?.[n] ?? g.recarga?.entera ?? null); p = tope(R.p, 0, 1); tr = null; }
      else if (tr) { tr.t += dt; p = tr.t / tr.K.dura; if (p < 1) { pista = tr.K; flojo = tr.K.flojo ?? .6; } else tr = null; }
      const corte = pista !== rec || (!!pista && p < pAntes), peso = 1 - A * flojo;
      { const w = 16, x = recS - (R ? 1 : 0), k = Math.exp(-w * dt), z = (recV + w * x) * dt; recV = (recV - w * z) * k; recS = tope((R ? 1 : 0) + (x + z) * k, 0, 1); }
      const salta = !!pista?.salto && !corte && pAntes < pista.salto && p >= pista.salto;
      if (pista && corte) { pAntes = 0; if (!rec) { for (const v of vuelven) { v.b.position.copy(v.b.userData.reposo); v.b.quaternion.identity(); } vuelven.length = 0; } rec = pista; }
      if (pista) {
        evalua(pista.arma, p, capa); for (let i = 0; i < 6; i++) capa[i] *= peso; for (const [n, H] of Object.entries(pista.huesos ?? {})) hueso(n, H, p); for (const v of pista.ev ?? []) if (v[0] > pAntes && v[0] <= p) { v[1] && alSonar(v[1], id); v[2] && golpe.empuja(v[2]); v[3] && ACCION[v[3]]?.(); } if (R?.vacia && p < .5) abierto = !!g.abre && !g.noQueda; pAntes = p; atras = p;
      } else {
        capa.fill(0);
        // Cortada a medias: las piezas que estaban fuera vuelven a su sitio junto con la mano.
        if (rec) { rec = null; for (const [n, b] of Object.entries(a.huesos)) if (n !== 'raiz' && n !== g.abre) { if (atras < .97 && b.position.distanceTo(b.userData.reposo) + b.quaternion.angleTo(IDENT) > .001) vuelven.push({ b, p: b.position.clone().sub(b.userData.reposo), q: b.quaternion.clone(), t: 0 }); b.position.copy(b.userData.reposo); b.quaternion.identity(); } if (atras > .9) abierto = false; }
        for (let i = vuelven.length; i--;) { const v = vuelven[i], k = 1 - suave(v.t += dt / .2); v.b.position.copy(v.b.userData.reposo).addScaledVector(v.p, k); v.b.quaternion.identity().slerp(v.q, k); if (v.t >= 1) vuelven.splice(i, 1); }
      }
      suma(restoArma.paso(capa, corte, dt));
      suma(K); let q = 0; if (ex) { ex.t += dt; q = ex.t / ex.dura; if (q >= 1) { if (ex.o) ex.o.grupo.visible = false; ex = null; } else { if (!ex.o) objeto(); suma(evalua(ex.K.arma, q, w6), L * .8 + .2); } }
      cuerpo.position.copy(P); cuerpo.quaternion.setFromEuler(E.set(rx * G, ry * G, rz * G));
      // --- mecanismos: corredera, martillo, gatillo ---
      ciclo += dt; aprieta = Math.max(e.gatillo ? 1 : 0, aprieta - dt * 9); const tc = ciclo / (g.ciclo ?? .08), co = tc < 1 ? (tc < .35 ? suave(tc / .35) : 1 - suave((tc - .35) / .65)) : 0, z = Math.max(abierto && tc > .35 ? 1 : 0, co);
      if (g.abre && !pista?.huesos?.[g.abre]) { const b = a.huesos[g.abre], q = b.userData.reposo; b.position.set(q.x, q.y, q.z + z * (a.M.recorrido ?? .034)); }
      const h = a.huesos; if (h.gatillo) h.gatillo.rotation.x = aprieta * (g.gatillo ?? .32); if (h.martillo) h.martillo.rotation.x = (tc < .12 ? 0 : .62) * (g.martillo ?? 1); if (h.bala) h.bala.scale.setScalar(e.balas === 0 && !(R && p > (g.llega ?? .35)) ? NADA : 1); for (const n of g.oculta ?? []) h[n].scale.setScalar(pista?.ve?.[n] && entre(pista.ve[n], p) ? 1 : NADA); for (const n of g.salen ?? []) h[n].scale.setScalar(pista?.ve?.[n] && !entre(pista.ve[n], p) ? NADA : 1);
      g.mueve?.(a, { t, dt, e, p, pista, ciclo, tiro, calor, aprieta, THREE, d });
      calor *= Math.exp(-dt * .55); a.mat.userData.u.caliente.value = Math.max(0, calor - .35) * 1.2; cuerpo.updateMatrixWorld(true);
      // --- humo que queda saliendo del cañón ---
      if (humea > 0) { const antes = humea; humea -= dt; if (g.humo && calor > .25 && Math.floor(antes * 14) !== Math.floor(humea * 14)) { punto('boca', u); par.echa({ t: HUMO, p: u, v: new THREE.Vector3(azar(-.03, .03), azar(.12, .24), azar(-.03, .03)), vida: .8, tam: .012, crece: .07, color: HUMOC, alfa: .30 * Math.min(1, humea * 2), freno: 1 }); } }
      if (ex) { mueveObjeto(q); for (const v of ex.K.ev) if (v[0] > ex.antes && v[0] <= q) { v[1] && alSonar(v[1], id); v[2] && golpe.empuja(v[2]); v[3] && ex.o && echa(ex.o, ex.K.que, [v[3][0]], v[3][1], raiz); } ex.antes = q; }
      par.paso(dt); caidos.paso(dt);
      // --- manos ---
      if (der && T) {
        const qa = pista?.der ? tramo(pista.der, p) : null; if (qa) { toma(qa[0][1], tD); if (qa[2] > 0) mezcla(tD, toma(qa[1][1], tB), suave(qa[2])); } else toma('fuera', tD);
        // El dedo sale del gatillo de a poco: al correr, y al recargar si esa recarga no lo usa.
        const fu = suave(Math.max(spr, g.recarga?.dedo ? 0 : recS) * 1.2); toma('gatillo', tA); mezcla(tA, toma('aprieta', tB), 0, aprieta); mezcla(tA, tD, qa ? 1 : 0, qa ? 1 : fu); restoDer.paso(tA, corte, dt); der.pon(tA, codo.set(.27, -.44, .02));
        const hay = !!T.apoyo || !!ex?.o, KO = g.codos ?? CODOS; codo.fromArray(KO.apoyo ?? CODO);
        if (hay) {
          if (!T.apoyo) { tI.p.set(-.28, -.56, -.10); tI.q.identity(); for (const f of tI.d) f.identity(); }
          else if (pista?.izq) { const [k0, k1, q] = tramo(pista.izq, p); toma(k0[1], tI); codo.fromArray(KO[k0[1]] ?? CODOS[k0[1]] ?? CODO).lerp(u.fromArray(KO[k1[1]] ?? CODOS[k1[1]] ?? CODO), suave(q)); if (q > 0 && k0[1] !== k1[1]) { toma(k1[1], tB); const s = suave(q), ab = Math.sin(Math.PI * q); mezcla(tI, tB, s, suave(q * 1.25 - .12)); tI.p.x += (k1[2] || 0) * ab; tI.p.y += (k1[3] || 0) * ab; tI.p.z += (k1[4] || 0) * ab; for (const f of tI.d) f.slerp(IDENT, ab * .42); } }
          else toma('apoyo', tI);
          if (ex?.o) { const f = suave(q / ex.K.agarra) * (1 - suave((q - ex.K.deja) / (1 - ex.K.deja))); copia(tB, ex.T); mezcla(tI, sigue(tB, ex.T, ex.o.huesos[ex.T.h], ex.o.grupo), f); codo.lerp(u.fromArray(ex.K.codo), f); }
          restoIzq.paso(tI, corte || salta || !!ex?.o !== teniaObj, dt); teniaObj = !!ex?.o;
          izq.pon(tI, codo);
        }
        izq.fuera.visible = hay;
      }
    },
    boca(s) { cuerpo.updateMatrixWorld(true); return punto('boca', s); },
    destruir() { vivo = false; caidos.limpia(); par.limpia(); escena.remove(raiz, luz); par.g.dispose(); par.m.material.dispose(); },
  };
  return vista;
}
