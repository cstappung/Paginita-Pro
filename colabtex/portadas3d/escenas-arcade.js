/* Portadas de los juegos de reflejos. Cada una copia la mesa del juego de
   verdad (sus colores, sus piezas) y juega unos segundos en bucle: en
   `k.anima(t)` t va de 0 a 1 y el final empalma con el principio. */
import { THREE, T } from "./taller.js";
const { rampa, recta, arco, resorte, cae, onda, mezcla } = T;
const noche = (k, o = {}) => { k.luz = { ...k.luz, color: "#cfe0ff", f: 1.2, cupula: .7, cielo: "#6a78d8", amb: .2, ...o }; };

export const ARCADE = {
  /* El laberinto de neón: PAC avanza y el mundo pasa por debajo. */
  propac(k, u) {
    k.fondo("#070b2e", { r: .6 }); noche(k); k.neon = .75; k.dur = 3.2; const C = "#22d3f5", P = 6, mundo = k.g(); k.pon(mundo);
    for (let i = -3; i < 4; i++) for (const z of [-2.9, 2.9]) mundo.add(u.marco(4.4, 3.4, .5, .11, C, [i * P + (z < 0 ? 0 : 3), .3, z], [0, 0, 0], { piso: 1, e: 1.5 }), u.marco(3.5, 2.5, .3, .05, "#1674c9", [i * P + (z < 0 ? 0 : 3), .2, z], [0, 0, 0], { piso: 1, e: 1 }));
    const puntos = []; for (let i = -14; i < 22; i++) { const g = i % 6 === 3, b = k.esf(g ? .3 : .13, g ? "#ff9df0" : "#ffe3b0", [i, .5, 0], 1, { e: 1.1 }); b.gordo = g; puntos.push(b); mundo.add(b); }
    const boca = s => k.malla(new THREE.SphereGeometry(1, 48, 24, 0, 6.2832, 0, Math.PI / 2), "#ffd21f", { r: .28, b: 1, lados: 1, e: .18 }), arr = boca(), ab = boca(), pac = k.g(k.g(arr, k.esf(.13, "#1b1420", [.25, .8, .52], 1, { r: .1, b: 1 })), k.g(ab)); ab.rotation.x = Math.PI; ab.userData.figura = arr; const tapaA = k.cil(.93, .93, .02, "#8a2a12", [0, 0, 0]), tapaB = tapaA.clone(); pac.children[0].add(tapaA); pac.children[1].add(tapaB); k.pon(pac);
    const fant = (c, x) => { const g = k.g(k.torno([[0, 1.75], [.5, 1.62], [.78, 1.2], [.8, .6], [.8, .15], [0, .15]], c, [0, 0, 0], [0, 0, 0], { r: .35, b: 1, e: .35 }), Array.from({ length: 8 }, (_, i) => k.esf(.24, c, [Math.sin(i * .785) * .6, .17, Math.cos(i * .785) * .6], 1, { e: .35 })), u.ojos(.27, .23, [.25, 1.15, .66], { mx: .35, c: "#2036c9", rot: [0, 22, 0] })); g.x0 = x; k.pon(g); return g; };
    const F = [fant("#ff3b4e", -2.1), fant("#ff8fd6", -4), fant("#35e0ee", -5.8)];
    k.cam = { p: [-2.2, 5.2, 9], a: [-.75, .55, 0], fov: 30 };
    k.anima = t => { mundo.position.x = -P * t; const m = (.5 + .5 * onda(t, 6)) * .62; pac.children[0].rotation.z = m; pac.children[1].rotation.z = -m; pac.position.set(.9, 1.02, 0); puntos.forEach(b => { b.visible = b.position.x - P * t > 1.2; if (b.gordo) b.scale.setScalar(1 + .25 * onda(t, 4)); }); F.forEach((f, i) => f.position.set(f.x0 + .12 * onda(t, 1, i * .3), .1 + .1 * Math.abs(onda(t, 3, i * .2)), 0)); };
  },
  /* El tablero verde noche y la culebra lima dando su vuelta. */
  snake(k, u) {
    const v = k.tex(1024, 1024, (c, w) => { c.fillStyle = "#1a4a2c"; c.fillRect(0, 0, w, w); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) if ((i + j) % 2) { c.fillStyle = "#215a36"; c.fillRect(i * 64, j * 64, 64, 64); } });
    k.fondo("#123322"); k.pon(k.placa(12, 12, .3, .5, v, "#1d4a2c", [0, -.13, 0], [-90, 0, 0], { r: .8 })); k.dur = 4; k.luz = { ...k.luz, f: 2.1, cupula: 1.2, amb: .35 };
    const L = "#a9f04c", curva = new THREE.CatmullRomCurve3([[-3, 1.9], [-1.4, 2.2], [-.6, .9], [.6, .5], [1.5, 1.7], [3, 1.6], [3.3, -.2], [2, -1.5], [.2, -1.3], [-1, -2.2], [-2.8, -1.9], [-3.4, 0]].map(([x, z]) => new THREE.Vector3(x, .42, z)), true, "catmullrom", .6);
    const mat = k.m(L, { r: .32, b: 1 }), mat2 = k.m("#7ccb2c", { r: .4 }), cuerpo = k.g(), cabeza = k.g(k.esf(.62, L, [0, 0, 0], [1, .82, 1.15], { r: .3, b: 1 }), u.ojos(.27, .21, [0, .38, .3]), [-1, 1].map(s => k.esf(.04, "#33661a", [s * .12, .08, .7])));
    const lengua = k.trazo("M-3 0-3 26-12 40-7 42 0 32 7 42 12 40 3 26 3 0Z", 2, "#ff4d6d", [0, -.1, .95], [-90, 0, 0], { bis: 1, s: .013 }); cabeza.add(lengua);
    const fruta = k.g(k.esf(.48, "#ff8a5c", [0, .48, 0], [1, .95, 1], { r: .25, b: 1 }), k.esf(.3, "#ff5a4a", [.12, .5, .22], [1, .95, .8], { r: .25, b: 1 }), k.caps(.04, .22, "#6b3f24", [0, 1, 0], [0, 0, -12]), k.esf(.2, "#58c947", [.2, 1.06, 0], [1.2, .3, .6], {}, [0, 0, 20])); k.pon(cuerpo, cabeza, fruta);
    const chispas = Array.from({ length: 8 }, (_, i) => k.esf(.09, i % 2 ? "#ffe14d" : "#ff8a5c", [0, 0, 0], 1, { e: .8 })); k.pon(chispas);
    const donde = .62, fp = curva.getPointAt(donde), LARGO = .56; k.quieta = .45;
    k.cam = { p: [-1.5, 7.6, 8.6], a: [0, .1, .1], fov: 33 };
    k.anima = t => {
      cuerpo.children.forEach(x => x.geometry.dispose()); cuerpo.clear(); const pts = []; for (let i = 0; i <= 60; i++) pts.push(curva.getPointAt((t - LARGO * (1 - i / 60) + 1) % 1)); const c2 = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(c2, 200, .42, 20), q = geo.attributes.position, cen = c2.getSpacedPoints(200); for (let i = 0; i <= 200; i++) { const f = Math.min(1, .12 + i / 200 * 3.2); for (let j = 0; j <= 20; j++) { const n = i * 21 + j; q.setXYZ(n, mezcla(cen[i].x, q.getX(n), f), mezcla(.42 * f, q.getY(n), f), mezcla(cen[i].z, q.getZ(n), f)); } } geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; cuerpo.add(m); for (let i = 14; i < 58; i += 4) { const p = pts[i], s = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 10), mat2); s.position.set(p.x, .8, p.z); s.scale.y = .35; cuerpo.add(s); }
      const p = curva.getPointAt(t % 1), d = curva.getTangentAt(t % 1); cabeza.position.set(p.x, .56, p.z); cabeza.rotation.set(0, Math.atan2(d.x, d.z), 0); lengua.scale.z = .013 * (.35 + .65 * Math.max(0, onda(t, 5)));
      const x = (t - donde + 1) % 1; fruta.position.set(fp.x, .08 * Math.abs(onda(t, 3)), fp.z); fruta.scale.setScalar(x < .12 ? 1 - rampa(x, 0, .035) : resorte(x, .62, .84)); chispas.forEach((c, i) => { const a = i * .785, r = 1.5 * rampa(x, 0, .14); c.position.set(fp.x + Math.cos(a) * r, .6 + arco(x, 0, .16) * .9, fp.z + Math.sin(a) * r); c.scale.setScalar(x < .15 ? 1 - x / .15 : .001); });
    };
  },
  /* La isla flotante de Snake Club 3D: la serpiente hace un ocho y salta por encima de su propio cuerpo. */
  snaketd(k, u) {
    k.cielo("#3fb2f5", "#a9e4ff", "#e4f8ff"); k.dur = 4; k.quieta = .02; k.luz = { ...k.luz, f: 2.3, cupula: 1.3, amb: .4, cielo: "#bfe6ff" };
    const isla = k.g(), hay = (i, j) => Math.abs(i) <= 4 && Math.abs(j) <= 2 && !(Math.abs(i) === 4 && Math.abs(j) === 2), agua = [[2, 2], [3, 2], [3, 1], [-3, -2], [-3, -1]].map(String);
    for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) if (hay(i, j)) {
      const w = agua.includes(String([i, j])), par = (i + j) % 2 === 0;
      isla.add(k.caja(1, .5, 1, w ? "#3cb9ee" : par ? "#93d65c" : "#7cc748", [i, w ? -.42 : -.27, j], [0, 0, 0], { rd: .07, r: w ? .12 : .7, b: w ? 1 : .1 }), k.caja(.98, .7, .98, "#a9713f", [i, -.85, j], [0, 0, 0], { rd: .08, r: .9, b: 0 }));
      if (Math.abs(i) < 4 && Math.abs(j) < 2) isla.add(k.caja(.95, .8, .95, "#8a5a34", [i, -1.5, j], [0, 0, 0], { rd: .1, r: .9, b: 0 }));
      if (Math.abs(i) < 3 && j === 0) isla.add(k.caja(.9, .8, .9, "#74492a", [i, -2.2, j], [0, 0, 0], { rd: .12, r: .9, b: 0 }));
    }
    const copa = (x, z, s) => k.p(k.g(k.cil(.13, .17, .7, "#8a5a34", [0, .3, 0]), k.esf(.5, "#4fae45", [0, .95, 0], 1, { r: .7 }), k.esf(.36, "#63c257", [.22, 1.3, .1], 1, { r: .7 })), [x, 0, z], [0, 0, 0], s);
    isla.add(copa(-4, -1, 1), copa(4, -1, .85)); k.pon(isla);
    const nubes = [[-6.4, -2.6, -5, 1.5], [6.2, 2.7, -7, 1.3], [5.6, -3.4, -3, 1.2], [-6, 3, -8, 1]].map(([x, y, z, s]) => k.p(k.g(k.esf(.8, "#fff", [0, 0, 0], [1.3, .7, 1], { r: 1, b: 0, e: .25 }), k.esf(.6, "#fff", [.9, -.08, 0], [1.2, .7, 1], { r: 1, b: 0, e: .25 }), k.esf(.55, "#fff", [-.9, -.1, .1], [1.2, .65, 1], { r: 1, b: 0, e: .25 })), [x, y, z], [0, 0, 0], s)); k.pon(nubes);
    /* El ocho: en el cruce, una hebra va por el suelo y la otra por el aire. */
    const L = "#a4ea4c", R = .4, punto = t => { const a = (t + .25) * Math.PI * 2, d = 1 + .28 * Math.sin(a) ** 2, x = 3.1 * Math.cos(a) / d, z = -3.6 * Math.sin(a) * Math.cos(a) / d, c = Math.min(Math.abs(t), Math.abs(1 - t)); return new THREE.Vector3(x, R + 1.75 * (c < .15 ? .5 + .5 * Math.cos(c / .15 * Math.PI) : 0), z); };
    const mat = k.m(L, { r: .3, b: 1 }), mat2 = k.m("#69b526", { r: .4 }), cuerpo = k.g(), cabeza = k.g(k.esf(.6, L, [0, 0, 0], [1, .84, 1.15], { r: .3, b: 1 }), u.ojos(.27, .21, [0, .36, .3]), [-1, 1].map(s => k.esf(.04, "#33661a", [s * .12, .08, .68]))), LARGO = .7; k.pon(cuerpo, cabeza);
    const lengua = k.trazo("M-3 0-3 26-12 40-7 42 0 32 7 42 12 40 3 26 3 0Z", 2, "#ff4d6d", [0, -.1, .92], [-90, 0, 0], { bis: 1, s: .013 }); cabeza.add(lengua);
    const fruta = k.g(k.esf(.4, "#ff4f5e", [0, 0, 0], [1, .94, 1], { r: .22, b: 1 }), k.caps(.035, .2, "#6b3f24", [0, .42, 0], [0, 0, -12]), k.esf(.17, "#58c947", [.18, .47, 0], [1.2, .3, .6], {}, [0, 0, 20])), donde = .1, fp = punto(donde); k.pon(fruta);
    const chispas = Array.from({ length: 9 }, (_, i) => k.esf(.085, i % 2 ? "#ffe14d" : "#ff7d6b", [0, 0, 0], 1, { e: .8 })); k.pon(chispas);
    k.cam = { p: [-2, 5.3, 10.2], a: [0, -.25, 0], fov: 35 };
    k.anima = t => {
      cuerpo.children.forEach(x => x.geometry.dispose()); cuerpo.clear(); const pts = Array.from({ length: 81 }, (_, i) => punto((t - LARGO * (1 - i / 80) + 1) % 1)), c2 = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(c2, 240, R, 20), q = geo.attributes.position, cen = c2.getSpacedPoints(240); for (let i = 0; i <= 240; i++) { const f = Math.min(1, .14 + i / 240 * 3.4); for (let j = 0; j <= 20; j++) { const n = i * 21 + j; q.setXYZ(n, mezcla(cen[i].x, q.getX(n), f), mezcla(cen[i].y - R * (1 - f), q.getY(n), f), mezcla(cen[i].z, q.getZ(n), f)); } } geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; cuerpo.add(m); for (let i = 18; i < 78; i += 4) { const p = pts[i], s = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 10), mat2); s.position.set(p.x, p.y + R * .95, p.z); s.scale.y = .35; cuerpo.add(s); }
      const p = punto(t % 1), d = punto((t + .004) % 1).sub(p); cabeza.position.set(p.x, p.y + .12, p.z); cabeza.rotation.set(-Math.atan2(d.y, Math.hypot(d.x, d.z)), Math.atan2(d.x, d.z), 0, "YXZ"); lengua.scale.z = .013 * (.35 + .65 * Math.max(0, onda(t, 5)));
      const x = (t - donde + 1) % 1; fruta.position.set(fp.x, fp.y + .15 + .1 * onda(t, 2), fp.z); fruta.rotation.y = t * Math.PI * 2; fruta.scale.setScalar(x < .12 ? Math.max(.001, 1 - rampa(x, 0, .03)) : Math.max(.001, resorte(x, .7, .9)));
      chispas.forEach((c, i) => { const a = i * .698, r = 1.4 * rampa(x, 0, .14); c.position.set(fp.x + Math.cos(a) * r, fp.y + .2 + arco(x, 0, .16) * .8, fp.z + Math.sin(a) * r); c.scale.setScalar(x < .15 ? 1 - x / .15 : .001); });
      nubes.forEach((n, i) => { n.position.y = [-2.6, 2.7, -3.4, 3][i] + .12 * onda(t, 1, i * .25); });
    };
  },
  /* El pozo del Tetris Club: cae la larga, limpia y la pila vuelve a subir. */
  tetrisclub(k, u) {
    k.fondo("#060a1c", { z: -5 }); noche(k, { f: 1.9, cupula: 1, amb: .34 }); k.neon = .5; k.dur = 4.2; k.quieta = .2;
    const C = { t: "#a64dff", l: "#ff9226", j: "#2f7bff", o: "#ffd01f", s: "#3fd34f", z: "#ff3f55", i: "#28d3f0" }, W = 8, A = .82, X = x => (x - (W - 1) / 2) * A, Y = y => .45 + y * A;
    const cubo = c => k.g(k.caja(.79, .79, .79, C[c], [0, 0, 0], [0, 0, 0], { rd: .1, r: .25, b: 1, e: .22 }), k.caja(.5, .5, .04, C[c], [0, 0, .4], [0, 0, 0], { rd: .02, r: .15, b: 1, e: .5 }));
    k.pon(k.caja(W * A + .1, 9, .2, "#0a1230", [0, 4.4, -.6], [0, 0, 0], { rd: .05, r: .6 }), u.marco(W * A + .35, 9.4, .25, .07, "#2fd6ff", [0, 4.55, .3], [0, 0, 0], { e: 1.4 })); for (let x = 1; x < W; x++) k.pon(k.caja(.02, 9, .02, "#1c2f66", [X(x) - A / 2, 4.4, -.48], [0, 0, 0], { rd: .005, e: .6 }));
    const filas = ["zz.oosss", "jzz.oott".replace(".", "i").slice(0, 8), "jjj.lsst"]; const M = ["jttt.ooz", "jjtl.oozz".slice(0, 8), "ssll.izz".replace("i", "s")], arr = ["....", "l..", ""];
    const base = M.map((f, r) => { const g = k.g(); [...f].forEach((q, x) => { if (C[q]) { const c = cubo(q); c.position.set(X(x), 0, 0); g.add(c); } }); g.r = 2 - r; k.pon(g); return g; }), sobre = k.g(); [[0, 3, "z"], [1, 3, "z"], [1, 4, "z"], [2, 4, "z"], [6, 3, "l"], [7, 3, "l"], [7, 4, "l"], [7, 5, "l"]].forEach(([x, y, q]) => { const c = cubo(q); c.position.set(X(x), Y(y), 0); sobre.add(c); }); k.pon(sobre);
    const larga = k.g([0, 1, 2].map(i => { const c = cubo("i"); c.position.y = i * A; return c; })), rayo = k.caja(W * A, A * 3, .5, "#ffffff", [0, Y(1), .3], [0, 0, 0], { e: 3, o: .7, sinSombra: 1 }); k.pon(larga, rayo); const sombra = u.marco(A * .9, A * 2.9, .08, .03, "#28d3f0", [X(4), Y(1), .3], [0, 0, 0], { e: 1 }); k.pon(sombra);
    const ch = Array.from({ length: 22 }, (_, i) => k.caja(.17, .17, .17, Object.values(C)[i % 7], [0, 0, 0], [0, 0, 0], { rd: .03, e: .9 })); k.pon(ch); const az = k.azar(4), V = ch.map(() => [az() * 7 - 3.5, az() * 5 + 2, az() * 4 + 1, az() * 6 - 3]);
    k.cam = { p: [-2.9, 4.3, 11.8], a: [0, 3.1, 0], fov: 31 };
    k.anima = t => {
      const cayo = .42, limpia = rampa(t, .47, .54), y = t < .28 ? mezcla(8.6, 5.4, Math.floor(recta(t, 0, .28) * 5) / 5) : mezcla(5.4, 0, cae(t, .28, cayo)); larga.position.set(X(4), Y(y), 0); larga.visible = limpia < .6; sombra.visible = t < cayo;
      const g = cae(t, .56, .66), sube = rampa(t, .78, .94); base.forEach(f => { f.position.y = sube > 0 ? Y(f.r - 3 + 3 * sube) : Y(f.r); f.visible = limpia < .6 || sube > .02; }); sobre.position.y = -3 * A * (g - sube) + (t > cayo && t < .47 ? -.05 * arco(t, cayo, .47) : 0);
      rayo.material.opacity = .95 * arco(t, .43, .58); rayo.scale.set(1, Math.max(.02, 1 - limpia * .95), 1); rayo.visible = t > .43 && t < .58; const q = recta(t, .5, .8); ch.forEach((c, i) => { c.visible = q > 0 && q < 1; c.position.set(V[i][3] + V[i][0] * q, Y(1) + V[i][1] * q - 6 * q * q, .6 + V[i][2] * q); c.rotation.set(q * 9, q * 7 + i, 0); c.scale.setScalar(1 - q * .7); });
    };
  },
  /* El tablero oscuro de BBTAN, con sus bloques de trazo verde. */
  bbtan(k, u) {
    k.fondo("#05080a", { z: -4 }); noche(k, { color: "#e6ffd6", f: 1.3, cupula: .6, cielo: "#5d8f5d", amb: .22 }); k.neon = .7; k.dur = 3.6; const V = "#a4ff3f", R = "#ff5f6a", D = "#ffb03a";
    k.pon(k.caja(8.6, 9, .3, "#0a1110", [0, 3.4, -.7], [0, 0, 0], { rd: .1, r: .7 }), u.marco(7.6, 8.4, .12, .05, V, [0, 3.2, 0], [0, 0, 0], { e: 1.3 }));
    const num = (n, c) => k.tex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); u.letra(g, String(n), w / 2, w / 2 + 4, 84, c); }), B = [];
    [[0, 0, 12, V], [1, 0, 7, V], [3, 0, 21, R], [4, 0, 9, V], [0, 1, 4, D], [2, 1, 15, R], [4, 1, 3, V], [1, 2, 2, V], [3, 2, 6, D]].forEach(([x, y, n, c]) => { const ca = m => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: num(m, c), transparent: true, toneMapped: false })); p.position.z = .46; return p; }, a = ca(n), b = ca(n - 1), g = k.g(k.caja(1.22, 1.22, .8, c, [0, 0, 0], [0, 0, 0], { rd: .1, r: .4, e: .13 }), k.caja(1.06, 1.06, .1, "#101a16", [0, 0, .37], [0, 0, 0], { rd: .05, r: .4 }), u.marco(1.2, 1.2, .1, .045, c, [0, 0, .42], [0, 0, 0], { e: 1.6 }), a, b); g.p0 = [(x - 2) * 1.4, 6.1 - y * 1.4]; g.position.set(...g.p0, 0); g.a = a; g.b = b; g.golpes = []; k.pon(g); B.push(g); });
    /* El tiro: el camino de la primera bola; las demás lo repiten detrás. */
    const cam = [[0, -.3], [2.2, 2.5], [2.8, 3.95], [1.4, 4.0], [.75, 3.3], [-.7, 3.95], [-1.4, 4.0], [-3.6, 2.2], [-1.6, -.6]], L = [0]; cam.forEach((p, i) => i && L.push(L[i - 1] + Math.hypot(p[0] - cam[i - 1][0], p[1] - cam[i - 1][1]))); const tot = L.at(-1), en = q => { const d = q * tot; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1]); return [mezcla(cam[i - 1][0], cam[i][0], f), mezcla(cam[i - 1][1], cam[i][1], f)]; };
    const N = 9, bolas = Array.from({ length: N }, () => { const b = k.esf(.2, "#fff", [0, 0, .1], 1, { e: 1, r: .2 }); k.pon(b); return b; }), golpe = [[6, 2], [8, 3], [8, 5], [5, 6], [7, 6]];
    const heroe = k.g(k.caja(.55, .55, .5, "#8fd14a", [0, .3, 0], [0, 0, 0], { rd: .1 }), k.caja(.72, .6, .6, "#ffd9b0", [0, .85, 0], [0, 0, 0], { rd: .14 }), k.caja(.8, .26, .68, "#e8483f", [0, 1.17, 0], [0, 0, 0], { rd: .1 }), k.caja(.3, .12, .3, "#e8483f", [.3, 1.05, .4], [0, 0, 0], { rd: .04 }), u.ojos(.16, .08, [.05, .86, .32], { solo: 1 }), [-1, 1].map(s => k.caja(.2, .22, .3, "#33404a", [s * .16, 0, 0], [0, 0, 0], { rd: .05 }))); heroe.position.set(-.35, -.85, .3); k.pon(heroe);
    k.cam = { p: [-3, 1.9, 12.6], a: [0, 2.7, 0], fov: 35 }; k.quieta = .42;
    k.anima = t => { bolas.forEach((b, i) => { const q = recta(t, i * .035, i * .035 + .62); const [x, y] = en(q); b.position.set(x, y, .15); b.scale.setScalar(q > 0 && q < 1 ? 1 : .001); }); B.forEach((g, j) => { let s = 0, dado = 0; golpe.forEach(([bi, v]) => { if (bi === j) bolas.forEach((_, i) => { const h = i * .035 + .62 * L[v] / tot; s = Math.max(s, arco(t, h, h + .05)); if (t > h) dado = 1; }); }); if (t > .96) dado = 0; g.a.visible = !dado; g.b.visible = !!dado; g.scale.setScalar(1 + s * .1); g.position.y = g.p0[1] + s * .06; g.children[0].material.emissiveIntensity = .13 + s * .9; }); heroe.scale.y = 1 + .05 * onda(t, 4); };
  }
};
