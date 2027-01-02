/* Mundos Partidos: las poses. Nada de ángulos de hueso a hueso: cada brazo y
   pierna dice hacia dónde apunta (0 = abajo, 90 = adelante, 180 = arriba,
   negativo = atrás) y cuánto se abre hacia afuera. «a» es el lado de adelante
   (el más cerca del rival) y «t» el de atrás; al mirar a la izquierda se
   cambian solos, así el pecho siempre da a la cámara. */
export const CAMPOS = ["inc", "gir", "lad", "cab", "cay", "rot", "yaw", "rol",
  "ba0", "ba1", "ba2", "ba3", "bt0", "bt1", "bt2", "bt3", "pa0", "pa1", "pa2", "pa3", "pt0", "pt1", "pt2", "pt3",
  "fa", "ft", "px", "py", "hip", "pla", "ea", "et", "da", "dt"];
const N = CAMPOS.length, IX = Object.fromEntries(CAMPOS.map((k, i) => [k, i]));
const BASE = { pla: 1, ea: 1, et: 1, yaw: -32 };
function P(o, de) {
  const r = de ? de.slice() : new Array(N).fill(0); if (!de) for (const k in BASE) r[IX[k]] = BASE[k];
  for (const k in o) {
    const v = o[k];
    if (k === "car") continue;
    if (Array.isArray(v)) v.forEach((x, i) => { r[IX[k + i]] = x; }); else r[IX[k]] = v;
  }
  r.car = o.car == null ? (de ? de.car : 1) : o.car; return r;
}
/* caras: 0 sereno, 1 serio, 2 grito, 3 dolor, 4 risa de malo */
const comunes = {
  dolor1: P({ inc: -24, gir: 12, cab: -30, ba: [30, 30, 60, 20], bt: [10, 40, 40, 30], pa: [34, 6, -4, 4], pt: [-8, 8, -38, 6], car: 3, px: -.05, da: .6, dt: .6 }),
  dolor2: P({ inc: 46, gir: -8, cab: 10, ba: [40, 14, 110, -20], bt: [50, 10, 120, -24], pa: [40, 8, -6, 4], pt: [4, 8, -44, 6], car: 3, px: -.1, da: .2, dt: .2 }),
  vuela: P({ rot: -66, inc: -24, cab: -24, ba: [70, 40, 100, 30], bt: [40, 50, 76, 40], pa: [46, 14, 20, 8], pt: [22, 16, -30, 10], fa: 1, ft: 1, pla: 0, hip: .55, car: 3, da: .8, dt: .8 }),
  vuela2: P({ rot: -110, inc: -10, cab: -30, ba: [110, 30, 150, 20], bt: [140, 40, 160, 20], pa: [20, 14, -30, 8], pt: [60, 16, -10, 10], fa: 1, ft: 1, pla: 0, hip: .55, car: 3, da: .8, dt: .8 }),
  cae: P({ rot: 64, inc: 20, cab: -10, ba: [120, 40, 150, 30], bt: [100, 50, 140, 40], pa: [10, 14, -30, 8], pt: [40, 16, -20, 10], fa: 1, ft: 1, pla: 0, hip: .7, car: 3, da: .8, dt: .8 }),
  caido: P({ rot: -88, inc: 2, cab: 0, ba: [18, 60, 24, 60], bt: [10, 60, 20, 60], pa: [12, 10, -6, 6], pt: [40, 12, -40, 8], fa: 1, ft: 1, pla: 0, hip: .17, car: 3, da: .8, dt: .8 }),
  levanta: P({ inc: 56, gir: 0, cab: -36, ba: [60, 8, 40, 4], bt: [20, 30, 40, 10], pa: [86, 10, -8, 4], pt: [0, 8, -88, 4], ft: .5, car: 1 }),
  roto: P({ inc: 24, gir: 10, cab: 34, lad: 8, ba: [14, 10, 10, 8], bt: [6, 10, 2, 8], pa: [26, 14, -12, 6], pt: [8, 16, -24, 8], car: 3, da: .7, dt: .7 }),
  tele: P({ inc: 8, ba: [60, 0, 130, -40], bt: [60, 0, 140, -50], pa: [20, 4, -10, 2], pt: [6, 4, -20, 2], car: 1, pla: 0, hip: .9 })
};
const crupier = Object.assign({}, comunes, {
  quieto: P({ inc: 8, gir: 6, cab: 0, ba: [44, 12, 104, -8], bt: [22, 22, 96, -18], pa: [30, 8, -8, 4], pt: [-10, 14, -32, 8], car: 1 }),
  quieto2: P({ inc: 11, gir: 9, cab: 2, ba: [40, 14, 98, -8], bt: [18, 24, 90, -18], pa: [36, 8, -10, 4], pt: [-8, 14, -38, 8], car: 1 }),
  camina1: P({ inc: 14, gir: -4, ba: [44, 12, 100, -6], bt: [26, 20, 94, -14], pa: [34, 4, 8, 2], pt: [-22, 6, -52, 4], car: 1 }),
  camina2: P({ inc: 14, gir: 10, ba: [40, 12, 98, -6], bt: [30, 20, 98, -14], pa: [-16, 4, -40, 2], pt: [26, 6, -2, 4], car: 1 }),
  sube: P({ inc: -4, cab: -14, ba: [-16, 26, -6, 16], bt: [-28, 28, -14, 16], pa: [40, 6, -30, 4], pt: [-6, 8, -24, 4], fa: .8, ft: 1, pla: 0, hip: .9, car: 1 }),
  flota: P({ inc: 8, cab: 2, ba: [30, 24, 74, 4], bt: [6, 34, 46, 10], pa: [36, 6, -34, 4], pt: [2, 10, -16, 6], fa: .8, ft: 1, pla: 0, hip: .9, car: 1 }),
  baja: P({ inc: 16, cab: 12, ba: [70, 40, 110, 20], bt: [60, 50, 120, 24], pa: [54, 8, -24, 4], pt: [20, 10, -40, 6], fa: .6, ft: .8, pla: 0, hip: .9, car: 1 }),
  avanza: P({ rot: 34, inc: 6, cab: -26, ba: [24, 18, 70, 0], bt: [-34, 20, -20, 10], pa: [30, 6, -24, 4], pt: [-8, 8, -24, 4], fa: 1, ft: 1, pla: 0, hip: .9, car: 1 }),
  retro: P({ rot: -14, inc: -8, cab: 8, ba: [60, 10, 110, -8], bt: [50, 12, 110, -14], pa: [44, 6, -4, 4], pt: [20, 8, -20, 4], fa: .8, ft: 1, pla: 0, hip: .9, car: 1 }),
  guardia: P({ inc: 18, gir: 0, cab: 10, ba: [66, 2, 152, -26], bt: [62, 2, 150, -30], pa: [38, 10, -14, 4], pt: [0, 14, -42, 8], car: 1 }),
  carga: P({ inc: -6, gir: 0, yaw: -58, cab: -16, ba: [12, 42, 76, 2], bt: [12, 42, 76, 2], pa: [26, 34, -12, 12], pt: [18, 34, -20, 12], car: 2 }),
  embistePre: P({ inc: 34, cab: -24, ba: [-30, 24, 10, 10], bt: [-40, 24, 0, 10], pa: [66, 10, -14, 4], pt: [10, 10, -60, 6], car: 1 }),
  embiste: P({ rot: 66, inc: 4, cab: -52, ba: [140, 8, 150, 4], bt: [-10, 22, -14, 12], pa: [34, 6, -46, 4], pt: [-6, 6, -14, 4], fa: 1, ft: 1, pla: 0, hip: .9, car: 2 }),
  rodillazo: P({ inc: -10, gir: 12, cab: 8, ba: [40, 14, 110, 0], bt: [-20, 26, 40, 10], pa: [-4, 6, -24, 4], pt: [104, 2, -14, 2], ft: .7, car: 1, px: .12 }),
  g1a: P({ inc: 10, gir: 14, ba: [20, 12, 120, -4], bt: [24, 20, 110, -14], pa: [34, 8, -10, 4], pt: [-12, 14, -34, 8], car: 1 }),
  g1b: P({ inc: 18, gir: -30, ba: [88, -4, 92, -2], bt: [14, 24, 104, -14], pa: [46, 8, -6, 4], pt: [-22, 12, -42, 8], car: 1, px: .12 }),
  g2a: P({ inc: 10, gir: -34, ba: [60, 6, 112, -8], bt: [-24, 24, 74, 4], pa: [40, 8, -8, 4], pt: [-16, 12, -40, 8], car: 1 }),
  g2b: P({ inc: 24, gir: 44, ba: [24, 18, 110, -10], bt: [92, -10, 92, -6], pa: [50, 8, -8, 4], pt: [-30, 10, -52, 6], ft: .4, car: 2, px: .18 }),
  g3a: P({ inc: 4, gir: 20, ba: [50, 14, 110, 0], bt: [30, 30, 90, 0], pa: [8, 6, -14, 4], pt: [70, 20, -40, 10], ft: .7, car: 1 }),
  g3b: P({ inc: -26, gir: 50, cab: 14, ba: [30, 40, 60, 20], bt: [-30, 40, 10, 20], pa: [-6, 6, -14, 4], pt: [100, 12, 98, 8], ft: .8, yaw: -20, car: 2, px: .15 }),
  g4a: P({ inc: 34, gir: -30, cab: -20, ba: [40, 14, 100, 0], bt: [-40, 20, 20, 4], pa: [66, 10, -30, 4], pt: [20, 12, -64, 6], car: 1 }),
  g4b: P({ inc: -22, gir: 40, cab: -24, ba: [-10, 34, 40, 20], bt: [160, -4, 176, 0], pa: [6, 6, -12, 4], pt: [-14, 10, -34, 6], ft: 1, car: 2, px: .1, py: .08 }),
  fa_: P({ inc: 6, gir: -62, cab: 0, ba: [86, 4, 80, 2], bt: [-50, 26, 66, 16], pa: [44, 10, -14, 4], pt: [-20, 14, -48, 8], car: 1, px: -.1 }),
  fb: P({ inc: 32, gir: 62, cab: -18, ba: [-20, 30, 60, 10], bt: [94, -14, 92, -8], pa: [70, 8, 2, 4], pt: [-48, 8, -62, 6], ft: .6, car: 2, px: .34 }),
  ua: P({ inc: 40, gir: 34, cab: -30, ba: [50, 14, 110, 0], bt: [-20, 18, 50, 0], pa: [76, 10, -36, 4], pt: [30, 12, -72, 6], car: 1 }),
  ub: P({ inc: -18, gir: 46, cab: -34, ba: [-20, 30, 30, 20], bt: [168, -6, 178, -2], pa: [-4, 8, -20, 4], pt: [60, 8, -40, 4], fa: 1, ft: .8, car: 2, px: .1, py: .25 }),
  ma: P({ inc: -26, gir: 0, cab: 10, ba: [176, 4, 210, -10], bt: [176, 4, 210, -10], pa: [24, 8, -40, 4], pt: [6, 8, -60, 4], fa: .8, ft: .8, car: 2 }),
  mb: P({ inc: 58, gir: 0, cab: -20, ba: [54, -6, 30, -12], bt: [54, -6, 30, -12], pa: [60, 8, -20, 4], pt: [-16, 8, -50, 4], fa: .8, ft: .8, car: 2, px: .1 }),
  ba_: P({ inc: 24, gir: -10, ba: [40, 16, 90, 0], bt: [10, 30, 60, 10], pa: [70, 8, -50, 4], pt: [40, 20, -70, 8], car: 1 }),
  bb: P({ inc: -12, gir: 34, cab: 18, ba: [30, 40, 50, 20], bt: [-46, 30, -30, 20], pa: [84, 10, -60, 4], pt: [78, 6, 80, 4], ft: .6, car: 2, px: .1 }),
  tiraA0: P({ inc: 2, gir: 24, ba: [70, 20, 150, -30], bt: [10, 24, 80, 0], pa: [32, 8, -8, 4], pt: [-10, 14, -32, 8], car: 1 }),
  tiraA1: P({ inc: 12, gir: -34, ba: [90, 2, 88, 4], bt: [-10, 26, 60, 4], pa: [42, 8, -6, 4], pt: [-18, 14, -40, 8], da: 1, car: 1, px: .06 }),
  tiraT0: P({ inc: 2, gir: -24, ba: [30, 14, 90, 0], bt: [60, 24, 160, -20], pa: [32, 8, -8, 4], pt: [-10, 14, -32, 8], car: 1 }),
  tiraT1: P({ inc: 14, gir: 36, ba: [10, 20, 70, 0], bt: [90, -6, 88, -2], pa: [44, 8, -6, 4], pt: [-20, 14, -42, 8], dt: 1, car: 1, px: .08 }),
  rayoPre: P({ inc: 18, gir: -58, cab: 0, ba: [26, -24, 40, -40], bt: [-26, 14, 44, -20], pa: [52, 14, -20, 6], pt: [-10, 20, -52, 10], da: 1, dt: 1, car: 2, px: -.08 }),
  rayo: P({ inc: 16, gir: 8, cab: -6, ba: [88, -12, 90, -8], bt: [90, -14, 90, -10], pa: [58, 12, -8, 6], pt: [-34, 14, -54, 8], da: 1, dt: 1, car: 2, px: .1 }),
  abajoPre: P({ inc: -12, gir: -10, cab: -14, ba: [60, 10, 110, 0], bt: [150, 20, 186, 0], pa: [30, 10, -10, 4], pt: [-4, 12, -30, 6], dt: .4, car: 1 }),
  abajo: P({ inc: 64, gir: 24, cab: -40, ba: [-20, 30, 30, 10], bt: [46, 4, 16, 2], pa: [84, 12, -16, 4], pt: [-6, 12, -84, 6], ft: .6, dt: 1, car: 2 }),
  arribaPre: P({ inc: 20, gir: -50, ba: [60, 10, 110, 0], bt: [-20, 30, 50, 10], pa: [40, 10, -20, 4], pt: [0, 12, -40, 6], car: 1 }),
  giro: P({ inc: 20, gir: 0, cab: -10, ba: [20, 74, 20, 84], bt: [20, 74, 20, 84], pa: [-4, 4, -10, 2], pt: [92, 10, 92, 8], ft: .7, pla: 0, hip: .9, car: 2, da: .8, dt: .8 }),
  despPre: P({ inc: 40, gir: 0, yaw: -58, cab: 26, ba: [40, 10, 120, -50], bt: [40, 10, 120, -50], pa: [60, 20, -44, 6], pt: [52, 20, -50, 6], car: 1 }),
  desp: P({ inc: -24, gir: 0, yaw: -70, cab: -26, ba: [20, 60, 40, 60], bt: [20, 60, 40, 60], pa: [20, 24, -10, 12], pt: [10, 24, -24, 12], fa: .6, ft: .6, pla: 0, hip: .9, car: 2, da: 1, dt: 1 }),
  definPre: P({ inc: 10, gir: -16, yaw: -50, cab: 4, ba: [70, 6, 160, -36], bt: [10, 30, 30, 14], pa: [34, 10, -8, 4], pt: [-6, 16, -30, 8], da: .5, car: 4 }),
  chasquido: P({ inc: -2, gir: 10, yaw: -52, cab: -6, ba: [14, 20, 60, -20], bt: [120, 30, 170, 0], pa: [20, 10, -4, 4], pt: [-8, 14, -24, 8], dt: .5, car: 4 }),
  espalda: P({ inc: 2, gir: -6, yaw: -150, cab: 6, cay: -14, ba: [6, 14, 10, 8], bt: [100, 26, 160, -10], pa: [10, 8, 2, 4], pt: [-4, 10, -12, 6], dt: .5, car: 4 }),
  victoria: P({ inc: -4, gir: 0, yaw: -70, cab: -4, ba: [6, 12, 6, 8], bt: [70, 30, 156, 10], pa: [8, 8, 2, 4], pt: [-2, 10, -6, 6], dt: .6, car: 0 }),
  entra: P({ inc: 2, yaw: -56, cab: 2, ba: [30, 6, 100, -46], bt: [30, 6, 110, -50], pa: [12, 8, 2, 4], pt: [-6, 10, -14, 6], car: 0 })
});
const payaso = Object.assign({}, crupier, {
  quieto: P({ inc: 22, gir: 4, cab: -4, lad: 4, ba: [34, 26, 70, 6], bt: [14, 34, 50, 10], pa: [44, 16, -24, 6], pt: [4, 22, -46, 10], da: .8, dt: .8, car: 1 }),
  quieto2: P({ inc: 27, gir: 8, cab: 0, lad: -5, ba: [28, 30, 62, 10], bt: [8, 40, 42, 14], pa: [50, 16, -28, 6], pt: [6, 22, -52, 10], da: .9, dt: .9, car: 1 }),
  camina1: P({ inc: 24, gir: -8, lad: 6, ba: [40, 26, 74, 10], bt: [-10, 34, 20, 14], pa: [46, 10, 2, 4], pt: [-20, 12, -58, 6], da: .8, dt: .8, car: 1 }),
  camina2: P({ inc: 24, gir: 12, lad: -6, ba: [0, 30, 30, 10], bt: [30, 34, 60, 14], pa: [-10, 10, -48, 4], pt: [36, 12, -4, 6], da: .8, dt: .8, car: 1 }),
  flota: P({ inc: 14, cab: 0, lad: 6, ba: [40, 44, 70, 30], bt: [10, 54, 40, 40], pa: [44, 14, -44, 6], pt: [0, 16, -20, 8], fa: .8, ft: 1, pla: 0, hip: 1.1, da: 1, dt: 1, car: 1 }),
  carga: P({ inc: -14, gir: 0, yaw: -58, cab: -20, ba: [100, 56, 150, 40], bt: [100, 56, 150, 40], pa: [30, 32, -20, 12], pt: [20, 32, -28, 12], da: 1, dt: 1, car: 2 }),
  g1a: P({ inc: 14, gir: 24, ba: [-20, 30, 60, 10], bt: [20, 30, 60, 10], pa: [40, 14, -18, 6], pt: [0, 20, -42, 10], da: 1, dt: .6, car: 1 }),
  g1b: P({ inc: 26, gir: -34, ba: [92, -2, 92, 0], bt: [-20, 40, 20, 20], pa: [56, 12, -12, 6], pt: [-20, 16, -50, 8], da: 1, dt: .6, ea: 1.25, car: 4, px: .1 }),
  g2a: P({ inc: 14, gir: -40, ba: [70, 10, 90, 0], bt: [-60, 40, 0, 30], pa: [44, 14, -14, 6], pt: [-10, 20, -46, 10], da: .6, dt: 1, car: 1 }),
  g2b: P({ inc: 30, gir: 50, ba: [-10, 40, 30, 20], bt: [94, -10, 90, -6], pa: [60, 12, -14, 6], pt: [-30, 14, -58, 8], ft: .4, da: .6, dt: 1, et: 1.3, car: 4, px: .14 }),
  g3b: P({ inc: -34, gir: 50, cab: 20, ba: [40, 60, 60, 50], bt: [-40, 50, -10, 40], pa: [-6, 8, -16, 4], pt: [104, 12, 100, 8], ft: .7, yaw: -20, da: 1, dt: 1, car: 2, px: .15 }),
  g4b: P({ inc: -26, gir: 30, cab: -20, ba: [150, 10, 176, 6], bt: [160, 0, 180, 0], pa: [6, 8, -14, 4], pt: [-14, 14, -40, 8], ft: 1, da: 1, dt: 1, et: 1.2, ea: 1.2, car: 2, px: .1, py: .08 }),
  fa_: P({ inc: 0, gir: -76, cab: 0, ba: [86, 8, 80, 4], bt: [-84, 30, -60, 20], pa: [50, 14, -20, 6], pt: [-16, 18, -54, 10], da: 1, dt: .1, et: 1.1, car: 4, px: -.14 }),
  fb: P({ inc: 36, gir: 66, cab: -20, ba: [-30, 40, 20, 30], bt: [94, -14, 92, -8], pa: [76, 10, -4, 4], pt: [-46, 10, -66, 6], ft: .6, da: 1, dt: 0, et: 1.62, car: 2, px: .3 }),
  rayoPre: P({ inc: -22, gir: -20, cab: -16, ba: [60, 30, 130, -20], bt: [30, 40, 110, -20], pa: [40, 16, -26, 6], pt: [0, 22, -46, 10], da: 1, dt: 1, car: 2, px: -.08 }),
  rayo: P({ inc: 26, gir: 6, cab: -14, ba: [92, 4, 96, 10], bt: [86, 4, 82, 10], pa: [62, 14, -14, 6], pt: [-30, 16, -58, 8], da: 1, dt: 1, car: 2, px: .1 }),
  abajoPre: P({ inc: 50, gir: 0, yaw: -58, cab: 20, ba: [60, 10, 130, -60], bt: [60, 10, 130, -60], pa: [80, 16, -60, 6], pt: [74, 16, -66, 6], pla: 0, hip: 1, da: .4, dt: .4, car: 1 }),
  abajo: P({ inc: -20, gir: 0, yaw: -64, cab: -20, ba: [60, 74, 90, 74], bt: [60, 74, 90, 74], pa: [26, 46, 0, 46], pt: [16, 46, -10, 46], fa: .7, ft: .7, pla: 0, hip: 1, da: 1, dt: 1, ea: 1.15, et: 1.15, car: 2 }),
  arribaPre: P({ inc: 0, gir: -30, ba: [-40, 40, 40, 20], bt: [-60, 40, 20, 20], pa: [46, 14, -18, 6], pt: [0, 20, -46, 10], car: 4 }),
  desp: P({ inc: -28, gir: 0, yaw: -74, cab: -30, ba: [120, 70, 150, 50], bt: [120, 70, 150, 50], pa: [26, 30, -14, 14], pt: [14, 30, -26, 14], fa: .6, ft: .6, pla: 0, hip: 1.1, da: 1, dt: 1, car: 2 }),
  definPre: P({ inc: 20, gir: -20, yaw: -50, cab: -6, lad: 8, ba: [40, 40, 120, -30], bt: [20, 50, 90, -10], pa: [44, 16, -20, 6], pt: [4, 22, -46, 10], da: 1, dt: 1, car: 4 }),
  agarra: P({ inc: 26, gir: 40, cab: -10, ba: [20, 40, 40, 20], bt: [92, -6, 90, -4], pa: [56, 14, -14, 6], pt: [-20, 18, -54, 8], da: 1, dt: .6, et: 1.5, car: 4 }),
  lanza: P({ inc: -20, gir: 40, cab: -24, ba: [-10, 40, 30, 20], bt: [170, 0, 176, 0], pa: [20, 14, -14, 6], pt: [-10, 18, -40, 8], da: 1, dt: 1, et: 1.3, car: 2 }),
  genki: P({ inc: -12, gir: 0, yaw: -56, cab: -24, ba: [172, 30, 178, 14], bt: [172, 30, 178, 14], pa: [26, 20, -12, 8], pt: [6, 20, -28, 8], da: 1, dt: 1, car: 4 }),
  genkiTira: P({ inc: 46, gir: 10, cab: -30, ba: [84, 10, 78, 6], bt: [88, 6, 80, 2], pa: [74, 14, -6, 6], pt: [-36, 14, -66, 8], ft: .6, da: 1, dt: 1, et: 1.2, ea: 1.2, car: 2, px: .2 }),
  victoria: P({ inc: -6, gir: 0, yaw: -74, cab: 6, lad: 10, ba: [20, 50, 60, 20], bt: [140, 50, 176, 20], pa: [20, 14, -4, 6], pt: [0, 18, -16, 8], da: 1, dt: 1, car: 0 }),
  entra: P({ inc: 10, yaw: -60, cab: 6, lad: -10, ba: [6, 20, 0, 6], bt: [4, 20, -4, 6], pa: [20, 12, -6, 4], pt: [-4, 14, -20, 8], da: .9, dt: .9, car: 0 })
});
export const POSES = { crupier, payaso };

/* Línea de tiempo de cada estado del motor: [[paso, pose], …] en pasos de 1/60.
   `f.t` viene del motor; `G` son los tiempos del golpe que está tirando. */
const golpe = (a, b, G, extra) => [[0, a], [G.ini - 2, a], [G.ini + 1, b], [G.ini + G.act + (extra || 4), b], [G.ini + G.act + G.rec, "quieto"]];
const GOLPES = { g1: ["g1a", "g1b"], g2: ["g2a", "g2b"], g3: ["g3a", "g3b"], g4: ["g4a", "g4b"], f: ["fa_", "fb"], fArr: ["ua", "ub"], fAba: ["ma", "mb"], barrida: ["ba_", "bb"] };
const buf = new Array(N).fill(0);
function enTiempo(T, t, L) {
  if (t <= L[0][0]) return copia(T[L[0][1]]);
  for (let i = 1; i < L.length; i++) if (t <= L[i][0]) { const a = L[i - 1], b = L[i], k = (t - a[0]) / Math.max(1, b[0] - a[0]); return cruza(T[a[1]], T[b[1]], k); }
  return copia(T[L[L.length - 1][1]]);
}
function copia(p) { for (let i = 0; i < N; i++) buf[i] = p[i]; buf.car = p.car; return buf; }
function cruza(a, b, k) { for (let i = 0; i < N; i++) buf[i] = a[i] + (b[i] - a[i]) * k; buf.car = k > .5 ? b.car : a.car; return buf; }

/* Devuelve la pose que corresponde y cuán rápido llegar a ella. */
export function poseDe(f, o, est, cfg, PODERES, reloj) {
  const T = POSES[f.id], t = f.t, suelo = f.y <= 0;
  let p, v = 26; const s = Math.sin(reloj * 3.1 + (f.id === "payaso" ? 1.4 : 0)) * .5 + .5;
  switch (f.e) {
    case "libre": {
      if (est.fase === "entrada" && est.tf < est.entrada - 50) { p = copia(T.entra); v = 9; break; }
      if (est.fase === "fin" || (est.fase === "ko" && est.tf > 70)) { p = copia(T.victoria); v = 7; break; }
      if (suelo) {
        if (Math.abs(f.vx) > .8) { const k = Math.sin(reloj * 11 * Math.sign(f.vx * f.mira)) * .5 + .5; p = cruza(T.camina1, T.camina2, k); v = 20; } else { p = cruza(T.quieto, T.quieto2, s); v = 15; }
      } else {
        const ad = f.vx * f.mira;
        if (ad > 3.2) p = copia(T.avanza); else if (ad < -3.2) p = copia(T.retro); else if (f.vy > 2) p = copia(T.sube); else if (f.vy < -5) p = copia(T.baja); else { p = copia(T.flota); p[0] += (s - .5) * 6; }
        v = 12;
      } break;
    }
    case "guardia": case "bloquea": p = copia(T.guardia); if (f.e === "bloquea") p[0] -= 10 * Math.max(0, 1 - t / 8); v = 34; break;
    case "carga": p = copia(T.carga); p[0] += Math.sin(reloj * 60) * 1.4; p[3] += Math.sin(reloj * 47) * 2; v = 16; break;
    case "tira": { const n = f.mano ? "A" : "T"; p = enTiempo(T, t, [[0, "tira" + n + "0"], [2, "tira" + n + "0"], [5, "tira" + n + "1"], [9, "tira" + n + "1"], [16, "quieto"]]); v = 46; break; }
    case "golpe": {
      if (f.ata === "roce") { p = copia(T.rodillazo); v = 50; break; }
      const g = GOLPES[f.ata], G = cfg.golpes[f.ata]; p = enTiempo(T, t, golpe(g[0], g[1], G, G.tipo === "lanza" ? 9 : 4)); v = 48; break;
    }
    case "embiste": if (t < 6) { p = copia(T.embistePre); v = 40; } else { p = copia(T.embiste); p[5] += Math.atan2(-f.vy, Math.abs(f.vx)) * 57.3; v = 40; } break;
    case "atras": p = copia(T.retro); v = 34; break;
    case "tele": p = copia(T.tele); v = 40; break;
    case "dolor": p = copia(f.ramo & 1 ? T.dolor1 : T.dolor2); { const k = Math.min(1, t / 22); cruzaCon(p, T.quieto, k * k * .7); } v = 44; break;
    case "vuela": {
      const a = f.vy < -9 ? T.cae : f.rebotes ? T.vuela2 : T.vuela; p = copia(a); v = 24;
      if (f.fuerte && f.y > .6) p[5] -= (t * 9) % 360; break;
    }
    case "caido": p = enTiempo(T, t, [[0, "caido"], [13, "caido"], [20, "levanta"], [26, "quieto"]]); v = 22; break;
    case "ko": p = copia(T.caido); v = 22; break;
    case "roto": p = copia(T.roto); p[2] += Math.sin(reloj * 6) * 12; p[3] += Math.cos(reloj * 6) * 10; v = 12; break;
    case "rayo": { const P_ = PODERES.rayo; p = t < P_.ini ? copia(T.rayoPre) : t < P_.ini + P_.act + 4 ? copia(T.rayo) : copia(T.quieto); if (t >= P_.ini && t < P_.ini + P_.act) { p[0] += Math.sin(reloj * 70) * 1.5; p[IX.ba0] += f.ang * 57; p[IX.ba2] += f.ang * 57; p[IX.bt0] += f.ang * 57; p[IX.bt2] += f.ang * 57; } v = t < P_.ini ? 14 : 44; break; }
    case "duelo": p = copia(T.rayo); p[0] += Math.sin(reloj * 70) * 2.4; p[IX.px] += Math.sin(reloj * 53) * .02; v = 34; break;
    case "abajo": p = copia(t < PODERES.abajo.ini - 2 ? T.abajoPre : t < PODERES.abajo.ini + PODERES.abajo.act + 6 ? T.abajo : T.quieto); v = t < PODERES.abajo.ini - 2 ? 16 : 40; break;
    case "arriba": {
      const P_ = PODERES.arriba;
      if (t < P_.ini) { p = copia(T.arribaPre); v = 30; } else if (t <= P_.ini + P_.act) {
        if (f.id === "crupier") { p = copia(T.giro); p[6] += ((t - P_.ini) * 34) % 360; p.brinca = 1; v = 60; } else { const k = Math.floor((t - P_.ini) / 3) % 2; p = copia(k ? T.g1b : T.fb); p[IX.ba0] += Math.sin(t * 2.3) * 18; p[IX.ba2] += Math.sin(t * 2.3) * 18; p[IX.bt0] += Math.cos(t * 1.9) * 18; p[IX.bt2] += Math.cos(t * 1.9) * 18; p[IX.ea] = k ? 1.6 : 1; p.car = 4; v = 60; }
      } else { p = copia(T.quieto); v = 20; } break;
    }
    case "desp": p = copia(t < PODERES.desp.ini - 4 ? T.despPre : T.desp); p[0] += Math.sin(reloj * 60) * 2; v = t < PODERES.desp.ini - 4 ? 9 : 40; break;
    case "defin": { const P_ = PODERES.defin; p = copia(t < P_.ini ? T.definPre : t < P_.ini + P_.act && !f.toco ? T.embiste : T.quieto); v = t < P_.ini ? 11 : 40; break; }
    case "rafaga": { const k = Math.floor(est.rafaga ? est.rafaga.t / 3 : t / 3) % 4, l = f.id === "payaso" ? k : (k + 2) % 4; p = copia([T.g1b, T.g2b, T.g3b, T.ub][l]); p[IX.pla] = 0; p[IX.hip] = .9; p[IX.ea] = Math.min(1.1, p[IX.ea]); p[IX.et] = Math.min(1.1, p[IX.et]); v = 60; break; }
    case "cine": p = cine(T, f, o, est, reloj); v = p.v || 20; break;
    default: p = copia(T.quieto);
  }
  if (est.fase === "ko" && f.e === "libre" && est.tf > 70) v = 7;
  return { p, v };
}
function cruzaCon(p, b, k) { for (let i = 0; i < N; i++) p[i] += (b[i] - p[i]) * k; }
function cine(T, f, o, est, reloj) {
  const C = est.cine; if (!C) return copia(T.quieto);
  const t = C.t, yo = est.f[C.q] === f; let p;
  if (!yo) { p = copia(t < 20 ? T.dolor2 : C.id === "payaso" && t < 40 ? T.dolor1 : t < 150 ? T.vuela : T.dolor1); p[IX.pla] = 0; p[IX.hip] = .9; if (t > 60 && t < 205) { p[5] = -20 + Math.sin(reloj * 2) * 10; } if (t > 212) p[5] -= (t * 14) % 360; p.v = 22; return p; }
  if (C.id === "crupier") { p = copia(t < 16 ? T.ua : t < 40 ? T.ub : t < 128 ? T.chasquido : t < 200 ? T.espalda : t < 214 ? T.espalda : T.victoria); if (t > 120 && t < 128) p[IX.bt2] += 20; p.v = t < 40 ? 44 : 12; if (t < 40) { p[IX.pla] = 1; } return p; }
  p = copia(t < 38 ? T.agarra : t < 62 ? T.lanza : t < 170 ? T.genki : t < 214 ? T.genkiTira : T.victoria); p.v = t < 62 || (t > 168 && t < 214) ? 34 : 9; if (t > 70 && t < 170) p[0] += Math.sin(reloj * 50) * 1.2; return p;
}
export { IX, N };
