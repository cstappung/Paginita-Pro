/* La silueta de tu mejor carrera, que corre contigo.

   No se guarda ningún recorrido: la prueba de la carrera trae la entrada, y
   aquí se vuelve a correr con el mismo motor, de a pedazos, mientras se carga
   el nivel o se mira la pantalla de llegada. Queda una posición cada 4 pasos.

   Es un solo dibujo y no tapa: se desvanece al tenerla encima. */
import * as THREE from "three";
import R from "../../../juegos/club/filo/repeticion.js";
import { marcas } from "./marcas.js";

const CADA = 4, DATOS = 6;                                   // x, y, z, giro, alto, inclinación del cuerpo
const MAX = Math.ceil(R.MAX_PASOS / CADA) + 2;

/* Un cuerpo en pocas piezas, inclinado hacia adelante y con la espada atrás. */
function cuerpo() {
  const partes = [], pon = (g, x, y, z, rx = 0, rz = 0) => { g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); partes.push(g.toNonIndexed()); };
  pon(new THREE.SphereGeometry(.115, 10, 8), 0, 1.6, -.2);
  pon(new THREE.CapsuleGeometry(.155, .4, 3, 10), 0, 1.18, -.07, -.28);
  pon(new THREE.CapsuleGeometry(.075, .36, 2, 8), -.1, .66, -.14, -.75); pon(new THREE.CapsuleGeometry(.06, .36, 2, 8), -.1, .32, -.12, .55);
  pon(new THREE.CapsuleGeometry(.075, .36, 2, 8), .1, .66, .12, .5); pon(new THREE.CapsuleGeometry(.06, .36, 2, 8), .1, .36, .36, 1.1);
  pon(new THREE.CapsuleGeometry(.05, .42, 2, 8), -.23, 1.16, -.18, -.9); pon(new THREE.CapsuleGeometry(.05, .42, 2, 8), .23, 1.16, .1, .8);
  pon(new THREE.BoxGeometry(.012, .035, .95), .25, 1.02, .72, -.25);
  let n = 0; for (const g of partes) n += g.attributes.position.count;
  const p = new Float32Array(n * 3), q = new Float32Array(n * 3); let i = 0;
  for (const g of partes) { p.set(g.attributes.position.array, i * 3); q.set(g.attributes.normal.array, i * 3); i += g.attributes.position.count; g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(q, 3));
  return g;
}

export function crea(ctx) {
  const geo = cuerpo();
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { fuerza: { value: 0 }, color: { value: new THREE.Color(0x4fc4dc) } },
    vertexShader: "varying vec3 n,v;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;y=position.y;gl_Position=projectionMatrix*p;}",
    fragmentShader: "uniform float fuerza;uniform vec3 color;varying vec3 n,v;varying float y;void main(){float b=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(color*(.12+.9*b*b)*fuerza*smoothstep(0.,.5,y+.15),1.);}"
  });
  const malla = new THREE.Mesh(geo, mat); malla.visible = false; malla.frustumCulled = false; malla.rotation.order = "YXZ"; malla.renderOrder = 5;
  ctx.escena.add(malla);
  let ruta = null, largo = 0, ms = 0, turno = 0, muerta = false;

  /* Corre la grabación de a 6 ms, para no trabar la pantalla de llegada. */
  async function prepara() {
    const t = ++turno, id = ctx.trazado.id, m = ctx.motor, g = await marcas().grabacion(id);
    if (t !== turno || muerta || !g || g.v !== m.VERSION || !(g.n > 0) || g.n > R.MAX_PASOS) return;
    const L = R.lee(g.j), est = m.crea(ctx.trazado, { poder: (g.o && g.o.poder) || "" }), r = new Float32Array(Math.min(MAX, Math.ceil(g.n / CADA) + 2) * DATOS);
    let k = 0, i = 0;
    const anota = () => { const o = k++ * DATOS; r[o] = est.x; r[o + 1] = est.y; r[o + 2] = est.z; r[o + 3] = est.giro; r[o + 4] = est.h; r[o + 5] = est.muro; };
    anota();
    while (i < g.n && !est.fin) {
      const hasta = performance.now() + 6;
      while (i < g.n && !est.fin && performance.now() < hasta) for (let j = 0; j < 60 && i < g.n && !est.fin; j++) { m.paso(est, L.paso()); if (L.error) return; if (++i % CADA === 0 && (k + 1) * DATOS <= r.length) anota(); }
      await new Promise(f => setTimeout(f, 0));
      if (t !== turno || muerta) return;
    }
    if (est.fin) { ruta = r; largo = k; ms = m.tiempo(est); }
  }
  const listo = Promise.race([prepara().catch(() => {}), new Promise(f => setTimeout(f, 2500))]);   // sin red, el nivel no espera por esto

  function cuadro(est, dt, a) {
    if (!ruta || ctx.ajustes.silueta === false || !est.partio || est.fin || ctx.estado() !== "juega") { malla.visible = false; return; }
    const f = Math.min((est.reloj - 1 + a) / CADA, largo - 1), i = Math.max(0, Math.floor(f)), j = Math.min(largo - 1, i + 1), u = f - i, A = i * DATOS, B = j * DATOS;
    const lejos = Math.abs(ruta[B] - ruta[A]) + Math.abs(ruta[B + 2] - ruta[A + 2]) > 6, k = lejos ? 0 : Math.max(0, u);     // cayó y volvió al punto: ahí no se interpola
    const x = ruta[A] + (ruta[B] - ruta[A]) * k, y = ruta[A + 1] + (ruta[B + 1] - ruta[A + 1]) * k, z = ruta[A + 2] + (ruta[B + 2] - ruta[A + 2]) * k;
    const dx = x - est.x, dz = z - est.z, d = Math.sqrt(dx * dx + dz * dz), fuerza = Math.max(0, Math.min(1, (d - 1.6) / 2.4)) * Math.max(.25, 1 - d / 90);
    malla.visible = fuerza > .01 && f < largo - 1; if (!malla.visible) return;
    mat.uniforms.fuerza.value = fuerza;
    malla.position.set(x, y, z); malla.rotation.set(0, ruta[A + 3] * Math.PI / 2048, ruta[A + 5] * .3); malla.scale.y += ((ruta[A + 4] < 1 ? .55 : 1) - malla.scale.y) * Math.min(1, dt * 14);
  }
  return { listo, cuadro,
    evento(ev) { if (ev[0] === "fin") setTimeout(() => prepara().catch(() => {}), 400); },   // si hubo récord, la próxima corre contra él
    calienta(si) { malla.visible = !!si; if (si) { malla.position.set(0, -.6, -3).applyMatrix4(ctx.camara.matrixWorld); mat.uniforms.fuerza.value = .01; } },
    get tiempo() { return ms; },
    suelta() { muerta = true; ctx.escena.remove(malla); geo.dispose(); mat.dispose(); } };
}
