/* FILO, La Penumbra en pantalla (7.500 a 10.000 m). El barrio lo dibuja
   mundo.js con su propia ciudad (niveles/apagon.*); aquí va lo que lo hace un
   barrio sin luz: el cielo con luna, los conos de los faroles, el tablero, el
   destello, el humo y el aviso de «te ven». Los tres rivales están en
   apagon-cuerpos.js. Todo sale de `est.pen` (zonas/apagon.motor.js). */
import * as THREE from 'three';
import { crea as cuerpos, AMBAR } from './apagon-cuerpos.js';
import reglas from '../../../../juegos/club/filo/zonas/apagon.motor.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
const ESTILO = document.createElement('style'); ESTILO.textContent = `
.pen-ojo{position:absolute;left:50%;top:calc(max(24px,env(safe-area-inset-top)) + 36px);transform:translateX(-50%);display:flex;align-items:center;gap:9px;padding:6px 14px 6px 10px;border-radius:99px;background:#0a0f1ecc;color:#a9bbe6;font-size:15px;font-weight:700;pointer-events:none;opacity:0;transition:opacity .3s,background .15s,color .15s;z-index:4}
.pen-ojo[hidden]{display:none}.pen-ojo.va{opacity:1}.pen-ojo svg{width:32px;height:19px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;overflow:visible}
.pen-ojo .iris{fill:currentColor;stroke:none}.pen-ojo:not(.ve) .iris,.pen-ojo:not(.ve) .borde,.pen-ojo.ve .cierra{opacity:0}.pen-ojo.ve{background:#ffb04a;color:#241300}
.fi-nz.va~.pen-ojo{top:62%}
@media (max-height:460px){.pen-ojo{font-size:13px;padding:4px 11px 4px 8px}.pen-ojo svg{width:26px;height:16px}}`;
const HUMOS = { baja: 90, media: 180, alta: 260 }, CONOS = 14, TABLEROS = 3;

export function crea(ctx, zona) {
  const { escena } = ctx, U = ctx.mundo.U, cosas = [], G = new THREE.Group(); G.visible = false; escena.add(G);
  const guarda = (...q) => { cosas.push(...q); return q[0]; }; let reloj = 0, dentro = false, est = null;

  // ---------- el cielo: noche despejada, la luna al fondo de la calle ----------
  const cielo = new THREE.Mesh(guarda(new THREE.SphereGeometry(1700, 40, 24)), guarda(new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uT: U.uT, uApaga: U.uApaga, r: U.tRuido },
    vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D r; uniform float uT, uApaga; varying vec3 d;
      float az(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      void main() { vec3 n = normalize(d), l = normalize(vec3(-.30, .40, -.86)); float h = clamp(n.y, -1., 1.), k = dot(n, l);
        vec3 c = mix(vec3(.030, .046, .088), vec3(.006, .010, .030), smoothstep(-.05, .75, h)); c = mix(c, vec3(.012, .016, .026), smoothstep(0., -.4, h));
        c += vec3(.10, .15, .28) * pow(max(k, 0.), 9.) * .55 + vec3(.30, .38, .55) * pow(max(k, 0.), 260.) * .5;
        vec3 g = n * 210., i = floor(g), f = fract(g) - .5; float s = az(i), b = step(.9965, s) * smoothstep(.42, .0, length(f)) * smoothstep(.02, .3, h) * (.6 + .4 * sin(uT * (1. + 3. * fract(s * 91.)) + s * 900.)); c += vec3(.75, .85, 1.) * b * 1.6;
        vec3 x = normalize(cross(vec3(0., 1., 0.), l)), y = cross(l, x); vec2 p = vec2(dot(n, x), dot(n, y)) / .062; float R = length(p); if (k > 0. && R < 1.) { float a = texture2D(r, p * .22 + .3).r * .6 + texture2D(r, p * .6).b * .4; float bo = sqrt(1. - R * R); vec3 lu = vec3(.92, .96, 1.) * (1.15 - .75 * smoothstep(.42, .62, a)) * (.55 + .45 * bo); c = mix(c, lu * 1.35, smoothstep(1., .965, R)); }
        float a1 = atan(n.x, -n.z), nu = texture2D(r, vec2(a1 * .55 + uT * .0012, h * 1.5)).r * .6 + texture2D(r, vec2(a1 * 1.3 - uT * .002, h * 3.2)).b * .4; nu = smoothstep(.52, .80, nu) * smoothstep(.0, .16, h) * smoothstep(.75, .25, h); c = mix(c, vec3(.045, .062, .11) + vec3(.42, .52, .72) * pow(max(k, 0.), 14.), nu * .62);
        if (uApaga < 0.) { float e = uApaga - cameraPosition.z; c *= mix(1., .05, smoothstep(-.25, .45, n.z) * smoothstep(75., 25., e)) * mix(.5, 1., smoothstep(3., 26., e)); }
        gl_FragColor = vec4(c, 1.); }` })));
  cielo.frustumCulled = false; cielo.renderOrder = -9.5; G.add(cielo);

  // ---------- el cono de aire alumbrado bajo cada farol ----------
  const CG = guarda(new THREE.InstancedBufferGeometry().copy(new THREE.CylinderGeometry(.10, 1, 1, 26, 1, true).translate(0, .5, 0))), cA = new THREE.InstancedBufferAttribute(new Float32Array(CONOS * 4), 4), cB = new THREE.InstancedBufferAttribute(new Float32Array(CONOS), 1); CG.setAttribute('a', cA); CG.setAttribute('b', cB); CG.instanceCount = 0;
  const conos = new THREE.Mesh(CG, guarda(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT },
    vertexShader: 'attribute vec4 a; attribute float b; varying vec3 vN, vW; varying float vY, vB; void main() { vec3 p = position; vY = p.y; vB = b; p = vec3(p.x * a.w, p.y * 3.92, p.z * a.w) + a.xyz; vW = p; vN = normalize(vec3(position.x, .26 * a.w, position.z)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: 'uniform float uT; varying vec3 vN, vW; varying float vY, vB; void main() { vec3 v = cameraPosition - vW; float l = length(v), f = pow(abs(dot(v / l, normalize(vN))), 1.7), p = .82 + .18 * sin(vW.x * 2.1 + uT * .7) * sin(vW.y * 2.7 - uT * .5); gl_FragColor = vec4(vec3(1., .60, .24) * vB * f * p * (.035 + .26 * vY * vY * vY) * smoothstep(.5, 3., l) * smoothstep(95., 50., l), 1.); }' }))); conos.frustumCulled = false; conos.renderOrder = 5; G.add(conos);

  // ---------- humo: bocanadas oscuras que se abren ----------
  const NH = HUMOS[ctx.calidad] || 180, HU = Array.from({ length: NH }, () => ({ t: 0, T: 1 })), hG = guarda(new THREE.BufferGeometry()), hP = new THREE.BufferAttribute(new Float32Array(NH * 3), 3), hD = new THREE.BufferAttribute(new Float32Array(NH * 4), 4); hG.setAttribute('position', hP); hG.setAttribute('d', hD); let sig = 0;
  const humos = new THREE.Points(hG, guarda(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { r: U.tRuido, uH: { value: 720 } }, vertexShader: 'attribute vec4 d; uniform float uH; varying vec4 k; void main() { k = d; vec4 m = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = d.y > 0. ? min(420., uH * d.x * 2.6 / -m.z) : 0.; }',
    fragmentShader: 'uniform sampler2D r; varying vec4 k; void main() { vec2 u = gl_PointCoord - .5; float c = cos(k.z), s = sin(k.z); u = mat2(c, -s, s, c) * u; float n = texture2D(r, u * .45 + k.w).r * .6 + texture2D(r, u * .9 + k.w * 1.7).b * .4, d = length(u) * 2.; float a = smoothstep(1., .15, d) * smoothstep(.28, .72, n) * k.y; gl_FragColor = vec4(mix(vec3(.010, .012, .022), vec3(.055, .075, .14), smoothstep(.4, .9, n) * .8), a * .85); }' }))); humos.frustumCulled = false; humos.renderOrder = 4; G.add(humos);
  const luz = { humo(x, y, z, vx, vy, vz, r, t) { const h = HU[sig]; sig = (sig + 1) % NH; h.x = x; h.y = y; h.z = z; h.vx = vx; h.vy = vy; h.vz = vz; h.r = r; h.T = h.t = t * (.7 + Math.random() * .6); h.g = Math.random() * 6.28; h.q = Math.random(); } };

  // ---------- el tablero: una caja amarilla con su palanca ----------
  const cara = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d'); g.fillStyle = '#c99712'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#15130e'; for (let i = -2; i < 14; i++) { g.beginPath(); g.moveTo(i * 36, 320); g.lineTo(i * 36 + 18, 320); g.lineTo(i * 36 + 50, 284); g.lineTo(i * 36 + 32, 284); g.fill(); g.beginPath(); g.moveTo(i * 36, 36); g.lineTo(i * 36 + 18, 36); g.lineTo(i * 36 + 50, 0); g.lineTo(i * 36 + 32, 0); g.fill(); }
    g.beginPath(); g.moveTo(74, 62); g.lineTo(30, 172); g.lineTo(62, 172); g.lineTo(44, 262); g.lineTo(108, 142); g.lineTo(74, 142); g.lineTo(100, 62); g.fill(); g.globalAlpha = .22; g.fillStyle = '#2a1608'; for (let i = 0; i < 260; i++) { const x = Math.random() * 256, y = Math.random() * 320; g.fillRect(x, y, 1 + Math.random() * 3, 1 + Math.random() * 14); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return guarda(t); })();
  const env = () => escena.environment, met = guarda(new THREE.MeshStandardMaterial({ color: 0x4a4d52, metalness: .7, roughness: .45, envMap: env(), envMapIntensity: 2.2 })), frente = guarda(new THREE.MeshStandardMaterial({ map: cara, metalness: .25, roughness: .5, envMap: env(), envMapIntensity: 2, emissiveMap: cara, emissive: 0xffffff, emissiveIntensity: .16 })), rojo = guarda(new THREE.MeshStandardMaterial({ color: 0xb0200e, metalness: .1, roughness: .35, envMap: env(), envMapIntensity: 1.5, emissive: 0x701005, emissiveIntensity: .8 }));
  const gC = guarda(new THREE.BoxGeometry(.26, 1.25, 1.0)), gF = guarda(new THREE.PlaneGeometry(.94, 1.18)), gE = guarda(new THREE.CylinderGeometry(.075, .075, .14, 18).rotateZ(Math.PI / 2)), gB = guarda(new THREE.BoxGeometry(.05, .52, .07).translate(0, .26, 0)), gP = guarda(new THREE.SphereGeometry(.085, 18, 12)), gT = guarda(new THREE.BoxGeometry(.30, .07, 1.06));
  const TAB = Array.from({ length: TABLEROS }, () => { const g = new THREE.Group(), f = new THREE.Mesh(gF, frente), e = new THREE.Mesh(gE, met), pa = new THREE.Group(), b = new THREE.Mesh(gB, met), b2 = b.clone(), po = new THREE.Mesh(gP, rojo), t = new THREE.Mesh(gT, met), t2 = t.clone(); f.position.x = .135; f.rotation.y = Math.PI / 2; b.position.z = -.10; b2.position.z = .10; po.position.y = .55; po.scale.z = 1.9; pa.add(b, b2, po); pa.position.set(.20, -.10, -.22); e.position.copy(pa.position); t.position.y = .65; t2.position.y = -.65; g.add(new THREE.Mesh(gC, met), f, e, pa, t, t2); g.visible = false; G.add(g); return { g, pa, k: 0, n: -1 }; });

  // ---------- «te ven» ----------
  const ojo = document.createElement('div'); ojo.className = 'pen-ojo'; ojo.hidden = true; ojo.setAttribute('aria-hidden', 'true');
  ojo.innerHTML = '<svg viewBox="0 0 48 28"><path class="borde" d="M2 14C10 3 38 3 46 14C38 25 10 25 2 14Z"/><circle class="iris" cx="24" cy="14" r="6.5"/><path class="cierra" d="M4 15C13 23 35 23 44 15M12 20l-3 5M24 22v5M36 20l3 5"/></svg><span></span>'; const dice = ojo.lastChild; ctx.caja.append(ojo, ESTILO.cloneNode(true)); let lee = '';

  const C = cuerpos(ctx, luz);
  const FL = { k: 0, r: 1 }, fila = {}; let onda = 0;
  /* Lo que alumbra ahora, para muros y piso (materiales.js, `FILA`). */
  function luces(e, dt, X, Y, Z) {
    const p = e.pen, F = C.focos.slice().sort((a, b) => Math.hypot(a.x - X, a.z - Z) - Math.hypot(b.x - X, b.z - Z));
    for (let i = 0; i < 3; i++) { const f = F[i], P = U.uFoco.value[i], Q = U.uFocoD.value[i]; if (!f) { P.w = 0; continue; } P.set(f.x, f.y, f.z, f.k); Q.set(f.fx, f.fz, f.ap, 0); }
    const k = p.des > 0 ? lim(p.des / p.desT, 0, 1) : 0; FL.k = k > FL.k ? k : FL.k + (k - FL.k) * (1 - Math.exp(-dt * 14)); if (k > 0) FL.r = p.desR; U.uFlash.value.set(X, Y + .9, Z, FL.r); U.uFlashK.value = FL.k * (k > .85 ? 1.5 : 1);
  }
  const parpadeo = t => t > 1.1 ? 1 : t < .12 ? 0 : (Math.sin(t * 61) + Math.sin(t * 97 + 1) > .2 - t * 1.6 ? .35 + t * .6 : .04);

  // ---------- lo que suena ----------
  const S = () => ctx.sonido; let humo = 0, ultimo = -9, visto = false, tVisto = 0;
  function suena(ev, e) {
    const s = S(), q = ev[0], en = (x, y, z) => ({ de: { x, y, z }, est: e }), m = () => { const o = e.malos[ev[1]]; return en(o.x, o.y, o.z); }; if (!s?.efecto) return;
    if (q === 'atraviesa') s.efecto('humo' + (1 + (humo++ & 1)), { ...en(ev[2], ev[3] - 1, ev[4]), g: 1.6, eco: .2 });
    else if (q === 'encandila') s.efecto('encandila', { ...m(), g: 1.4, eco: .3 });
    else if (q === 'destello') { if (reloj - ultimo > .25) s.efecto('destello', { eco: .2 }); ultimo = reloj; }
    else if (q === 'tablero') s.efecto('tablero', { ...en(ev[2], ev[3], ev[4]), g: 1.4, eco: .5, lejos: 20 });
    else if (q === 'parte' || q === 'junta') s.efecto(q, { ...m(), g: 1.5, eco: .25, lejos: 16 });
    else if (q === 'esquiva') s.efecto('esquiva', { ...en(ev[2], ev[3], ev[4]), g: 1.6 });
    else if (q === 'copia') s.efecto('copia', { ...en(ev[3], ev[4], ev[5]), g: 1.5, eco: .2 });
  }
  /* Los lazos: el viento, el foco que se acerca y el farol bajo el que se pasa. */
  function ambiente(e, dt, X, Y, Z) {
    const s = S(), p = e.pen; if (!s?.lazo) return; let f = 99, l = 99;
    for (const m of e.malos) if (m.tipo === 'buho' && m.vivo && !(m.abierto > 0)) f = Math.min(f, Math.hypot(m.x - X, m.y - Y, m.z - Z));
    for (const q of p.faroles) if (!q.fila || p.prendidos[q.n]) l = Math.min(l, Math.hypot(q.x - X, q.y + 2 - Y, q.z - Z));
    s.lazo('penViento', .8, 1, .5); s.lazo('penFoco', .55 * lim(1 - f / 24, 0, 1) ** 1.5 * (p.tu ? 1.5 : 1), p.tu ? 1.12 : 1, .1); s.lazo('penFarol', .5 * lim(1 - l / 9, 0, 1) ** 1.5, 1, .1);
    tVisto -= dt; if (p.tu && !visto && f < 30 && tVisto <= 0) { s.efecto('teVe', { g: 1.1, eco: .2 }); tVisto = 1.5; } visto = p.tu;
  }
  // ---------- lo que se explica, justo cuando pasa ----------
  const DICE = {
    atraviesa: b => est?.arma === 'pistola' ? 'A oscuras es humo: un tiro la alumbra y el siguiente la derriba' : est?.arma === 'martillo' ? 'A oscuras es humo: un mazazo la alumbra y el siguiente la derriba' : `A oscuras es humo: alúmbrala con ${b.impulso} y corta`, parte: 'Con luz son tres: corta al que hace sombra en el piso',
    copia: 'Era una copia. El de verdad hace sombra en el piso', para: b => `De frente se cubre: entra por lo oscuro o deslízate con ${b.desliza}`,
  }, dichas = {}; let calla = 0;
  function ensena(ev, e) { const x = DICE[ev[0]]; if (!x || ev[0] === 'para' && e.malos[ev[1]].tipo !== 'buho' || calla > 0 || (dichas[ev[0]] || 0) >= 2) return; dichas[ev[0]] = (dichas[ev[0]] || 0) + 1; calla = 4; ctx.pista?.(x, 3.2); }

  const Y0 = {
    listo: C.listo, cuerpos: C,
    /* Entra o sale la zona. */
    ve(si) { dentro = G.visible = si; ojo.hidden = !si; if (!si) { U.uFlashK.value = 0; for (const q of U.uFoco.value) q.w = 0; } },
    reinicia(e) { est = e; for (const h of HU) h.t = 0; for (const k in fila) delete fila[k]; FL.k = 0; C.reinicia(); },
    calidad(q) { C.calidad(q); }, cambia(e) { ojo.classList.toggle('va', e === 'juega'); },
    evento(ev, e) {
      if (!e.pen) return; C.evento(ev, e); suena(ev, e); ensena(ev, e);
      if (ev[0] === 'tablero') { fila[ev[1]] = 0; const D = ctx.destellos, t = { v: 11, piso: ev[3] - 1.3, reparte: .5 }; D.chispas(ev[2], ev[3], ev[4], 60, t); D.chispas(ev[2], ev[3], ev[4], 40, { ...t, tono: 1, v: 6 }); D.brillo(ev[2], ev[3], ev[4], 1.4, 9, 7, 4, 1.5); onda = 1; }
    },
    cuadro(e, dt, a) {
      est = e; C.cuadro(e, dt, a); if (!e.pen || !dentro) return; reloj += dt; onda *= Math.exp(-dt * 3);
      const p = e.pen, X = e.xa + (e.x - e.xa) * a, Y = e.ya + (e.y - e.ya) * a, Z = e.za + (e.z - e.za) * a, D = ctx.destellos; luces(e, dt, X, Y, Z); ambiente(e, dt, X, Y, Z); calla -= dt;
      for (const k in p.prendidos) if (p.prendidos[k] && fila[k] === undefined) fila[k] = 9; for (const k in fila) if (p.prendidos[k]) fila[k] += dt; else delete fila[k];
      for (const q of e.inf.puestos) ctx.mundo.fila?.(q.k, fila[q.n] === undefined ? 0 : parpadeo(fila[q.n]));
      // conos y ampolletas, los más cercanos primero
      const L = p.faroles.filter(l => l.z < Z + 14 && l.z > Z - 95).sort((q, w) => w.z - q.z).slice(0, CONOS); let n = 0;
      for (const l of L) { const t = fila[l.n], k = !l.fila ? .93 + .07 * Math.sin(reloj * 9 + l.x * 3 + l.z) * Math.sin(reloj * 3.3 + l.z) : t === undefined ? 0 : parpadeo(t); const apaga = l.z > e.inf.sombra ? 0 : 1; if (k * apaga < .02) continue; cA.setXYZW(n, l.x, l.y + .01, l.z, l.r); cB.setX(n++, k * apaga); if (l.fila) { const d = Math.hypot(l.x - X, l.z - Z), z = Math.max(1, d / 14); D.brillo(l.x, l.y + 3.85, l.z, .55 * z, 2.4 * k, 1.45 * k, .58 * k, .5); } }
      CG.instanceCount = n; cA.needsUpdate = cB.needsUpdate = true; conos.visible = n > 0;
      // tableros
      TAB.forEach((o, i) => { const t = p.tableros[i]; o.g.visible = !!t && Math.abs(t.z - Z) < 80; if (!o.g.visible) return; const ya = !!p.prendidos[t.n]; if (o.n !== t.n) { o.n = t.n; o.k = ya ? 1 : 0; } o.k += ((ya ? 1 : 0) - o.k) * (1 - Math.exp(-dt * 18)); o.g.position.set(t.x, t.y, t.z); o.g.rotation.y = t.lado > 0 ? Math.PI : 0; o.pa.rotation.z = -.35 - 1.9 * o.k;
        const s = o.g.rotation.y ? -1 : 1, d = Math.hypot(t.x - X, t.z - Z), z = Math.max(1, d / 10), q = .5 + .5 * Math.sin(reloj * 5.2); if (ya) D.brillo(t.x + s * .18, t.y + .36, t.z + .25, .12 * z, .2, 1.6, .7, .6); else { D.brillo(t.x + s * .18, t.y + .36, t.z + .25, (.14 + .10 * q) * z, 3.2 * q + .5, 1.5 * q + .2, .2, 1.2); if (d < 16) D.brillo(t.x + s * .3, t.y, t.z, (.75 + .12 * q), .9 * q + .25, .5 * q + .14, .05, -1); } });
      // humo
      for (let i = 0; i < NH; i++) { const h = HU[i]; if (h.t > 0) { h.t -= dt; const f = Math.exp(-dt * 1.6); h.vx *= f; h.vy *= f; h.vz *= f; h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; h.g += dt * (h.q - .5) * 2; } if (h.t > 0) { const e1 = 1 - h.t / h.T; hP.setXYZ(i, h.x, h.y, h.z); hD.setXYZW(i, h.r * (1 + 1.6 * e1), smf(e1), h.g, h.q); } else hD.setXYZW(i, 0, 0, 0, 0); } hP.needsUpdate = hD.needsUpdate = true; humos.material.uniforms.uH.value = ctx.lienzo.height;
      if (ctx.estado() === 'juega' && !ojo.classList.contains('va')) ojo.classList.add('va');   // al llegar corriendo la zona nace a media partida: nadie avisó que empezaba
      const t = p.tu ? 'Te ven' : 'A oscuras'; if (t !== lee) { lee = t; dice.textContent = t; ojo.classList.toggle('ve', p.tu); }
    },
    calienta(si) { C.calienta(si); if (si) { this._g = G.visible; G.visible = true; for (const o of TAB) { o.g.visible = true; const d = ctx.camara.getWorldDirection(V()); o.g.position.copy(ctx.camara.position).addScaledVector(d, 6); } CG.instanceCount = 1; conos.visible = true; } else { G.visible = dentro; for (const o of TAB) o.g.visible = false; } },
    suelta() { escena.remove(G); ojo.nextSibling?.remove(); ojo.remove(); C.suelta(); for (const c of cosas) c.dispose(); },
  };
  const smf = e => Math.min(1, e * 6) * (1 - e) * (1 - e);
  return Y0;
}
