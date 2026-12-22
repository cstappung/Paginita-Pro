// El público de Batalla de Rock.
//
// - **Las primeras filas** (`Crowd`): personas de cuerpo entero, instanciadas por pieza (torso, cabeza, brazos con
//   codo, piernas y un peinado de cinco). La cara sale de un atlas con cuatro expresiones que cada persona elige
//   según el humor (`humor`, -1 a 1: cómo vas tocando). Contentos saltan, levantan los brazos, hacen cuernos y
//   aplauden; aburridos se quedan quietos, de brazos cruzados o en jarra, y algunos niegan con la cabeza.
// - **El mar de gente** de atrás: siluetas en un solo dibujo, que saltan solas en el shader.
// - El flamenco inflable (el del patio de antes) que el público se pasa de mano en mano con el escenario encendido.
// La luz del escenario les llega por detrás de la cámara: `contraluz` les pinta el borde con los colores del show.
import * as THREE from '../../vendor/three-0.160.0/three.module.min.js';
import { mergeGeometries } from '../../vendor/three-0.160.0/addons/utils/BufferGeometryUtils.js';

const CR = { cadera: 0.9, hombro: 0.52, cabeza: 0.75, brazo: 0.28, ante: 0.27 };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);

/* la cara: un atlas de 4 filas, cada una un mapa equirectangular de la esfera (la cara al frente, u = 0.25) */
function caraAtlas(canvasTex) {
  return canvasTex(256, 512, (g, W, H) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    for (let fila = 0; fila < 4; fila++) {
      const top = H * (3 - fila) / 4, hr = H / 4, cx = W * 0.25, y = th => top + th * hr;   // th: ángulo desde arriba, en fracciones de π
      g.fillStyle = 'rgba(150,90,70,.35)'; for (const ex of [0, 0.5]) { g.beginPath(); g.ellipse(W * ex, y(0.52), W * 0.02, hr * 0.07, 0, 0, 7); g.fill(); }   // orejas
      if (fila <= 1) { g.fillStyle = 'rgba(255,120,130,.45)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * W * 0.06, y(0.6), W * 0.022, hr * 0.045, 0, 0, 7); g.fill(); } }   // cachetes
      g.fillStyle = 'rgba(120,70,50,.35)'; g.beginPath(); g.ellipse(cx, y(0.565), W * 0.008, hr * 0.03, 0, 0, 7); g.fill();   // nariz
      g.strokeStyle = '#1a1210'; g.fillStyle = '#1a1210'; g.lineCap = 'round';
      for (const s of [-1, 1]) {
        const ex = cx + s * W * 0.038;
        // cejas: arriba (contentos), rectas o hacia adentro (molestos)
        const yb = y([0.405, 0.415, 0.425, 0.43][fila]), adentro = [-0.012, -0.006, 0, 0.022][fila] * hr, afuera = [0.004, 0.002, 0, -0.012][fila] * hr;
        g.lineWidth = hr * 0.026; g.beginPath(); g.moveTo(ex - s * W * 0.018, yb + adentro); g.lineTo(ex + s * W * 0.018, yb + afuera); g.stroke();
        // ojos: en euforia, cerrados de alegría (^ ^)
        if (fila === 0) { g.lineWidth = hr * 0.028; g.beginPath(); g.arc(ex, y(0.5), W * 0.014, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
        else { g.beginPath(); g.ellipse(ex, y(0.49), W * 0.0105, hr * (fila === 3 ? 0.028 : 0.042), 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + W * 0.003, y(0.478), W * 0.0035, 0, 7); g.fill(); g.fillStyle = '#1a1210'; }
      }
      // boca
      g.lineWidth = hr * 0.028;
      if (fila === 0) { g.fillStyle = '#5a1018'; g.beginPath(); g.ellipse(cx, y(0.635), W * 0.03, hr * 0.06, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - W * 0.022, y(0.635), W * 0.044, hr * 0.014); }
      else if (fila === 1) { g.beginPath(); g.arc(cx, y(0.6), W * 0.026, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
      else if (fila === 2) { g.beginPath(); g.moveTo(cx - W * 0.018, y(0.645)); g.lineTo(cx + W * 0.018, y(0.645)); g.stroke(); }
      else { g.beginPath(); g.arc(cx, y(0.69), W * 0.022, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
    }
  });
}
/* siluetas para el mar de gente: ocho personas de los hombros para arriba, con los brazos en distintas poses */
function siluetas(canvasTex) {
  return canvasTex(1024, 160, (g, W, H) => {
    g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
    const br = (x, p) => { g.lineWidth = 11; g.beginPath(); g.moveTo(x + p[0], 104); g.lineTo(x + p[1], p[2]); g.lineTo(x + p[3], p[4]); g.stroke(); g.beginPath(); g.arc(x + p[3], p[4], 7, 0, 7); g.fill(); };
    const P = [[[22, 38, 72, 34, 30], [-22, -38, 72, -34, 30]], [[22, 36, 76, 26, 34], [-22, -34, 130, -24, 150]], [[22, 30, 66, 12, 20], [-22, -30, 66, -12, 20]], [[22, 46, 84, 52, 44], [-22, -46, 84, -52, 44]], [[22, 34, 130, 26, 150], [-22, -36, 74, -40, 26]], [[22, 40, 100, 20, 80], [-22, -40, 100, -20, 80]], [[22, 34, 70, 40, 24], [-22, -34, 70, -28, 28]], [[22, 32, 130, 30, 150], [-22, -32, 130, -30, 150]]];
    P.forEach((p, i) => {
      const x = 64 + i * 128; g.beginPath(); g.moveTo(x - 30, H); g.lineTo(x - 28, 112); g.quadraticCurveTo(x - 24, 94, x, 92); g.quadraticCurveTo(x + 24, 94, x + 28, 112); g.lineTo(x + 30, H); g.fill(); g.fillRect(x - 6, 80, 12, 16);
      g.beginPath(); g.ellipse(x, 68, 15.5, 18.5, 0, 0, 7); g.fill();
      if (i % 4 === 1) { g.beginPath(); g.ellipse(x, 74, 21, 25, 0, 0, 7); g.fill(); } if (i % 4 === 2) { g.beginPath(); g.arc(x, 60, 24, 0, 7); g.fill(); } if (i % 4 === 3) g.fillRect(x - 24, 58, 40, 6);
      for (const b of p) br(x, b);
    });
  });
}

export function creaPublico({ scene, camera, canvasTex, TX, PAL, R, rr, pick, outlineMat, GRAD, luz }) {
  /* la luz del escenario en la gente: el borde que mira a la tarima (−z), con los dos colores del show */
  const contraluz = (m, extra) => {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, luz); extra?.(s);
      s.fragmentShader = 'uniform vec3 uC1, uC2; uniform float uKick, uF;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 nn = normalize(normal), wn = inverseTransformDirection(nn, viewMatrix); float bo = 1.0 - clamp(dot(nn, normalize(vViewPosition)), 0.0, 1.0);
          float at = clamp(-wn.z * 0.75 + 0.3 + 0.3 * wn.y, 0.0, 1.0); vec3 cc = mix(uC1, uC2, smoothstep(-0.35, 0.35, wn.x));
          totalEmissiveRadiance += cc * (smoothstep(0.42, 0.95, bo) * at * (0.55 + 0.5 * uKick + 0.3 * uF) + 0.05 * at) + diffuseColor.rgb * 0.09; }`);
    };
    m.customProgramCacheKey = () => 'publico' + (extra ? 'C' : ''); return m;
  };
  class Crowd {
    constructor() {
      const pts = []; let tries = 0;
      // donde se paran las cámaras del público (escena.js: `crowdLow`, `foso`) no va nadie: tapaba el plano entero
      while (pts.length < 160 && tries < 9000) { tries++; const x = rr(-12, 12), z = rr(4.9, 19); if (Math.abs(x) > 5.0 && z < 5.4) continue; if (Math.abs(Math.abs(x) - 3) < 1.15 && z > 7.6 && z < 10.4) continue; if (Math.hypot(Math.abs(x) - 13.5, z - 7.5) < 0.7) continue; if (pts.some(p => Math.hypot(p.x - x, p.z - z) < 0.62)) continue; pts.push({ x, z }); }
      const ropa = [0xe0303a, 0x2b2b3a, 0x3a5ab8, 0xf0e8e0, 0x7a45c0, 0x2f9d5a, 0xf0983a, 0xb0203a, 0x44465a, 0x1e1c2a, 0xff5aa0, 0x2ac8c8, 0xffd04a], pants = [0x2e3d63, 0x26242e, 0x3c5482, 0x6a5444, 0x1a1a24, 0x4a5f86], neones = [0xff3a9a, 0x3affe0, 0xffe04a, 0x7a5aff, 0x5aff6a];
      // de adelante hacia atrás: de fondo solo se pintan las primeras filas (`cuantos`)
      pts.sort((a, b) => a.z - b.z);
      this.p = pts.map(p => {
        const f = R() < 0.5, k = R();
        return { ...p, f, peinado: f ? (k < 0.5 ? 'melena' : k < 0.68 ? 'mono' : k < 0.84 ? 'afro' : 'corto') : k < 0.14 ? 'melena' : k < 0.36 ? 'gorra' : k < 0.5 ? 'afro' : 'corto', barra: R() < 0.24,
          yaw: Math.atan2(-p.x * 0.8, -(p.z + 1.5)), s: rr(0.9, 1.08) * (f ? 0.95 : 1), ph: R(), style: Math.floor(R() * 4), j: rr(0.1, 0.28), fan: rr(-0.3, 0.3), fila: -1, brazos: [[0.15, 0.2, 0.2, 0.4], [0.15, 0.2, 0.2, 0.4]] };
      });
      const n = this.n = this.p.length;
      const lista = f => this.p.map((P, i) => f(P) ? i : -1).filter(i => i >= 0);
      // cada peinado es su propia malla: la lista de quién lo lleva
      this.listas = { melena: lista(P => P.peinado === 'melena'), mono: lista(P => P.peinado === 'mono'), afro: lista(P => P.peinado === 'afro'), gorra: lista(P => P.peinado === 'gorra'), barra: lista(P => P.barra) };
      // piezas, cada una en su sistema (origen en la articulación de donde cuelga)
      const torsoG = new THREE.LatheGeometry([[0.02, -0.04], [0.15, -0.02], [0.158, 0.06], [0.132, 0.2], [0.15, 0.32], [0.18, 0.43], [0.178, 0.49], [0.13, 0.545], [0.062, 0.57], [0.045, 0.6]].map(([r, y]) => new THREE.Vector2(r, y)), 12).scale(1, 1, 0.62);
      const cab = new THREE.SphereGeometry(0.108, 14, 10).scale(1, 1.14, 1.02);
      const cuello = new THREE.CylinderGeometry(0.042, 0.05, 0.12, 8, 1, true).translate(0, -0.13, 0);
      { const uv = cuello.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.75, 0.5); }   // el cuello, todo piel (la nuca del atlas)
      const cabezaG = mergeGeometries([cab, cuello]);
      const casco = (r, k = 0.47) => new THREE.SphereGeometry(r, 12, 6, 0, Math.PI * 2, 0, Math.PI * k).scale(1, 1.14, 1.04).rotateX(-0.38);
      const une = l => mergeGeometries(l.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a); return q; }));
      const melena = une([new THREE.CapsuleGeometry(0.104, 0.2, 3, 10).scale(1.08, 1, 0.62).translate(0, -0.12, -0.055), new THREE.CapsuleGeometry(0.03, 0.2, 2, 6).translate(0.098, -0.1, 0.01), new THREE.CapsuleGeometry(0.03, 0.2, 2, 6).translate(-0.098, -0.1, 0.01)]);
      const mono = une([new THREE.SphereGeometry(0.058, 8, 6).translate(0, 0.13, -0.05), new THREE.TorusGeometry(0.03, 0.012, 5, 10).rotateX(1.2).translate(0, 0.095, -0.045)]);
      const afro = new THREE.IcosahedronGeometry(0.165, 2).scale(1.05, 0.98, 0.95).translate(0, 0.055, -0.045);
      const gorra = une([casco(0.12, 0.42), new THREE.CylinderGeometry(0.1, 0.1, 0.014, 12, 1, false, -1.3, 2.6).scale(1, 1, 1.15).rotateX(0.12).translate(0, 0.05, 0.075)]);
      const brazoG = new THREE.CapsuleGeometry(0.047, CR.brazo - 0.06, 2, 7).translate(0, (CR.brazo - 0.06) / 2 + 0.03, 0);
      const anteG = une([new THREE.CylinderGeometry(0.03, 0.043, CR.ante, 7).translate(0, CR.ante / 2, 0), new THREE.SphereGeometry(0.046, 7, 5).scale(0.95, 1.25, 0.7).translate(0, CR.ante + 0.03, 0)]);
      const piernaG = new THREE.CylinderGeometry(0.082, 0.052, CR.cadera, 8).translate(0, CR.cadera / 2, 0);
      const zapatoG = new THREE.CapsuleGeometry(0.048, 0.12, 2, 6).rotateX(Math.PI / 2).scale(1, 0.8, 1).translate(0, 0.04, 0.035);
      const barraG = new THREE.CapsuleGeometry(0.016, 0.3, 2, 6).rotateX(0.5).translate(0, CR.ante + 0.16, 0.07);
      const mat = contraluz(new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: GRAD }));
      // la cara: el atlas, con la fila de cada persona en un atributo por instancia
      const caraM = contraluz(new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: GRAD, map: caraAtlas(canvasTex) }), s => { s.vertexShader = 'attribute float aFila;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n  vMapUv.y = (vMapUv.y + aFila) * 0.25;'); });
      this.all = [];
      const mk = (geo, m, cnt, k, outline, comparte) => {
        const o = new THREE.InstancedMesh(geo, m, Math.max(1, cnt)); o.userData.k = k; o.frustumCulled = false; if (comparte) o.instanceMatrix = comparte.instanceMatrix;
        scene.add(o); this.all.push(o);
        if (outline) { const ol = new THREE.InstancedMesh(geo, outlineMat(outline), Math.max(1, cnt)); ol.userData.k = k; ol.instanceMatrix = o.instanceMatrix; ol.frustumCulled = false; scene.add(ol); this.all.push(ol); }
        return o;
      };
      this.torso = mk(torsoG, mat, n, 1, 0.011);
      this.cabeza = mk(cabezaG, caraM, n, 1, 0.009);
      this.pelo = mk(casco(0.117), mat, n, 1, 0, this.cabeza);
      this.peinados = { melena: mk(melena, mat, this.listas.melena.length, 'melena', 0), mono: mk(mono, mat, this.listas.mono.length, 'mono', 0), afro: mk(afro, mat, this.listas.afro.length, 'afro', 0), gorra: mk(gorra, mat, this.listas.gorra.length, 'gorra', 0) };
      this.brazo = mk(brazoG, mat, n * 2, 2, 0);
      this.ante = mk(anteG, mat, n * 2, 2, 0);
      this.pierna = mk(piernaG, mat, n * 2, 2, 0);
      this.zapato = mk(zapatoG, mat, n * 2, 2, 0);
      this.barra = mk(barraG, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), this.listas.barra.length, 'barra', 0);
      this.filaA = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); this.filaA.setUsage(THREE.DynamicDrawUsage);
      this.cabeza.geometry.setAttribute('aFila', this.filaA);
      const c = new THREE.Color();
      this.p.forEach((P, i) => {
        const sh = pick(ropa), sk = pick(PAL.skin), hc = P.hc = R() < 0.12 ? pick([0xff4aa0, 0x3ac8ff, 0x8a5aff, 0x5ae08a]) : pick(PAL.hair.slice(0, 8)), sinMangas = R() < 0.35, pa = pick(pants);
        this.torso.setColorAt(i, c.setHex(sh)); this.cabeza.setColorAt(i, c.setHex(sk)); this.pelo.setColorAt(i, c.setHex(hc));
        for (let k = 0; k < 2; k++) {
          this.brazo.setColorAt(i * 2 + k, c.setHex(sinMangas ? sk : sh)); this.ante.setColorAt(i * 2 + k, c.setHex(sk));
          this.pierna.setColorAt(i * 2 + k, c.setHex(P.f && R() < 0.3 ? pick(ropa) : pa)); this.zapato.setColorAt(i * 2 + k, c.setHex(pick([0x1c1a26, 0x2a1c12, 0xeeeeee, 0x8b2fd0])));
        }
      });
      for (const k of ['melena', 'mono', 'afro', 'gorra']) this.listas[k].forEach((i, j) => this.peinados[k].setColorAt(j, c.setHex(k === 'gorra' ? pick(ropa) : this.p[i].hc)));
      this.listas.barra.forEach((i, j) => this.barra.setColorAt(j, c.setHex(pick(neones)).multiplyScalar(2.2)));
      this.d = new THREE.Object3D(); this.B = new THREE.Matrix4(); this.M = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.v = V(); this.u = V(); this.sc = V(1, 1, 1);
      this.cheer = 0; this.cuantos = n;
      this.mar = this.creaMar(); this.flamenco = this.creaFlamenco();
    }
    /* el mar de gente: un dibujo de siluetas que miran siempre a la cámara y saltan en el shader */
    creaMar() {
      const n = 460, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1.45, 1.8).translate(0, 0.9, 0); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
      const a = new Float32Array(n * 4), b = new Float32Array(n * 2), ps = Array.from({ length: n }, () => { const z = 19.6 + Math.pow(R(), 0.8) * 34; return [rr(-1, 1) * (14 + (z - 19) * 0.75), z]; }).sort((x, y) => y[1] - x[1]);
      ps.forEach(([x, z], i) => { a.set([x, rr(-0.1, 0.12), z, R()], i * 4); b.set([Math.floor(R() * 8), rr(0.95, 1.12)], i * 2); });
      g.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(b, 2)); g.instanceCount = n;
      const m = new THREE.ShaderMaterial({ uniforms: { ...luz, uTex: { value: siluetas(canvasTex) }, uAn: { value: 0.5 } }, fog: false, side: THREE.DoubleSide,
        vertexShader: `attribute vec4 aP; attribute vec2 aS; varying vec2 vUv; varying float vZ, vX, vH; uniform float uBeat, uAn;
          void main(){ vH = uv.y; vUv = vec2((uv.x + aS.x) / 8.0, uv.y); float b = fract(uBeat + aP.w * 0.3), s = exp(-b * 5.0) * 0.22 * uAn; vec3 d = normalize(vec3(cameraPosition.x - aP.x, 0.0, cameraPosition.z - aP.z)); vec3 r = vec3(d.z, 0.0, -d.x);
            vec3 w = vec3(aP.x, aP.y + s, aP.z) + r * position.x * aS.y + vec3(0.0, position.y * aS.y, 0.0); vZ = aP.z; vX = aP.x + position.x; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
        fragmentShader: `uniform sampler2D uTex; uniform vec3 uC1, uC2; uniform float uKick, uF; varying vec2 vUv; varying float vZ, vX, vH;
          void main(){ float a = texture2D(uTex, vUv).a; if (a < 0.5) discard; float up = texture2D(uTex, vUv + vec2(0.0, 0.035)).a, le = clamp((vZ - 19.0) / 34.0, 0.0, 1.0);
            vec3 c = mix(vec3(0.045, 0.028, 0.085), vec3(0.12, 0.06, 0.16), le); c += mix(uC1, uC2, 0.5 + 0.5 * sin(vX * 0.35)) * ((1.0 - up) * (0.55 + 0.5 * uKick) + 0.1 * vH) * (0.75 - 0.5 * le) * (0.7 + 0.5 * uF); gl_FragColor = vec4(c, 1.0); }` });
      const o = new THREE.Mesh(g, m); o.frustumCulled = false; scene.add(o); this.all.push(o); o.userData.k = 'mar'; return o;
    }
    creaFlamenco() {
      const g = new THREE.Group(), m = contraluz(new THREE.MeshToonMaterial({ color: 0xff6ab0, emissive: 0x7a1c48, gradientMap: GRAD })), n = new THREE.MeshToonMaterial({ color: 0x1c1626, gradientMap: GRAD });
      const pon = (geo, mt, p, r = [0, 0, 0]) => { const o = new THREE.Mesh(geo, mt); o.position.set(...p); o.rotation.set(...r); g.add(o); };
      pon(new THREE.TorusGeometry(0.62, 0.27, 12, 26).rotateX(Math.PI / 2).scale(0.9, 0.9, 1.15), m, [0, 0, 0]);
      pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0.1, 0.72), V(0, 0.6, 0.98), V(0, 1.1, 0.86), V(0, 1.4, 0.98), V(0, 1.36, 1.2)]), 20, 0.15, 10), m, [0, 0, 0]); pon(new THREE.SphereGeometry(0.2, 14, 10).scale(0.85, 0.95, 1.15), m, [0, 1.36, 1.2]);
      pon(new THREE.ConeGeometry(0.1, 0.34, 10), n, [0, 1.24, 1.45], [2.2, 0, 0]); for (const s of [-1, 1]) pon(new THREE.SphereGeometry(0.035, 8, 6), n, [s * 0.155, 1.43, 1.26]);
      pon(new THREE.ConeGeometry(0.26, 0.6, 10).scale(1, 1, 0.5), m, [0, 0.3, -0.75], [-0.7, 0, 0]);
      g.scale.setScalar(1.25); g.visible = false; scene.add(g); return { g, k: 0 };
    }
    /* cuántos se pintan (y se animan): los `k` de más adelante */
    ponCuantos(k) {
      this.cuantos = Math.max(1, Math.min(this.n, k | 0));
      for (const m of this.all) { const c = m.userData.k; if (c === 'mar') m.geometry.instanceCount = k >= this.n ? 460 : Math.round(460 * clamp(k / 130, 0.4, 1)); else m.count = this.listas[c] ? this.listas[c].filter(i => i < this.cuantos).length : this.cuantos * c; }
    }
    /* la pose de un brazo: [elevación, giro adelante] del brazo y del antebrazo (0 = colgando, π = arriba;
       giro > π/2 cruza hacia el pecho) */
    static pose(name, t, P, k, dip, beat) {
      const w = Math.sin(t * 3 + P.ph * 6 + k);
      switch (name) {
        case 'arriba': return [2.6 + 0.18 * w, 0.3, 2.85 + 0.15 * w, 0.2];
        case 'puño': return k === 0 ? [2.2, 0.9, 2.75 + 0.3 * dip, 0.5] : [0.2, 0.3, 0.35, 0.5];
        case 'cuernos': return [2.4, 0.5, 2.95, 0.3];
        case 'vaiven': { const a = 0.42 * Math.sin(beat * Math.PI / 2) * (k ? -1 : 1); return [2.65 + a, 0.35, 2.85 + a, 0.3]; }   // los brazos de lado a lado, todos juntos
        case 'aplauso': { const a = 0.22 * Math.abs(Math.sin(beat * Math.PI)); return [0.85, 1.2, 1.5, 2.0 + a]; }
        case 'palmas': { const a = 0.25 * Math.abs(Math.sin(beat * Math.PI)); return [2.7, 1.9, 2.9, 2.3 + a]; }
        case 'cruzados': return [0.35, 0.6, 1.55, 2.6 + (k ? 0.08 : 0)];
        case 'jarra': return [0.65, -0.3, 0.95, 2.7];
        default: return [0.15, 0.2, 0.2 + 0.08 * dip, 0.4];
      }
    }
    update(t, K, ex, mom, humor = 0.5, F = 0) {
      const B = this.B, M = this.M, q = this.q, e = this.e, v = this.v, u = this.u, sc = this.sc, d = this.d;
      this.cheer = Math.max(0, this.cheer - 0.012);
      let filas = false;
      const dirDe = (el, fw, s, out) => out.set(s * Math.sin(el) * Math.cos(fw), -Math.cos(el), Math.sin(el) * Math.sin(fw)).normalize();
      const pone = (mesh, i, px, py, pz, dir, ex2, ey2, ez2) => {
        d.position.set(px, py, pz);
        if (dir) d.quaternion.setFromUnitVectors(UP, dir); else d.quaternion.setFromEuler(e.set(ex2 || 0, ey2 || 0, ez2 || 0, 'YXZ'));
        d.scale.set(1, 1, 1); d.updateMatrix(); M.multiplyMatrices(B, d.matrix); mesh.setMatrixAt(i, M);
      };
      const j = { melena: 0, mono: 0, afro: 0, gorra: 0, barra: 0 }, juntos = Math.floor(K.beat / 32) % 3 === 1;   // cada tanto, todo el público hace lo mismo
      this.mar.material.uniforms.uAn.value = clamp(0.35 + 0.55 * humor + this.cheer, 0.1, 1.4) * ex;
      for (let i = 0; i < this.cuantos; i++) {
        const P = this.p[i];
        const bias = 1 + 0.35 * mom * (P.x < 0 ? 1 : -1);
        const h = clamp(humor * bias + P.fan + this.cheer * 0.8, -1, 1.4), ex1 = clamp(ex * bias + this.cheer, 0, 1.4);
        const lb = ((K.beat + P.ph * 0.22) % 1 + 1) % 1, dip = Math.exp(-lb * 6), vuelo = 4 * lb * (1 - lb);
        // contentos saltan al pulso (un arco entero, no un golpe); serios apenas se mecen; molestos quietos
        const salto = h > 0.35 ? P.j * ex1 * vuelo * clamp((h - 0.35) * 2, 0, 1) : 0, rebote = h > -0.3 ? 0.035 * dip * ex1 : 0;
        const y = salto - rebote, mece = h > -0.3 ? 0.05 * Math.sin(K.beat * Math.PI / 2 + P.ph * 2) * ex1 : 0;
        // la cara
        const fila = h > 0.55 ? 0 : h > 0.15 ? 1 : h > -0.35 ? 2 : 3;
        if (fila !== P.fila) { P.fila = fila; this.filaA.array[i] = fila; filas = true; }
        // el cuerpo de la persona
        e.set(0, P.yaw, mece, 'YXZ'); q.setFromEuler(e); v.set(P.x, y, P.z); sc.setScalar(P.s); B.compose(v, q, sc);
        const lean = (h > -0.3 ? 0.08 * dip * ex1 : 0.02) + (h < -0.35 ? -0.04 : 0);
        pone(this.torso, i, 0, CR.cadera, 0, null, lean);
        // cabeza: cabeceo al pulso; algunos molestos niegan
        const niega = h < -0.4 && P.style % 2 ? Math.sin(t * 4 + P.ph * 9) * 0.35 : 0;
        const hy = CR.cadera + Math.cos(lean) * CR.cabeza, hz = Math.sin(lean) * CR.cabeza;
        // miran hacia arriba, al escenario (cabecean al pulso); molestos, la vista al suelo
        pone(this.cabeza, i, 0, hy, hz, null, lean + (h > -0.3 ? -0.18 + 0.22 * dip * ex1 : 0.12), niega, -mece * 0.8);
        if (P.peinado !== 'corto') this.peinados[P.peinado].setMatrixAt(j[P.peinado]++, M);   // el peinado va con la cabeza (M es la matriz recién puesta)
        // brazos: la pose del humor, suavizada
        const pose = this.cheer > 0.4 ? 'arriba' : h > 0.4 ? (juntos ? 'vaiven' : ['arriba', 'puño', 'cuernos', 'palmas'][P.style]) : h > 0 ? ['aplauso', 'puño', 'nada', 'aplauso'][P.style] : h > -0.35 ? 'nada' : (P.style % 2 ? 'cruzados' : 'jarra');
        for (let k = 0; k < 2; k++) {
          const s = k ? -1 : 1, A = P.brazos[k], tg = Crowd.pose(pose, t, P, k, dip, K.beat);
          for (let n = 0; n < 4; n++) A[n] += (tg[n] - A[n]) * 0.18;
          const shx = s * (P.f ? 0.158 : 0.18), shy = CR.cadera + Math.cos(lean) * CR.hombro - 0.045, shz = Math.sin(lean) * CR.hombro;
          dirDe(A[0], A[1], s, v); pone(this.brazo, i * 2 + k, shx, shy, shz, v);
          const ex3 = shx + v.x * CR.brazo, ey3 = shy + v.y * CR.brazo, ez3 = shz + v.z * CR.brazo;
          dirDe(A[2], A[3], s, u); pone(this.ante, i * 2 + k, ex3, ey3, ez3, u);
          if (P.barra && k === 0) this.barra.setMatrixAt(j.barra++, M);
          const pl = s * (P.f ? 0.085 : 0.095), ab = salto * 0.35;
          pone(this.pierna, i * 2 + k, pl, 0, 0, null, ab * (k ? 1 : -0.6)); pone(this.zapato, i * 2 + k, pl, 0, 0, null, salto * 1.6);
        }
      }
      if (filas) this.filaA.needsUpdate = true;
      for (const m of [this.torso, this.cabeza, this.brazo, this.ante, this.pierna, this.zapato, this.barra, ...Object.values(this.peinados)]) m.instanceMatrix.needsUpdate = true;
      // el flamenco: aparece con el escenario encendido y va botando sobre las manos
      const f = this.flamenco; f.k += ((F > 0.5 && humor > 0.3 ? 1 : 0) - f.k) * 0.03; f.g.visible = f.k > 0.03 && this.torso.visible;
      if (f.g.visible) { const b = Math.abs(Math.sin(K.beat * Math.PI / 2)); f.g.position.set(Math.sin(t * 0.19) * 7.5, -1.2 + 3.55 * f.k + 0.55 * b, 11 + Math.cos(t * 0.23) * 3.5); f.g.rotation.set(0.12 * Math.sin(t * 1.3), t * 0.35, 0.16 * Math.sin(t * 1.7)); if (f.g.position.distanceTo(camera.position) < 6) f.g.visible = false; }
    }
  }
  return new Crowd();
}
