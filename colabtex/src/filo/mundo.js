/* La ciudad de Nimbo (Ciudad). Baja la malla y la luz del nivel (las hace
   colabtex/filo3d/, ver su LEEME), arma los sectores y mueve lo que está vivo:
   lluvia, vapor, tráfico, ventiladores, relámpagos.
   Devuelve además, para los otros módulos:
     luces     lista {p, n, c, pot, w, d} de los letreros (en el formato de la prueba)
     entorno   textura de brillos (también queda en escena.environment)
     U         valores comunes de los materiales; U.uT es el reloj
     destello(x, y, z, color, fuerza)   alumbra muros y piso un instante
     espejo(si) y piso()   los usa salida.js para el reflejo */
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import * as MAT from './materiales.js';
import * as gris from './mundo-gris.js';
import { crea as mudanza } from './mudanza.js';
const GRUPOS = ['pbr', 'fino', 'calco', 'luz', 'cuarto'];
const LEJOS = { baja: 130, media: 190, alta: 260 }, LLUEVE = { baja: 700, media: 1800, alta: 3000 }, MAXLL = 3000;
const VIAS = { baja: 4, media: 6, alta: 7 }; // tramos de vía que se repiten hacia adelante
const MENUDO = { baja: 3, media: 3, alta: 4 }; // en cuántos va lo menudo (durmientes, marcos, cañerías): más allá de 140 m mide menos de un punto
const POCA = navigator.deviceMemory <= 4;   // con poca memoria se suelta también la primera: empezar de nuevo desde lejos vuelve a armarla
const PIEL = { baja: 384, media: 768, alta: 768 };

/* Un mundo por zona de «Sin fin» (los demás niveles tienen uno solo). Todos
   comparten los materiales (`U`), las texturas comunes y este envoltorio: los
   otros módulos se quedan con `ctx.mundo` y no notan el cambio.
     prepara(id)  la baja y la arma escondida, de a pedazos de pocos milisegundos
                  por cuadro: se hace mientras se corre por la anterior. Antes
                  suelta la que no sea la primera ni la que está a la vista
     pon(id)      la deja a la vista y esconde la otra. Si ya estaba armada, pasa
                  todo en el momento; si no, la arma de una vez (promesa).
                  `null` = ninguna. */
export function crea(ctx) {
  const comun = { tex: new Map() }, bajado = new Map(), armado = new Map(), armando = new Map(); let m = null, puesto, prisa = 0; // m: el mundo de verdad, o las cajas grises si no tiene malla
  const NADA = { luces: [], destello() {}, espejo() {}, piso: () => 0, fuerza: () => 0, lluvia: null, torres: null };
  const yo = { ...NADA, entorno: null, U: MAT.crea(),
    cuadro(e, dt, a) { m?.cuadro?.(e, dt, a); }, calidad(c) { m?.calidad?.(c); }, evento(ev, e) { m?.evento?.(ev, e); }, reinicia(e) { m?.reinicia?.(e); }, ajusta(q) { m?.ajusta?.(q); },
    suelta() { for (const w of armado.values()) w.fuera(); armado.clear(); for (const t of comun.tex.values()) t.then(x => x.dispose()); comun.jun?.suelta(); comun.jr?.suelta(); comun.pm?.dispose(); for (const s of comun.suelta || []) s.dispose(); },
    trae(id) { if (!bajado.has(id)) bajado.set(id, baja(ctx, id, comun).catch(e => { bajado.delete(id); throw e; })); return bajado.get(id); },
    apura(n) { prisa += n; }, ritmo: () => ritmo(true, () => prisa),
    get puesto() { return puesto; }, hay: id => id === null || armado.has(id),
    prepara(id) { return yo.hay(id) ? Promise.resolve() : armando.get(id) || monta(id, true); },
    async pon(id) {
      if (id === puesto) return;
      if (!yo.hay(id)) { prisa++; try { await (armando.get(id) || monta(id, false)); } finally { prisa--; } }
      puesto = id; Object.assign(yo, NADA, id !== null && armado.get(id).da); m = id === null ? null : armado.get(id).w;
      for (const [k, w] of armado) w.G.visible = k === id; armado.get(id)?.w.alPoner?.(); m?.calidad?.(ctx.calidad);
    } };
  function monta(id, fondo) {
    const p = (async () => {
      const D = await yo.trae(id), suelta = [], G = new THREE.Group(), da = { U: yo.U }; bajado.delete(id); G.visible = !fondo; ctx.escena.add(G);
      if (!ctx.repite) for (const [k, w] of armado) if (k !== ctx.nivel && !(fondo && k === puesto) || fondo && k !== puesto && POCA && ctx.calidad !== 'baja') { w.fuera(); armado.delete(k); } else if (!fondo) w.G.visible = false;   // tres a la vez solo mientras se arma la que viene
      const fuera = w => { w?.suelta?.(); G.removeFromParent(); for (const s of suelta) s.dispose(); };
      try { const w = D ? await arma(ctx, D, da, suelta, comun, G, ritmo(fondo, () => prisa)) : ctx.trazado.tramos ? gris.viva(ctx, G) : gris.crea(ctx); delete da.U; armado.set(id, { w, da, G, fuera: () => fuera(w) }); }
      catch (e) { fuera(); throw e; }
    })().finally(() => armando.delete(id)); armando.set(id, p); return p;
  }
  yo.listo = yo.pon(ctx.nivel);
  return yo;
}

/* Reparte un trabajo largo entre cuadros: `await paso()` sigue de largo hasta
   gastar su tanda y ahí espera el cuadro siguiente; `await paso(true)` espera
   siempre (lo que viene es un solo golpe para la tarjeta). Sin `fondo`, o si
   `apura()`, no espera nunca. */
const TANDA = 3;   // ms
export function ritmo(fondo, apura = () => 0) {
  let t = performance.now();
  return fondo ? async ya => { if (apura() || !ya && performance.now() - t < TANDA) return; await new Promise(y => requestAnimationFrame(() => setTimeout(y, 0))); t = performance.now(); } : () => {};
}

/* Todo lo que se baja de una ciudad. Las texturas de `tex/` son de todas; una
   ciudad puede traer las suyas con `tex: {letrero: 'ruta', …}` en su .json. */
async function baja(ctx, id, comun) {
  const { url } = ctx, chica = ctx.calidad === 'baja' ? 'm/' : '', r = await fetch(url(`niveles/${chica}${id}.json`)).catch(() => null); if (!r || !r.ok) return null; // en el celular se baja todo a mitad de tamaño (chico.py)
  const J = await r.json(), NCAP = MAT.CAPAS.length, total = NCAP * 2 + 6 + J.sectores.length * 2 + 1, suya = []; let hecho = 0;
  const avisa = t => ctx.carga?.(.05 + .85 * ++hecho / total, t || 'Encendiendo la ciudad');
  const lee = async (ruta, o = {}) => {
    const b = await (await fetch(url(ruta.replace('/', '/' + chica)))).blob(), i = await createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const t = new THREE.Texture(i); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = o.aniso ?? 8; if (o.repite) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (o.liso) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } t.needsUpdate = true; avisa(); return t;
  };
  const T = (ruta, o) => { const p = lee(ruta, o); p.then(t => suya.push(t), () => {}); return p; };
  const C = (nombre, o) => { const ruta = J.tex?.[nombre] || `tex/${nombre}.webp`; if (J.tex?.[nombre]) return T(ruta, o); if (!comun.tex.has(ruta)) comun.tex.set(ruta, lee(ruta, o)); return comun.tex.get(ruta); };
  const pieles = comun.pieles ||= [Promise.all(MAT.CAPAS.map(n => lee(`tex/${n}_c.webp`, { liso: true }))), Promise.all(MAT.CAPAS.map(n => lee(`tex/${n}_n.webp`, { liso: true }))), lee('tex/ruido.webp')];
  const [bin, pano, cuartos, letrero, calco, colores, relieves, ruido, luzs, dirs, filas] = await Promise.all([
    fetch(url(`niveles/${chica}${J.id}.bin`)).then(q => q.arrayBuffer()).then(b => { avisa(); return new Uint8Array(b); }),
    C('pano', { liso: true }), C('cuartos'), C('letrero', { aniso: 16 }), C('calco'), ...pieles,
    Promise.all(J.sectores.map((_, k) => T(`niveles/${J.id}-${k}.webp`, { liso: true, aniso: 2 }))), Promise.all(J.sectores.map((_, k) => T(`niveles/${J.id}-${k}d.webp`, { liso: true, aniso: 1 }))),
    J.faroles ? Promise.all(J.sectores.map((_, k) => T(`niveles/${J.id}-${k}f.webp`, { liso: true, aniso: 2 }))) : null, // la misma cuadra con los faroles del tablero
  ]);
  return { J, bin, pano, cuartos, letrero, calco, colores, relieves, ruido, luzs, dirs, filas, suya };
}

/* Descomprimir en otro hilo; donde no se pueda, aquí mismo. */
const abre = async b => { try { return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); } catch (_) { return unzlibSync(b); } };
/* Sube una imagen grande de a franjas: entera son 16 MB y se nota en un cuadro. */
const FRANJA = 256, FR = new THREE.Box2(), FD = new THREE.Vector2();
async function sube(render, t, paso) {
  const { width: w, height: h } = t.image, d = new THREE.FramebufferTexture(w, h); d.colorSpace = t.colorSpace; d.wrapS = t.wrapS; d.wrapT = t.wrapT; d.minFilter = t.minFilter; d.magFilter = t.magFilter; d.anisotropy = t.anisotropy; d.generateMipmaps = false; d.flipY = false;
  render.initTexture(d); for (let y = 0; y < h; y += FRANJA) { await paso(true); FR.min.set(0, y); FR.max.set(w, Math.min(h, y + FRANJA)); render.copyTextureToTexture(t, d, FR, FD.set(0, y)); } t.image.close?.(); t.dispose(); return d;
}

async function arma(ctx, D0, yo, suelta, comun, escena, paso) {
  const { camara, render } = ctx, real = ctx.escena, { J, pano, cuartos, letrero, calco } = D0, bin = await abre(D0.bin), U = yo.U, fondo = !escena.visible, MUDA = J.rangos ? mudanza(J.aparte, J.sectores.length) : null; if (MUDA) J.corona = [0, -640]; // «Sin fin»
  const NAVE = J.nave; let cal = ctx.calidad, { luzs, dirs, filas } = D0; suelta.push(...D0.suya);
  if (fondo) { const todas = async L => { const r = []; for (const t of L) { const d = await sube(render, t, paso); suelta.push(d); r.push(d); } return r; }; luzs = await todas(luzs); dirs = await todas(dirs); if (filas) filas = await todas(filas); for (const t of [pano, cuartos, letrero, calco]) { await paso(true); render.initTexture(t); } }
  if (!comun.jun) {
    comun.jun = MAT.junta(render, D0.colores, D0.relieves, PIEL[cal]); comun.jr = MAT.junta(render, [D0.ruido], [D0.ruido], 512); comun.suelta = [];
    comun.ruido = await capaSuelta(render, comun.jr.relieve, comun.suelta); for (const t of [...D0.colores, ...D0.relieves, D0.ruido]) t.dispose(); comun.pieles = [[], [], null];
  }
  const alPoner = () => { U.tPiel.value = comun.jun.piel; U.tRel.value = comun.jun.relieve; U.tCuartos.value = cuartos; U.tLetrero.value = letrero; U.tCalco.value = calco; U.tRuido.value = comun.ruido; real.environment = yo.entorno || null; U.uApaga.value = 0; U.uNoche.value = J.faroles ? 1 : 0; U.uSeco.value = NAVE ? 1 : 0; U.uAire.value.set(...(NAVE || [0, 0, 0]), NAVE ? 1 : 0); }; // `nave` en el .json: [r, g, b] del aire. Una zona bajo techo: ni cielo, ni lluvia, ni ciudad alrededor
  /* Hace `f` con los valores de esta ciudad y devuelve los de la que está a la vista. */
  const SUYO = ['tPiel', 'tRel', 'tCuartos', 'tLetrero', 'tCalco', 'tRuido', 'uApaga', 'uNoche', 'uSeco', 'uAire', 'uPlano', 'tRef', 'uRef', 'uDesC', 'uLk'], CERO = Array.from({ length: 5 }, () => new THREE.Vector3());
  const prestado = f => {
    const v = SUYO.map(k => k === 'uAire' ? U[k].value.clone() : U[k].value), en = real.environment, ve = escena.visible, rt = render.getRenderTarget(); alPoner(); U.tRef.value = null; U.uRef.value = 0; U.uDesC.value = CERO; U.uLk.value = CERO; escena.visible = true;
    try { return f(); } finally { SUYO.forEach((k, i) => { U[k].value = v[i]; }); real.environment = en; escena.visible = ve; render.setRenderTarget(rt); }
  };
  if (!fondo) { alPoner(); real.fog = null; camara.far = 2400; camara.updateProjectionMatrix(); }

  // ---------- cielo y brillos generales ----------
  const NEGRO = new THREE.WebGLCubeRenderTarget(4, { type: THREE.HalfFloatType }); suelta.push(NEGRO);
  const CIELO = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { t: { value: pano }, uR: { value: 0 }, uG: { value: Math.atan2(J.corona[0], -J.corona[1]) }, uK: { value: 1 }, uApaga: U.uApaga, uAire: U.uAire, uNoche: U.uNoche }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D t;uniform float uR,uG,uK;varying vec3 d;${MAT.NIEBLA}void main(){vec3 n=normalize(d);if(uAire.a>0.){gl_FragColor=vec4(colorNiebla(n),1.);return;}vec2 u=vec2(fract((atan(n.x,-n.z)-uG)/6.2831853+.5),asin(n.y)/3.14159265+.5);vec3 c=textureLod(t,u,0.).rgb;c=min(c*c*c*8.,vec3(1.3));if(uNoche>.5)c=mix(vec3(.034,.052,.100),vec3(.010,.016,.040),clamp(n.y,0.,1.))+vec3(.10,.15,.28)*pow(max(dot(n,vec3(-.30,.40,-.86)),0.),9.)*.7;float nube=smoothstep(-.05,.35,n.y);if(uApaga<0.){float e=uApaga-cameraPosition.z;c*=mix(1.,.07,smoothstep(-.25,.45,n.z)*smoothstep(75.,25.,e))*mix(.5,1.,smoothstep(3.,26.,e));}gl_FragColor=vec4(c*uK*(1.+uR*nube*5.)+vec3(.10,.11,.16)*uR*nube*(.3+c.b*3.),1.);}` }));
  CIELO.renderOrder = -10; CIELO.frustumCulled = false; escena.add(CIELO); suelta.push(CIELO.geometry, CIELO.material);
  const mips = { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter };
  function cubo(p, lado, solo) { const rt = new THREE.WebGLCubeRenderTarget(lado, mips), cc = new THREE.CubeCamera(.05, 2300, rt); suelta.push(rt); cc.position.copy(p); real.add(cc); const otros = real.children.filter(q => q !== escena && q !== cc && q.visible); for (const q of otros) q.visible = false; prestado(() => cc.update(render, real)); real.remove(cc); for (const q of otros) q.visible = true; return rt; }
  await paso(true); const cieloC = cubo(new THREE.Vector3(0, 4, 0), 128); await paso(true);
  { const e = (comun.pm ||= new THREE.PMREMGenerator(render)).fromCubemap(cieloC.texture); suelta.push(e); yo.entorno = e.texture; if (!fondo) real.environment = e.texture; } await paso(true);

  if (filas) yo.fila = (k, v) => { const q = SEC[k]?.uS.uFila; if (q) q.value = v; }; // La Penumbra: enciende los faroles del tablero de una cuadra

  // ---------- sectores ----------
  const SEC = []; for (let k = 0; k < J.sectores.length; k++) SEC.push(await sector(J.sectores[k], k, bin));
  async function sector(s, k, D) {
    const [b0] = s.b; let o = b0; const col = (n, c) => { const lo = D.subarray(o, o += n * c), hi = D.subarray(o, o += n * c), a = new Int16Array(n * c); for (let i = 0; i < a.length; i++) a[i] = lo[i] | hi[i] << 8; return a; };
    /* las cuatro esquinas desde la primera y sus diferencias; con el prefijo suma */
    const esquinas = (n, c, pone) => { const a = col(n, c * 4), ac = new Int32Array(c); for (let q = 0; q < n; q++) for (let j = 0; j < c; j++) { ac[j] = (ac[j] + a[j * n + q]) & 0xffff; const p = ac[j], u = a[(c + j) * n + q], v = a[(2 * c + j) * n + q], r = a[(3 * c + j) * n + q]; pone(q, j, p, p + u, p + u + v + r, p + v); } };
    const G = {}, uS = { tLuz: { value: luzs[k] }, tDir: { value: dirs[k] }, tCubo: { value: NEGRO.texture } }; if (filas) { uS.tFila = { value: filas[k] }; uS.uFila = { value: 0 }; } Object.assign(uS, { uPaso: { value: 0 }, uCada: { value: s.via || 0 }, uCual: { value: 0 } }); if (s.via) uS.uTren = { value: 0 };
    for (const g of GRUPOS) {
      const n = s.n[g]; if (!n) continue;
      const P = new Float32Array(n * 12), N = new Int8Array(n * 16), Tn = new Int8Array(n * 16), UV = new Int16Array(n * 8), LU = new Uint16Array(n * 8), C = new Uint8Array(n * 16), I = new Uint32Array(n * 6);
      esquinas(n, 3, (q, j, ...v) => { for (let i = 0; i < 4; i++) P[(q * 4 + i) * 3 + j] = s.o[j] + (v[i] & 0xffff) * s.e; });
      // las texturas repiten: se guardan con signo y el sombreador multiplica
      await paso(); esquinas(n, 2, (q, j, ...v) => { for (let i = 0; i < 4; i++) UV[(q * 4 + i) * 2 + j] = v[i]; });
      const nn = new Int8Array(D.buffer, D.byteOffset + o, n * 6); o += n * 6; for (let q = 0; q < n; q++) for (let j = 0; j < 3; j++) { const a = nn[j * n + q], b = (a + nn[(3 + j) * n + q]) << 24 >> 24; N[q * 16 + j] = N[q * 16 + 12 + j] = a; N[q * 16 + 4 + j] = N[q * 16 + 8 + j] = b; }
      await paso(); if (g === 'pbr' || g === 'fino' || g === 'calco') esquinas(n, 2, (q, j, ...v) => { for (let i = 0; i < 4; i++) LU[(q * 4 + i) * 2 + j] = v[i]; });
      if (g === 'luz') for (let q = 0; q < n; q++) LU.fill(Math.abs(Math.sin(q * 12.9898 + k * 7.3) * 43758.5453) % 1 * 65535, q * 8, q * 8 + 8);
      const t = D.subarray(o, o += n * 3), ca = D.subarray(o, o += n); for (let q = 0; q < n; q++) for (let i = 0; i < 4; i++) { const w = (q * 4 + i) * 4; C[w] = t[q]; C[w + 1] = t[n + q]; C[w + 2] = t[2 * n + q]; C[w + 3] = ca[q]; }
      // tangente: hacia donde crece u
      await paso(); for (let q = 0; q < n; q++) {
        if (q % 1024 === 1023) await paso();
        const w = q * 12, d = q * 8, du1 = UV[d + 2] - UV[d], dv1 = UV[d + 3] - UV[d + 1], du2 = UV[d + 6] - UV[d], dv2 = UV[d + 7] - UV[d + 1], det = du1 * dv2 - du2 * dv1 || 1, x = [0, 0, 0];
        for (let j = 0; j < 3; j++) x[j] = ((P[w + 3 + j] - P[w + j]) * dv2 - (P[w + 9 + j] - P[w + j]) * dv1) / det; const l = Math.hypot(...x) || 1;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) Tn[(q * 4 + i) * 4 + j] = x[j] / l * 127;
        I.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
      }
      const h = s.via ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(), a = (nm, A, c, z = true) => h.setAttribute(nm, new THREE.BufferAttribute(A, c, z));
      a('position', P, 3, false); a('normal', N, 4); a('tangente', Tn, 4); a('uv', UV, 2); a('uv1', LU, 2); a('tinte', C, 4); h.setIndex(new THREE.BufferAttribute(I, 1)); h.computeBoundingSphere(); h.computeBoundingBox();
      const mat = (g === 'pbr' || g === 'fino' ? (uS.p ||= MAT.pared(U, uS)) : g === 'calco' ? MAT.calco(U, uS) : g === 'luz' ? MAT.letra(U, uS) : MAT.cuarto(U, uS)), q = new THREE.Mesh(h, mat);
      q.matrixAutoUpdate = false; if (s.via) { q.frustumCulled = false; h.instanceCount = VIAS[cal]; } q.renderOrder = g === 'calco' ? 2 : g === 'pbr' ? -1 : 0; escena.add(q); G[g] = q; suelta.push(h, mat);
      if (s.via && (g === 'pbr' || g === 'fino')) { // lo menudo es 6 de cada 7 cuadros de la vía: va en malla aparte, con los mismos vértices
        const lado = (q, j) => Math.hypot(P[q * 12 + j * 3] - P[q * 12], P[q * 12 + j * 3 + 1] - P[q * 12 + 1], P[q * 12 + j * 3 + 2] - P[q * 12 + 2]), J1 = [], J2 = [];
        for (let k = 0; k < n; k++) { const a = lado(k, 1), b = lado(k, 3), M = Math.max(a, b); const d = M < .7 || M < 3 && Math.min(a, b) < .3 ? J2 : J1; for (let i = 0; i < 6; i++) d.push(I[k * 6 + i]); }
        const h2 = new THREE.InstancedBufferGeometry(); for (const nm in h.attributes) h2.setAttribute(nm, h.attributes[nm]);
        h.setIndex(J1); h2.setIndex(J2); h2.instanceCount = MENUDO[cal]; const q2 = new THREE.Mesh(h2, mat); q2.matrixAutoUpdate = q2.frustumCulled = false; q2.renderOrder = q.renderOrder; escena.add(q2); G['menudo_' + g] = q2; suelta.push(h2);
      }
    }
    const c = new THREE.Box3(new THREE.Vector3(...s.caja[0]), new THREE.Vector3(...s.caja[1])); return { G, uS, c, k, via: s.via };
  }

  // la noche de La Penumbra usa otro programa que las demás: que la tarjeta lo compile aparte
  if (fondo) { const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }); suelta.push(rt); await prestado(() => { render.setRenderTarget(rt); return render.compileAsync(escena, camara, real); }); await paso(true); }

  // ---------- torres de alrededor y La Corona ----------
  const TO = J.torres.slice(); { const [x, z] = J.corona, y = NAVE ? -5000 : 20; for (const [up, h, w, s] of [[y + 60, 400, 84, .7], [y + 170, 120, 60, .75], [y + 290, 130, 36, .8]]) TO.push([x, up, z, w, h, w, s, 1.95]); }
  { const g = new THREE.InstancedBufferGeometry().copy(new THREE.BoxGeometry(1, 1, 1)), A = new Float32Array(TO.length * 4), B = A.slice(); TO.forEach((t, i) => { A.set([t[0], t[1], t[2], t[6]], i * 4); B.set([t[3], t[4], t[5], t[7]], i * 4); });
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = TO.length; const mt = MAT.torre(U, { tCielo: { value: cieloC.texture } }), t = new THREE.Mesh(g, mt); t.frustumCulled = false; t.renderOrder = -2; escena.add(t); MUDA?.puntos(g.attributes.iA, i => i < J.torres.length ? Math.round(TO[i][0] / J.aparte) : -1); yo.torres = g.attributes.iA; suelta.push(g, mt); }
  const CORONA = new THREE.Group(); { const [x, z] = J.corona, fin = J.ruta[0]; CORONA.position.set(x, 270, z); CORONA.lookAt(fin[0], 270, fin[2]); const mk = (r, g, k) => { const h = new THREE.TorusGeometry(r, g, 10, 120), mm = new THREE.MeshBasicMaterial({ color: new THREE.Color(.80, .90, 1).multiplyScalar(k), fog: false }), q = new THREE.Mesh(h, mm); CORONA.add(q); suelta.push(h, mm); return q; };
    mk(112, 3.2, 3.4); mk(96, 1.1, 2.6); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, h = new THREE.BoxGeometry(1.4, 16, 1.4), mm = CORONA.children[1].material, q = new THREE.Mesh(h, mm); q.position.set(Math.sin(a) * 104, Math.cos(a) * 104, 0); q.rotation.z = -a; CORONA.add(q); suelta.push(h); }
    // el resplandor en las nubes que fabrica
    const h = new THREE.PlaneGeometry(760, 760), mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, r: U.tRuido }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float uT;uniform sampler2D r;void main(){float l=length(u),d=abs(l-.29);float n=texture2D(r,u*.6+vec2(uT*.004,uT*-.002)).r*.6+texture2D(r,u*1.7-vec2(uT*.006,0.)).b*.4;float c=exp(-d*13.)*.42+exp(-l*3.2)*.16*(.4+n)+smoothstep(.75,.2,length(u-vec2(0.,.42)))*pow(n,2.)*.55;gl_FragColor=vec4(vec3(.60,.66,.98)*c*smoothstep(1.,.6,l),1.);}' });
    const q = new THREE.Mesh(h, mm); q.position.z = -6; q.renderOrder = 1; CORONA.add(q); suelta.push(h, mm); escena.add(CORONA); CORONA.visible = !NAVE; }

  // ---------- halos, lluvia, vapor, tráfico ----------
  const puntos = (n, at, vs, fs, un = {}) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); for (const k in at) g.setAttribute(k, new THREE.Float32BufferAttribute(at[k][0], at[k][1])); const mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uApaga: U.uApaga, uNoche: U.uNoche, uH, ...un }, vertexShader: 'uniform float uT,uH;varying vec4 k;uniform float uApaga;' + vs, fragmentShader: 'varying vec4 k;' + fs }), p = new THREE.Points(g, mm); p.frustumCulled = false; p.renderOrder = 4; escena.add(p); suelta.push(g, mm); const lugar = at.a || at.v; if (MUDA && lugar) MUDA.puntos(g.attributes[at.a ? 'a' : 'v']); return p; }, uH = { value: 720 };
  const HA = J.halos, HALO = puntos(HA.length, { a: [HA.flatMap(h => h.slice(0, 3)), 3], c: [HA.flatMap(h => h.slice(3, 7)), 4] }, 'attribute vec3 a;attribute vec4 c;void main(){float f=(uApaga<0.&&a.z>uApaga?0.:1.)*(c.w<0.?step(.5,fract(uT*.6+a.x))*1.6:c.w);k=vec4(c.rgb*f,1.);vec4 m=viewMatrix*vec4(a,1.);float d=length(m.xyz);m.xyz*=max(.3,1.-1.3/d);k.rgb*=smoothstep(170.,60.,d)*smoothstep(.8,7.,d);gl_Position=projectionMatrix*m;gl_PointSize=min(700.,uH*(c.w<0.?1.:3.3)/-m.z);}', 'void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(k.rgb*pow(max(0.,1.-d),2.6)*.21,1.);}');
  let sm = 1; const al = () => (sm = sm * 16807 % 2147483647) / 2147483647; // azar propio: la ciudad es siempre la misma
  const AIRE = J.tren ? J.tren.v : 0; if (J.tren) { U.uTren.value = 1; U.uLargo.value = J.vuelta; U.uFarol.value.set(J.tren.vias[0] - 5.7, J.tren.vias.at(-1) + 5.7, 6.5, 0); }
  const LL = (() => { const p = new Float32Array(MAXLL * 6), s = new Float32Array(MAXLL * 2); for (let i = 0; i < MAXLL; i++) { const x = al() * 26, y = al() * 13, z = al() * 26; p.set([x, y, z, x, y, z], i * 6); s[i * 2 + 1] = 1; } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(p, 3)); h.setAttribute('q', new THREE.BufferAttribute(s, 1));
    const mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uV: { value: new THREE.Vector3() }, uR: CIELO.material.uniforms.uR, uL: U.uLc, uK: U.uLk, tZ: { value: null }, uRes: U.uRes, uA: { value: AIRE } }, vertexShader: `attribute float q;uniform float uT,uR,uA;uniform vec3 uV,uL[5],uK[5];varying vec3 a;varying float vD;void main(){vec3 c=cameraPosition,p=position;float v=11.+2.5*fract(position.x*7.);p.y-=uT*v;p.x+=uT*1.6;p.z+=uT*uA;p=mod(p-c,vec3(26.,13.,26.))+c-vec3(13.,6.5,13.);vec3 l=vec3(1.6,-v,uA)-uV;p-=l*.032*q;vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;
      vec3 t=vec3(.16,.15,.21);for(int i=0;i<5;i++){vec3 e=uL[i]-p;t+=uK[i]*3./(3.+dot(e,e));}a=t*(.45+.55*smoothstep(2.,5.,d))*smoothstep(.7,2.,d)*(1.-smoothstep(8.,13.,d))*(1.+uR*3.);vD=d;gl_Position=projectionMatrix*m;}`, fragmentShader: 'varying vec3 a;varying float vD;uniform sampler2D tZ;uniform vec2 uRes;uniform mat4 projectionMatrix;void main(){float z=texture2D(tZ,gl_FragCoord.xy/uRes).r*2.-1.;if(projectionMatrix[3][2]/(z+projectionMatrix[2][2])<vD)discard;vec3 c=a*.75;gl_FragColor=vec4(c/(1.+c),1.);}' });
    const l = new THREE.LineSegments(h, mm); l.frustumCulled = false; yo.lluvia = new THREE.Scene(); yo.lluvia.add(l); suelta.push(h, mm); return l; })(); // en su propia escena: salida.js la pinta después de la estela, que la engordaba
  // salpicaduras: coronitas donde cae una gota, siempre sobre una caja de verdad
  const NS = 150, SA = new Float32Array(NS * 4).fill(-99), SAL = puntos(NS, { s: [SA, 4] }, 'attribute vec4 s;void main(){float t=(uT-s.w)*5.5;k=vec4(t);vec4 m=viewMatrix*vec4(s.xyz,1.);gl_Position=projectionMatrix*m;gl_PointSize=t>1.?0.:uH*.16/-m.z;}', 'void main(){vec2 p=gl_PointCoord*2.-1.;float t=k.x;p.y=(p.y-.75)*-1.;float y=t*(1.-t)*4.*.9,a=0.;for(int i=0;i<5;i++){float s=float(i)/2.-1.;a+=smoothstep(.16,.02,length(p-vec2(s*t*.8,y*(1.-s*s*.45))));}a+=smoothstep(.10,.0,abs(length(p*vec2(1.,3.2))-t*.7))*(1.-t);gl_FragColor=vec4(vec3(.30,.29,.38)*a*(1.-t),1.);}'); SAL.geometry.attributes.s = SAL.geometry.getAttribute('s'); let sig = 0;
  // vapor: cada fuente echa ocho bocanadas que suben y se abren
  const VA = J.vapor.filter(v => v[3] < 1.9), NB = 8; const VAP = puntos(Math.max(1, VA.length * NB), { v: [VA.length ? VA.flatMap(v => Array.from({ length: NB }, () => v)).flat() : [0, -999, 0, 0], 4], f: [Array.from({ length: Math.max(1, VA.length * NB) }, (_, i) => (i % NB) / NB + al() * .08), 1] }, 'attribute vec4 v;attribute float f;uniform float uNoche;varying float g;void main(){float t=fract(uT*.16+f);g=f*40.;vec3 p=v.xyz+vec3(t*t*1.5+sin(f*50.+uT)*.12*t,t*(2.+v.w*2.),sin(f*31.)*.35*t);vec4 m=viewMatrix*vec4(p,1.);k=vec4((uNoche>.5?vec3(.10,.14,.24):vec3(.34,.27,.38))*v.w*smoothstep(0.,.12,t)*pow(1.-t,1.6)*smoothstep(60.,30.,-m.z)*smoothstep(1.,3.,-m.z),1.);gl_Position=projectionMatrix*m;gl_PointSize=min(520.,uH*(.5+t*2.6)/-m.z);}', 'uniform sampler2D r;varying float g;void main(){float d=length(gl_PointCoord-.5)*2.;float n=texture2D(r,gl_PointCoord*.35+g).r;gl_FragColor=vec4(k.rgb*smoothstep(1.,.1,d)*smoothstep(.25,.8,n)*.55,1.);}', { r: U.tRuido });
  // tráfico: luces que van y vienen entre las torres y en la calle
  const NT = NAVE ? 0 : 170, TA = [], TB = []; for (let i = 0; i < NT; i++) { const q = J.ruta[al() * J.ruta.length | 0], dir = al() < .5 ? 0 : 1, alto = al() < .55 ? -28 - al() * 26 : 12 + al() * 46, c = (al() - .5) * 2, lat = Math.sign(c) * (28 + Math.abs(c) * 130), s = al() < .5 ? 1 : -1; TA.push(dir ? q[0] + (al() - .5) * 200 : q[0] + lat, q[1] + alto, dir ? q[2] + lat : q[2] + (al() - .5) * 200, dir); TB.push(s * (9 + al() * 14), al(), s > 0 ? 1 : 0); }
  puntos(NT, { a: [TA, 4], b: [TB, 3] }, 'attribute vec4 a;attribute vec3 b;void main(){vec3 p=a.xyz;float t=(fract(uT*b.x/320.+b.y)-.5)*320.;p+=a.w>.5?vec3(t,0.,0.):vec3(0.,0.,t);p.y+=sin(t*.05+b.y*20.)*.8;vec4 m=viewMatrix*vec4(p,1.);float d=length(m.xyz);bool f=(a.w>.5?(cameraPosition.x-p.x):(cameraPosition.z-p.z))*b.x>0.;k=vec4((f?vec3(1.,.92,.75):vec3(1.,.07,.03))*smoothstep(290.,60.,d)*smoothstep(160.,120.,abs(t))*2.2,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(uH*.9/d,2.5,40.);}', 'void main(){vec2 p=gl_PointCoord*2.-1.;float a=smoothstep(.30,.05,length(p-vec2(.4,0.)))+smoothstep(.30,.05,length(p+vec2(.4,0.)));gl_FragColor=vec4(k.rgb*(a+exp(-length(p)*3.5)*.35),1.);}');
  // ventilador que lanza: aspas y chorro de aire visible
  const FAN = J.fans.map(f => { const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, b = a + .62; p.push(0, .02, 0, Math.sin(a) * f[3], .10, Math.cos(a) * f[3], Math.sin(b) * f[3], -.05, Math.cos(b) * f[3]); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); const mm = new THREE.MeshStandardMaterial({ color: 0x3a4048, metalness: .8, roughness: .35, side: THREE.DoubleSide, emissive: 0x0a4a60, emissiveIntensity: 1.2 }), q = new THREE.Mesh(g, mm); q.position.set(f[0], f[1], f[2]); escena.add(q); suelta.push(g, mm); return q; });
  if (J.fans.length) { const n = 90 * J.fans.length, p = [], q = []; for (let i = 0; i < n; i++) { const f = J.fans[i / 90 | 0], a = al() * 6.283, r = Math.sqrt(al()) * f[3] * 1.1, y = al(); for (const e of [0, 1]) { p.push(f[0] + Math.sin(a) * r, f[1], f[2] + Math.cos(a) * r); q.push(y, e); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2)); const mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT }, vertexShader: 'attribute vec2 q;uniform float uT;varying float a;void main(){float t=fract(uT*1.3+q.x);vec3 p=position;p.y+=t*9.+q.y*.7*(1.-t);a=(1.-t)*smoothstep(0.,.1,t);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(vec3(.25,.75,1.)*a*.55,1.);}' }), l = new THREE.LineSegments(g, mm); l.renderOrder = 4; escena.add(l); suelta.push(g, mm); if (MUDA) { l.frustumCulled = false; MUDA.puntos(g.attributes.position); } }

  // ---------- ropa, chorros y palomas ----------
  /* cuánta luz de letreros llega a un punto, para lo que se mueve y no está en la luz calculada */
  const luzEn = (x, y, z) => { const o = [.045, .035, .06]; for (const l of J.luces) { const a = l.p[0] - x, b = l.p[1] - y, c = l.p[2] - z, d = a * a + b * b + c * c; if (d > 260) continue; const k = l.pot * .16 / (1 + d); for (let i = 0; i < 3; i++) o[i] += l.c[i] * k; } return o; };
  const copias = (geo, n, at, material) => { const g = new THREE.InstancedBufferGeometry().copy(geo); for (const k in at) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(at[k][0]), at[k][1])); g.instanceCount = n; const q = new THREE.Mesh(g, material); q.frustumCulled = false; escena.add(q); suelta.push(g, material); MUDA?.puntos(g.attributes.a); return q; };
  const { ropa = [], chorros = [], palomas = [] } = J;
  if (ropa.length) copias(new THREE.PlaneGeometry(1, 1, 5, 7).translate(0, -.5, 0), ropa.length, { a: [ropa.flatMap(r => [r[0], r[1], r[2], r[10]]), 4], b: [ropa.flatMap(r => r.slice(3, 7)), 4], c: [ropa.flatMap(r => { const l = luzEn(r[0], r[1] - .3, r[2]); return [0, 1, 2].map(i => r[7 + i] * r[7 + i] * l[i] * 1.5 + l[i] * .012); }), 3] },
    new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: U.uT, uApaga: U.uApaga, uNoche: U.uNoche, r: U.tRuido }, vertexShader: `attribute vec4 a,b;attribute vec3 c;uniform float uT;varying vec3 vC,vW,vN;varying vec2 vU;varying float vF;
      void main(){vec3 u=vec3(b.x,0.,b.y),n=vec3(-b.y,0.,b.x);float h=-position.y,t=uT*(2.6+a.w)+a.w*40.,ra=.55+.45*sin(uT*.7+a.x*.3+a.z*.2);float o=sin(t+h*3.4+position.x*2.)*.10+sin(t*1.7+position.x*5.-h*2.)*.035;o=(o+.16*ra)*h*(.5+h*.7)*ra*1.7;
       float man=(a.w>.55&&h<.45)?1.45:1.;vec3 p=a.xyz+u*position.x*b.z*man+vec3(0.,-h*b.w*(1.-.10*ra*h),0.)+n*o;vW=p;vN=normalize(n+vec3(0.,o*1.4,0.)+u*cos(t*1.7+position.x*5.-h*2.)*.35*h);vC=c;vU=uv;vF=a.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec3 vC,vW,vN;varying vec2 vU;varying float vF;uniform sampler2D r;${MAT.NIEBLA}void main(){
       // la mitad son poleras: mangas y cuello recortados; el resto, toallas y sábanas
       if(vF>.55){float x=abs(vU.x-.5)*2.;if(vU.y<.56&&x>.69)discard;if(length(vec2(x*.8,(1.-vU.y)*2.2))<.24)discard;}
       vec3 n=normalize(vN);vec4 k=texture2D(r,vU*vec2(.5,.35)+vF);float li=.55+.45*abs(dot(n,normalize(cameraPosition-vW)));float ra=vF<.3?mix(1.,.45,step(.5,fract(vU.y*6.))):1.;vec3 c=vC*li*(.62+.6*k.r)*ra*(1.-.3*smoothstep(.5,0.,vU.y));gl_FragColor=vec4(niebla(c,vW),1.);}` }));
  if (chorros.length) copias(new THREE.PlaneGeometry(1, 1, 2, 14).translate(0, -.5, 0), chorros.length, { a: [chorros.flatMap(q => [q[0], q[1], q[2], q[5]]), 4], b: [chorros.flatMap(q => [q[3], q[4]]), 2], c: [chorros.flatMap(q => luzEn(q[0], q[1] - 1, q[2])), 3] },
    new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, r: U.tRuido }, vertexShader: `attribute vec4 a;attribute vec2 b;attribute vec3 c;uniform float uT;varying vec3 vC;varying vec2 vU;varying float vD;void main(){float h=-position.y*15.,t=sqrt(h/4.9);vec3 p=a.xyz+vec3(b.x,0.,b.y)*t*.85-vec3(0.,h,0.);vec3 d=normalize(vec3(p.x-cameraPosition.x,0.,p.z-cameraPosition.z)),s=vec3(-d.z,0.,d.x);p+=s*position.x*(.10+h*.045)*a.w*2.;vC=c;vU=vec2(position.x+.5,t);vec4 m=viewMatrix*vec4(p,1.);vD=smoothstep(70.,35.,-m.z)*smoothstep(15.,9.,h);gl_Position=projectionMatrix*m;}`,
      fragmentShader: `varying vec3 vC;varying vec2 vU;varying float vD;uniform float uT;uniform sampler2D r;void main(){float x=abs(vU.x-.5)*2.;float n=texture2D(r,vec2(vU.x*.10,vU.y*.38-uT*.42)).g*.7+texture2D(r,vec2(vU.x*.23+.4,vU.y*.8-uT*.83)).b*.6;gl_FragColor=vec4((vC*1.7+vec3(.05,.045,.07))*smoothstep(1.,.2,x)*smoothstep(.45,.95,n+.25*(1.-x))*vD,1.);}` }));
  /* palomas: picotean en el borde y arrancan cuando pasas. El sombreador hace todo desde la hora de la partida */
  const PORP = 7, PAL = palomas.length ? (() => { const P = [], B = []; for (const q of palomas) { const l = luzEn(q[0], q[1] + .5, q[2]); for (let i = 0; i < PORP; i++) { P.push(q[0] + (al() - .5) * .5, q[1] + .02, q[2] + (al() - .5) * 2.6, al()); B.push(l[0], l[1], l[2], -99); } }
    // cuerpo de dos pirámides y dos alas: 8 triángulos. w = 1 en la punta de las alas
    const g = new THREE.BufferGeometry(), v = [0, .10, .15, 0, -.055, .10, .055, .05, 0, 0, .10, .15, -.055, .05, 0, 0, -.055, .10, 0, .10, .15, .055, .05, 0, -.055, .05, 0, .055, .05, 0, 0, -.055, .10, 0, .03, -.22, -.055, .05, 0, 0, .03, -.22, 0, -.055, .10, .055, .05, 0, 0, .03, -.22, -.055, .05, 0, .03, .06, .09, .34, .06, -.02, .03, .06, -.09, -.03, .06, .09, -.03, .06, -.09, -.34, .06, -.02]; g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    return copias(g, P.length / 4, { a: [P, 4], b: [B, 4] }, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: U.uT }, vertexShader: `attribute vec4 a,b;uniform float uT;varying vec3 vC;varying vec3 vW;void main(){float t=max(0.,uT-b.w-a.w*.25),v=b.w<0.?0.:step(.001,t);t*=v;float g=a.w*6.28+t*.5;vec3 p=position;bool ala=abs(p.x)>.02&&abs(p.x)!=.055;if(ala&&abs(p.x)>.1){p.x*=mix(.22,1.,v);p.y+=v*sin(uT*34.+a.w*20.)*.24;p.z-=(1.-v)*.12;}if(v<.5)p.y+=.055+max(0.,sin(uT*3.+a.w*50.))*-.03*step(0.,p.z);
        vec2 e=vec2(sin(g),cos(g));p=vec3(p.x*e.y+p.z*e.x,p.y,p.z*e.y-p.x*e.x);p+=a.xyz+vec3(e.x*t*5.,t*3.2+t*t*.9,e.y*t*5.);if(t>5.)p.y-=999.;float ce=distance(a.xyz+vec3(e.x*t*5.,t*3.2+t*t*.9,e.y*t*5.),cameraPosition);if(ce<4.5){vec3 o=a.xyz+vec3(e.x*t*5.,t*3.2+t*t*.9,e.y*t*5.);p=o+(p-o)*smoothstep(2.2,4.5,ce);}vC=(b.rgb*.35+.012)*(.7+.6*a.w);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec3 vC,vW;${MAT.NIEBLA}void main(){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));gl_FragColor=vec4(niebla(vC*(.6+.5*abs(n.y)),vW),1.);}` })); })() : null;

  // ---------- brillos de cada sector: lo que se ve desde el medio de su tramo ----------
  const visible = (o, v) => { for (const s of o) for (const g in s.G) s.G[g].visible = v; };
  const lado = cal === 'baja' ? 64 : 128, quieta = [LL, SAL, VAP]; for (const q of quieta) q.visible = false;
  for (const s of SEC) { // con el resto apagado: solo vecinos
    const R = J.ruta.filter(p => s.c.containsPoint(new THREE.Vector3(p[0], p[1] + 1, p[2]))), p = s.via ? [J.tren.vias[0], -1, -40] : R[R.length >> 1] || J.ruta[0]; visible(SEC, false); visible(SEC.filter(o => o.via || Math.abs(o.k - s.k) < 2), true);
    await paso(true); s.cubo = cubo(new THREE.Vector3(p[0], p[1] + 2.1, p[2]), lado);
  }
  for (const s of SEC) s.uS.tCubo.value = s.cubo.texture; visible(SEC, true); for (const q of quieta) q.visible = !J.faroles || q === VAP; // en La Penumbra no llueve

  // ---------- vida cuadro a cuadro ----------
  yo.luces = J.luces; const caj = ctx.trazado.cajas, tv = new THREE.Vector3(), vis = { x: 0, y: 0, z: 0 };
  // a cada luz de letrero, su dibujo: el cuadro de la malla que está en el mismo lugar
  for (const s of SEC) if (s.G.luz) { const P = s.G.luz.geometry.attributes.position.array, UV = s.G.luz.geometry.attributes.uv.array; for (let q = 0; q < P.length / 12; q++) { if (q % 64 === 63) await paso(); const w = q * 12, d = q * 8, x = (P[w] + P[w + 6]) / 2, y = (P[w + 1] + P[w + 7]) / 2, z = (P[w + 2] + P[w + 8]) / 2, a = Math.abs((P[w + 1] - P[w + 7])) * Math.hypot(P[w] - P[w + 6], P[w + 2] - P[w + 8]); if (a < .5) continue;
    for (const l of J.luces) { const e = Math.hypot(l.p[0] - x, l.p[1] - y, l.p[2] - z); if (e < 1.1 && e < (l.e ?? 9)) { l.e = e; l.k = [UV[d] / 16384, UV[d + 1] / 16384, UV[d + 4] / 16384, UV[d + 5] / 16384]; } } } }
  const LET = J.luces.filter(l => l.k && Math.abs(l.n[1]) < .5);
  let pisos = caj.filter(b => b[3] - b[0] > 3 && b[5] - b[2] > 3), D = 0, planoV = J.ruta[0][1], fuerza = 1, relT = 9, relN = 0, tranquilo = !!ctx.ajustes?.tranquilo, turno = 0;
  const bajoPie = (x, y, z) => { let m = -1e9; for (const b of caj) if (x > b[0] && x < b[3] && z > b[2] && z < b[5] && b[4] < y + .6 && b[4] > m) m = b[4]; return m; };
  if (MUDA) { MUDA.lista(J.luces, l => l.p); MUDA.lista(palomas, q => q); MUDA.lista(FAN, q => q.position); for (const s of SEC) { await paso(); MUDA.sector(s); } }
  const acomoda = e => { MUDA.acomoda(e.inf.puestos); pisos = caj.filter(b => b[3] - b[0] > 3 && b[5] - b[2] > 3); };
  /* La Corona no se alcanza nunca: siempre a la misma distancia, al fondo. */
  const horizonte = c => { const x = c.x * .9, z = c.z - 640, a = yo.torres.array, n = J.torres.length; CORONA.position.set(x, 270, z); for (let i = n; i < n + 3; i++) { a[i * 4] = x; a[i * 4 + 2] = z; } yo.torres.needsUpdate = true; };
  Object.assign(yo, {
    destello(x, y, z, c, f) { const i = U.uDesC.value[0].lengthSq() > U.uDesC.value[1].lengthSq() ? 1 : 0; U.uDesP.value[i].set(x, y, z, 7 + f * .4); U.uDesC.value[i].set(c[0] * f, c[1] * f, c[2] * f); },
    piso: () => U.uPlano.value, fuerza: () => fuerza,
    espejo(si) { for (const s of SEC) { for (const g in s.G) if (g.startsWith('menudo')) s.G[g].visible = !si && s.ver; if (s.G.fino) s.G.fino.visible = !si && s.fino; if (s.G.calco) s.G.calco.visible = !si && s.ver; } LL.visible = SAL.visible = !si && !J.faroles; },
  });
  const W = {
    cuadro(e, dt) {
      const c = camara.position, lento = e.lento ? .3 : 1; U.uT.value = (U.uT.value + dt * lento) % 3600; CIELO.position.copy(c); uH.value = render.domElement.height;
      LL.material.uniforms.uV.value.set(e.vx, e.vy, e.vz).multiplyScalar(.55);
      if (AIRE) { // el paisaje pasa: reloj propio, no salta al revivir. Los postes de la vía están a 10 m del comienzo de cada tramo
        D = (D + dt * lento * AIRE) % (U.uLargo.value * 80); U.uPaso.value = D; U.uFarol.value.w = D % 20 - 10; for (const s of SEC) if (s.via) { const m = Math.floor((c.z + 100 - D % s.via) / s.via); s.uS.uPaso.value = D % s.via + s.via * m; s.uS.uCual.value = Math.floor(D / s.via) - m; }
      }
      if (MUDA) { horizonte(c); U.uApaga.value = e.inf && e.inf.n > 0 ? Math.min(-.001, e.inf.sombra) : 0; }
      const L = LEJOS[cal], LF = { baja: 6, media: 60, alta: 999 }[cal];
      for (const s of SEC) { const d = s.via ? 0 : s.c.distanceToPoint(c); s.ver = d < L && s.puesto !== false; for (const g in s.G) s.G[g].visible = s.ver; s.fino = s.ver && d < LF; if (s.G.fino) s.G.fino.visible = s.fino; }
      // el plano del espejo sigue a la azotea en que se está; en el aire, la que viene
      let mejor = null, md = 1e9; const px = e.x + e.vx * .45, pz = e.z + e.vz * .45; for (const b of pisos) if (b[4] < e.y + 1.2) { const d = Math.hypot(Math.max(b[0] - px, 0, px - b[3]), Math.max(b[2] - pz, 0, pz - b[5])) + Math.max(0, e.y - b[4]) * .3; if (d < md) { md = d; mejor = b; } }
      const meta = ctx.zona?.agua ?? (mejor ? mejor[4] : planoV);   // en una ciudad con agua refleja el agua
      if (Math.abs(meta - planoV) > .02) { fuerza -= dt * 9; if (fuerza <= 0) { planoV = meta; fuerza = 0; } } else fuerza = Math.min(1, fuerza + dt * 7); U.uPlano.value = planoV;
      if (cal === 'baja' || turno % 4 === 0) { // los letreros más cercanos: tiñen la lluvia y, en baja, el agua
        const ce = LET.map(l => [(l.p[0] - c.x) ** 2 + (l.p[2] - c.z) ** 2 - (l.w * l.d) * 6, l]).sort((a, b) => a[0] - b[0]).slice(0, 5);
        ce.forEach(([, l], i) => { U.uLc.value[i].set(...l.p); const f = Math.min(1, l.pot / 9); U.uLk.value[i].set(l.c[0] * f, l.c[1] * f, l.c[2] * f); U.uLu.value[i].set(l.n[2], 0, -l.n[0]).multiplyScalar(l.w / 2); U.uLv.value[i].set(0, l.d / 2, 0); U.uLe.value[i].set(...l.k); });
      }
      turno++; for (const v of U.uDesC.value) v.multiplyScalar(Math.exp(-dt * 11));
      for (const f of FAN) f.rotation.y += dt * lento * 9;
      if (PAL) { const B = PAL.geometry.attributes.b, q = palomas[turno % palomas.length], i = (turno % palomas.length) * PORP; if (B.array[i * 4 + 3] < 0 && Math.hypot(q[0] - e.x, q[2] - e.z) < 7.5 && Math.abs(q[1] - e.y) < 4) { for (let j = 0; j < PORP; j++) B.array[(i + j) * 4 + 3] = U.uT.value; B.needsUpdate = true; } }
      // relámpago lejano: dos golpes de luz en las nubes. Con «tranquilo» no hay
      relT -= dt; if (relT < 0) { relT = 12 + Math.random() * 9; relN = tranquilo ? 0 : 1; } relN = Math.max(0, relN - dt * 1.9); CIELO.material.uniforms.uR.value = relN > 0 ? Math.pow(relN, 2) * (relN > .72 && relN < .82 ? .25 : 1) * .55 : 0;
      const n = NAVE ? 0 : cal === 'baja' ? 1 : 3; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = 1.4 + Math.random() * 9, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r, y = bajoPie(x, c.y + 1, z); if (y > c.y - 6) { SA.set([x, y + .055, z, U.uT.value], sig * 4); sig = (sig + 1) % NS; } } SAL.geometry.getAttribute('s').array.set(SA); SAL.geometry.getAttribute('s').needsUpdate = true;
    },
    evento(ev, e) { if (ev[0] === 'tramo' && MUDA) acomoda(e); if (ev[0] === 'devuelve' || ev[0] === 'chispa') yo.destello(ev[1], ev[2], ev[3], [1, .55, .2], 5); },
    reinicia(e) { if (MUDA && e?.inf) acomoda(e); if (PAL) { const B = PAL.geometry.attributes.b; for (let i = 3; i < B.array.length; i += 4) B.array[i] = -99; B.needsUpdate = true; } },
    ajusta(a) { tranquilo = !!a.tranquilo; },
    calidad(c) { cal = c; U.uCal.value = { baja: 0, media: 1, alta: 2 }[c]; LL.geometry.setDrawRange(0, NAVE ? 0 : LLUEVE[c] * 2); },
    alPoner() { alPoner(); U.uPlano.value = planoV; },
    suelta() { if (real.environment === yo.entorno) real.environment = null; },
  };
  W.calidad(ctx.calidad); if (!fondo) return W;
  /* Lo único que se sabe de antes es por dónde se entra: se deja puesto ese tramo
     (los demás se acomodan al cruzar) y se dibuja una vez, chico, para que la
     tarjeta ya lo tenga todo. */
  const Z = ctx.trazado.zonas?.find(z => z.id === J.id); if (MUDA && Z) { await paso(true); MUDA.acomoda([{ k: Z.entrada || 0, x: 0, y: 0, z: 0 }]); await paso(true); cubo(new THREE.Vector3(0, 1.7, -2), 16); }
  return W;
}

/* pasa la capa única de un arreglo a una textura común (para el ruido) */
async function capaSuelta(render, arreglo, suelta) {
  const R = new THREE.WebGLRenderTarget(512, 512, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, depthBuffer: false }), g = new THREE.PlaneGeometry(2, 2);
  const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, uniforms: { t: { value: arreglo } }, vertexShader: 'in vec3 position;out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;precision highp sampler2DArray;in vec2 u;out vec4 o;uniform sampler2DArray t;void main(){o=textureLod(t,vec3(u,0.),0.);}' });
  const e = new THREE.Scene(), q = new THREE.Mesh(g, m); q.frustumCulled = false; e.add(q); const a = render.getRenderTarget(); render.setRenderTarget(R); render.render(e, new THREE.Camera()); render.setRenderTarget(a); g.dispose(); m.dispose(); suelta.push(R); return R.texture;
}
