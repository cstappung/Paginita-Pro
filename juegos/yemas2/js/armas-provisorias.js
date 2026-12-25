// Armas de mentira, para jugar mientras llegan las de ../armas/. Cumplen el
// trato de ../ARMAS.md con bloques y sonidos mínimos, y sirven de ejemplo. El
// juego las usa solo si ../armas/armas.js no existe.
import * as THREE from 'three';
import { ARSENAL, LANZABLES } from 'yemas2/arsenal';

export const VERSION = 1;
export async function prepara() {}
export async function carga() {}

const comp = m => { m.userData.compartido = true; return m; };
const ACERO = comp(new THREE.MeshStandardMaterial({ color: '#8d8f92', metalness: 0.75, roughness: 0.42 }));
const POLIMERO = comp(new THREE.MeshStandardMaterial({ color: '#3a3936', metalness: 0.05, roughness: 0.7 }));
const MADERA = comp(new THREE.MeshStandardMaterial({ color: '#6b3f22', roughness: 0.55 }));
const LATON = comp(new THREE.MeshStandardMaterial({ color: '#c79a43', metalness: 1, roughness: 0.3 }));
const PAP = comp(new THREE.MeshStandardMaterial({ color: '#ff9b2f', metalness: 0.7, roughness: 0.25, emissive: '#ff6a00', emissiveIntensity: 0.35 }));
const BRILLO = comp(new THREE.MeshStandardMaterial({ color: '#ffcf5a', emissive: '#ffb21e', emissiveIntensity: 2.4 }));
const GUANTE = comp(new THREE.MeshStandardMaterial({ color: '#d9c7a8', roughness: 0.85 }));
const CAJA = comp(new THREE.BoxGeometry(1, 1, 1));
const TUBO = comp(new THREE.CylinderGeometry(1, 1, 1, 14).rotateX(Math.PI / 2));
const BOLA = comp(new THREE.SphereGeometry(1, 16, 12));

function pon(g, geo, mat, [x, y, z], [a, b, c]) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.scale.set(a, b, c);
  g.add(m);
  return m;
}

// Largo del cañón y si lleva culata, por clase: basta para distinguirlas.
const FORMA = {
  pistola: [0.16, 0], subfusil: [0.3, 0.12], fusil: [0.46, 0.2], escopeta: [0.52, 0.22],
  ametralladora: [0.56, 0.22], precision: [0.7, 0.24], lanzador: [0.62, 0.14], maravilla: [0.26, 0],
};

export function modeloMundo(id, { mejorada = false } = {}) {
  const g = new THREE.Group();
  g.userData.boca = new THREE.Vector3(0, 0.05, -0.2);
  g.userData.manoIzq = new THREE.Vector3(0, 0, -0.12);
  const metal = mejorada ? PAP : ACERO;
  if (id === 'duro') { pon(g, BOLA, GUANTE, [0, 0, 0], [0.04, 0.052, 0.04]); return g; }
  if (id === 'gallina') {
    pon(g, BOLA, LATON, [0, 0, 0], [0.07, 0.07, 0.1]);
    pon(g, BOLA, LATON, [0, 0.09, -0.07], [0.04, 0.045, 0.04]);
    return g;
  }
  if (id === 'sarten') {
    pon(g, TUBO, POLIMERO, [0, 0, -0.06], [0.012, 0.012, 0.22]);
    pon(g, TUBO, ACERO, [0, 0, -0.28], [0.12, 0.02, 0.24]);
    return g;
  }
  const a = ARSENAL[id];
  if (!a) return g;
  const [largo, culata] = FORMA[a.clase] || FORMA.pistola;
  pon(g, CAJA, a.clase === 'escopeta' || a.clase === 'precision' ? MADERA : POLIMERO, [0, -0.03, 0.01], [0.032, 0.1, 0.042]).rotation.x = 0.2;
  pon(g, CAJA, metal, [0, 0.045, -largo * 0.28], [0.042, 0.055, largo * 0.72]);
  pon(g, TUBO, metal, [0, 0.055, -largo * 0.75], a.clase === 'lanzador' ? [0.045, 0.045, largo * 0.8] : [0.011, 0.011, largo * 0.6]);
  pon(g, CAJA, metal, [0, 0.083, -largo * 0.95], [0.004, 0.014, 0.006]);
  if (culata) pon(g, CAJA, POLIMERO, [0, 0.02, culata * 0.6], [0.032, 0.07, culata]);
  if (a.cargador > 8 && a.clase !== 'pistola') pon(g, CAJA, metal, [0, -0.05, -0.1], [0.026, 0.13, 0.05]);
  if (a.optica) pon(g, TUBO, POLIMERO, [0, 0.105, -0.05], [0.022, 0.022, 0.2]);
  if (id === 'fotonica') pon(g, BOLA, BRILLO, [0, 0.085, -0.06], [0.03, 0.03, 0.05]);
  if (id === 'alborada') {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.15, 0.24, 24, 1, true).rotateX(Math.PI / 2), LATON);
    c.material = LATON.clone(); c.material.side = THREE.DoubleSide;
    c.position.set(0, 0.06, -0.34); g.add(c);
    pon(g, BOLA, BRILLO, [0, 0.09, -0.04], [0.04, 0.04, 0.04]);
  }
  g.userData.boca.set(0, 0.055, -largo * 1.05);
  g.userData.manoIzq.set(0, 0.01, -largo * 0.5);
  return g;
}

export function piezaAlborada(cual) {
  const g = new THREE.Group();
  if (cual === 'bocina') {
    const m = LATON.clone(); m.side = THREE.DoubleSide;
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.17, 0.28, 24, 1, true), m));
  } else if (cual === 'diapason') {
    pon(g, CAJA, ACERO, [-0.03, 0.08, 0], [0.012, 0.2, 0.012]);
    pon(g, CAJA, ACERO, [0.03, 0.08, 0], [0.012, 0.2, 0.012]);
    pon(g, CAJA, ACERO, [0, -0.02, 0], [0.072, 0.014, 0.012]);
    pon(g, CAJA, ACERO, [0, -0.08, 0], [0.014, 0.12, 0.014]);
  } else pon(g, BOLA, BRILLO, [0, 0, 0], [0.07, 0.07, 0.07]);
  return g;
}

const mezcla = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t);

export function crearVista({ escena, alSonar = () => {} }) {
  const pivote = new THREE.Group();
  escena.add(pivote);
  const luz = new THREE.PointLight('#ffb35a', 0, 3, 1.6);
  escena.add(luz);
  const fog = new THREE.Mesh(BOLA, new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  fog.visible = false;
  escena.add(fog);
  const modelos = new Map();
  let id = null, m = null, saca = 1, durSaca = 0.4, baja = 0, durBaja = 0.3;
  let patada = 0, fogT = 0, golpe = 9, tiro = 9, durTiro = 0.6, bebida = 9, caida = 0, sx = 0, sy = 0, t = 0;

  const vista = {
    equipa(nuevo, { mejorada = false } = {}) {
      const k = nuevo + (mejorada ? '+' : '');
      if (m) m.visible = false;
      if (!modelos.has(k)) {
        const g = modeloMundo(nuevo, { mejorada });
        pon(g, BOLA, GUANTE, [0.004, -0.05, 0.03], [0.045, 0.045, 0.06]);
        if (ARSENAL[nuevo]?.clase !== 'cuerpo') pon(g, BOLA, GUANTE, g.userData.manoIzq.clone().add(new THREE.Vector3(-0.01, -0.03, 0)).toArray(), [0.042, 0.04, 0.06]);
        pivote.add(g);
        modelos.set(k, g);
      }
      id = nuevo; m = modelos.get(k); m.visible = true;
      saca = 0; baja = 0; durSaca = ARSENAL[id]?.sacar || 0.4;
      alSonar('sacar');
    },
    guarda() { baja = 0.001; durBaja = ARSENAL[id]?.guardar || 0.3; },
    dispara() { patada = 1; if (ARSENAL[id]?.clase !== 'cuerpo') fogT = 0.05; else golpe = 0; },
    enSeco() { alSonar('seco'); },
    golpea() { golpe = 0; },
    lanza(tipo) { tiro = 0; durTiro = LANZABLES[tipo]?.lanzar || 0.6; },
    bebe() { bebida = 0; },
    aterriza(f) { caida = Math.max(caida, f); },
    paso(dt, e) {
      t += dt;
      saca = Math.min(1, saca + dt / durSaca);
      if (baja) baja = Math.min(1, baja + dt / durBaja);
      patada *= Math.exp(-dt * 14); caida *= Math.exp(-dt * 7);
      golpe += dt; tiro += dt; bebida += dt; fogT -= dt;
      sx = mezcla(sx, THREE.MathUtils.clamp((e.dyaw || 0) * 0.5, -0.05, 0.05), Math.min(1, dt * 10));
      sy = mezcla(sy, THREE.MathUtils.clamp((e.dpitch || 0) * 0.5, -0.05, 0.05), Math.min(1, dt * 10));
      const a = suave(e.apunta || 0), libre = 1 - a * 0.92;
      const paso = t * (e.sprint > 0.5 ? 13 : 9);
      const bx = Math.sin(paso) * 0.008 * (e.mov || 0) * libre, by = Math.abs(Math.cos(paso)) * 0.009 * (e.mov || 0) * libre;
      const mira = ARSENAL[id]?.optica ? 0.105 : 0.09;
      pivote.position.set(mezcla(0.17, 0, a) + bx + sx, mezcla(-0.19, -mira, a) - by - caida * 0.05 + sy, mezcla(-0.46, -0.3, a) + patada * 0.035);
      pivote.rotation.set(patada * 0.05 * libre, 0, sx * -2);
      const abajo = Math.max(1 - suave(saca), suave(baja));
      pivote.position.y -= abajo * 0.32; pivote.rotation.x -= abajo * 0.9;
      const s = (e.sprint || 0) * libre;
      pivote.rotation.y += s * 0.7; pivote.rotation.x -= s * 0.25; pivote.position.x -= s * 0.04;
      if (e.recarga) {
        const k = Math.sin(Math.PI * Math.min(1, Math.max(0, e.recarga.p)));
        pivote.rotation.z += k * 0.55; pivote.rotation.x += k * 0.35; pivote.position.y -= k * 0.06;
      }
      for (const [x, d, f] of [[golpe, 0.35, 1], [tiro, durTiro, -1], [bebida, 2.4, -1]]) {
        if (x < d) { const k = Math.sin(Math.PI * x / d); pivote.rotation.y += k * f * 0.8; pivote.position.z -= k * 0.12 * (f > 0 ? 1 : 0); pivote.position.y -= f < 0 ? k * 0.25 : 0; }
      }
      pivote.visible = !!e.ver;
      fog.visible = fogT > 0 && pivote.visible;
      luz.intensity = fog.visible ? 5 : 0;
      if (fog.visible) { vista.boca(fog.position); luz.position.copy(fog.position); fog.scale.setScalar(0.03 + Math.random() * 0.025); }
    },
    boca(destino) {
      if (!m) return destino.set(0, 0, -0.5);
      m.updateWorldMatrix(true, false);
      return m.localToWorld(destino.copy(m.userData.boca));
    },
    destruir() { escena.remove(pivote, luz, fog); modelos.clear(); },
  };
  return vista;
}

export function crearSonidos(ctx, salida) {
  const n = ctx.sampleRate;
  const ruido = ctx.createBuffer(1, n, n);
  const d = ruido.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  function golpe(destino, { dur, f0, f1, vol, tono = 0 }) {
    const t = ctx.currentTime;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; f.type = 'lowpass';
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(destino || salida);
    s.start(t, Math.random() * 0.5, dur); 
    if (!tono) return;
    const o = ctx.createOscillator(), h = ctx.createGain();
    o.frequency.setValueAtTime(tono, t); o.frequency.exponentialRampToValueAtTime(tono * 0.3, t + dur);
    h.gain.setValueAtTime(vol * 0.8, t); h.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(h).connect(destino || salida); o.start(t); o.stop(t + dur);
  }
  const PESO = { pistola: 0.7, subfusil: 0.55, fusil: 0.8, escopeta: 1.2, ametralladora: 0.9, precision: 1.3, lanzador: 1.2, maravilla: 0.8, cuerpo: 0.3 };
  return {
    dispara(id, { destino } = {}) {
      const p = PESO[ARSENAL[id]?.clase] || 0.7;
      golpe(destino, { dur: 0.12 + p * 0.16, f0: 7000, f1: 300, vol: 0.35 * p, tono: id === 'fotonica' ? 1400 : id === 'alborada' ? 520 : 130 / p });
    },
    suena(nombre, { destino } = {}) {
      if (nombre === 'explosion') golpe(destino, { dur: 1.2, f0: 1800, f1: 60, vol: 0.9, tono: 70 });
      else golpe(destino, { dur: 0.05, f0: 5000, f1: 1500, vol: 0.12 });
    },
  };
}
