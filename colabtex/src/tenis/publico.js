/* El público: un cartelito con una persona en cada butaca.

   colabtex/tenis3d/publico.py modeló 32 personas y las fotografió desde 5 ángulos y en 3 posturas; todas las fotos
   quedaron en una sola imagen (`gente.webp`, 32 columnas × 16 filas). Aquí se dibuja un rectángulo por butaca, todos
   de una vez (instancias), y cada uno elige su foto según desde dónde lo mira la cámara y qué está haciendo:
   sentado, aplaudiendo o de pie celebrando. La sombra del techo se calcula una sola vez, al sentarlos. */
import * as THREE from "three";

const COLS = 32, FILAS = 16, YAWS = 5;   // la forma de gente.webp
const al = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };   // azar repetible

/* los puntos del contorno de la cancha a `d` metros fuera del muro, cada `paso` metros: [x, z, nx, nz, recto] */
function fila(MX, MZ, RE, d, paso) {
  const a = MX - RE, b = MZ - RE, r = RE + d, P = [];
  const recta = (x0, z0, x1, z1, nx, nz) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / paso)); for (let i = 0; i < n; i++) { const k = (i + .5) / n; P.push([x0 + (x1 - x0) * k + nx * r, z0 + (z1 - z0) * k + nz * r, nx, nz, true]); } };
  const arco = (cx, cz, g) => { const n = Math.max(3, Math.round(r * Math.PI / 2 / paso)); for (let i = 0; i < n; i++) { const t = g + (i + .5) / n * Math.PI / 2, c = Math.cos(t), s = Math.sin(t); P.push([cx + r * c, cz + r * s, c, s, false]); } };
  recta(a, -b, a, b, 1, 0); arco(a, b, 0); recta(a, b, -a, b, 0, 1); arco(-a, b, Math.PI / 2); recta(-a, b, -a, -b, -1, 0); arco(-a, -b, Math.PI); recta(-a, -b, a, -b, 0, -1); arco(a, -b, Math.PI * 1.5);
  return P;
}

/* cuánto sol le llega a un punto: se lanza un rayo hacia el sol y se mira si choca con el techo (con 5 rayos, para que el borde sea suave) */
function sol(x, y, z, s, M) {
  let libres = 0;
  for (let i = 0; i < 5; i++) {
    const t = (M.TZ + .5 - y) / s.y + (i - 2) * .35, px = x + s.x * t, pz = z + s.z * t;
    const qx = Math.abs(px) - (M.MX - M.RE), qz = Math.abs(pz) - (M.MY - M.RE);
    const d = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - M.RE;   // metros fuera del muro
    if (!(d > M.techo0 && d < M.techo1)) libres++;
  }
  return libres / 5;
}

/* M = medidas del estadio; atlas = la textura; U = uniformes compartidos (t, animo, ola) */
export function creaPublico(M, atlas, U, dirSol) {
  const pos = [], cara = [], dato = [];   // butaca (x,y,z), hacia dónde mira (x,z) y [quién, azar, azar, sol]
  let n = 0;
  for (const T of [M.BAJA, M.ALTA]) for (let i = 0; i < T.filas; i++) {
    const d = T.d0 + i * T.f + .5, y = T.h0 + i * T.a;
    for (const [x, z, nx, nz, recto] of fila(M.MX, M.MY, M.RE, d, .53)) {
      n++;
      const l = Math.abs(nx) > .999 ? z : x; if (recto && Math.abs((((l + 5) % 10) + 10) % 10 - 5) < .62) continue;   // escaleras
      const vacia = al(n * 1.7) > (T === M.BAJA ? .92 : .85);
      // cada persona se corre y se gira un poco: una fila perfecta delata al computador
      const c = (al(n * 2.3) - .5) * .09, g = (al(n * 3.9) - .5) * .35, cg = Math.cos(g), sg = Math.sin(g), fx = -nx, fz = -nz;
      pos.push(x - nz * c, y, z + nx * c); cara.push(fx * cg - fz * sg, fx * sg + fz * cg);
      dato.push(vacia ? -1 : Math.floor(al(n * 5.1) * COLS), al(n * 7.7), al(n * 9.2), sol(x, y + .9, z, dirSol, M));
    }
  }
  // el rectángulo: 1 m × 2 m, con los pies 10 cm sobre el borde de abajo (como en la foto)
  const geo = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 2).translate(0, .9, 0);
  geo.index = base.index; geo.setAttribute("position", base.attributes.position); geo.setAttribute("uv", base.attributes.uv);
  geo.setAttribute("asiento", new THREE.InstancedBufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute("cara", new THREE.InstancedBufferAttribute(new Float32Array(cara), 2));
  geo.setAttribute("dato", new THREE.InstancedBufferAttribute(new Float32Array(dato), 4));
  geo.instanceCount = dato.length / 4;
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U, atlas: { value: atlas } }, alphaToCoverage: true, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 asiento; attribute vec2 cara; attribute vec4 dato; uniform float t,animo,ola; varying vec2 vu; varying vec3 vc; varying float vd,vh;
      void main(){
        vec3 v=cameraPosition-asiento; v.y=0.; v=normalize(v); vec3 der=vec3(v.z,0.,-v.x);            // el cartel mira a la cámara, parado
        float giro=atan(dot(vec3(cara.x,0.,cara.y),der), dot(vec3(cara.x,0.,cara.y),v));                // cuánto está girada la persona respecto de quien la mira
        float yaw=clamp(floor((giro*57.29578+60.)/30.+.5),0.,4.);
        float quien=dato.x, s=dato.y, f=dato.z, pose=0., salto=0.;
        float lon=atan(asiento.x,-asiento.z)/6.2831853, ol=exp(-pow(abs(fract(lon-ola+.5)-.5)*16.,2.))*step(-1.,ola), an=max(animo,ol);   // la ola
        float salta=step(1.-max(0.,an-.45)*1.7,fract(s*7.3+f*3.1)), aplaude=step(1.-min(1.,an*1.25),fract(s*3.7+f*5.3));
        float pal=step(.5,fract(t*(3.2+1.1*f)+s*5.));
        if(salta>.5){ pose=2.; salto=.05*abs(sin(t*(8.+2.*f)+s*20.)); }
        else if(aplaude>.5) pose=pal;
        else if(fract(s*11.+floor(t*.11+f*4.)*.37)>.9) pose=1.;                                          // de vez en cuando alguien se acomoda
        vec2 celda = quien<0. ? vec2(yaw, 15.) : vec2(quien, pose*5.+yaw);                                // columna, fila (desde arriba)
        vu=vec2((celda.x+uv.x)/${COLS}., 1.-(celda.y+1.-uv.y)/${FILAS}.);
        float talla=1.08+.14*f;
        vec3 w=asiento+der*position.x*talla+vec3(0.,position.y*talla+salto,0.);
        // al sol o a la sombra del techo (la sombra es azulada: solo le llega el cielo)
        vc=mix(vec3(.24,.3,.46), vec3(.98,.9,.79), dato.w)*(.8+.4*s);
        vd=length(w-cameraPosition); vh=position.y;
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
        /* la tribuna es una foto proyectada sobre una forma simple que pasa 75 cm sobre cada escalón: sin esto le
           tapa el cuerpo a la gente y solo asoman las cabezas. Se adelanta SOLO la profundidad (no la posición),
           así cada persona se ve entera y se siguen tapando entre ellas en el orden correcto */
        vec4 cerca=projectionMatrix*viewMatrix*vec4(w+normalize(cameraPosition-w)*1.5,1.);
        gl_Position.z=cerca.z/cerca.w*gl_Position.w;
        if(quien<0.) gl_Position=vec4(2.,2.,2.,1.);                                   // butaca vacía: ya está en la foto del estadio
      }`,
    fragmentShader: `uniform sampler2D atlas; uniform float borroso; varying vec2 vu; varying vec3 vc; varying float vd,vh;
      void main(){
        if(vh<.5) discard;                                                                // las piernas las tapa la fila de adelante o la baranda
        vec4 a=texture2D(atlas,vu,.35+borroso*1.2);                                     // apenas suave, como en la tele: el público no va en foco
        float alfa=clamp((a.a-.45)/max(fwidth(a.a),.08)+.5,0.,1.); if(alfa<.02) discard;               // bordes nítidos
        vec3 c=pow(a.rgb,vec3(2.2))*vc; c=max(mix(vec3(dot(c,vec3(.3,.6,.1))),c,.84),0.)*.86; c*=mix(.52,1.,smoothstep(.25,1.15,vh));   // entre fila y fila hay sombra c=mix(c,vec3(.2,.27,.42),clamp((vd-18.)*.0022,0.,.12));      // el aire aclara lo lejano
        gl_FragColor=vec4(c,alfa);
      }`,
  });
  const malla = new THREE.Mesh(geo, mat); malla.frustumCulled = false; malla.userData.cuantos = geo.instanceCount;
  return malla;
}
