/* Las proporciones de los jugadores: las de un deportista adulto, con la cara suavizada.

   PRO HERO se pensó como dibujo: cintura de avispa y hombros de superhéroe. Con
   luz real eso se ve falso, y la cabeza grande de película animada también. Aquí
   el cuerpo se acerca a medidas humanas (torso que se angosta poco, cadera y
   hombros naturales, piernas largas) y la cara a pocas formas redondas. Lo que
   cada uno eligió en su look sigue contando, pero en menor medida. */
const acerca = (x, b, n, k) => n + (x - b) * k;

export function cuerpoCine(b, fem) {
  if (fem) Object.assign(b, { sw: acerca(b.sw, .176, .17, .3), chest: acerca(b.chest, .136, .138, .3), waist: acerca(b.waist, .104, .118, .3), hip: acerca(b.hip, .168, .158, .3), bust: (b.bust ?? 1) * .6 });
  else Object.assign(b, { sw: acerca(b.sw, .214, .212, .22), chest: acerca(b.chest, .2, .182, .25), waist: acerca(b.waist, .14, .15, .35), hip: acerca(b.hip, .16, .156, .4), arm: acerca(b.arm ?? 1, 1, 1.04, .4) });
  b.neck = (b.neck ?? 0) - .022; return b;
}

export function caraCine(F, cuerpo) {
  const m = cuerpo === "m";
  F.eyeSize = acerca(F.eyeSize, 1.42, m ? 1.13 : 1.24, .4); F.eyeGap = acerca(F.eyeGap, .95, m ? 1.0 : .97, .5);
  F.faceW = acerca(F.faceW ?? 1, 1, m ? 1.04 : 1.03, .6); F.faceLong = acerca(F.faceLong ?? 1, 1, .9, .5);   // cara corta y redonda: larga parecía un cajón
  F.jaw = acerca(F.jaw, m ? 1 : .25, m ? .94 : .52, .8); F.mouthW *= m ? 1.18 : 1.1; F.chin = (F.chin ?? 1) * .75; F.cheek = (F.cheek ?? 0) * .6 + .45;
  return F;
}

const g = (x, y, mx, my, sx, sy) => Math.exp(-((x - mx) ** 2) / (2 * sx * sx) - ((y - my) ** 2) / (2 * sy * sy));
const su = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
/* el relieve del frente de la cara (metros que sale hacia adelante) */
export function frenteCine(X, Y, { F, fem, eyeX, eyeY, er, vm, tY, mw }) {
  const ax = Math.abs(X), nl = .52 + .22 * F.nose, nw = F.noseW * .92; let d = 0;   // nariz chica y redonda
  d -= .0075 * g(ax, Y, eyeX, eyeY, er * .95, er * .9);                                // cuenca
  d += .003 * F.browRidge * g(ax, Y, .034, eyeY + er * 1.25, .024, .008);               // arco de la ceja
  d += .0065 * (.5 + .5 * F.cheek) * g(ax, Y, .052, -.036, .022, .018);                 // mejillas
  const k = su((eyeY + .012 - Y) / (eyeY + .012 - tY)) * su((Y - tY + .016) / .012);    // el puente crece hacia la punta
  d += .012 * nl * k * Math.exp(-X * X / (2 * (.0062 + .003 * k * nw) ** 2));
  d += .0125 * nl * g(X, Y, 0, tY + .002, .0098 * nw, .0088);                           // la punta, una bolita
  d += .0055 * nl * g(ax, Y, .0125 * nw, tY - .002, .0058, .0055);                      // las aletas
  d += .0045 * g(X, Y, 0, vm + .002, mw * .95, .016);                                   // la zona de la boca sale un poco
  const c = su((mw - ax) / .008);
  d += c * F.lips * (.0024 * g(X, Y, 0, vm + .0045, mw * .75, .0034) + .004 * g(X, Y, 0, vm - .006, mw * .62, .0044));
  d -= .0022 * g(ax, Y, mw + .003, vm + .001, .0042, .005);                              // comisuras
  d -= .0022 * g(X, Y, 0, vm - .018, .016, .005);
  d += .0075 * F.chin * g(X, Y, 0, vm - .046, .018, .013);
  d -= .0035 * g(ax, Y, .047, vm - .004, .012, .014) * (fem ? .5 : 1);                   // bajo el pómulo
  return d;
}
