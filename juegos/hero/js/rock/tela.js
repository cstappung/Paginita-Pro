// La ropa de los rockeros, la parte de tela: pliegues donde el cuerpo se dobla, costuras, bolsillos, cierres y
// ribetes. Todo se dibuja en el shader sobre la misma cáscara del cuerpo, con la posición en reposo (`vPr`, metros,
// y = 0 en la cintura del torso), así que no cuesta triángulos y se dobla con la prenda.
//
// Un solo programa para todas las prendas: el tipo va en un uniform (`uTela.x`). `alto` es el relieve en metros; de
// ahí salen la inclinación de la normal (los pliegues se ven con la luz) y una sombra suave en el fondo del pliegue.

export const TELA = { algodon: 1, jean: 2, cuero: 3, cueroPant: 4, sastre: 5, elastica: 6, tartan: 7, media: 8, falda: 9, corset: 10, short: 11, peto: 12, mangaLarga: 13, solapa: 14 };
/* [pliegues en metros, brillo de la tela] */
const CUANTO = { solapa: [0, 0.35], algodon: [0.0026, 0.1], mangaLarga: [0.0026, 0.1], jean: [0.0021, 0.12], cuero: [0.0017, 0.95], cueroPant: [0.0015, 0.9], sastre: [0.0013, 0.16], elastica: [0.0007, 0.3], tartan: [0.0019, 0.08], media: [0, 0.22], falda: [0, 0.1], corset: [0, 0.4], short: [0.001, 0.12], peto: [0.0005, 0.12] };

const VERT = `attribute vec2 parte;
varying vec3 vPr; varying vec2 vPu; varying float vPp, vPc;
`;
const FRAG = /* glsl */`
varying vec3 vPr; varying vec2 vPu; varying float vPp, vPc;
uniform vec4 uTela; uniform vec3 uTelaC2;
float tgs(float x, float m, float s) { x = (x - m) / s; return exp(-0.5 * x * x); }
float th1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float tnz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(th1(i), th1(i + vec2(1.0, 0.0)), f.x), mix(th1(i + vec2(0.0, 1.0)), th1(i + vec2(1.0, 1.0)), f.x), f.y); }
/* un pliegue: lomo ancho y valle angosto */
float tpl(float x) { float q = abs(fract(x) - 0.5) * 2.0; return q * q * (3.0 - 2.0 * q); }
/* línea de ancho w en metros que no parpadea de lejos (se ensancha al pixel y se aclara) */
float tln(float d, float w) { float f = max(fwidth(d), 1e-5), a = max(w, f * 0.75); return (1.0 - smoothstep(a * 0.6, a + f * 0.5, abs(d))) * min(1.0, w / a); }
float tpun(float d, float t) { float f = fwidth(t) * 150.0; return tln(d, 0.0011) * mix(step(0.32, fract(t * 150.0)), 0.68, smoothstep(0.25, 0.8, f)); }
float pliegues(float p, float s, float a, vec3 r) {
  float h = 0.0;
  if (p < 0.5) {   // torso: cruzados en la cintura, de la axila al pecho y sobre la cadera
    float n = tnz(vec2(r.x * 13.0 + r.z * 9.0 + 5.0, r.y * 9.0 + 3.0)) * 1.3;
    h += tpl(r.y * 15.0 + r.x * 3.2 * clamp(r.z * 25.0, -1.0, 1.0) + n) * tgs(r.y, 0.13, 0.06) * (0.45 + 0.55 * abs(sin(a)));
    h += tpl(r.y * 11.0 - abs(r.x) * 17.0 + n) * tgs(r.y, 0.43, 0.06) * smoothstep(0.07, 0.15, abs(r.x)) * 0.9;
    h += tpl(r.y * 9.0 + n * 1.2 + abs(r.x) * 6.0) * tgs(r.y, 0.27, 0.05) * 0.35;
  } else if (p < 2.5) {   // manga: hombro, codo y el puño amontonado
    float n = tnz(vec2(cos(a) * 1.5 + sin(a) * 1.1 + p * 7.0, s * 11.0 + 20.0)) * 1.4, ad = 0.55 + 0.45 * cos(a);
    h += tpl(s * 21.0 + sin(a) * 0.45 + n) * tgs(s, -0.325, 0.055) * (0.45 + 0.75 * ad);
    h += tpl(s * 13.0 + cos(a - 0.6) * 0.8 + n) * tgs(s, -0.07, 0.06) * 0.7;
    h += tpl(s * 25.0 + sin(a + 1.0) * 0.35 + n) * tgs(s, -0.53, 0.045) * 0.8;
    h += tpl(s * 9.0 + sin(a) * 0.9 + n * 1.3) * tgs(s, -0.2, 0.06) * 0.4;
  } else if (p < 4.5) {   // pierna: desde la entrepierna, rodilla y tobillo
    float ld = p < 3.5 ? 1.0 : -1.0, n = tnz(vec2(cos(a) * 1.4 + sin(a) * 1.2 + p * 5.0, s * 9.0 + 20.0)) * 1.4;
    h += tpl(s * 12.0 - a * ld * 0.55 + n * 0.7) * tgs(s, -0.1, 0.05) * smoothstep(-0.3, 0.5, cos(a)) * 0.8;
    h += tpl(s * 13.0 + a * ld * 0.4 + n) * tgs(s, -0.17, 0.045) * smoothstep(-0.2, 0.6, -cos(a)) * 0.75;
    h += tpl(s * 17.0 + sin(a) * 0.5 + n) * tgs(s, -0.51, 0.055) * (0.55 + 0.6 * max(0.0, -cos(a)));
    h += tpl(s * 8.0 + sin(a) * 0.7 + n * 1.2) * tgs(s, -0.33, 0.07) * 0.3;
    h += tpl(s * 19.0 + sin(a * 1.0 + 0.8) * 0.4 + n) * smoothstep(-0.74, -0.9, s) * 0.85;
  }
  return h;
}
float tAlto, tSomb;
void tela(inout vec3 c, float clp) {
  float p = vPp, tipo = uTela.x; vec3 r = vPr; float s = p < 0.5 ? r.y : vPu.y, a = (vPu.x * 2.0 - 1.0) * 3.14159265, h = 0.0, lum = dot(c, vec3(0.3, 0.6, 0.1));
  float det = 1.0 - smoothstep(0.004, 0.014, fwidth(r.y) + fwidth(r.x));   // de lejos, solo lo grande
  if (uTela.y > 0.0 && tipo != 9.0) h += (pliegues(p, s, a, r) - 0.45) * uTela.y * step(p, 4.5);
  vec3 osc = c * 0.42, cla = c * 1.35 + 0.03; float ln = 0.0, pu = 0.0;
  bool pier = p > 2.5 && p < 4.5, man = p > 0.5 && p < 2.5, tor = p < 0.5, bajo = tor || pier;
  float ld = pier ? (p < 3.5 ? 1.0 : -1.0) : sign(r.x), ax = abs(r.x), af = pier ? a * ld : a * sign(r.x);
  if (tipo == 2.0 || tipo == 11.0) {   // jean: gastado adelante, costuras con hilo, bolsillos, bragueta y pretina
    vec3 hilo = mix(vec3(0.8, 0.42, 0.12), c * 2.2, 0.15);
    float am = atan(ax - 0.092, r.z), sm = r.y + 0.08;   // ángulo y altura vistos desde el muslo: iguales en la cadera y en la pierna
    float gas = tgs(sm, -0.26, 0.13) * smoothstep(0.1, 0.95, cos(am)) + 0.75 * tgs(sm, -0.5, 0.045) * smoothstep(0.2, 1.0, cos(am)) + 0.4 * tgs(sm, -0.22, 0.11) * smoothstep(0.3, 1.0, -cos(am));
    float tr = tnz(vec2(r.x * 60.0, r.y * 420.0)) * 0.5 + tnz(vec2(r.x * 420.0, r.y * 60.0)) * 0.5;
    c = mix(c, c * 1.75 + 0.05, clamp(gas * (0.35 + 0.5 * tr), 0.0, 0.7)); c *= 0.92 + 0.16 * tr * det;
    if (pier) { float cs = (abs(a) - 1.5708) * 0.08; ln = max(ln, tln(cs, 0.0014)); if (af > 0.0) pu = max(pu, max(tpun(cs - 0.006, s), tpun(cs + 0.004, s)));
      float rd = tipo == 11.0 ? s + 0.088 : s + 0.925; pu = max(pu, tpun(rd, a * 0.07)); h += 0.0012 * tgs(cs, 0.0, 0.004); if (tipo == 11.0) c = mix(c, c * 1.6 + 0.08, smoothstep(0.004, -0.008, s + 0.09)); }
    if (bajo) {
      float zf = smoothstep(-0.01, 0.02, r.z), zb = 1.0 - zf, y = r.y;
      pu = max(pu, tpun(y - 0.034, r.x) * step(0.0, float(tor)));
      // bolsillo de adelante: un arco de la pretina al costado
      vec2 q = vec2(ax - 0.158, y - 0.04); float bo = length(q * vec2(1.0, 0.86)) - 0.082; float mk = zf * step(y, 0.036) * step(ax, 0.17) * step(-0.052, y);
      pu = max(pu, max(tpun(bo, q.y), tpun(bo - 0.006, q.y)) * mk); ln = max(ln, tln(bo + 0.004, 0.0016) * mk); h -= 0.002 * smoothstep(0.003, -0.003, bo + 0.004) * mk;
      // bragueta
      float jx = r.x - 0.03 + 0.032 * smoothstep(-0.05, -0.085, y); pu = max(pu, tpun(jx, y) * zf * step(-0.088, y) * step(y, 0.034)); ln = max(ln, tln(r.x, 0.0014) * zf * step(-0.13, y) * step(y, 0.034));
      // bolsillos de atrás y canesú
      float py = y + 0.052, px = ax - 0.078, bd = max(abs(px) - 0.043, max(py - 0.046, -py - 0.036 - 0.016 * (1.0 - abs(px) / 0.043))); float mb = zb * step(-0.13, y);
      pu = max(pu, max(tpun(bd, px + py), tpun(bd + 0.005, px + py)) * mb); ln = max(ln, tln(bd - 0.003, 0.0014) * mb); h += 0.0015 * smoothstep(0.002, -0.002, bd) * mb;
      pu = max(pu, tpun(py + 0.012 - 0.013 * cos(px * 73.0) + 0.006, px) * step(bd, -0.004) * mb);
      float yk = y - 0.018 + ax * 0.12; pu = max(pu, tpun(yk, r.x) * zb); ln = max(ln, tln(r.x, 0.0014) * zb * step(-0.12, y) * step(y, 0.034));
    }
    c = mix(c, hilo, pu * 0.8 * det);
  } else if (tipo == 14.0) {   // solapa: solo el pespunte del borde
    ln = max(ln, tln(clp - 0.0065, 0.0012)); c *= 0.92 + 0.16 * tnz(vPr.xy * 260.0 + vPr.zz * 190.0) * det;
  } else if (tipo == 1.0 || tipo > 11.5) {   // polera o musculosa: ribete en los bordes y dobladillos
    float bor = clp < 9.0 ? clp : 1.0;
    if (clp < 0.02) { float rb = smoothstep(0.0125, 0.0105, bor); h += 0.0014 * rb; ln = max(ln, tln(bor - 0.0125, 0.0013)); c = mix(c, c * 0.8, rb * 0.6); }
    if (clp > 0.02) {
      float cu = r.y - 0.572 + 0.0; if (tor) { if (clp < 9.0) pu = max(pu, tpun(clp - 0.0195, a * 0.09)); pu = max(pu, tpun(r.y + 0.052, a * 0.13)); }
      if (man) { float so = tipo == 1.0 ? s + 0.143 : s + 0.578; pu = max(pu, max(tpun(so, a * 0.05), tpun(so + 0.004, a * 0.05))); ln = max(ln, tln(so - 0.004, 0.001)); }
    }
    if (tor && tipo != 12.0) { ln = max(ln, tln((abs(a) - 1.5708) * 0.13, 0.0012) * 0.7 * step(r.y, 0.42)); }
    if (man) ln = max(ln, tln(s - 0.012 + 0.03 * cos(a * 1.0) * 0.0, 0.0012) * 0.6);
    c = mix(c, osc, pu * 0.55 * det);
  } else if (tipo == 3.0) {   // chaqueta de cuero: canesú, costuras, cierres de metal en los bolsillos y el puño
    float zf = step(0.0, r.z), gr = tnz(vPr.xy * 260.0 + vPr.zz * 190.0); c *= 0.9 + 0.2 * gr * det; h += 0.00009 * gr * det;
    if (tor) {
      float yk = r.y - 0.44 - 0.03 * smoothstep(0.05, 0.16, ax); ln = max(ln, tln(yk, 0.0015)); pu = max(pu, tpun(yk - 0.005, r.x)); h += 0.0012 * smoothstep(-0.002, 0.002, yk);
      float pr = ax - 0.1 - 0.05 * (r.y - 0.1); ln = max(ln, tln(pr, 0.0014) * step(yk, 0.0)); pu = max(pu, tpun(pr - 0.004, r.y) * step(yk, 0.0));
      ln = max(ln, tln(r.y - 0.02, 0.0015));
      // cierre del bolsillo, en diagonal
      vec2 q = vec2(ax - 0.12, r.y - 0.14), d = normalize(vec2(0.42, 1.0)); float u = dot(q, d), v = dot(q, vec2(d.y, -d.x)), z = step(abs(u), 0.052) * zf;
      float din = smoothstep(0.0042, 0.0034, abs(v)) * z; c = mix(c, vec3(0.012), smoothstep(0.0075, 0.0065, abs(v)) * z); c = mix(c, vec3(0.62, 0.64, 0.7) * (0.45 + 0.75 * step(0.45, fract(u * 260.0))), din); h += 0.0016 * din;
    }
    if (man) {
      ln = max(ln, tln((a * (p < 1.5 ? 1.0 : -1.0) + 2.2) * 0.045, 0.0013)); ln = max(ln, tln(s - 0.005, 0.0015)); pu = max(pu, tpun(s + 0.001, a * 0.05));
      for (int k = 0; k < 4; k++) { float q = s + 0.27 + float(k) * 0.026; ln = max(ln, tln(q, 0.0014) * smoothstep(0.1, 0.35, -cos(a)) * 0.8); h -= 0.0012 * tgs(q, 0.0, 0.003) * smoothstep(0.1, 0.35, -cos(a)); }   // codera acolchada
      float cz = (a * (p < 1.5 ? 1.0 : -1.0) - 1.9) * 0.034, z = step(s, -0.47) * step(-0.585, s), din = smoothstep(0.0036, 0.003, abs(cz)) * z; c = mix(c, vec3(0.62, 0.64, 0.7) * (0.45 + 0.75 * step(0.45, fract(s * 260.0))), din); h += 0.0014 * din;
      ln = max(ln, tln(s + 0.588, 0.0014));
    }
    if (clp < 9.0) { ln = max(ln, tln(clp - 0.009, 0.0013)); pu = max(pu, tpun(clp - 0.013, r.y + r.x)); }
    c = mix(c, cla, pu * 0.35 * det); osc = c * 0.3;
  } else if (tipo == 4.0 || tipo == 6.0) {   // cuero o tela elástica ajustada: costura lateral, rodillera y cierre del tobillo
    if (tipo == 4.0) { float gr = tnz(vPr.xy * 260.0 + vPr.zz * 190.0); c *= 0.9 + 0.2 * gr * det; }
    if (pier) { float cs = (abs(a) - 1.5708) * 0.08; ln = max(ln, tln(cs, 0.0014)); h -= 0.001 * tgs(cs, 0.0, 0.003);
      if (tipo == 4.0) { float r1 = s + 0.43 - 0.02 * cos(a), r2 = s + 0.56 + 0.02 * cos(a), m = smoothstep(0.0, 0.2, cos(a)); ln = max(ln, max(tln(r1, 0.0014), tln(r2, 0.0014)) * m); pu = max(pu, max(tpun(r1 - 0.005, a * 0.06), tpun(r2 + 0.005, a * 0.06)) * m);
        for (int k = 0; k < 3; k++) { float q = s + 0.462 + float(k) * 0.03; h -= 0.0012 * tgs(q, 0.0, 0.003) * m; ln = max(ln, tln(q, 0.0012) * m * 0.7); } } }
    if (bajo) { float zf = step(0.0, r.z), jx = r.x - 0.028 + 0.03 * smoothstep(-0.05, -0.085, r.y); ln = max(ln, tln(r.x, 0.0014) * step(-0.13, r.y) * step(r.y, 0.04)); pu = max(pu, tpun(jx, r.y) * zf * step(-0.088, r.y) * step(r.y, 0.034)); pu = max(pu, tpun(r.y - 0.034, r.x));
      float bo = r.y + 0.01 + (0.16 - ax) * 0.5 - 0.03; ln = max(ln, tln(bo, 0.0015) * step(0.085, ax) * step(ax, 0.155) * zf); }
    if (tipo == 6.0) { float fr = pier ? (af - 1.5708) * 0.075 : r.z * 1.15, q = abs(fr) + (pier ? 0.0 : 0.2 * smoothstep(0.12, 0.07, ax)) - 0.0085; float w = max(fwidth(fr), 1e-4); c = mix(c, uTelaC2, (1.0 - smoothstep(-w, w, q)) * step(r.y, 0.034) * float(bajo)); ln = max(ln, tln(q, 0.001) * 0.6 * float(bajo)); }
    c = mix(c, cla, pu * 0.35 * det);
  } else if (tipo == 5.0) {   // chaqueta de vestir: tapeta con ojales, pinzas y costura de la manga
    if (tor) { float zf = step(0.0, r.z); ln = max(ln, tln(r.x - 0.017, 0.0014) * zf * step(r.y, 0.55)); pu = max(pu, tpun(r.x - 0.012, r.y) * zf * step(r.y, 0.55)); h += 0.0015 * smoothstep(0.0185, 0.0165, r.x) * smoothstep(-0.03, 0.0, r.x) * zf;
      float pz = ax - 0.062 - 0.16 * (r.y - 0.17) * (r.y - 0.17) * 6.0 * step(r.y, 0.33); ln = max(ln, tln(pz, 0.0013) * step(r.y, 0.36) * 0.8);
      float rt = r.y + 0.06; pu = max(pu, tpun(rt - 0.012, r.x)); }
    if (man) { ln = max(ln, tln((a * (p < 1.5 ? 1.0 : -1.0) + 2.2) * 0.045, 0.0012) * 0.8); ln = max(ln, tln(s - 0.012, 0.0014)); }
    c = mix(c, osc, pu * 0.5 * det);
  } else if (tipo == 7.0) {   // escocés: el dibujo sigue derecho de la cadera a la pierna
    vec3 b = uTelaC2; float v = r.y * 11.5, w = (pier ? (a * 0.082 + 0.094 * ld) : r.x) * 11.5; vec2 g = vec2(fract(w), fract(v));
    vec2 B = smoothstep(vec2(0.0), vec2(0.02), g) * (1.0 - smoothstep(vec2(0.36), vec2(0.38), g)), L = vec2(tln((g.x - 0.68) / 11.5, 0.0022), tln((g.y - 0.68) / 11.5, 0.0022)), L2 = vec2(tln((g.x - 0.19) / 11.5, 0.0016), tln((g.y - 0.19) / 11.5, 0.0016));
    float sg = mix(0.5, step(0.5, fract((r.x + r.y + r.z) * 330.0)), det * 0.7);
    c = b * mix(1.0, 0.34, B.x * mix(0.55, 1.0, sg)); c *= mix(1.0, 0.34, B.y * mix(1.0, 0.55, sg)); c = mix(c, vec3(0.85, 0.62, 0.12), max(L.x, L.y) * 0.75); c = mix(c, b * 1.5 + 0.05, max(L2.x, L2.y) * 0.6);
    osc = c * 0.4; if (pier) { float cs = (abs(a) - 1.5708) * 0.08; ln = max(ln, tln(cs, 0.0014)); pu = max(pu, tpun(s + 0.925, a * 0.07)); }
    if (bajo) { ln = max(ln, tln(r.x, 0.0014) * step(-0.13, r.y) * step(r.y, 0.04)); ln = max(ln, tln(r.y - 0.034, 0.0014)); }
    c = mix(c, osc, pu * 0.5 * det);
  } else if (tipo == 9.0) {   // falda: pretina y ruedo cosido (las tablas son de verdad)
    float t = vPu.y; ln = max(ln, tln((t - 0.13) * 0.3, 0.0014)); pu = max(pu, tpun((t - 0.945) * 0.3, vPu.x)); ln = max(ln, tln((t - 0.965) * 0.3, 0.0012) * 0.5); if (uTela.w > 0.0) { float q = fract(vPu.x * uTela.w), k = smoothstep(0.16, 0.3, t); c *= 1.0 - 0.34 * k * smoothstep(0.72, 0.98, q) - 0.12 * k * (1.0 - smoothstep(0.0, 0.3, q)); c *= 1.0 + 0.1 * k * tgs(q, 0.62, 0.12); } c = mix(c, osc, pu * 0.5 * det);
  } else if (tipo == 8.0) { if (pier) ln = max(ln, tln((3.14159265 - abs(a)) * 0.06, 0.0012) * 0.5); }
  float hom = 1.0 - smoothstep(0.1, 0.7, vPc); h *= hom; ln *= hom;   // en la costura del hombro cambia de torso a manga: ahí la tela va lisa
  c = mix(c, osc, ln * 0.75);
  tAlto = h * mix(0.35, 1.0, det);
  tSomb = clamp(-h / max(uTela.y, 0.0006), 0.0, 1.0) * step(1e-5, uTela.y);
  c *= 1.0 - 0.2 * tSomb;
}
`;
/* se encadena después del toon (y del busto): `tipo` de TELA, `c2` el color base del escocés */
export function telaShader(sh, U, conRecorte) {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = VERT + 'uniform float uTelaY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPr = vec3(position.x, position.y - uTelaY, position.z); vPu = uv; vPp = parte.x; vPc = parte.y;');
  sh.fragmentShader = FRAG + sh.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>\n  tela(diffuseColor.rgb, ${conRecorte ? 'vClp' : '10.0'});`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), n = normalize(normal), r1 = cross(dy, n), r2 = cross(n, dx); float dt = dot(dx, r1), hx = clamp(dFdx(tAlto), -0.003, 0.003), hy = clamp(dFdy(tAlto), -0.003, 0.003);
    vec3 gr = sign(dt) * (hx * r1 + hy * r2); normal = normalize(abs(dt) * n - gr * 1.0); }`)
    .replace('* (0.16 + 0.7 * lo)', '* uTela.z * (0.35 + 0.9 * lo)');
}
export const telaU = (tipo, c2, ySp, tablas = 0) => ({ uTela: { value: [TELA[tipo], CUANTO[tipo][0], CUANTO[tipo][1], tablas] }, uTelaC2: { value: c2 }, uTelaY: { value: ySp } });
