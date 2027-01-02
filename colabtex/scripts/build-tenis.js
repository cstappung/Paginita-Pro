/* Tenis: la pantalla 3D y la raqueta del celular.

   Los jugadores son los rockeros de PRO HERO. Su clase vive en
   juegos/hero/js/rock/escena.js junto con el escenario, el editor y un
   WebGLRenderer que se crean al importarla, y aquí nada de eso hace falta.
   Así que el módulo `rockero:taller` es ese mismo archivo, **recortado al
   compilar**: las utilidades, el cuerpo y la clase `Rocker`, con los
   materiales de dibujo cambiados por los físicos de src/tenis/materiales.js.
   Nada se copia a mano: un peinado nuevo de PRO HERO aparece aquí al volver a
   compilar. Cada corte y cada cambio exige encontrar su texto: si alguien
   mueve esas líneas, la compilación falla con el nombre de lo que falta. */
const { build } = require("esbuild"), path = require("path"), fs = require("fs");
const ROCK = path.join(__dirname, "../../juegos/hero/js/rock"), TRES = path.join(__dirname, "../../juegos/hero/vendor/three-0.160.0/three.module.min.js");
/* los labios: dónde están, para que brillen distinto que la piel */
const LABIO_GLSL = "  { vec2 lp = vec2(P.x / max(uBocaP.x, 0.001), (P.y - uBocaP.y + 0.001) / 0.0115); gLabio = (1.0 - smoothstep(0.75, 1.05, length(lp))) * vFw; }\n";
const KL = 1.03, KA = 1.0;    // largo de piernas y brazos respecto de PRO HERO
const S = path.join(__dirname, "../src/tenis"), SAL = path.join(__dirname, "../../juegos/club/tenis");

function taller() {
  let t = fs.readFileSync(path.join(ROCK, "escena.js"), "utf8");
  const en = (m, d = 0) => { const i = t.indexOf(m, d); if (i < 0) throw new Error("build-tenis: falta en escena.js «" + m.slice(0, 60) + "»"); return i; };
  const quita = (a, b) => { const i = en(a), j = en(b, i); t = t.slice(0, i) + t.slice(j); };
  const cambia = (a, b, todas) => { en(a); t = todas ? t.split(a).join(b) : t.replace(a, () => b); };
  t = t.slice(0, en("/* =====================================================================\n   EFECTOS: partículas"));   // hasta el fin de la clase Rocker
  quita("/* ---------- la capa del editor", "/* =====================================================================\n   INVENTARIO");
  quita("const invBg =", "/* para ponerse solo cuenta");
  quita("/* =====================================================================\n   RENDER + POSTPROCESO", "/* ---------- materiales toon + contorno");
  quita("import { creaEscenario }", "import { fundeCuerpo");
  for (const p of ["EffectComposer", "RenderPass", "UnrealBloomPass", "ShaderPass", "OutputPass"]) cambia(`import { ${p} } from '../../vendor/three-0.160.0/addons/postprocessing/${p}.js';\n`, "");
  cambia("THREE.MeshToonMaterial(", "fisico(", true);
  // el borde de color, el brillo inventado y la sombra teñida eran para el dibujo: la luz de verdad ya los hace
  cambia("const BORDE_GLSL = k => `", "const BORDE_GLSL = k => ''; const _bg = k => `");
  cambia("const LUSTRE_GLSL = `", "const LUSTRE_GLSL = ''; const _lg = `");
  cambia("const RIM_GLSL = `#include <emissivemap_fragment>", "const RIM_GLSL = '#include <emissivemap_fragment>\\n'; const _rg = `#include <emissivemap_fragment>");
  cambia("const PIEL_GLSL = `", "const PIEL_GLSL = PIEL_FISICA; const _pg = `");
  // las proporciones de película (src/tenis/forma.js): piernas y brazos más cortos, torso sin embudo, cara simple
  cambia("const L_UP = 0.33, L_FO = 0.31, L_TH = 0.5, L_SH = 0.47;", "const KL = " + KL + ", KA = " + KA + ", L_UP = 0.33 * KA, L_FO = 0.31 * KA, L_TH = 0.5 * KL, L_SH = 0.47 * KL, largoB = s => s > -0.6 ? s * (0.64 * KA - 0.04) / 0.6 : s + 0.64 - 0.64 * KA;");
  cambia("mano.borde(s + L_UP + L_FO,", "mano.borde(s + 0.64,");
  // ropa de tenis a la luz real: manga corta que no se corta con el brazo, calza del color de la falda y clavículas suaves
  cambia("inA(m, 0.09, -0.16) ? 0.05 : -1, inf: m => m.part === 0 ? 0.008 : 0.008 + 0.007 *", "inA(m, 0.09, -0.12) ? 0.05 : -1, inf: m => m.part === 0 ? 0.009 : 0.012 + 0.006 *");
  cambia("color: shade(c.color ?? 0x161616, 0.4), tela: 'media' }],   // bajo toda falda", "color: c.color, tela: 'media' }],   // bajo toda falda");
  cambia("z += (fem ? 0.015 : 0.016) * k *", "z += (fem ? 0.006 : 0.009) * k *");
  // piernas y antebrazos con más cuerpo: a la luz real se veían como palos
  cambia("const [s, r0] = lRows[r]; const rad = Math.max(0.0005, r0 *", "const [s, r0] = lRows[r]; const rad = Math.max(0.0005, r0 * (1.07 + 0.13 * smooth(clamp((-s - 0.25) / 0.3, 0, 1))) *");
  cambia("return Math.max(0.0005, r0 * fk * (1 + mus", "return Math.max(0.0005, r0 * fk * (1 + 0.15 * smooth(clamp((-s - 0.18) / 0.15, 0, 1))) * (1 + mus");
  cambia("GB.vert(x, Sy + s, z, j / NB, s,", "GB.vert(x, Sy + largoB(s), z, j / NB, s,");
  cambia("GB.vert(x, Jy + s, z, j / 24, s,", "GB.vert(x, Jy + s * KL, z, j / 24, s,");
  cambia("s0: -0.98, s1: 0.1, z: s => piernaZ(s, 0), rad: s => enTabla(lRows, s) * (fem ? lerp(1, 0.92, smooth(clamp((-s - 0.25)", "s0: -0.98 * KL, s1: 0.1 * KL, z: s => piernaZ(s / KL, 0), rad: s => enTabla(lRows, s / KL) * (fem ? lerp(1, 0.92, smooth(clamp((-s / KL - 0.25)");
  cambia("rad: (s, a) => radBrazo(i ? -1 : 1, s, enTabla(aRows, s),", "rad: (s, a) => radBrazo(i ? -1 : 1, s / KA, enTabla(aRows, s / KA),");
  cambia("this.hipRest = 0.97 + (this.ankleH - 0.09);", "this.hipRest = 0.97 * KL + (this.ankleH - 0.09);");
  cambia("const b = this.b = { ...BASE_BUILD[cfg.body], ...(cfg.build || {}) };", "const b = this.b = cuerpoCine({ ...BASE_BUILD[cfg.body], ...(cfg.build || {}) }, fem);");
  cambia("  F.irisStyle = IRIS_I[face.eyeStyle] ?? 0;\n  return F;", "  F.irisStyle = IRIS_I[face.eyeStyle] ?? 0;\n  return caraCine(F, body);");
  cambia("  const front = (X, Y, sock) => {", "  const front = (X, Y, sock) => {\n    return frenteCine(X, Y, { F, fem, eyeX, eyeY, er, vm, tY, mw });");
  // cabeza redonda: sin el frente plano ni el mentón en punta del dibujo, que con luz real se ven como un cajón
  cambia("const e = fem ? 0.86 : 0.8; X =", "const e = fem ? 0.98 : 0.94; X =");
  cambia("Math.min(1, Math.abs(X) / W), 1 / 0.8)", "Math.min(1, Math.abs(X) / W), 1 / (fem ? 0.98 : 0.94))");
  cambia("[0.42, 0.91], [0.56, 0.805], [0.7, 0.655], [0.82, 0.5], [0.91, 0.365], [0.97, 0.225]", "[0.42, 0.935], [0.56, 0.865], [0.7, 0.755], [0.82, 0.62], [0.91, 0.475], [0.97, 0.305]");   // mujer
  cambia("[0.42, 0.9], [0.56, 0.82], [0.7, 0.715], [0.82, 0.585], [0.91, 0.43], [0.97, 0.235]", "[0.42, 0.93], [0.56, 0.875], [0.7, 0.79], [0.82, 0.675], [0.91, 0.53], [0.97, 0.33]");   // hombre
  cambia("wK = (fem ? 0.8 : 0.8) *", "wK = (fem ? 0.9 : 0.9) *");
  // los ojos, cejas y pestañas ya no van pintados: son piezas (src/tenis/ojos.js). Y las sombras a mano, con sol de verdad, parecían mugre
  cambia("vec3 c2 = faceEye(col, P, -1.0, uLid.x, uLid.z, uGaze.xy, uBrow.x, uBrow.z, aa);", "vec3 c2 = col;");
  cambia("    c2 = faceEye(c2, P, 1.0, uLid.y, uLid.w, uGaze.zw, uBrow.y, uBrow.w, aa);\n", "");
  cambia("blob(s * (E.x + 0.003), E.y + hw * 1.0, hw * 1.4, 0.009, shadeSk(0.5), 0.14);", "");
  cambia("fem ? 0.46 : 0.6);   // cuña", "0);   // cuña");
  cambia("(s < 0 ? 0.13 : 0.07) * k * orilla", "0.0 * k * orilla");
  for (const x of ["blob(-0.0085 * nw, tY - 0.0015, 0.0046, 0.0055, shadeSk(0.75), 0.36);", "blob(0.0075 * nw, tY - 0.002, 0.004, 0.005, shadeSk(0.6), 0.14);", "blob(0.0022, tY + 0.0035, 0.0032, 0.0042, WHITE, 0.2);", "blob(0.0012, (E.y + tY) / 2 + 0.004, 0.0022, (E.y - tY) * 0.42, WHITE, 0.16);", "blob(0, tY - 0.0098, 0.0092, 0.0026, shadeSk(0.85), 0.36);", "for (const s of s2) blob(s * 0.06, -0.05, 0.012, 0.016, shadeSk(0.6), s < 0 ? 0.1 : 0.05);"]) cambia(x, "");
  cambia("g.strokeStyle = col(shadeSk(0.9), 0.5); g.lineWidth = 3; g.lineCap = 'round';   // trazo bajo la punta", "g.strokeStyle = 'transparent';   // trazo bajo la punta");
  cambia("F.lipColor ?? 0xb0505a, fem ? 1 : 0.66);\n  const up", "F.lipColor ?? 0xb0505a, fem ? 0.62 : 0.4);\n  const up");
  cambia("0.0025, false, cl).geo, clipMat(M.skinD), 0.006)", "0.0006, false, cl).geo, clipMat(M.skin), 0)");   // el rapado se veía como un gorro de otro color
  cambia("m => base(m) * (0.45 + 0.55 *", "m => base(m) * 1.35 * (0.2 + 0.8 *");   // la barba, con cuerpo: era una calcomanía
  cambia("bt === 'goatee') ? 0.2 : bt === 'mustache' ? 0.08 : 0;", "bt === 'goatee') ? 0.05 : bt === 'mustache' ? 0.03 : 0;");   // y sin la mancha alrededor
  cambia("float gInc = 0.0, gAl = 0.0;", "uniform vec4 uBocaP; float gLabio = 0.0;\nfloat gInc = 0.0, gAl = 0.0;");
  cambia("  return mix(col, vOvr.rgb, vOvr.a * uBoca.z);", LABIO_GLSL + "  return mix(col, vOvr.rgb, vOvr.a * uBoca.z);");
  cambia("const cc = m => m.part === 0 ? Math.min(m.s - cEdge(m.a), yTop - m.s) : -1;", "const cc = m => m.part === 0 ? Math.min(m.s - cEdge(m.a), yTop - m.s, sw * 0.7 - Math.abs(m.x)) : -1;");   // el cuello bebé terminaba en dientes sobre el hombro
  cambia("  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); telaShader(sh, U, clip); };", "  m.userData.tipoTela = U.uTela.value[0]; m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); telaShader(sh, U, clip); };");
  // de base, las comisuras un poco arriba: la cara en reposo queda amable y no seria
  cambia("U.uBocaG.value.set(sm + 0.0058 * sn * ld + 0.003 * gu, sm + ", "U.uBocaG.value.set(sm + 0.0032 + 0.0058 * sn * ld + 0.003 * gu, sm + 0.0032 + ");
  cambia("else if (p.lookCam > 0.3", "else if (this.mira) look = this.mira; else if (p.lookCam > 9");   // a dónde mira lo decide el tenis
  return `import { caraCine, cuerpoCine, frenteCine } from ${JSON.stringify(path.join(S, "forma.js"))};\nimport { fisico, PIEL_FISICA } from ${JSON.stringify(path.join(S, "materiales.js"))};\nconst MINI = { K: 0 }, camera = { position: null };\n` + t +
    "\nexport { Rocker, POSE0, ROCKERS, TX, makeTextures, toon, hairMat, legMat, LEG_T, sanitizeLook, defaultLook, randomLook, normalizeLook, ik2, handFrame, HAND_POSES, PARADO, FINO, smooth, rng };\n";
}

const plugin = { name: "rockero", setup(b) {
  b.onResolve({ filter: /^rockero:taller$/ }, () => ({ path: path.join(ROCK, "escena.js"), namespace: "taller" }));
  b.onLoad({ filter: /.*/, namespace: "taller" }, () => ({ contents: taller(), loader: "js", resolveDir: ROCK }));
  b.onResolve({ filter: /^three$/ }, () => ({ path: TRES }));
  b.onResolve({ filter: /^three\/addons\// }, a => ({ path: path.join(__dirname, "../node_modules/three160/examples/jsm", a.path.slice(13)) }));
} };

async function compila(entrada, salida, op = {}) {
  return build({ bundle: true, minify: !process.argv.includes("--legible"), target: "es2022", format: "esm", legalComments: "none", logLevel: "warning", entryPoints: [entrada], outfile: salida, plugins: [plugin], loader: { ".glsl": "text" }, ...op });
}
module.exports = { taller, compila, plugin };
if (require.main === module) (async () => {
  await compila(path.join(S, "main.js"), path.join(SAL, "tenis.js"));
  if (fs.existsSync(path.join(S, "control.js"))) await compila(path.join(S, "control.js"), path.join(SAL, "control.js"), { format: "iife", target: "es2020" });
})().catch(e => { console.error(e.message); process.exit(1); });
