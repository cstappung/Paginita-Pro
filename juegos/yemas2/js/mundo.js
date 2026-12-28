// El mapa puesto en la escena: obra estática, luz horneada y ambiente.
// Lo que se mueve o cambia de estado vive en muebles.js.

import * as THREE from 'three';
import { ID, construye, LAMPARAS } from './mapa.js';
import { Obra } from './taller.js';
import { crearTexturas } from './texturas.js';
import { crearMateriales } from './materiales.js';
import { Luz, uniLuz } from './luz.js';
import { Rotulos } from './rotulos.js';
import { cielo, bandada, conos, neblina, llamas, uTiempo } from './ambiente.js';

const NOCHE = new THREE.Color(0x0b1016), ALBA = new THREE.Color(0x8a6a68), ALBA_MAR = new THREE.Color(0x3c2e32), ROJA = new THREE.Color(0x2c1216);
const respira = () => new Promise(r => setTimeout(r, 0));

export class Mundo {
  constructor(renderer, calidad = 'alta') { this.renderer = renderer; this.calidad = calidad; this.escena = new THREE.Scene(); this.energia = 0; this.t = 0; this.alba = 0; }

  async carga(avisa = () => {}) {
    const e = this.escena, { cajas, pisos } = construye(); this.cajas = cajas;
    const B = this.B = ID === 'balneario' ? await import('./balneario/index.js') : null, N = this.N = B ? null : await import('./nidal/index.js'); this.noche = B ? new THREE.Color(0x1a242c) : NOCHE;
    e.fog = new THREE.FogExp2(this.noche.getHex(), B ? 0.011 : 0.017);
    avisa(0.02, 'Amasando el cemento'); await respira();
    this.tex = crearTexturas(this.renderer, this.calidad === 'baja' ? 512 : 1024); this.mat = crearMateriales(this.tex, { calidad: this.calidad, otros: await (B || N).materiales(this.renderer, this.calidad, p => avisa(0.02 + p * 0.03, B ? 'Mojando la costanera' : 'Encalando el galpón')) });
    const o = new Obra(); if (this.calidad === 'baja') o.fino = 0.62; (B || N).levanta(o, { cajas, pisos, detalle: this.calidad === 'baja' ? 0.45 : 1 }); const piezas = o.cierra(); this.zonas = new Map();
    let k = 0;
    for (const p of piezas) {
      const m = new THREE.Mesh(p.geo, this.mat.pide(p.mat)); m.name = `${p.zona}:${p.mat}`; m.matrixAutoUpdate = false;
      const claro = /^brillo|vidrio|hielo|agua|pantalla/.test(p.mat); m.castShadow = !claro && p.zona !== 'fuera'; m.receiveShadow = !claro; if (/vidrio|hielo|agua/.test(p.mat)) m.renderOrder = 3;
      if (!this.zonas.has(p.zona)) this.zonas.set(p.zona, []); this.zonas.get(p.zona).push(m); e.add(m);
      if (++k % 12 === 0) { avisa(0.05 + 0.35 * k / piezas.length, 'Levantando los galpones'); await respira(); }
    }
    this.luz = new Luz(cajas); let ant = 0;
    for (const p of this.luz.hornea(LAMPARAS)) if (p - ant > 0.03) { ant = p; avisa(0.4 + 0.5 * p, 'Encendiendo los faroles'); await respira(); }
    this.conos = conos(); e.add(this.conos);
    if (B) { this.clima = B.ambiente(this); B.sinAlfa(this.conos.material); }
    else { this.cielo = cielo(); this.neblina = neblina(this.calidad === 'baja' ? 18 : 46); e.add(this.cielo, bandada(this.calidad === 'baja' ? 9 : 18), this.neblina); for (const m of [this.conos, this.neblina]) N.sinAlfa(m.material); this.aire = N.ambiente(this); }
    this.llamas = llamas(LAMPARAS.filter(l => l.tipo === 'fuego').map(l => ({ x: l.x, y: l.y - 0.25, z: l.z, s: 0.8 }))); e.add(this.llamas);
    // La luna es la única luz con sombra del mapa; su caja sigue al jugador.
    const s = this.luna = new THREE.DirectionalLight(0x9db8e8, B ? 0.55 : 1.1); s.castShadow = this.calidad !== 'baja'; s.shadow.mapSize.setScalar(this.calidad === 'alta' ? 2048 : 1024);
    Object.assign(s.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.05; e.add(s, s.target);
    this.dirLuna = new THREE.Vector3(0.42, 0.62, -0.5).normalize();
    this.rotulos = B ? new B.Letreros() : new Rotulos(); this.rotulos.arma();
    this.mat.enciende(0); avisa(0.95, 'Últimos detalles');
  }

  // Después de colgar los muebles: cierra la lámina de rótulos. El reflejo lo saca Juego.calienta, con todas las luces ya puestas.
  termina(muebles) { if (this.B) this.vivo = new this.B.Vivo(this, muebles);
    const l = this.rotulos.cierra(); l.name = 'rotulos'; this.escena.add(l);
    // Un reflejo vacío mientras tanto: sin él los materiales se compilarían dos veces (sin reflejo y con reflejo).
    const r = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType }); this.pm = new THREE.PMREMGenerator(this.renderer); this.env = this.pm.fromCubemap(r.texture); this.escena.environment = this.env.texture; r.dispose(); }

  // Reflejos del lugar: una foto en redondo desde la sala grande.
  reflejo(x = this.B ? 3 : -6, y = 3, z = this.B ? 20 : -4) {
    const r = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), c = new THREE.CubeCamera(0.1, 120, r), tm = this.renderer.toneMapping; c.position.set(x, y, z);
    this.renderer.toneMapping = THREE.NoToneMapping; c.update(this.renderer, this.escena); this.renderer.toneMapping = tm; 
    const v = this.env; this.env = this.pm.fromCubemap(r.texture); this.escena.environment = this.env.texture; r.dispose(); v?.dispose();
  }

  paso(dt, camara) {
    this.t += dt; uTiempo.value = this.t; const t = this.t, p = camara.position;
    // Parpadeo de tubo gastado: casi siempre prendido, con cortes en ráfaga.
    const raf = Math.sin(t * 0.7) + Math.sin(t * 1.9 + 2) > 0.9; uniLuz.uTiembla.value = raf ? (Math.sin(t * 47) + Math.sin(t * 31) > 0.2 ? 1 : 0.12) : 0.94 + 0.06 * Math.sin(t * 60);
    this.mat.enciende(this.energia); this.rotulos.enciende?.(this.energia); this.conos.material.uniforms.uE.value = this.energia; uniLuz.uAlba.value = this.alba; uniLuz.uMal.value = this.mal || 0;
    if (this.clima) { this.clima.paso(dt, camara); this.luna.intensity = 0.55 + uniLuz.uRayo.value * 5; } else { this.cielo.position.copy(p); this.aire.paso(dt, camara); }
    this.escena.fog.color.copy(this.noche).lerp(ROJA, this.mal || 0).lerp(this.B ? ALBA_MAR : ALBA, this.alba);
    const paso = 44 / this.luna.shadow.mapSize.x * 8, cx = Math.round(p.x / paso) * paso, cz = Math.round(p.z / paso) * paso; this.luna.target.position.set(cx, 0, cz); this.luna.position.set(cx, 0, cz).addScaledVector(this.dirLuna, 45);
  }
  enciende(e) { this.energia = e; this.luz.mezcla(e); }
}
