// Los movimientos de los rockeros: cada uno es una función que suma sobre la pose del cuadro (`p`, los canales de
// POSE0 en escena.js). No tocan huesos: el esqueleto, los pies plantados y las manos los resuelve `applyPose`.
//
// `c` trae: u (0 a 1, avance del movimiento), w (0 a 1, cuánto pesa: entra en `ent` segundos y sale en `sal`),
// s (segundos desde que empezó), gb (pulsos del cuerpo) y gbp (su fracción), dir (1 o -1), hacia (hacia el rival), t.
// Las manos libres se piden con ovS / ovF (0 a 1), manoS / manoF ([x, y, z] del torso: hombros en y = 0.5, x > 0 es
// la izquierda del rockero) y, si hace falta, codoS / codoF (hacia dónde apunta el codo) y oriS / oriF ([dedos, palma]:
// hacia dónde apuntan los dedos y hacia dónde mira la palma; sin eso la mano sigue al antebrazo).
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const paso = (a, b, x) => smooth(clamp((x - a) / (b - a), 0, 1));
/* sube de 0 a 1 entre a y b, se queda y baja entre c y d */
const meseta = (x, a, b, c, d) => paso(a, b, x) * (1 - paso(c, d, x));
const sube = (p, k, v) => { p[k] = Math.max(p[k], v); };
const PI = Math.PI;
/* cabeceo: baja de golpe y vuelve más lento */
const cabeceo = (x) => (x < 0.38 ? smooth(x / 0.38) : 1 - smooth((x - 0.38) / 0.62));
const ciclo = (x, n) => (((x % n) + n) % n) / n;
/* un salto: agacharse (0 a A), vuelo (A a B) y amortiguar. Devuelve cuánto va de cada cosa */
const A = 0.22, B = 0.82;
const salto = (u) => ({
  agacha: u < A ? smooth(u / A) : u < A + 0.12 ? 1 - smooth((u - A) / 0.12) : 0,
  aire: u > A && u < B ? ((v) => 4 * v * (1 - v))((u - A) / (B - A)) : 0,
  forma: meseta(u, A, A + 0.17, B - 0.2, B),   // la figura en el aire: llega rápido y se sostiene arriba
  cae: u >= B ? Math.sin(PI * (u - B) / (1 - B)) : 0,
});
const impulso = (p, j, alto) => {
  p.hipDrop += 0.17 * j.agacha + 0.17 * j.cae; p.lean += 0.16 * j.agacha + 0.13 * j.cae; p.headPitch += 0.14 * j.agacha + 0.14 * j.cae;
  p.gz -= 0.12 * j.agacha + 0.08 * j.cae; p.rootY += alto * j.aire; p.stance += 0.03 * j.cae; sube(p, 'mouth', j.aire); if (j.aire > 0) p.suelto = 1;
};
/* el mástil arriba sin taparse la cara: sube por el costado del hombro (con más `gz` cruzaba por delante) */
const mastil = (p, k) => { p.gz += 0.46 * k; p.gy += 0.26 * k; p.gpx += 0.07 * k; p.gpy += 0.05 * k; p.gpz += 0.02 * k; };
/* una mano libre: `lado` 'S' (la de la púa) o 'F' (la del mástil) */
const mano = (p, lado, w, pos, pose, codo = null, gira = 0, ori = null) => { const k = 'ov' + lado; if (w < 0.06) return; p[k] = Math.max(p[k], w); p['mano' + lado] = pos; p['hand' + lado] = pose; p['codo' + lado] = codo; p['gir' + lado] = gira; p['ori' + lado] = ori; };
const golpe = (c) => Math.exp(-c.gbp * 5);

export const MOVIMIENTOS = {
  /* ---------- tocando, con los pies en el suelo ---------- */
  headbang: { ent: 0.25, f(p, c) { const { w } = c, h = cabeceo(ciclo(c.gb, 2)); p.headPitch += w * (0.78 * h - 0.2); p.lean += w * 0.3 * h; p.hipDrop += w * 0.06 * h; p.gz -= 0.1 * h * w; p.stance += 0.06 * w; p.lid = lerp(p.lid, 0.8, w); } },
  /* el pelo en círculos: la cabeza gira con el pulso y la melena la sigue */
  melena: { ent: 0.35, sal: 0.4, f(p, c) { const { w } = c, a = c.gb * PI; p.lean += (0.26 + 0.12 * Math.cos(a)) * w; p.headPitch += (0.3 + 0.5 * Math.cos(a)) * w; p.headRoll += 0.55 * Math.sin(a) * w; p.torsoRoll += 0.12 * Math.sin(a) * w; p.hipX += 0.04 * Math.sin(a) * w; p.hipDrop += 0.07 * w; p.stance += 0.12 * w; p.lid = lerp(p.lid, 0.95, w); } },
  guitarRaise: { ent: 0.28, sal: 0.4, f(p, c) { const { w } = c; mastil(p, w * (1 + 0.12 * golpe(c))); p.lean -= 0.26 * w; p.headPitch -= 0.34 * w; p.headYaw -= 0.12 * w; p.hipZ += 0.05 * w; sube(p, 'mouth', 0.9 * w); p.brow += 0.25 * w; p.stance += 0.1 * w; p.lid = lerp(p.lid, 0.2, w); } },
  /* la espalda atrás: la cadera va al frente, las rodillas ceden y el mástil sube con el cuerpo */
  leanBack: { ent: 0.45, sal: 0.5, f(p, c) { const { w } = c; p.lean -= 0.5 * w; p.headPitch -= 0.34 * w; p.headRoll += 0.08 * Math.sin(c.gb * PI * 0.5) * w; p.hipDrop += 0.14 * w; p.stance += 0.13 * w; mastil(p, 0.35 * w); p.hipZ += 0.13 * w; sube(p, 'mouth', 0.55 * w); p.lid = lerp(p.lid, 0.9, w); p.brow += 0.3 * w; } },
  stomp: { ent: 0.25, f(p, c) { const { w } = c, k = Math.max(0, Math.sin(c.gb * PI * 2 - PI * 0.5) * 0.5 + 0.5), izq = Math.floor(c.gb) % 2 === 0, g = golpe(c); p.stance += 0.12 * w; p.hipDrop += (0.03 + 0.05 * g) * w; p.lean += 0.1 * g * w; p.headPitch += 0.2 * g * w;
    p[izq ? 'liftL' : 'liftR'] += k * 0.26 * w; p[izq ? 'fwdL' : 'fwdR'] += k * 0.16 * w; p.hipX += (izq ? -1 : 1) * 0.045 * k * w; p.bodyRoll += (izq ? 1 : -1) * 0.05 * k * w; } },
  /* el paso de dúo: de un pie al otro, con los mástiles marcando el pulso; si el bajista lo hace a la vez van iguales */
  vaiven: { ent: 0.35, sal: 0.35, f(p, c) { const { w } = c, a = c.gb * PI, s = Math.sin(a) * c.dir, pie = Math.max(0, Math.cos(a)), otro = Math.max(0, -Math.cos(a)), g = golpe(c);
    p.stance += 0.08 * w; p.hipX += 0.11 * s * w; p.bodyRoll += 0.07 * s * w; p.torsoRoll -= 0.16 * s * w; p.headRoll += 0.12 * s * w; p.hipDrop += (0.02 + 0.055 * g) * w; p.gz += (0.24 * s + 0.05) * w; p.gy -= 0.1 * s * w; p.headPitch += 0.2 * g * w; p.bodyYaw += 0.1 * s * w;
    p.liftL += 0.07 * pie * pie * w * (s < 0 ? 1 : 0.4); p.liftR += 0.07 * otro * otro * w * (s > 0 ? 1 : 0.4); sube(p, 'mouth', 0.2 * w); p.sneer += 0.3 * w; } },
  /* cómplices: se gira hacia el compañero (dir) y cabecean juntos */
  complice: { ent: 0.5, sal: 0.55, f(p, c) { const { w } = c, h = cabeceo(c.gbp); p.rootYaw += c.dir * 0.75 * w; p.headYaw += c.dir * 0.3 * w; p.lean += (0.12 + 0.12 * h) * w; p.headPitch += (0.34 * h - 0.08) * w; p.hipDrop += (0.05 + 0.05 * h) * w; p.stance += 0.07 * w; p.gz += (0.1 - 0.12 * h) * w; sube(p, 'mouth', 0.35 * w); p.brow += 0.3 * w; p.sneer += 0.4 * w; } },
  /* la metralleta: el mástil apunta al público y barre de lado a lado */
  metralleta: { ent: 0.3, sal: 0.35, f(p, c) { const { w } = c, b = Math.sin(c.u * PI * 2) * c.dir, r = Math.sin(c.t * 46) * 0.018; p.gz -= (0.34 - r) * w; p.gy -= (0.42 + 0.2 * b) * w; p.gpy += 0.05 * w; p.bodyYaw -= 0.42 * b * w; p.torsoYaw -= 0.2 * b * w; p.headYaw -= 0.1 * b * w; p.lean += (0.14 + r) * w; p.hipDrop += 0.12 * w; p.stance += 0.16 * w; p.fwdL += 0.12 * w; p.fwdR -= 0.06 * w; p.traste = lerp(p.traste ?? 12, 12, w); sube(p, 'mouth', 0.85 * w); p.brow += 0.6 * w; p.sneer += 0.6 * w; } },
  /* las dos manos en el mástil (tapping), mirando los dedos */
  tapeo: { ent: 0.3, sal: 0.35, f(p, c) { const { w } = c; p.tapeo = Math.max(p.tapeo, w); p.traste = 5 + 2.5 * Math.sin(c.gb * PI * 0.5); mastil(p, 0.3 * w); p.gz += 0.04 * Math.sin(c.gb * PI) * w; p.headPitch += (0.3 + 0.08 * golpe(c)) * w; p.headYaw += 0.24 * w; p.lean += 0.02 * w; p.hipZ += 0.04 * w; p.stance += 0.08 * w; p.lid = lerp(p.lid, 0.45, w); p.brow -= 0.2 * w; } },
  lookGuitar: { ent: 0.3, f(p, c) { const { w } = c; p.headPitch += 0.42 * w; p.headYaw += 0.35 * w; p.brow -= 0.4 * w; p.lid = lerp(p.lid, 0.3, w); p.lean += 0.05 * w; } },
  /* el molinete: el brazo de la púa, casi estirado, da una vuelta entera alrededor del hombro cada dos pulsos y al pasar
     por delante rasguea en el pulso. Baja más rápido de lo que sube. El codo apunta siempre hacia afuera, perpendicular a
     la vuelta: con el codo dentro del círculo se doblaba para el otro lado a mitad de camino */
  molinete: { ent: 0.22, f(p, c) { const { w } = c, x = ciclo(c.gb, 2), a = 2.35 + 2 * PI * x + 0.4 * Math.sin(2 * PI * x), k = Math.exp(-x * 7), roce = Math.max(0, Math.cos(2 * PI * x)) ** 6, atras = Math.max(0, -Math.sin(a)), d = [-0.22 - 0.5 * atras, Math.cos(a), Math.sin(a) * (1 - 0.3 * atras)], r = 0.625 / Math.hypot(...d);
    mano(p, 'S', w, [lerp(-0.18 + r * d[0], -0.13, roce), lerp(0.5 + r * d[1], 0.04, roce), lerp(r * d[2], 0.24, roce)], 'fist', [-1.8, 0.45, -0.1]);
    p.rapida = 1; p.lean += (0.16 * k - 0.1) * w; p.torsoYaw -= 0.24 * Math.sin(a) * w; p.torsoRoll += 0.07 * Math.cos(a) * w; p.hipDrop += (0.05 + 0.07 * k) * w; p.stance += 0.14 * w; p.headPitch += (0.22 * k - 0.12) * w; p.gz += 0.12 * w; sube(p, 'mouth', 0.65 * w); p.sneer += 0.4 * w; } },

  /* ---------- con las piernas ---------- */
  /* la patada alta: recoge la rodilla, estira la pierna al frente y la baja */
  legKick: { ent: 0.05, sal: 0.05, f(p, c) { const { u } = c, s = c.dir < 0 ? 'R' : 'L', rec = meseta(u, 0, 0.26, 0.74, 1), est = meseta(u, 0.24, 0.42, 0.56, 0.78), baja = 1 - paso(0.86, 1, u);
    p['lift' + s] += (0.3 * rec + 0.5 * est) * baja; p['fwd' + s] += (0.1 * rec + 0.44 * est) * baja; p['x' + s] += 0.48 * est; p['pit' + s] -= 0.75 * est; p.hipX += (s === 'L' ? -1 : 1) * 0.07 * rec; p.hipDrop += 0.05 * rec; p.lean -= 0.3 * est - 0.1 * rec * (1 - est); p.hipZ += 0.05 * est; p.headPitch += 0.12 * est; p.bodyYaw += (s === 'L' ? -1 : 1) * 0.1 * est; mastil(p, 0.3 * est); sube(p, 'mouth', 0.9 * est); p.brow += 0.4 * est; } },
  /* el paso del pato: agachado, salta en un pie con la otra pierna estirada adelante */
  pato: { ent: 0.35, sal: 0.4, f(p, c) { const { w } = c, h = Math.abs(Math.sin(c.gb * PI)), g = golpe(c); p.hipDrop += (0.22 + 0.05 * g) * w; p.lean += 0.26 * w; p.liftL += (0.2 + 0.08 * h) * w; p.fwdL += (0.5 + 0.05 * h) * w; p.pitL -= 0.55 * w; p.fwdR += 0.1 * w; p.hipX -= 0.05 * w; p.rootY += 0.07 * h * w; p.rootX += c.dir * 0.4 * Math.sin(PI * c.u); p.rootYaw += c.dir * 0.75 * w; p.headYaw -= c.dir * 0.35 * w; p.headPitch += (0.22 * g - 0.22) * w; p.gz += 0.1 * w; p.suelto = Math.max(p.suelto, w > 0.5 ? 1 : 0); sube(p, 'mouth', 0.5 * w); } },
  /* corre de lado y vuelve: mira hacia donde va, con las rodillas altas */
  corre: { ent: 0.2, sal: 0.25, f(p, c) { const { w, u } = c, a = c.gb * PI * 2, va = Math.cos(PI * u), am = c.amp ?? 0.55; const rum = c.dir * clamp(va * 4, -1, 1);
    p.rootX += c.dir * am * Math.sin(PI * u); p.rootYaw += rum * 0.95 * w; p.headYaw -= rum * 0.4 * w; p.liftL += (0.05 + 0.27 * Math.max(0, Math.sin(a))) * w; p.liftR += (0.05 + 0.27 * Math.max(0, -Math.sin(a))) * w; p.fwdL += (0.24 * Math.cos(a) + 0.04) * w; p.fwdR += (-0.24 * Math.cos(a) + 0.04) * w;
    p.rootY += 0.05 * Math.abs(Math.sin(a)) * w; p.lean += 0.16 * w; p.bodyYaw += 0.12 * Math.cos(a) * w; p.torsoYaw -= 0.16 * Math.cos(a) * w; p.gz += 0.06 * Math.sin(2 * a) * w; p.suelto = 1; sube(p, 'mouth', 0.55 * w); } },
  /* la vuelta entera, sobre los pies: los va cambiando para no arrastrarlos */
  spin: { ent: 0.05, sal: 0.05, f(p, c) { const { u } = c; const k = meseta(u, 0.05, 0.25, 0.75, 0.97); p.rootYaw += smooth(u) * PI * 2 * c.dir; p.pegado = 1; p.suelto = 1; const a = u * PI * 5; p.liftL += 0.07 * Math.max(0, Math.sin(a)) * k; p.liftR += 0.07 * Math.max(0, -Math.sin(a)) * k; p.stance -= 0.07 * k; p.hipDrop += 0.05 * k; p.headYaw += c.dir * 0.4 * Math.sin(u * PI * 2) * k; p.bodyRoll += c.dir * 0.05 * k; p.gy += 0.12 * c.dir * k; } },

  /* ---------- en el aire ---------- */
  jump: { ent: 0.02, sal: 0.02, f(p, c) { const j = salto(c.u); impulso(p, j, 0.5); p.liftL += 0.26 * j.forma; p.liftR += 0.34 * j.forma; p.fwdR -= 0.1 * j.forma; p.lean -= 0.1 * j.forma; p.headPitch -= 0.1 * j.forma; mastil(p, 0.5 * j.forma); } },
  /* las piernas abiertas en el aire */
  tijera: { ent: 0.02, sal: 0.02, f(p, c) { const j = salto(c.u), k = j.forma; impulso(p, j, 0.6); p.xL += 0.42 * k; p.xR += 0.42 * k; p.liftL += 0.4 * k; p.liftR += 0.4 * k; p.fwdL += 0.16 * k; p.fwdR += 0.16 * k; p.lean += 0.12 * k; p.headPitch -= 0.16 * k; p.gz -= 0.05 * k; p.brow += 0.4 * k; } },
  /* los talones atrás y el pecho afuera */
  talones: { ent: 0.02, sal: 0.02, f(p, c) { const j = salto(c.u), k = j.forma; impulso(p, j, 0.54); p.fwdL -= 0.46 * k; p.fwdR -= 0.42 * k; p.liftL += 0.42 * k; p.liftR += 0.36 * k; p.pitL += 0.5 * k; p.pitR += 0.5 * k; p.lean -= 0.24 * k; p.hipZ += 0.08 * k; p.headPitch -= 0.2 * k; mastil(p, 0.6 * k); p.lid = lerp(p.lid, 0.9, k); } },

  /* ---------- de rodillas ---------- */
  kneel: { ent: 0.4, sal: 0.45, f(p, c) { const { w } = c; p.kneel = Math.max(p.kneel, w); mastil(p, 0.55 * w); p.lean -= 0.24 * w; p.headPitch -= 0.3 * w; sube(p, 'mouth', 0.7 * w); p.lid = lerp(p.lid, 0.85, w); } },
  /* se desliza sobre las dos rodillas hacia el público, echado atrás (las chispas salen en battle.update) */
  deslizada: { ent: 0.35, sal: 0.5, f(p, c) { const { w, u } = c, av = paso(0, 0.42, u) * (1 - paso(0.76, 1, u)), f = 1 - paso(0.1, 0.5, u); p.rod = Math.max(p.rod, w); p.rootZ += 0.95 * av; p.lean -= (0.42 + 0.08 * f) * w; p.headPitch -= 0.3 * w; mastil(p, 0.7 * w); p.stance += 0.06 * w; sube(p, 'mouth', 0.8 * w); p.lid = lerp(p.lid, 0.9, w * 0.7); p.brow += 0.3 * w; p.bodyYaw += 0.12 * Math.sin(c.gb * PI * 0.5) * w * (1 - f); } },

  /* ---------- con el público ---------- */
  /* las palmas sobre la cabeza: se juntan justo en el pulso, se abren con los brazos y vuelven de golpe */
  palmas: { ent: 0.35, sal: 0.4, f(p, c) { const { w } = c, x = c.gbp, ab = x < 0.1 ? 0 : x < 0.55 ? smooth((x - 0.1) / 0.45) : 1 - paso(0.62, 1.04, x) ** 1.4, g = golpe(c), sx = 0.024 + 0.42 * ab, y = 1.02 - 0.05 * ab, z = 0.2 + 0.03 * ab;
    for (const [lado, s] of [['S', -1], ['F', 1]]) mano(p, lado, w, [s * sx, y, z], 'palma', [s * 1.5, 0.72, 0.35], 0, [[s * (0.45 * ab - 0.02), 1, 0.12 + (s < 0 ? 0.12 : 0)], [-s, 0, 0.55 * ab]]);
    p.rapida = 1; p.hipDrop += (0.015 + 0.055 * g) * w; p.lean -= (0.07 - 0.05 * g) * w; p.headPitch += (0.12 * g - 0.12) * w; p.headRoll += 0.07 * Math.sin(c.gb * PI * 0.5) * w; p.hipX += 0.035 * Math.sin(c.gb * PI * 0.5) * w; p.gz -= 0.16 * w; p.stance += 0.06 * w; sube(p, 'mouth', (0.3 + 0.35 * g) * w); p.brow += 0.2 * w; p.lookCam = Math.max(p.lookCam, w); } },
  /* el brazo en alto de un lado al otro, para que el público lo siga */
  oleada: { ent: 0.4, sal: 0.4, f(p, c) { const { w } = c, s = Math.sin(c.gb * PI * 0.5); mano(p, 'S', w, [-0.32 + 0.24 * s, 1.03 - 0.05 * s * s, 0.12], 'palma', [-1.4, 0.6, 0.3], 0, [[0.4 * s, 1, 0.1], [0, 0, 1]]); p.hipX -= 0.06 * s * w; p.torsoRoll -= 0.1 * s * w; p.headRoll -= 0.08 * s * w; p.stance += 0.05 * w; p.gz -= 0.06 * w; sube(p, 'mouth', 0.4 * w); p.brow += 0.15 * w; p.lookCam = Math.max(p.lookCam, w); } },
  /* los cachos arriba, marcando el pulso */
  cuernos: { ent: 0.3, sal: 0.35, f(p, c) { const { w } = c, g = golpe(c); mano(p, 'S', w, [-0.36, 0.94 + 0.12 * g, 0.24], 'horns', [-0.9, 0.3, 0.45], 0, [[-0.1, 1, 0.15 * g], [0.25, 0, 1]]); p.hipDrop += 0.05 * g * w; p.headPitch += (0.24 * g - 0.1) * w; p.lean += (0.08 * g - 0.04) * w; p.stance += 0.06 * w; sube(p, 'mouth', 0.75 * w); p.sneer += 0.5 * w; p.brow += 0.4 * w; p.lookCam = Math.max(p.lookCam, w); } },
  /* la mano en la oreja: «¡no los oigo!» */
  oreja: { ent: 0.35, sal: 0.4, f(p, c) { const { w } = c; mano(p, 'S', w, [-0.19, 0.66, 0.01], 'palma', [-1, 0.1, 0.25], 0, [[0.3, 1, -0.12], [0.45, 0, 1]]); p.lean += 0.16 * w; p.torsoYaw += 0.4 * w; p.headYaw += 0.3 * w; p.headRoll += 0.16 * w; p.hipX -= 0.05 * w; p.bodyRoll -= 0.05 * w; p.stance += 0.06 * w; p.gz -= 0.06 * w; p.brow -= 0.35 * w; sube(p, 'mouth', 0.15 * w); p.lookCam = Math.max(p.lookCam, w); } },
  /* apunta al público y barre con el dedo */
  senala: { ent: 0.3, sal: 0.35, f(p, c) { const { w } = c, b = Math.sin((c.u - 0.5) * PI * 1.2) * c.dir; mano(p, 'S', w, [-0.18 + 0.3 * b, 0.52, 0.58], 'point', [-0.9, 0.1, 0], 0, [[0.55 * b, 0.06, 1], [0.4, -1, 0]]); p.torsoYaw += 0.26 * b * w; p.headYaw += 0.2 * b * w; p.lean += 0.08 * w; p.stance += 0.08 * w; p.gz -= 0.04 * w; sube(p, 'mouth', 0.55 * w); p.brow += 0.35 * w; } },

  /* ---------- la batalla ---------- */
  taunt: { ent: 0.55, sal: 0.55, f(p, c) { const { w, hacia } = c, g = golpe(c); p.rootYaw += hacia * 0.8 * w; p.rootX += hacia * 0.32 * w; p.lean += (0.16 + 0.08 * g) * w; p.headPitch += (0.16 * g - 0.1) * w; p.hipDrop += (0.04 + 0.04 * g) * w; p.gz += 0.12 * w; p.gy -= 0.12 * w; p.stance += 0.06 * w; sube(p, 'mouth', (0.4 + 0.5 * g) * w); p.brow += 0.5 * w; p.lid = lerp(p.lid, 0.45, w); p.sneer += w; p.lookOpp = w; } },
  point: { ent: 0.28, sal: 0.32, f(p, c) { const { w, hacia } = c; mano(p, 'F', w, hacia > 0 ? [0.8, 0.62, 0.62] : [0.1, 0.62, 0.95], 'point', [0.9, -0.2, 0], 0, [hacia > 0 ? [0.75, 0.1, 0.55] : [-0.1, 0.1, 1], [-0.3, -1, 0]]); p.lookOpp = w; sube(p, 'mouth', 0.6 * w); p.brow += 0.4 * w; p.rootYaw += hacia * 0.4 * w; p.lean += 0.08 * w; p.headPitch -= 0.05 * w; } },
  /* «ven»: llama al rival con la mano */
  ven: { ent: 0.35, sal: 0.35, f(p, c) { const { w, hacia } = c, k = 0.5 + 0.5 * Math.sin(c.gb * PI * 2); mano(p, 'S', w, [-0.2 + 0.08 * hacia, 0.42 + 0.06 * k, 0.52 - 0.13 * k], k > 0.55 ? 'medio' : 'palma', [-0.8, -0.4, 0], 0, [[0.15 * hacia, 0.25 + 1.1 * k, 1 - 0.5 * k], [0, 1, -0.3 - 0.9 * k]]); p.rapida = 1; p.rootYaw += hacia * 0.7 * w; p.lean -= 0.08 * w; p.headPitch -= 0.14 * w; p.headRoll += 0.1 * hacia * w; p.stance += 0.08 * w; p.sneer += w; p.brow += 0.3 * w; sube(p, 'mouth', 0.25 * w); p.lookOpp = w; } },
  charge: { ent: 0.25, sal: 0.3, f(p, c) { const { w } = c; mastil(p, w); p.lean -= 0.22 * w; p.headPitch -= 0.2 * w; p.hipDrop += 0.06 * w; p.stance += 0.12 * w; sube(p, 'mouth', w); p.brow += 0.6 * w; p.lid = lerp(p.lid, 0.35, w); p.lookOpp = w; p.rootYaw += c.hacia * 0.35 * w; } },
  /* le llega el golpe: sale despedido hacia atrás, con un brazo al aire, y recupera el equilibrio */
  stagger: { ent: 0.1, f(p, c) { const { w, u } = c, k = Math.pow(1 - u, 1.4) * w, ida = smooth(Math.min(1, u * 2.4)) * (1 - 0.7 * paso(0.6, 1, u)); p.lean -= 0.55 * k; p.headPitch -= 0.35 * k; p.rootX -= c.hacia * 0.3 * ida; p.rootZ -= 0.16 * ida; p.hipDrop += 0.1 * k; p.bodyRoll += 0.12 * Math.sin(u * 9) * k; mano(p, 'S', meseta(u, 0, 0.12, 0.4, 0.7), [-0.62, 0.62 + 0.12 * Math.sin(u * 14), 0.05], 'palma', [-0.8, 0.1, -0.5]); sube(p, 'mouth', w); p.brow = lerp(p.brow, -0.7, w); p.lid = lerp(p.lid, -0.25, w); p.shake += k * 0.5; p.stance += 0.12 * w; } },
  shock: { ent: 0.08, f(p, c) { const { w } = c; p.shake += w; sube(p, 'mouth', w); p.brow = lerp(p.brow, -0.8, w); p.lid = lerp(p.lid, -0.3, w); p.lean -= 0.2 * w; p.headPitch -= 0.1 * w; p.stance += 0.14 * w; p.liftL += 0.04 * w * Math.max(0, Math.sin(c.t * 40)); p.liftR += 0.04 * w * Math.max(0, -Math.sin(c.t * 40)); mano(p, 'S', w * paso(0, 0.15, c.u), [-0.52, 0.66, 0.16], 'palma', [-0.9, 0, 0]); } },
  repair: { ent: 0.3, f(p, c) { const { w } = c; p.headPitch += 0.5 * w; p.headYaw += 0.3 * w; p.brow = lerp(p.brow, -0.6, w); p.mouth = lerp(p.mouth, 0.25, w); p.lean += 0.15 * w; p.golpetea = w; } },
  dizzy: { ent: 0.3, sal: 0.45, f(p, c) { const { w, t } = c; p.headRoll += Math.sin(t * 4.2) * 0.32 * w; p.headPitch += (0.12 + 0.14 * Math.cos(t * 4.2)) * w; p.bodyRoll += Math.sin(t * 4.2 + 1) * 0.12 * w; p.hipX += Math.sin(t * 4.2 + 1) * 0.08 * w; p.rootX += Math.sin(t * 2.1) * 0.14 * w; p.hipDrop += 0.06 * w; p.lid = lerp(p.lid, 0.7, w); sube(p, 'mouth', 0.35 * w); p.brow -= 0.4 * w; } },
  struggle: { ent: 0.4, sal: 0.4, f(p, c) { const { w } = c; p.lean += 0.16 * w; p.headPitch += (0.2 + 0.06 * Math.sin(c.t * 3)) * w; p.headYaw += 0.2 * w; p.hipDrop += 0.05 * w; p.bodyRoll += 0.04 * Math.sin(c.t * 2.2) * w; p.brow -= 0.5 * w; } },

  /* ---------- el final ---------- */
  /* ganar: salta con el puño arriba, aplaude con el público y se despide con una reverencia (y vuelta a empezar) */
  victory: { ent: 0.3, f(p, c) { const { w } = c, s = c.s % 13, k1 = 1 - paso(4.6, 5.1, s) + paso(12.5, 13, s), k2 = meseta(s, 4.7, 5.2, 9.2, 9.7), k3 = meseta(s, 9.5, 10.1, 12, 12.6);
    { const k = k1 * w, j = Math.abs(Math.sin(c.gb * PI)); p.rootY += j * 0.24 * k; if (k > 0.3) p.suelto = 1; p.liftL += j * 0.12 * k; p.liftR += j * 0.16 * k; p.hipDrop += 0.09 * (1 - j) * k; mastil(p, 0.8 * k); p.lean -= 0.16 * k; p.headPitch -= 0.2 * k; if (k > 0.5 || k2 + k3 < 0.02) mano(p, 'S', k, [-0.34, 0.99 + 0.08 * golpe(c), 0.22], 'fist', null); sube(p, 'mouth', k); }
    if (k2 > 0.01) MOVIMIENTOS.palmas.f(p, { ...c, w: k2 * w });
    if (k3 > 0.01) MOVIMIENTOS.reverencia.f(p, { ...c, w: k3 * w });
    p.brow += 0.4 * w; p.lid = lerp(p.lid, 0.15, w * (1 - k3)); p.lookCam = w; } },
  reverencia: { ent: 0.6, sal: 0.6, f(p, c) { const { w } = c; p.pelvis += 0.5 * w; p.lean += 0.42 * w; p.headPitch += 0.34 * w; p.hipZ -= 0.12 * w; p.stance -= 0.05 * w; mano(p, 'S', w, [-0.62, 0.5, -0.02], 'palma', [-0.7, 0.2, -0.6]); p.lid = lerp(p.lid, 0.95, w); p.mouth = lerp(p.mouth, 0.1, w); } },
  /* perder: cae de rodillas, se sienta en los talones y se tapa la cara, negando con la cabeza */
  defeat: { ent: 0.45, f(p, c) { const { w, s } = c, k = paso(0.5, 1.4, s) * w, g = paso(1.2, 2, s) * w; p.rod = Math.max(p.rod, w); p.sienta = k; p.headPitch += 0.42 * w; p.headYaw += 0.2 * Math.sin(s * 2.4) * g; p.lean += 0.3 * w; p.gz -= 0.36 * w; p.gpy += 0.03 * w; p.gpz += 0.05 * w; p.mouth = lerp(p.mouth, 0.05, w); p.brow = lerp(p.brow, -0.7, w); p.lid = lerp(p.lid, 0.8, w); mano(p, 'S', g, [-0.05, 0.67, 0.24], 'palma', [-0.6, -0.4, 0.5], 0, [[0.35, 1, -0.05], [0.1, 0, -1]]); } },
};

/* la cara de cada movimiento: cuánto suma a `alegre`, `redonda`, `sneer`, `guino` (número, o función del avance y del
   pulso). La sonrisa de base se apaga con `base: 0` (gestos serios) */
const CARAS = {
  headbang: { sneer: 0.5 }, melena: { alegre: 0.3 }, guitarRaise: { alegre: 0.75 }, leanBack: { alegre: 0.35 }, vaiven: { alegre: 0.6 }, complice: { alegre: 0.85, guino: u => meseta(u, 0.44, 0.48, 0.54, 0.6) },
  metralleta: { sneer: 0.5, base: 0 }, tapeo: { redonda: 0.4, base: 0.3 }, lookGuitar: { base: 0.2 }, molinete: { alegre: 0.7 }, stomp: { sneer: 0.4 },
  legKick: { alegre: 0.6 }, pato: { alegre: 0.7 }, corre: { alegre: 0.9 }, spin: { alegre: 0.7 }, jump: { alegre: 0.9 }, tijera: { alegre: 1 }, talones: { alegre: 0.9 }, deslizada: { alegre: 0.6 },
  palmas: { alegre: 1 }, oleada: { alegre: 0.9 }, cuernos: { sneer: 0.6, alegre: 0.35 }, oreja: { alegre: 0.6, redonda: 0 }, senala: { alegre: 0.6, guino: u => meseta(u, 0.6, 0.65, 0.72, 0.78) },
  taunt: { sneer: 0.6, alegre: 0.2, base: 0 }, point: { alegre: 0.3, sneer: 0.4 }, ven: { alegre: 0.5, guino: u => meseta(u, 0.5, 0.55, 0.64, 0.7) }, charge: { sneer: 0.5, base: 0 },
  stagger: { redonda: 0.7, alegre: -0.5, base: 0 }, shock: { redonda: 0.5, alegre: -0.4, base: 0 }, repair: { alegre: -0.4, base: 0 }, dizzy: { alegre: -0.2, redonda: 0.4, base: 0 }, struggle: { alegre: -0.7, base: 0 },
  victory: { alegre: 1 }, reverencia: { alegre: 0.8 }, defeat: { alegre: -1, base: 0 },
};
const pon = (p, k, v, w) => { p[k] = v < 0 ? Math.min(p[k], v * w) : Math.max(p[k], v * w); };
/* aplica los que están corriendo. `m` = {type, t0, dur, dir, amp…} en segundos de la canción (`mt`);
   base.ritmo = cuántos de esos pasan por segundo real (las entradas y salidas duran lo mismo a cualquier tempo) */
export function aplica(p, moves, mt, base) {
  const R = clamp(base.ritmo || 1, 0.5, 4);
  for (const m of moves) {
    const M = MOVIMIENTOS[m.type]; if (!M || mt < m.t0) continue;
    const s = mt - m.t0, u = clamp(s / m.dur, 0, 1), ent = Math.min((M.ent ?? 0.2) * R, m.dur * 0.4), sal = Math.min((M.sal ?? 0.3) * R, m.dur * 0.4);
    const w = Math.min(smooth(clamp(s / ent, 0, 1)), smooth(clamp((m.dur - s) / sal, 0, 1)), m.corta === undefined ? 1 : smooth(clamp(1 - (mt - m.corta) / (0.35 * R), 0, 1)));   // `corta`: lo interrumpieron
    if (w <= 0) continue;
    const Q = CARAS[m.type]; if (Q) { if (Q.base !== undefined) for (const k of ['alegre', 'redonda']) p[k] *= lerp(1, Q.base, w); for (const k of ['alegre', 'redonda', 'sneer', 'guino']) if (Q[k] !== undefined) pon(p, k, typeof Q[k] === 'function' ? Q[k](u) : Q[k], w); if (Q.alegre > 0.4) p.redonda *= 1 - w; }
    M.f(p, { ...base, u, w, s: s / R, dir: m.dir || 1, amp: m.amp });
  }
}

/* ---------- el cantante ----------
   Una mano va siempre en el micrófono; la otra hace un gesto distinto cada ocho pulsos. Devuelve {pos, pose, ori} de esa
   mano (espacio del torso) y suma sobre la pose. `canta`: hay voz ahora; `I`: cuánta fuerza tiene el tramo */
const GESTOS = {
  cuernos: (k) => ({ pos: [0.5, 1.02 + 0.08 * k.g, 0.4], pose: 'horns', ori: [[0.1, 1, 0.1], [-0.25, 0, 1]] }),
  punio: (k) => ({ pos: [0.36, 0.56 + 0.22 * k.g, 0.42], pose: 'fist' }),
  abre: (k) => ({ pos: [0.66, 0.46 + 0.05 * k.s, 0.3], pose: 'palma', ori: [[0.8, 0.1, 0.6], [0, 1, 0.35]] }),
  senala: (k) => ({ pos: [0.38 + 0.32 * k.s, 0.56, 0.6], pose: 'point', ori: [[0.5 * k.s, 0.06, 1], [-0.4, -1, 0]] }),
  oleada: (k) => ({ pos: [0.32 + 0.26 * k.s, 1.0 - 0.06 * k.s * k.s, 0.2], pose: 'palma', ori: [[0.4 * k.s, 1, 0.1], [0, 0, 1]] }),
  corazon: (k) => ({ pos: [0.07, 0.3 + 0.015 * k.s, 0.24], pose: 'palma', ori: [[-1, 0.25, 0.1], [0, 0, -1]] }),
  arriba: (k) => ({ pos: [0.5, 0.36 + 0.5 * Math.abs(k.s), 0.42], pose: 'palma', ori: [[0.35, 0.35, 1], [0, 1, -0.3]] }),
  oreja: () => ({ pos: [0.2, 0.72, 0.08], pose: 'palma', ori: [[-0.3, 1, -0.12], [-0.45, 0, 1]] }),
};
const azar = (x) => { const v = Math.sin(x * 12.9898) * 43758.5453; return v - Math.floor(v); };
export function gestoCantante(p, { gb, gbp, canta, I, final }) {
  const n = Math.floor(gb / 8), s = Math.sin(gb * PI * 0.5), g = Math.exp(-gbp * 5);
  const L = final ? ['cuernos', 'oleada', 'arriba'] : !canta ? ['oreja', 'arriba', 'punio', 'oleada'] : I > 0.85 ? ['cuernos', 'punio', 'senala', 'arriba', 'oleada'] : ['abre', 'corazon', 'senala', 'punio'];
  let i = 0; for (let j = Math.max(0, n - 256); j <= n; j++) i = (i + 1 + Math.floor(azar(j) * (L.length - 1))) % L.length;   // cada paso avanza al menos uno: nunca el mismo dos veces seguidas
  const q = L[i];
  if (q === 'oreja') { p.headRoll -= 0.16; p.headYaw += 0.25; p.lean += 0.06; }
  if (q === 'senala') { p.torsoYaw += 0.14 * s; p.headYaw += 0.12 * s; }
  if (q === 'corazon') { p.lid = Math.max(p.lid, 0.9); p.headPitch -= 0.06; }
  if (q === 'arriba') { p.hipDrop += 0.05 * (1 - Math.abs(s)); p.brow += 0.3; }
  if (q === 'oleada') { p.hipX += 0.05 * s; p.torsoRoll += 0.05 * s; }
  return { nombre: q, ...GESTOS[q]({ s, g }) };
}
export const GESTOS_CANTANTE = Object.keys(GESTOS);
