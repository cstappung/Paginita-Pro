/* El estadio en el navegador.

   colabtex/tenis3d/estadio.py trazó los rayos una vez y dejó una foto de 360° sacada desde el centro de la cancha.
   Aquí esa foto se proyecta sobre una forma simple con las mismas medidas: cada punto de la grada toma el pixel que
   se veía desde el centro. Así, al mover la cámara, la tribuna se corre como corresponde y no parece un telón.
   La gente va aparte (publico.js): un cartelito por butaca, y cada persona aplaude o salta por su cuenta.

   El piso, las líneas y la red sí son de verdad: están cerca y la luz les cambia con cada jugador que pasa. */
import * as THREE from "three";
import { creaPublico } from "./publico.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/* estas medidas son las de estadio.py: si cambian allá, cambian aquí */
const MX = 10.4, MY = 20.4, RE = 4, BAJA = { d0: 1.1, h0: 1.5, filas: 9, f: .86, a: .42 }, ALTA = { d0: 11.3, h0: 7.6, filas: 13, f: .84, a: .56 };
const OJO = new THREE.Vector3(0, 4, 0), LAT0 = -26, LAT1 = 40;
export const SOL = new THREE.Vector3(-.6, .68, .42).normalize(), MUNDO = 2;   // MUNDO: la foto guarda hasta 2× el blanco
const V2 = (a, b) => new THREE.Vector2(a, b);

function camino(paso) {   // [x, z, nx, nz] alrededor de la cancha
  const a = MX - RE, b = MY - RE, P = [], recta = (x0, z0, x1, z1, nx, nz) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / paso); for (let i = 0; i < n; i++) P.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, nx, nz]); }, arco = (cx, cz, g) => { const n = Math.ceil(RE * 1.6 / paso) * 2; for (let i = 0; i < n; i++) { const t = g + i / n * Math.PI / 2; P.push([cx + RE * Math.cos(t), cz + RE * Math.sin(t), Math.cos(t), Math.sin(t)]); } };
  recta(MX, -b, MX, b, 1, 0); arco(a, b, 0); recta(a, MY, -a, MY, 0, 1); arco(-a, b, Math.PI / 2); recta(-MX, b, -MX, -b, -1, 0); arco(-a, -b, Math.PI); recta(-a, -MY, a, -MY, 0, -1); arco(a, -b, Math.PI * 1.5); return P;
}
function faja(perfil, paso = 1) {
  const C = camino(paso), n = C.length, P = [], I = [];
  for (const [d, y] of perfil) for (const [x, z, nx, nz] of C) P.push(x + nx * d, y, z + nz * d);
  for (let k = 0; k < perfil.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = k * n + i, b = k * n + j; I.push(a, b, a + n, b, b + n, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
}

const RUIDO = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }`;
/* el cielo: azul que se aclara hacia el horizonte, el sol y nubes altas */
export const CIELO = `${RUIDO}
vec3 cielo(vec3 d, vec3 sol, float t){ float h=max(d.y,0.); vec3 c=mix(vec3(.62,.76,.93),vec3(.1,.27,.68),pow(smoothstep(0.,.85,h),.55)); float s=max(dot(d,sol),0.);
 c+=vec3(1.,.86,.66)*(.16*pow(s,6.)+.5*pow(s,90.)); vec2 q=d.xz/(h+.22)*1.35+vec2(t*.003,0.); float n=fbm(q+1.7*fbm(q*.6+3.)), k=smoothstep(.5,.86,n)*smoothstep(.03,.22,h); float l=fbm(q*2.1+9.);
 vec3 nube=mix(vec3(.72,.77,.85),vec3(1.5,1.46,1.4),smoothstep(.2,.75,l+.25*s)); return mix(c,nube,k*.86); }`;

const carga = (u, col) => new Promise((si, no) => new THREE.ImageBitmapLoader().setOptions({ premultiplyAlpha: "none", colorSpaceConversion: "none", imageOrientation: "flipY" }).load(u, b => { const t = new THREE.Texture(b); t.flipY = false; t.wrapS = THREE.RepeatWrapping; if (col === "n") { t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; } else { t.generateMipmaps = true; t.anisotropy = 4; } t.needsUpdate = true; si(t); }, undefined, no));

/* sombra de contacto: la mancha suave bajo cada cosa apoyada en el suelo. Sin ella, en la
   parte de la cancha que está a la sombra, todo parece flotar (ahí no hay sol que proyecte) */
let blandaTx = null;
export function sombraContacto(ancho, largo, fuerza = .5) {
  if (!blandaTx) { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(0,0,0,1)"); r.addColorStop(.45, "rgba(0,0,0,.7)"); r.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = r; x.fillRect(0, 0, 64, 64); blandaTx = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blandaTx, transparent: true, opacity: fuerza, depthWrite: false }));
  m.scale.set(ancho, 1, largo); m.position.y = .007; m.renderOrder = 1; return m;
}

/* un texto pintado sobre fondo de color, para el estampado de los bolsos y la hielera */
function estampa(texto, fondo, tinta) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 64; const x = c.getContext("2d"); x.fillStyle = fondo; x.fillRect(0, 0, 256, 64); x.fillStyle = tinta; x.font = "bold 30px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(texto, 128, 34, 236);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- pisos ---------- */
const PISO = { dura: { d: [.05, .19, .52], f: [.07, .27, .22], r: .6, g: .8 }, arcilla: { d: [.62, .22, .09], f: [.56, .195, .082], r: .96, g: 1.1 }, pasto: { d: [.125, .27, .045], f: [.11, .245, .04], r: .9, g: 1 } };

export async function creaEstadio(base, op = {}) {
  const g = new THREE.Group(), q = op.calidad ?? 2, arch = n => base + n + ".webp";
  const [p0, gente, luz] = await Promise.all([carga(arch("estadio")), carga(arch("gente")), carga(arch("luz"))]);
  gente.wrapS = THREE.ClampToEdgeWrapping; gente.anisotropy = 2;
  const U = { t: { value: 0 }, sol: { value: SOL }, ojo: { value: OJO }, p0: { value: p0 }, animo: { value: .12 }, ola: { value: -9 }, bri: { value: 1 }, borroso: { value: 0 } };

  // ---- tribunas
  const fb = BAJA.d0 + BAJA.filas * BAJA.f, zb = BAJA.h0 + BAJA.filas * BAJA.a, fa = ALTA.d0 + ALTA.filas * ALTA.f, za = ALTA.h0 + ALTA.filas * ALTA.a, TZ = za + 5.2;
  const obra = mergeGeometries([faja([[0, 0], [0, 1.16], [BAJA.d0 - .2, 1.5], [BAJA.d0 + .25, BAJA.h0 + .75], [fb, zb + .75], [fb + 1.7, zb + .9], [fb + 1.7, ALTA.h0 - 1.2], [ALTA.d0 - .55, ALTA.h0 - 1.15], [ALTA.d0 - .55, ALTA.h0 - .2], [ALTA.d0 - .2, ALTA.h0], [ALTA.d0 + .25, ALTA.h0 + .75], [fa, za + .75], [fa + .6, za + 2.1], [fa + 1.6, TZ - .7], [fa - 7.55, TZ + .9], [fa - 7.6, TZ + 1.3], [fa - 9.6, TZ + 30]])]);
  const GRADA = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: U, vertexShader: "varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }",
    fragmentShader: `varying vec3 w; uniform sampler2D p0; uniform vec3 ojo,sol; uniform float t,bri,borroso; ${CIELO}
    vec3 lee(vec4 c){ return pow(c.rgb,vec3(2.2))*${MUNDO.toFixed(1)}; }
    void main(){ vec3 d=normalize(w-ojo); float lo=atan(d.x,-d.z), la=asin(d.y); vec2 u=vec2(.5+lo/6.2831853,(la*57.29578-(${LAT0.toFixed(1)}))/${(LAT1 - LAT0).toFixed(1)});
      vec3 v=normalize(w-cameraPosition), fondo=cielo(v,sol,t); if(u.y>.995){ gl_FragColor=vec4(fondo,1.); return; }
      // las derivadas a mano: en la costura de la vuelta (u salta de 1 a 0) saldría una línea
      vec2 gx=dFdx(u), gy=dFdy(u); gx.x-=floor(gx.x+.5); gy.x-=floor(gy.x+.5); gx*=1.+borroso*2.; gy*=1.+borroso*2.;
      vec4 a=textureGrad(p0,u,gx,gy);
      float al=smoothstep(.02,.98,a.a); vec3 c=lee(a)*bri; c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.82)*.86; c=mix(c,vec3(.6,.72,.88),.00025*length(w-cameraPosition)); gl_FragColor=vec4(mix(fondo,c,al),1.); }` });
  const tri = new THREE.Mesh(obra, GRADA); tri.frustumCulled = false; g.add(tri);
  g.add(creaPublico({ MX, MY, RE, BAJA, ALTA, TZ, techo0: fa - 7.5, techo1: fa + 2.5 }, gente, U, SOL));

  // ---- piso: pintura, líneas con su desgaste, marcas de pelota y luz calculada
  const marcas = document.createElement("canvas"); marcas.width = 1024; marcas.height = 2048; const mx = marcas.getContext("2d"), tm = new THREE.CanvasTexture(marcas); mx.fillStyle = "#000"; mx.fillRect(0, 0, 1024, 2048);
  // el grano de cada superficie viene en una textura que se repite (texturas.py); solo se baja la que se usa
  const granos = {}, grano = n => granos[n] ||= carga(arch("piso_" + n)).then(x => { x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; x.needsUpdate = true; return x; });
  const tipoPiso = PISO[op.piso] ? op.piso : "dura", primero = await grano(tipoPiso); let quiero = tipoPiso;
  const P = { grano: { value: primero }, luz: { value: luz }, marcas: { value: tm }, cDentro: { value: new THREE.Color() }, cFuera: { value: new THREE.Color() }, tipo: { value: 0 }, gran: { value: .5 } };
  const mp = new THREE.MeshPhysicalMaterial({ roughness: .7, color: 0xffffff, specularIntensity: .2 });
  mp.onBeforeCompile = s => {
    Object.assign(s.uniforms, P); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 wp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 wp; uniform sampler2D luz,marcas,grano; uniform vec3 cDentro,cFuera; uniform float tipo,gran; float gL=0.,gD=0.; vec4 gZ, gG; ${RUIDO}
      float tramo(float x,float a,float b){ float w=fwidth(x)*.75+.0012; return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x)); }
      float lineas(vec2 p){ vec2 a=abs(p); float L=0.; L=max(L,tramo(a.x,4.065,4.115)*step(a.y,11.885)); L=max(L,tramo(a.x,5.435,5.485)*step(a.y,11.885)); L=max(L,tramo(a.y,11.785,11.885)*step(a.x,5.485)); L=max(L,tramo(a.y,6.35,6.4)*step(a.x,4.115)); L=max(L,tramo(p.x,-.025,.025)*step(a.y,6.4)); L=max(L,tramo(p.x,-.025,.025)*tramo(a.y,11.685,11.885)); return L; }
      // dos tamaños de la misma textura: el grano fino y, agrandada y girada, las manchas grandes (así no se nota la repetición)
      vec4 leeGrano(vec2 p){ return texture2D(grano,p*.5); }`)
      .replace("#include <color_fragment>", `vec2 p=wp.xz; gG=leeGrano(p); float ancha=texture2D(grano,mat2(.083,.056,-.056,.083)*p).b*2., lj=length(fwidth(p));
        float n1=fbm(p*.55), n2=fbm(p*3.1+7.), n3=clamp((gG.b*2.-1.)*5.+.5,0.,1.);
        float den=tramo(abs(p.x),-1.,5.53)*tramo(abs(p.y),-1.,11.93); vec3 c=mix(cFuera,cDentro,den);
        gL=lineas(p); float des=smoothstep(.62,.9,fbm(p*9.)+.25*n2*smoothstep(3.,0.,abs(abs(p.y)-11.8))); vec3 bl=vec3(.74,.75,.74)*(.93+.1*n2);
        if(tipo<.5){ c*=.74+.5*n1; c*=.9+.2*n3; c*=1.-.1*smoothstep(.5,.8,fbm(p*vec2(.9,.35)+20.)); c=mix(c,c*1.5+.016,smoothstep(.45,.8,n2)*.3); float raya=smoothstep(.72,.9,vn(vec2(p.x*1.7+3.*n1,p.y*9.+40.*n1)))*smoothstep(.55,.75,fbm(p*.9+4.)); c=mix(c,c*.72,raya*.5); float uso=exp(-pow((abs(p.y)-12.3)/1.1,2.))*exp(-pow(p.x/2.6,2.)); c=mix(c,c*1.45+.02,uso*.6*n2); c=mix(c,bl,gL*(1.-des*.28));
          float gast=exp(-pow((abs(p.y)-12.25)/.85,2.))*exp(-pow(p.x/3.4,2.))*smoothstep(.34,.72,fbm(p*vec2(2.3,3.4)+5.))*(1.-gL); c=mix(c,c*1.25+vec3(.075,.085,.095),gast*.75);
          // frenadas: rayas cortas de zapatilla, en manchones donde más se corre (detrás de cada línea de fondo)
          float zona=exp(-pow((abs(p.y)-12.4)/1.5,2.))*exp(-pow(p.x/4.2,2.)); vec2 ce=floor(p*3.2); float h=h21(ce), h2=h21(ce+17.), ang=(h2-.5)*2.4; vec2 q=p*3.2-ce-.5; q=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*q;
          float fren=step(1.-zona*.75,h)*smoothstep(.4,.1,abs(q.x))*smoothstep(.09,.01,abs(q.y+.05*q.x*q.x))*(.4+.6*h2); c=mix(c,vec3(.012,.014,.02),fren*.55*(1.-smoothstep(.01,.05,lj)));
          // huellas de pelota: manchitas tenues de pelusa, cada una con su tamaño y su giro, donde caen saques y fondos
          vec2 cb=floor(p*2.3); float hb=h21(cb+41.), pica=max(exp(-pow((abs(p.y)-5.2)/1.6,2.)),exp(-pow((abs(p.y)-10.4)/1.7,2.)))*step(abs(p.x),4.6); float ab=h21(cb+23.)*6.28; vec2 qb=p*2.3-cb-.5-(vec2(h21(cb+3.),h21(cb+9.))-.5)*.65; qb=mat2(cos(ab),sin(ab),-sin(ab),cos(ab))*qb*vec2(13.,8.)*(.75+.7*h21(cb+7.));
          float huella=step(1.-pica*.6,hb)*smoothstep(1.2,.2,length(qb))*smoothstep(.25,.75,vn(p*90.)+.25); c=mix(c,vec3(.3,.42,.32),huella*(.08+.2*h21(cb+5.))); }
        else if(tipo<1.5){ c*=.8+.4*n1; c*=.9+.2*n3; float ras=vn(vec2(p.x*3.+2.*n1,p.y*26.)); c*=.95+.09*ras; float uso=exp(-pow((abs(p.y)-12.4)/1.4,2.))*exp(-pow(p.x/3.,2.)); c=mix(c,c*.74,uso*.55*smoothstep(.35,.7,n2)); c=mix(c,mix(bl,c,.12+.5*des),gL); }
        else { float fr=step(.5,fract(abs(p.y)/2.38)), f2=step(.5,fract(p.x/1.37+.5)); c*=mix(.84,1.16,den>.5?fr:f2); c*=.78+.44*n1; c*=.72+.56*mix(vn(p*vec2(120.,260.)),.5,smoothstep(.003,.012,lj)); float uso=exp(-pow((abs(p.y)-12.2)/.9,2.))*exp(-pow(p.x/2.8,2.)); c=mix(c,vec3(.3,.235,.12)*(.8+.4*n2),uso*.8*smoothstep(.34,.66,n2)); c=mix(c,bl*.95,gL*(.8-.35*des)); }
        float m=texture2D(marcas,vec2(p.x/12.+.5,.5-p.y/28.)).r; c=mix(c,tipo<.5?vec3(.33,.42,.3):tipo<1.5?vec3(.3,.095,.04):vec3(.2,.24,.08),m*(tipo<.5?.3:.5));
        diffuseColor.rgb=c*(gG.b*2.)*mix(1.,ancha,.9); gZ=texture2D(luz,vec2(p.x/${(2 * MX).toFixed(2)}+.5,.5-p.y/${(2 * MY).toFixed(2)}));`)
      .replace("#include <normal_fragment_maps>", `{ vec2 n=(gG.rg*2.-1.)*gran*(1.-gL*.55); vec3 nw=normalize(vec3(n.x,sqrt(max(1.-dot(n,n),.05)),n.y)); normal=normalize((viewMatrix*vec4(nw,0.)).xyz); }`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(roughness,.55,gL*.5)+.12*(vn(wp.xz*2.)-.5);")
      // sol tapado por el techo y luz del cielo que dejan pasar las tribunas: las dos vienen del trazador de rayos
      .replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replace(/getDirectionalLightInfo\(\s*directionalLight,\s*directLight\s*\);/, m => m + " directLight.color*=gZ.r;").replace(/(getShadow\( directionalShadowMap[^;]*?\)) : 1\.0;/, "mix( 1.0, $1, 0.7 ) : 1.0;"))
      .replace("#include <lights_fragment_end>", "iblIrradiance*=gZ.g*1.12;\n#include <lights_fragment_end>\nreflectedLight.indirectSpecular*=.35+.65*gZ.g;");
  };
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(2 * MX + .1, 2 * MY + .1).rotateX(-Math.PI / 2), mp); piso.receiveShadow = true; g.add(piso);

  // ---- red: malla de verdad, que cuelga al centro
  /* Alto de la cinta: 1,07 m hacia los postes y .914 al centro. Cuelga en una curva (como un cable) y la tira
     del centro le da un pellizco chico. El motor usa dos rectas; la diferencia es de un par de centímetros. */
  const M = THREE.MeshPhysicalMaterial, alto = x => .925 + .145 * Math.pow(Math.min(Math.abs(x), 5.03) / 5.03, 1.4) - .011 * Math.exp(-x * x / .12);
  /* La red llega hasta los postes de dobles (6,4 m del centro), que es hasta donde el motor la hace chocar. */
  const PZ = 6.4, seg = 128, N = new THREE.PlaneGeometry(2 * PZ, 1, seg, 8); { const a = N.attributes.position, uv = N.attributes.uv; for (let i = 0; i < a.count; i++) { const x = a.getX(i), k = a.getY(i) + .5, y = .04 + k * (alto(x) - .08); a.setY(i, y); a.setZ(i, .012 * Math.sin(x * 1.7) * Math.sin(k * 3.14)); uv.setXY(i, x, k * .91); } N.computeVertexNormals(); }   // uv.y = k: los hilos horizontales siguen la curva de la cinta, como en una red colgada de verdad
  const uRed = { golpe: { value: new THREE.Vector4(0, 0, 0, 0) } }, mr = new M({ color: 0x15171a, roughness: .7, sheen: .3, sheenColor: new THREE.Color(0x555a60), side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const mueve = s => { Object.assign(s.uniforms, uRed); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vr; uniform vec4 golpe;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvr=uv; { vec2 q=vec2(position.x,position.y)-golpe.xy; transformed.z+=golpe.z*exp(-dot(q,q)*3.); }"); };
  /* La malla se dibuja en el sombreador: huecos de 4,45 cm, cordel con grosor, un nudo en cada cruce y las filas de
     arriba dobles. De lejos (cuando un hueco ya no cabe en un píxel) pasa a un velo parejo, sin dientes ni muaré. */
  mr.onBeforeCompile = s => { mueve(s); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vr;").replace("#include <alphamap_fragment>", `{ vec2 q=vr/.0445; q+=.035*sin(vr.yx*vec2(31.,17.));
      vec2 f=abs(fract(q)-.5), d=.5-f, w=max(fwidth(q),vec2(1e-4));
      float doble=smoothstep(.64,.67,vr.y), g=mix(.056,.1,doble);
      vec2 l=clamp((vec2(g)-d)/w+.5,0.,1.);                                   // un hilo a lo ancho y otro a lo alto
      float nudo=clamp((g*1.9-length(d))/max(w.x,w.y)+.5,0.,1.);              // el nudo del cruce
      float a=max(max(l.x,l.y),nudo), lejos=smoothstep(.25,.6,max(w.x,w.y));
      diffuseColor.a*=mix(a*.94, clamp(g*6.5,0.,.68), lejos); }`); };
  const malla = new THREE.Mesh(N, mr); malla.renderOrder = 2; const mdp = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: .5 }); mdp.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <alphatest_fragment>", "if(fract(gl_FragCoord.x*.5+gl_FragCoord.y*.37)>.3) discard;"); }; malla.customDepthMaterial = mdp; malla.castShadow = true; g.add(malla);

  /* La lona blanca de la cinta y de la tira: con sombra hacia abajo y dos costuras pintadas. */
  const lonaRed = (ancho, alt, vertical) => { const c = document.createElement("canvas"); c.width = vertical ? 64 : 256; c.height = vertical ? 256 : 64; const x = c.getContext("2d"), gr = vertical ? x.createLinearGradient(0, 0, 64, 0) : x.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, "#ffffff"); gr.addColorStop(.55, "#f3f3ee"); gr.addColorStop(1, "#cfd0ca"); x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = "rgba(90,92,88,.6)"; x.lineWidth = 2.5; x.setLineDash([11, 7]); for (const k of [.17, .83]) { x.beginPath(); if (vertical) { x.moveTo(64 * k, 0); x.lineTo(64 * k, 256); } else { x.moveTo(0, 64 * k); x.lineTo(256, 64 * k); } x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ancho, alt); t.anisotropy = 8; return new M({ map: t, roughness: .93, sheen: .2, emissive: 0x1a1b19 }); };
  const ne = new M({ color: 0x17181b, roughness: .55 }), hierro = new M({ color: 0x9aa0a6, roughness: .35, metalness: .85 });
  const verde = new M({ color: 0x15523f, roughness: .3, metalness: .4, clearcoat: .8, clearcoatRoughness: .2 });
  const pieza = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  /* La cinta: 7 cm de lona doblada sobre el cable, más gorda y redonda arriba. */
  const CINTA = .086, faz = new THREE.BoxGeometry(2 * PZ, CINTA, .016, seg, 4, 1); { const a = faz.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), k = y / CINTA + .5, grueso = k > .99 ? .5 : k > .7 ? 1.05 : .8; a.setY(i, y + alto(x) - CINTA / 2 + .0015 * Math.sin(x * 23) * Math.sin(x * 7.1)); a.setZ(i, a.getZ(i) * grueso); } faz.computeVertexNormals(); }
  pieza(faz, lonaRed(40, 1));
  /* La tira del centro: 5 cm, del mismo blanco, baja hasta el suelo y abraza la cinta por arriba. */
  const lonaTira = lonaRed(1, 4, true), h0 = alto(0);
  pieza(new THREE.BoxGeometry(.05, h0 - CINTA - .012, .004), lonaTira, 0, (h0 - CINTA) / 2 + .006, 0);                 // plana, como una correa
  pieza(new THREE.BoxGeometry(.05, CINTA, .018), lonaTira, 0, h0 - CINTA / 2 - .001, 0);                           // y pasa por encima de la cinta sin sobresalir
  pieza(new THREE.CylinderGeometry(.034, .04, .012, 20), hierro, 0, .006, 0);                                       // la placa en el suelo
  pieza(new THREE.TorusGeometry(.014, .0045, 8, 18), hierro, 0, .022, 0);                                           // y el gancho que la sujeta
  /* El dobladillo de abajo: una cuerda con un poco de onda, para que la malla no termine como cortada. */
  pieza(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 65 }, (_, i) => { const x = -PZ + i * PZ / 32; return new THREE.Vector3(x, .042 + .006 * Math.sin(x * 5.3) + .003 * Math.sin(x * 13.7), .012 * Math.sin(x * 1.7) * .1); })), 192, .012, 8), ne);
  /* Los postes de dobles: 10 cm de metal verde, con tapa, polea, placa, la manivela en uno y los amarres de la malla. */
  for (const s of [-1, 1]) { const px = s * (PZ + .062);
    pieza(new THREE.CylinderGeometry(.006, .006, .07, 10).rotateZ(Math.PI / 2), hierro, s * (PZ + .012), 1.052, 0);    // el cable que entra al poste
    pieza(new THREE.CylinderGeometry(.062, .062, 1.085, 32), verde, px, .542, 0);
    pieza(new THREE.SphereGeometry(.066, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), hierro, px, 1.085, 0);
    pieza(new THREE.CylinderGeometry(.115, .13, .025, 28), ne, px, .012, 0);
    pieza(new THREE.CylinderGeometry(.022, .022, .03, 18).rotateX(Math.PI / 2), hierro, px - s * .045, 1.05, 0);     // la polea del cable
    pieza(new THREE.BoxGeometry(.022, .92, .014), ne, s * (PZ - .006), .51, 0);                                    // el ribete del borde
    for (let k = 0; k < 6; k++) pieza(new THREE.BoxGeometry(.06, .012, .016), ne, s * (PZ + .012), .12 + k * .165, 0);   // los amarres
    const sombra = sombraContacto(.5, .5, .55); sombra.position.x = px; g.add(sombra);
  }
  pieza(new THREE.CylinderGeometry(.045, .045, .06, 20).rotateZ(Math.PI / 2), ne, PZ + .12, .74, 0);                // la caja de la manivela
  pieza(new THREE.BoxGeometry(.016, .15, .022), hierro, PZ + .16, .69, 0);
  pieza(new THREE.CylinderGeometry(.015, .015, .07, 14).rotateZ(Math.PI / 2), ne, PZ + .2, .625, 0);
  /* La sombra suave que la red deja en el suelo, a lo largo. */
  { const c = document.createElement("canvas"); c.width = 4; c.height = 64; const x = c.getContext("2d"), gr = x.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(.5, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(0, 0, 4, 64);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(2 * PZ, .46).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: .42, depthWrite: false })); s.position.y = .006; s.renderOrder = 1; g.add(s); }

  const bl = new M({ color: 0xf2f4f6, roughness: .4, clearcoat: .5 }), az = new M({ color: 0x123a7a, roughness: .45, clearcoat: .4 }), ma = new M({ color: 0x8a5a33, roughness: .5, clearcoat: .3 });
  const pon = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  // ---- silla del juez, bancos y bolsos: lo que hay al lado de toda cancha
  const tubo = (a, b, r, m) => { const d = new THREE.Vector3().subVectors(b, a), o = pon(new THREE.CylinderGeometry(r, r, d.length(), 10), m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; }, v = (x, y, z) => new THREE.Vector3(x, y, z), SX = -7.1;
  for (const z of [-.42, .42]) { tubo(v(SX + .55, 0, z * 1.15), v(SX + .2, 1.85, z * .75), .022, bl); tubo(v(SX - .65, 0, z * 1.15), v(SX - .28, 1.85, z * .75), .022, bl); } for (let i = 1; i < 6; i++) { const k = i / 6; tubo(v(SX + .55 - .35 * k, 1.85 * k, -.48 + .17 * k), v(SX + .55 - .35 * k, 1.85 * k, .48 - .17 * k), .017, bl); }
  pon(new THREE.BoxGeometry(.56, .05, .7), az, SX - .04, 1.88, 0); pon(new THREE.BoxGeometry(.05, .6, .6), az, SX - .3, 2.2, 0, 0, 0, .12); for (const z of [-.33, .33]) { pon(new THREE.BoxGeometry(.5, .04, .07), az, SX - .02, 2.16, z); tubo(v(SX + .18, 1.9, z), v(SX + .18, 2.16, z), .014, bl); }
  for (const z of [-2.9, 2.9]) { for (let k = 0; k < 4; k++) pon(new THREE.BoxGeometry(.1, .035, 1.7), ma, SX - .5 + k * .115, .45, z); for (let k = 0; k < 3; k++) pon(new THREE.BoxGeometry(.03, .09, 1.7), ma, SX - .58 - k * .03, .6 + k * .13, z, 0, 0, .2); for (const s of [-.7, .7]) { pon(new THREE.BoxGeometry(.5, .04, .05), ne, SX - .34, .42, z + s); tubo(v(SX - .12, 0, z + s), v(SX - .12, .42, z + s), .018, ne); tubo(v(SX - .55, 0, z + s), v(SX - .66, .95, z + s), .018, ne); }
    // bolso raquetero: cuerpo blando, cierre, asas y el nombre impreso a los costados
    const lona = new M({ color: z < 0 ? 0xa3141c : 0x10316e, roughness: .72, sheen: .5 }), bx = SX + .22, bz = z + .3;
    pon(new RoundedBoxGeometry(.34, .27, .82, 4, .11), lona, bx, .135, bz);
    pon(new THREE.BoxGeometry(.022, .012, .68), ne, bx, .272, bz);                                  // el cierre
    for (const d of [-.17, .17]) pon(new THREE.TorusGeometry(.085, .011, 8, 20, Math.PI), ne, bx, .255, bz + d, 0, Math.PI / 2, 0);   // las asas
    pon(new THREE.PlaneGeometry(.5, .11), new M({ map: estampa("PAGINITA PRO", z < 0 ? "#a3141c" : "#10316e", "#f2f4f6"), roughness: .7 }), bx + .172, .14, bz, 0, Math.PI / 2, 0);
    // hielera con tapa blanca, botellas y una toalla colgada del respaldo
    const hz = z + Math.sign(z) * 1.3;
    pon(new RoundedBoxGeometry(.38, .36, .52, 3, .04), az, SX - .3, .18, hz); pon(new RoundedBoxGeometry(.4, .07, .54, 3, .025), bl, SX - .3, .39, hz);
    pon(new THREE.PlaneGeometry(.4, .1), new M({ map: estampa("★ TENIS ★", "#123a7a", "#ffd046"), roughness: .6 }), SX - .108, .19, hz, 0, Math.PI / 2, 0);
    for (const [dx, dz, col] of [[-.34, -.07, 0x2fa8e0], [-.24, .09, 0xf08a1c], [-.4, .13, 0x2fa8e0]]) { const b = new M({ color: col, roughness: .18, transmission: 0, clearcoat: 1, transparent: true, opacity: .85 }); pon(new THREE.CylinderGeometry(.034, .034, .19, 14), b, SX + dx, .52, hz + dz); pon(new THREE.CylinderGeometry(.018, .018, .035, 10), bl, SX + dx, .635, hz + dz); }
    const toalla = new M({ color: 0xf4f1ea, roughness: .95, sheen: 1, sheenRoughness: .9 });
    pon(new RoundedBoxGeometry(.04, .5, .34, 2, .018), toalla, SX - .585, .72, z + .42, 0, 0, .18); pon(new RoundedBoxGeometry(.13, .035, .34, 2, .015), toalla, SX - .65, .975, z + .42);
    for (const [sx, sz, a, l] of [[bx, bz, .62, 1.12], [SX - .3, hz, .62, .78], [SX - .3, z, .95, 2.1]]) { const s = sombraContacto(a, l, .6); s.position.x = sx; s.position.z = sz; g.add(s); } }
  { const s = sombraContacto(1.7, 1.5, .4); s.position.x = SX - .06; g.add(s); }                     // bajo la silla del juez

  const E = {
    grupo: g, U, sol: null,
    piso(t) { const c = PISO[t] || PISO.dura; P.cDentro.value.setRGB(...c.d); P.cFuera.value.setRGB(...c.f); quiero = PISO[t] ? t : "dura"; grano(quiero).then(x => { if (quiero === (PISO[t] ? t : "dura")) P.grano.value = x; }); P.tipo.value = t === "arcilla" ? 1 : t === "pasto" ? 2 : 0; P.gran.value = c.g; mp.roughness = c.r; mx.fillStyle = "#000"; mx.fillRect(0, 0, 1024, 2048); tm.needsUpdate = true; },
    /* la huella que deja la pelota al botar; en arcilla se ve de verdad */
    marca(x, z, vx, vz) { const s = 1024 / 12; mx.save(); mx.translate((x + 6) * s, (z + 14) * 2048 / 28); mx.rotate(Math.atan2(vz, vx)); const r = mx.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, "rgba(255,255,255,.9)"); r.addColorStop(.7, "rgba(255,255,255,.6)"); r.addColorStop(1, "rgba(255,255,255,0)"); mx.scale(7, 3.2); mx.fillStyle = r; mx.beginPath(); mx.arc(0, 0, 1, 0, 7); mx.fill(); mx.restore(); tm.needsUpdate = true; },
    golpeRed(x, y, f) { uRed.golpe.value.set(x, y, f, 0); E.osc = { f, t: 0 }; },
    /* el ánimo del público, 0 a 1: sube de golpe y se va calmando solo */
    anima(a) { E.meta = Math.max(E.meta || 0, a); }, ola() { U.ola.value = -.1; },
    paso(t, dt) { U.t.value = t; E.meta = Math.max(.08, (E.meta || 0) - dt * .22); U.animo.value += (E.meta - U.animo.value) * (1 - Math.exp(-dt * 5)); if (U.ola.value > -1) { U.ola.value += dt * .12; if (U.ola.value > 2) U.ola.value = -9; } if (E.osc) { E.osc.t += dt; uRed.golpe.value.z = E.osc.f * Math.exp(-E.osc.t * 4) * Math.cos(E.osc.t * 22); if (E.osc.t > 1.6) { uRed.golpe.value.z = 0; E.osc = null; } } },
  };
  E.piso(op.piso || "dura"); return E;
}

/* luz del cielo y de las tribunas sobre los jugadores: la propia foto, como mapa de reflejos */
export function ambiente(render, estadio) {
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(render), m = estadio.grupo.children[0].clone(); s.add(m);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(21, 41).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(.09, .2, .42) })); s.add(suelo);
  const cam = pm.fromScene(s, 0, .1, 120); pm.dispose(); return cam.texture;
}
