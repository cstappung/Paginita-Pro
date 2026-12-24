/* Del lienzo a los ojos: brillo de los tubos, exposición que se adapta, grano,
   viñeta y lo que tapa la vista (rendijas del casillero, el apagón). */
import * as THREE from "three";
const V = "varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }";

export function crea(ctx) {
  const R = ctx.render, esc = new THREE.Scene(), cam = new THREE.Camera(), tri = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); tri.frustumCulled = false; esc.add(tri);
  const op = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  let base = null, pir = [], cal = null;
  const mat = (f, un) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: un, depthTest: false, depthWrite: false });
  const baja = mat(`uniform sampler2D t; uniform vec2 p; uniform float um; varying vec2 u; void main() { vec3 c = (texture2D(t, u + p * vec2(-1., -1.)).rgb + texture2D(t, u + p * vec2(1., -1.)).rgb + texture2D(t, u + p * vec2(-1., 1.)).rgb + texture2D(t, u + p * vec2(1., 1.)).rgb) * .25; if (um > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(um, um * 4., l); c = min(c, vec3(14.)); } gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, p: { value: new THREE.Vector2() }, um: { value: 0 } });
  const sube = mat(`uniform sampler2D t; uniform vec2 p; varying vec2 u; void main() { vec3 c = texture2D(t, u).rgb * 4.; c += (texture2D(t, u + vec2(p.x, 0.)).rgb + texture2D(t, u - vec2(p.x, 0.)).rgb + texture2D(t, u + vec2(0., p.y)).rgb + texture2D(t, u - vec2(0., p.y)).rgb) * 2.; c += texture2D(t, u + p).rgb + texture2D(t, u - p).rgb + texture2D(t, u + vec2(p.x, -p.y)).rgb + texture2D(t, u + vec2(-p.x, p.y)).rgb; gl_FragColor = vec4(c / 16. * .72, 1.); }`, { t: { value: null }, p: { value: new THREE.Vector2() } });
  sube.blending = THREE.AdditiveBlending; sube.transparent = true;
  const fin = mat(/* glsl */`
    uniform sampler2D t, b; uniform float ex, T, grano, vin, neg, rend, asp, alr, rojo, br, mie, lat, can, ojo, brasa, bajo; uniform vec2 mir; varying vec2 u;
    float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec3 tono(vec3 x) { x *= .82; vec3 a = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); return clamp(a, 0., 1.); }
    void main() {
      vec2 c = u - .5; float r2 = dot(c * vec2(asp, 1.), c * vec2(asp, 1.)); vec2 v = c * (1. + .028 * r2 + alr * .02 * sin(T * 7.) * r2) / (1. + .012 * (asp * asp + 1.)) + .5; 
      // El miedo: la vista late, se desdobla, los bordes ondulan y se cierran
      if (mie > .01) { float bo = smoothstep(.02, .55, r2); v -= c * lat * (.012 + .022 * mie) * mie; v += mie * mie * bo * .0075 * vec2(sin(u.y * 8. + T * 1.9) + .5 * sin(u.y * 17. - T * 2.7), cos(u.x * 7. + T * 1.6) + .5 * sin(u.x * 15. + T * 2.3)); }
      if (bajo > .5) v += .006 * vec2(sin(u.y * 11. + T * 2.1) + .5 * sin(u.y * 23. - T * 3.), cos(u.x * 9. + T * 1.7)); // bajo el agua
      vec2 d = c * r2 * (.0032 + alr * .006 + mie * mie * .020 + lat * mie * .008);
      vec3 q = vec3(texture2D(t, v + d).r, texture2D(t, v).g, texture2D(t, v - d).b); q += texture2D(b, v).rgb * br;
      if (mie > .01) {
        float a = T * .75, k = mie * mie; vec2 o1 = vec2(cos(a), .45 * sin(a * 1.3)) * (.0035 + .0062 * k + lat * .004) * k;
        vec3 g1 = texture2D(t, v + o1).rgb, g2 = texture2D(t, v - o1).rgb; q = mix(q, (g1 + g2) * .5, .52 * smoothstep(.12, .7, mie) * (1. - .35 * smoothstep(.75, 1., mie)));
        vec2 z = c * smoothstep(.03, .6, r2) * k * .034 * (.75 + .5 * h(gl_FragCoord.xy + T)); vec3 s = texture2D(t, v - z).rgb + texture2D(t, v - z * 2.).rgb + texture2D(t, v - z * 3.).rgb; q = mix(q, s / 3., smoothstep(.06, .5, r2) * mie * .8);
      }
      if (bajo > .5) { q = (q * 2. + texture2D(t, v + vec2(.004, .002)).rgb + texture2D(t, v - vec2(.003, .004)).rgb) * .25 + texture2D(b, v).rgb * .06; q *= vec3(.62, 1.02, .98) * (1. - .45 * smoothstep(.1, .8, r2)); }
      q *= ex; float l0 = dot(q, vec3(.25, .65, .1));
      q = mix(vec3(l0) * vec3(.88, .98, 1.12), q, clamp(.45 + l0 * 9., .0, 1.) * (1. - alr * .22));   // con poca luz se pierde el color
      q *= 1. - vin * smoothstep(.10, .95, r2 * 1.25) - alr * .35 * smoothstep(.05, .7, r2);
      { float tun = max(mie * mie * .62, can * .42); q *= 1. - tun * smoothstep(.55 - mie * .30 - lat * .10, 1.05 - mie * .25, sqrt(r2) * 1.15); }
      q = mix(q, vec3(dot(q, vec3(.3, .6, .1))) * vec3(1.06, .98, .90), mie * .42);
      if (rend > 0.) { // las rendijas de la puerta del casillero
        vec2 p = c * vec2(asp, 1.) + mir * vec2(.55, .5); float f = (p.y + .012) / .078, k = abs(fract(f) - .5); float dentro = smoothstep(.27, .20, k) * step(-3., f) * step(f, 3.) * smoothstep(.62, .60, abs(p.x + .0));
        float rj = smoothstep(.12, .27, k) * step(-3.2, f) * step(f, 3.2) * smoothstep(.65, .6, abs(p.x)); q = mix(q, q * dentro + rj * .02 * q + vec3(.0012, .0011, .0009) * (.6 + .4 * h(floor(gl_FragCoord.xy / 2.))), rend); }
      if (ojo > .003) { // los párpados: se juntan un poco bajo el centro, y a través de ellos queda un rojo si hay luz cerca
        float cu = .16 * c.x * c.x, a = smoothstep(-.05, .03, (mix(.62, -.17, ojo) + cu) - c.y), e2 = smoothstep(-.05, .03, c.y - (mix(-.62, .02, ojo) - cu * .5)); float ab = a * e2; vec3 pa = vec3(.020, .0045, .0022) * (brasa * (1.2 - r2) + .03) * (.8 + .3 * h(floor(gl_FragCoord.xy / 3.) + floor(T * 9.))); q = mix(pa, q * mix(1., .4, ojo), ab); }
      q = tono(q); q = mix(q, vec3(q.r * .8 + .05, q.g * .15, q.b * .12), rojo * smoothstep(.0, .5, r2 + rojo * .25));
      q = pow(q, vec3(1. / 2.2)); float g = h(gl_FragCoord.xy + fract(T * 7.13) * 911.) + h(gl_FragCoord.xy * 1.37 + fract(T * 3.7) * 377.) - 1.; q += g * grano * (.55 + .75 * (1. - clamp(l0, 0., 1.)));
      gl_FragColor = vec4(q * (1. - neg), 1.); }`, { t: { value: null }, b: { value: null }, ex: { value: 1 }, T: { value: 0 }, grano: { value: 0.05 }, vin: { value: 0.55 }, neg: { value: 1 }, rend: { value: 0 }, asp: { value: 1.7 }, alr: { value: 0 }, rojo: { value: 0 }, br: { value: 0.055 }, mie: { value: 0 }, lat: { value: 0 }, can: { value: 0 }, ojo: { value: 0 }, brasa: { value: 0 }, bajo: { value: 0 }, mir: { value: new THREE.Vector2() } });
  const pasa = (m, a) => { tri.material = m; R.setRenderTarget(a); R.render(esc, cam); };
  let W = 0, H = 0;
  function mide(w, h, c) {
    if (w === W && h === H && c === cal) return; W = w; H = h; cal = c;
    if (base) base.dispose(); pir.forEach(p => p.dispose()); pir = [];
    base = new THREE.WebGLRenderTarget(w, h, { ...op, depthBuffer: true, samples: c === "alta" ? 4 : c === "media" ? 2 : 0 });
    let a = w, b = h; for (let i = 0; i < (c === "baja" ? 4 : 6); i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); pir.push(new THREE.WebGLRenderTarget(a, b, op)); }
    fin.uniforms.asp.value = w / h;
  }
  return {
    mide, u: fin.uniforms,
    pinta(escena, camara) {
      R.setRenderTarget(base); R.clear(); R.render(escena, camara); R.autoClear = false;
      let a = base; pir.forEach((p, i) => { baja.uniforms.t.value = a.texture; baja.uniforms.p.value.set(0.5 / (a.width || W), 0.5 / (a.height || H)); baja.uniforms.um.value = i ? 0 : 0.7; pasa(baja, p); a = p; });
      for (let i = pir.length - 1; i > 0; i--) { sube.uniforms.t.value = pir[i].texture; sube.uniforms.p.value.set(1 / pir[i].width, 1 / pir[i].height); pasa(sube, pir[i - 1]); }
      fin.uniforms.t.value = base.texture; fin.uniforms.b.value = pir[0].texture; pasa(fin, null); R.autoClear = true;
    },
  };
}
