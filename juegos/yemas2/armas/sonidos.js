// Los sonidos de las armas: se calculan muestra a muestra (sin archivos ni
// grabaciones) y quedan guardados como AudioBuffer. Un tiro son cinco capas:
// chasquido, golpe grave, soplido de gases, mecanismo y cola del lugar.
const DOS = Math.PI * 2;
// Azar con semilla: la misma arma suena igual en todas partes y en los tests.
const dado = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

class Cinta {
  constructor(sr, seg, semilla = 1) { this.sr = sr; this.d = new Float32Array(Math.ceil(sr * seg)); this.r = dado(semilla); }
  // ruido filtrado: `f` y `f1` son el corte al empezar y al terminar
  ruido(t, dur, g, { f = 4000, f1 = f, q = .7, tipo = 'lp', a = .0006, caida = 5, k = 1 } = {}) {
    const { d, sr, r } = this, i0 = Math.round(t * sr), n = Math.min(d.length - i0, Math.ceil(dur * sr)); const kE = Math.exp(-caida / n), fin = Math.exp(-caida); let E = 1, s1 = 0, s2 = 0, w = 0, G = 0, a1 = 0, a2 = 0, a3 = 0; const R = 1 / q, na = Math.max(1, a * sr);
    for (let i = 0; i < n; i++) {
      if (i % 16 === 0) { const x = i / n; w = Math.min(.46, f * (f1 / f) ** (x ** k) / sr); G = Math.tan(Math.PI * w); a1 = 1 / (1 + G * (G + R)); a2 = G * a1; a3 = G * a2; }
      const x = r() * 2 - 1, v3 = x - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
      const y = tipo === 'lp' ? v2 : tipo === 'bp' ? v1 * R : x - R * v1 - v2; d[i0 + i] += y * g * (i < na ? i / na : 1) * (E - fin); E *= kE;
    } return this;
  }
  // tono con caída de altura; `mod` le da aspereza (FM)
  tono(t, dur, g, f0, f1 = f0, { baja = .35, a = .001, caida = 5, mod = 0, por = 1.41, onda = 0, fase = 0 } = {}) {
    const { d, sr } = this, i0 = Math.round(t * sr), n = Math.min(d.length - i0, Math.ceil(dur * sr)), nb = baja * n, na = Math.max(1, a * sr); let p = fase, m = 0;
    const kE = Math.exp(-caida / n), fin = Math.exp(-caida), kM = Math.exp(-3 / n), T = Math.tanh(onda); let E = 1, X = mod, w = 0;
    for (let i = 0; i < n; i++) {
      if (i % 16 === 0) w = DOS / sr * f0 * (f1 / f0) ** (1 - Math.exp(-3 * i / nb));
      p += w; let y = p; if (mod) { m += w * por; y += X * Math.sin(m); X *= kM; } y = Math.sin(y); if (onda) y = Math.tanh(y * onda) / T; d[i0 + i] += y * g * (i < na ? i / na : 1) * (E - fin); E *= kE;
    }
    return this;
  }
  // una pieza que vibra al chocar: parciales que no son armónicos entre sí
  metal(t, g, f, dur, { modos = [1, 2.76, 5.4, 8.93, 13.3], brillo = .55, golpe = 1 } = {}) {
    modos.forEach((m, i) => { const F = f * m * (1 + (this.r() - .5) * .03); if (F < this.sr * .45) this.tono(t, dur / (1 + i * .55), g * brillo ** i, F, F, { a: .0003, caida: 6, fase: this.r() * 6 }); });
    return golpe ? this.ruido(t, .012, g * 1.3 * golpe, { f: Math.min(9000, f * 4), q: .8, tipo: 'bp' }) : this;
  }
  // dos piezas que encajan: golpe, rebote chico y un cuerpo sordo
  encaje(t, g, f, cuerpo = 180) { return this.metal(t, g, f, .07).metal(t + .013, g * .4, f * 1.21, .05).tono(t, .05, g * 1.1, cuerpo * 1.5, cuerpo, { caida: 5 }).ruido(t, .035, g * .8, { f: 1800, f1: 500, caida: 4 }); }
  // algo que se desliza sobre metal
  roza(t, dur, g, f0, f1, q = 1.6) { return this.ruido(t, dur, g, { f: f0, f1, q, tipo: 'bp', a: dur * .35, caida: 2.2 }); }
  // rebotes del lugar: copias atrasadas y más opacas de lo que ya suena
  lugar(g, tiempos = [.031, .047, .083, .127, .19]) {
    const { d, sr } = this, c = d.slice(); tiempos.forEach((T, j) => { const D = Math.round(T * sr), k = g * .72 ** j, z = .5 + j * .09; let y = 0; for (let i = D; i < d.length; i++) { y += (c[i - D] - y) * (1 - z); d[i] += y * k * (j % 2 ? -1 : 1); } }); return this;
  }
  aprieta(k) { const { d } = this, n = Math.tanh(k); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k) / n; return this; }
  // quita lo continuo, empareja el máximo y apaga el final
  cierra(pico = .9) { const { d, sr } = this; let x = 0, y = 0, M = 1e-6; const R = 1 - DOS * 22 / sr; for (let i = 0; i < d.length; i++) { y = d[i] - x + R * y; x = d[i]; d[i] = y; M = Math.max(M, Math.abs(y)); } const F = Math.min(d.length, Math.round(.04 * sr)); for (let i = 0; i < d.length; i++) d[i] *= pico / M * Math.min(1, (d.length - i) / F); return d; }
}

// ch chasquido · gr golpe grave [desde, hasta, dura] · gas [corte, final, dura, fuerza] · mec altura del mecanismo (0: no tiene) · cola [dura, fuerza, corte] · duro cuánto satura · v volumen
const TIROS = {
  cascarita: { ch: .9, gr: [230, 74, .10, .9], gas: [6800, 700, .13, .9], mec: 2300, cola: [.45, .16, 1500], duro: 2.0, v: .58 },
  codorniz: { ch: 1.2, gr: [175, 44, .24, 1.3], gas: [7600, 320, .26, 1.1], mec: 0, cola: [1.0, .30, 1100], duro: 3.0, v: .86 },
  batidora: { ch: .7, gr: [205, 82, .075, .8], gas: [5200, 800, .09, .8], mec: 1500, cola: [.32, .12, 1300], duro: 1.8, v: .50, extra: 'aspa' },
  merengue: { ch: .6, gr: [260, 105, .055, .65], gas: [7800, 1400, .07, .85], mec: 2700, cola: [.28, .10, 1900], duro: 1.7, v: .46 },
  omelet: { ch: 1.1, gr: [180, 56, .12, 1.1], gas: [6200, 480, .15, 1.0], mec: 1250, cola: [.60, .22, 1200], duro: 2.6, v: .62 },
  benedictina: { ch: 1.1, gr: [215, 68, .09, .95], gas: [7400, 700, .12, 1.0], mec: 1900, cola: [.52, .20, 1500], duro: 2.4, v: .58 },
  revuelta: { ch: 1.0, gr: [150, 40, .26, 1.4], gas: [5200, 240, .30, 1.35], mec: 0, cola: [.95, .30, 850], duro: 3.2, v: .88 },
  docena: { ch: 1.0, gr: [165, 52, .13, 1.25], gas: [5600, 420, .15, 1.05], mec: 980, cola: [.62, .24, 1000], duro: 3.0, v: .66 },
  poche: { ch: 1.7, gr: [160, 36, .30, 1.35], gas: [8800, 260, .30, 1.15], mec: 0, cola: [1.45, .36, 1000], duro: 3.2, v: .94 },
  volcan: { ch: .5, gr: [120, 34, .42, 1.6], gas: [2600, 180, .55, 1.3], mec: 0, cola: [1.2, .30, 600], duro: 3.0, v: .92, extra: 'cohete' },
  fotonica: { ch: .5, gr: [150, 60, .10, .6], gas: [3000, 900, .08, .25], mec: 0, cola: [.6, .08, 2600], duro: 1.7, v: .56, extra: 'luz' },
  alborada: { ch: .3, gr: [98, 38, .50, 1.3], gas: [2400, 200, .50, .5], mec: 0, cola: [1.6, .20, 900], duro: 1.8, v: .90, extra: 'aurora' },
  burbujera: { ch: .15, gr: [190, 70, .16, .7], gas: [1500, 420, .16, .5], mec: 0, cola: [.6, .08, 1800], duro: 1.5, v: .62, extra: 'pompa' },
  centella: { ch: 1.3, gr: [140, 38, .30, 1.2], gas: [6800, 420, .20, .8], mec: 1400, cola: [1.3, .30, 1500], duro: 2.6, v: .88, extra: 'rayo' },
};
const EXTRA = {
  // sopla, se estira el jabón y se suelta con un «bloup»
  pompa(c) { c.ruido(0, .30, .7, { f: 500, f1: 1700, q: 1.2, tipo: 'bp', a: .05, caida: 3 }).tono(.03, .22, 1.0, 190, 620, { baja: .7, a: .03, caida: 2.6, onda: 1.1 }).tono(.17, .10, .8, 880, 300, { baja: .5, a: .004, caida: 4 }); for (let i = 0; i < 6; i++) c.tono(.20 + i * .045 + c.r() * .02, .05, .22, 900 + c.r() * 900, 1500 + c.r() * 900, { baja: .8, a: .004, caida: 4 }); },
  // el chasquido de la chispa, el latigazo y el trueno chico
  rayo(c) { for (let i = 0; i < 16; i++) { const t = c.r() ** 1.6 * .34; c.ruido(t, .012 + c.r() * .02, .9 * (1 - t * 2), { f: 3000 + c.r() * 5000, q: 1.6, tipo: 'bp', a: .0002, caida: 6 }); } c.tono(0, .34, .5, 118, 96, { mod: 5, por: 7.03, caida: 3, onda: 2.4 }).tono(.002, .20, .5, 2600, 180, { baja: .3, mod: 3, por: 1.37, caida: 4 }).metal(.004, .30, 880, .35, { modos: [1, 2.76, 5.4], golpe: 0 }); },
  aspa(c) { for (let i = 0; i < 5; i++) c.roza(.012 + i * .017, .016, .10 - i * .014, 2300 + i * 160, 1500, 3); },
  cohete(c) { c.ruido(.02, 1.1, .55, { f: 900, f1: 3800, q: .9, tipo: 'bp', a: .12, caida: 3 }).tono(.02, .8, .22, 210, 640, { baja: 1, a: .08, mod: 2.2, por: .51, caida: 3 }); },
  luz(c) { c.tono(0, .20, .85, 2900, 240, { baja: .5, mod: 2.6, por: 1.5 }).tono(.004, .26, .42, 4300, 520, { baja: .6, mod: 1.2, por: 2.01 }).metal(.015, .20, 1240, .50, { modos: [1, 2.01, 3.03, 4.97], golpe: 0 }).ruido(0, .05, .35, { f: 7000, tipo: 'hp' }); },
  // un acorde de amanecer (re mayor con novena) entre bocina y diapasón
  aurora(c) { [146.8, 220, 293.7, 370, 440, 659.3].forEach((f, i) => { c.tono(.004 * i, 1.7 - i * .14, .30 * .86 ** i, f * .985, f, { a: .012 + i * .004, caida: 3.6, mod: 1.1, por: 1, baja: .06, onda: 1.2 }); c.tono(0, 1.9, .07, f * 4.003, f * 4, { a: .002, caida: 4 }); }); c.ruido(.0, .5, .4, { f: 700, f1: 5200, q: 1.1, tipo: 'bp', a: .05, caida: 3 }); },
  mejora(c) { c.tono(.002, .24, .20, 1760, 587, { baja: .5, mod: 1.8, por: 1.5 }).metal(.006, .10, 1175, .42, { modos: [1, 2, 3.01], golpe: 0 }); },
};
export function tiro(id, sr, { mejorada = false, toma = 0 } = {}) {
  const T = TIROS[id]; if (!T) return null; const [, , dg, fg] = T.gr, [dc, gc, kc] = T.cola, c = new Cinta(sr, Math.max(T.extra === 'aurora' ? 2 : 0, T.extra === 'cohete' ? 1.3 : 0, dc + .12), id.length * 97 + id.charCodeAt(1) * 7 + toma * 131 + (mejorada ? 5003 : 0)), z = 1 + (toma - 1) * .025, h = mejorada ? .94 : 1;
  c.ruido(0, .004, T.ch * 1.5, { f: 3200, tipo: 'hp', a: .00005, caida: 3 }).ruido(.0006, .022, T.ch, { f: 5200 * z, q: .6, tipo: 'bp', a: .0001, caida: 6 });
  c.tono(0, dg * 2.2, fg * .62, T.gr[0] * z * h, T.gr[1] * h, { a: .0008, baja: .22, caida: 5, onda: 1.6 }).tono(0, dg, fg * .55, T.gr[0] * 2.6 * z, T.gr[1] * 2, { baja: .3, caida: 6 });
  c.ruido(.0004, T.gas[2] * 1.9, T.gas[3] * 1.9, { f: T.gas[0] * z, f1: T.gas[1] * 1.7, a: .0006, caida: 6.5, k: .6 }).ruido(.0008, T.gas[2] * 1.3, T.gas[3] * 1.5, { f: 1500 * z, f1: 520, q: .9, tipo: 'bp', a: .0008, caida: 5 }); EXTRA[T.extra]?.(c); c.aprieta(T.duro);
  // la cola va después de saturar: si no, sonaría a ruido pegado encima
  c.lugar(gc * 1.15).ruido(.012, dc, gc * .75, { f: kc, f1: kc * .28, a: .02, caida: 5, k: .7 }); if (mejorada) EXTRA.mejora(c);
  if (T.mec) c.metal(.026, .11, T.mec * z, .05).metal(.052, .15, T.mec * .8 * z, .06).ruido(.052, .02, .10, { f: 2600, tipo: 'bp' });
  return c.cierra(.95);
}

// ---------- lo que hacen las manos ----------
// `k` es la altura del metal: 1 en las livianas, menos en las pesadas.
const MANO = {
  sacar: [.34, .30, (c, k) => c.roza(0, .17, .5, 900 * k, 2600 * k, .8).ruido(.02, .16, .35, { f: 700, f1: 300, a: .05 }).metal(.19, .30, 1700 * k, .05).metal(.225, .16, 2300 * k, .04)],
  guardar: [.28, .24, (c, k) => c.roza(0, .20, .5, 2200 * k, 700 * k, .8).ruido(.06, .16, .4, { f: 600, f1: 220, a: .04 })],
  roce: [.16, .16, (c, k) => c.roza(0, .13, .6, 1500 * k, 2800 * k, 1.4).metal(.02, .10, 2600 * k, .03)],
  seco: [.10, .42, (c, k) => c.metal(0, .7, 2700 * k, .035).metal(.016, .3, 1900 * k, .03).tono(0, .03, .4, 420, 260)],
  'peine-fuera': [.30, .50, (c, k) => c.metal(0, .45, 2100 * k, .04).roza(.018, .16, .7, 1300 * k, 2900 * k, 1.6).tono(.018, .06, .35, 300 * k, 170 * k)],
  'peine-dentro': [.26, .72, (c, k) => c.roza(0, .05, .4, 2400 * k, 1300 * k, 1.5).encaje(.045, .95, 1350 * k, 150 * k).metal(.075, .35, 2500 * k, .04)],
  'cerrojo-atras': [.24, .60, (c, k) => c.roza(0, .10, .75, 1500 * k, 3000 * k, 2).metal(.02, .2, 2900 * k, .04).encaje(.092, .75, 1700 * k, 210 * k)],
  cerrojo: [.24, .78, (c, k) => c.roza(0, .035, .5, 3000 * k, 1600 * k, 2).encaje(.032, 1.1, 1500 * k, 165 * k).metal(.038, .35, 3300 * k, .08)],
  'cerrojo-sube': [.16, .46, (c, k) => c.metal(0, .55, 2300 * k, .045).roza(.01, .06, .4, 1800 * k, 2700 * k, 2)],
  'cerrojo-baja': [.20, .56, (c, k) => c.roza(0, .04, .3, 2500 * k, 1800 * k, 2).encaje(.035, .8, 1900 * k, 190 * k)],
  corredera: [.22, .74, (c, k) => c.roza(0, .03, .5, 3400 * k, 2000 * k, 2).encaje(.027, 1.1, 1850 * k, 200 * k).metal(.03, .3, 4100 * k, .06)],
  'corredera-atras': [.22, .56, (c, k) => c.roza(0, .09, .7, 1900 * k, 3600 * k, 2).encaje(.085, .65, 2100 * k, 240 * k)],
  cartucho: [.24, .62, (c, k) => c.roza(0, .09, .55, 900 * k, 1900 * k, 1.3).tono(.02, .05, .4, 260, 170).encaje(.095, .7, 1500 * k, 180).metal(.10, .2, 3100 * k, .04)],
  'bomba-atras': [.24, .82, (c) => c.roza(0, .10, .9, 800, 1900, 1.3).encaje(.090, 1, 950, 130).metal(.094, .3, 2300, .07)],
  bomba: [.26, .90, (c) => c.roza(0, .075, .8, 1800, 850, 1.3).encaje(.070, 1.15, 820, 115).metal(.076, .35, 1950, .08)],
  abre: [.30, .60, (c, k) => c.metal(0, .6, 1900 * k, .05).roza(.02, .11, .5, 900 * k, 1700 * k, 1.5).encaje(.13, .65, 1100 * k, 140 * k)],
  cierra: [.32, .86, (c, k) => c.roza(0, .05, .4, 1600 * k, 900 * k, 1.5).encaje(.045, 1.25, 1050 * k, 120 * k).metal(.05, .4, 2700 * k, .12)],
  vainas: [.75, .46, (c) => { for (let i = 0; i < 8; i++) c.metal(.02 + i * .055 + c.r() * .05, .5 * .87 ** i, 3000 + c.r() * 1700, .13, { modos: [1, 1.52, 2.44, 3.9], golpe: .4 }); }],
  tambor: [.32, .56, (c) => { c.encaje(0, .7, 1700, 190); for (let i = 0; i < 6; i++) c.metal(.07 + i * (.022 + i * .003), .30 - i * .03, 3100, .022); }],
  palanca: [.18, .52, (c, k) => c.roza(0, .05, .4, 1400 * k, 2400 * k, 2).encaje(.048, .75, 1650 * k, 200 * k)],
  'tapa-abre': [.30, .56, (c, k) => c.metal(0, .6, 2100 * k, .05).roza(.02, .15, .5, 700 * k, 1500 * k, 1.2).encaje(.17, .45, 900 * k, 130 * k)],
  tapa: [.28, .80, (c, k) => c.encaje(.01, 1.2, 760 * k, 110 * k).metal(.016, .35, 1900 * k, .10)],
  caja: [.36, .74, (c) => { c.encaje(0, 1, 620, 95).ruido(.01, .10, .5, { f: 900, f1: 260 }); for (let i = 0; i < 6; i++) c.metal(.03 + i * .034, .14 * .85 ** i, 3300 + c.r() * 900, .05, { golpe: .3 }); }],
  cinta: [.40, .46, (c) => { for (let i = 0; i < 9; i++) c.metal(i * .036 + c.r() * .012, .34 + c.r() * .15, 2700 + c.r() * 1200, .045, { golpe: .6 }); }],
  'capsula-fuera': [.55, .60, (c) => c.metal(0, .4, 2200, .05).ruido(.01, .22, .5, { f: 6500, f1: 2200, tipo: 'bp', a: .01 }).tono(.01, .42, .4, 880, 190, { mod: 1.4, baja: .8, caida: 3 })],
  'capsula-dentro': [.55, .74, (c) => c.encaje(0, .9, 1500, 170).tono(.03, .45, .34, 210, 930, { mod: 1.2, baja: .9, a: .06, caida: 3 }).metal(.05, .16, 1480, .4, { modos: [1, 2.01, 3.02], golpe: 0 })],
  'carga-luz': [.60, .50, (c) => { [660, 990, 1320].forEach((f, i) => c.tono(i * .06, .42, .3, f * .97, f, { baja: .1, caida: 4, mod: .6, por: 2 })); }],
  'corazon-fuera': [.80, .62, (c) => c.metal(0, .35, 1300, .06).tono(0, .75, .5, 294, 98, { mod: 1.1, por: 1, baja: .8, a: .02, caida: 3 }).ruido(.01, .35, .3, { f: 3000, f1: 700, tipo: 'bp', a: .03 })],
  'corazon-dentro': [1.1, .80, (c) => { c.encaje(0, .8, 900, 110); [146.8, 220, 293.7, 440].forEach((f, i) => c.tono(.03 + i * .05, .95 - i * .1, .34 * .85 ** i, f * .9, f, { a: .05, baja: .2, caida: 3, mod: .9, por: 1 })); }],
  corcho: [.36, .62, (c) => c.roza(0, .06, .4, 700, 1300, 2).tono(.055, .07, 1.0, 240, 760, { baja: .9, a: .002, caida: 5 }).ruido(.055, .03, .5, { f: 1500, tipo: 'bp' })],
  glu: [.70, .48, (c) => { for (let i = 0; i < 6; i++) { const f = 210 + c.r() * 150; c.tono(.02 + i * .10 + c.r() * .02, .09, .7, f, f * 1.9, { baja: .85, a: .010, caida: 3 }); } }],
  sopla: [.55, .44, (c) => c.ruido(0, .46, .7, { f: 260, f1: 1500, q: 1.4, tipo: 'bp', a: .16, caida: 2.4 }).tono(0, .46, .25, 130, 420, { baja: .9, a: .16, caida: 2.4, mod: .6, por: 2 })],
  chispazo: [.42, .60, (c) => { for (let i = 0; i < 12; i++) c.ruido(c.r() ** 1.5 * .32, .014, .8, { f: 2800 + c.r() * 5000, q: 2, tipo: 'bp', a: .0002, caida: 6 }); c.tono(0, .30, .35, 120, 100, { mod: 4, por: 7.03, caida: 3 }); }],
  cuerda: [.36, .50, (c) => { for (let i = 0; i < 7; i++) c.metal(i * .042, .5 - i * .02, 1850 + i * 90, .026).ruido(i * .042, .02, .2, { f: 1300, tipo: 'bp' }); }],
  seguro: [.42, .50, (c) => c.metal(0, .55, 3600, .28, { modos: [1, 1.51, 2.6], golpe: .7 }).encaje(.05, .4, 2300, 240)],
  lanza: [.34, .40, (c) => c.ruido(0, .28, .8, { f: 420, f1: 1500, q: 1.1, tipo: 'bp', a: .09, caida: 3 })],
  trago: [.20, .42, (c) => c.tono(0, .12, .7, 210, 460, { baja: .9, a: .012, caida: 3 }).ruido(0, .10, .15, { f: 900, f1: 1700, q: 3, tipo: 'bp', a: .02 })],
  zas: [.75, .80, (c) => c.ruido(0, .16, .55, { f: 500, f1: 1800, q: 1.1, tipo: 'bp', a: .06, caida: 3 }).metal(.13, .55, 420, .55, { modos: [1, 2.31, 3.85, 6.1], brillo: .6 }).tono(.13, .10, .7, 190, 80)],
  explosion: [2.4, 1, (c) => { c.ruido(0, .03, 1.6, { f: 4200, tipo: 'bp', a: .0002 }).tono(0, .95, 1.7, 105, 26, { baja: .2, onda: 1.8 }).ruido(0, 1.0, 1.7, { f: 4200, f1: 120, a: .002, caida: 5, k: .45 }).aprieta(3.2); for (let i = 0; i < 26; i++) c.ruido(.18 + c.r() ** 1.4 * 1.5, .03 + c.r() * .05, .10 * c.r(), { f: 900 + c.r() * 2800, q: 2, tipo: 'bp' }); c.lugar(.35, [.05, .09, .15, .24, .36]).ruido(.03, 2.2, .30, { f: 800, f1: 90, a: .05, caida: 4, k: .6 }); }],
};
const PESO = { cascarita: 1.12, merengue: 1.1, fotonica: 1.08, codorniz: 1, batidora: .95, benedictina: .92, omelet: .84, revuelta: .78, poche: .80, volcan: .68, docena: .66, alborada: .80, burbujera: .92, centella: .76 };
export const NOMBRES = Object.keys(MANO);
export function gesto(nombre, sr, id) { const m = MANO[nombre]; if (!m) return null; const c = new Cinta(sr, m[0], nombre.length * 31 + nombre.charCodeAt(0)); m[2](c, PESO[id] ?? 1); return c.cierra(.9); }

const TOMAS = 3;
export function crearSonidos(ctx, salida) {
  const guardados = new Map(), vivas = [], cola = []; let andando = false;
  const buffer = (k, hace) => { let b = guardados.get(k); if (b === undefined) { const d = hace(); b = null; if (d) { b = ctx.createBuffer(1, d.length, ctx.sampleRate); b.getChannelData(0).set(d); } guardados.set(k, b); } return b; };
  const deTiro = (id, m, i) => buffer(`${id}${m ? '+' : ''}/${i}`, () => tiro(id, ctx.sampleRate, { mejorada: m, toma: i })), deMano = (n, id) => buffer(`${n}:${PESO[id] ?? 1}`, () => gesto(n, ctx.sampleRate, id));
  // calcula de a uno entre cuadros, para que el primer tiro no pegue un tirón
  const sigue = () => { const h = cola.shift(); if (!h) { andando = false; return; } h(); setTimeout(sigue, 24); }, luego = (h) => { cola.push(h); if (!andando) { andando = true; setTimeout(sigue, 24); } };
  function toca(b, v, destino, vel = 1) {
    if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = vel; g.gain.value = v; s.connect(g); g.connect(destino ?? salida); s.start();
    const x = { s, g }; vivas.push(x); s.onended = () => { const i = vivas.indexOf(x); if (i >= 0) vivas.splice(i, 1); g.disconnect(); };
    // con muchas a la vez se apaga la más vieja, sin chasquido
    if (vivas.length > 18) { const w = vivas.shift(), t = ctx.currentTime; w.g.gain.setTargetAtTime(0, t, .012); w.s.stop(t + .08); }
  }
  const listas = new Set(); let ultima = 0;
  const prepara = (id, m) => { const k = id + (m ? '+' : ''); if (listas.has(k) || !TIROS[id]) return; listas.add(k); for (let i = 0; i < TOMAS; i++) luego(() => deTiro(id, m, i)); };
  prepara('cascarita', false); luego(() => deMano('explosion'));
  return {
    prepara, peso: (id) => PESO[id] ?? 1,
    dispara(id, { mejorada = false, destino } = {}) { if (!TIROS[id]) return; prepara(id, !!mejorada); const i = ultima = (ultima + 1 + Math.floor(Math.random() * (TOMAS - 1))) % TOMAS; toca(deTiro(id, !!mejorada, i), TIROS[id].v, destino, .975 + Math.random() * .05); },
    suena(nombre, { id, destino } = {}) { if (!MANO[nombre]) return; if (nombre === 'sacar' && id) prepara(id, false); toca(deMano(nombre, id), MANO[nombre][1], destino, .97 + Math.random() * .06); },
  };
}
