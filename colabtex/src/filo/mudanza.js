/* FILO: «Sin fin» corre pedazos de ciudad. La ciudad se baja y se arma con los
   tramos lejos unos de otros (niveles/sinfin.json, `aparte` metros en x) y aquí
   se los lleva, en la tarjeta, al lugar que dice el motor (`est.inf.puestos`).
   Cada cosa se anota una vez con su lugar original y se le suma el corrimiento
   del tramo al que pertenece; lo que no está puesto se entierra. Mover un tramo
   es volver a subir ~1 MB, y pasa una vez cada diez segundos. */
const HONDO = -9000;

export function crea(aparte, cuantos) {
  const cosas = [], sect = [], ahora = Array(cuantos).fill(null), de = x => Math.round(x / aparte);
  const y = {
    /* Un atributo cuyos primeros tres números son x, y, z de cada elemento. */
    puntos(at, lejos = null) { const n = at.count, s = at.itemSize, k = Array.from({ length: cuantos }, () => []); for (let i = 0; i < n; i++) { const q = lejos ? lejos(i) : de(at.array[i * s]); if (k[q]) k[q].push(i); } cosas.push({ at, s, base: at.array.slice(), k }); },
    /* Objetos con posición: {x,y,z} de three o un arreglo que parte con x, y, z. */
    lista(L, lee) { const base = L.map(o => { const p = lee(o); return Array.isArray(p) ? p.slice(0, 3) : [p.x, p.y, p.z]; }), k = Array.from({ length: cuantos }, () => []); base.forEach((b, i) => k[de(b[0])]?.push(i)); cosas.push({ L, lee, base, k }); },
    sector(s) { const g = []; for (const n in s.G) { const h = s.G[n].geometry; g.push({ h, base: h.attributes.position.array.slice(), c: h.boundingSphere.center.clone() }); h.boundingBox = null; } sect[s.k] = { s, g, a: s.c.min.clone(), b: s.c.max.clone() }; },
    /* Lleva el tramo k a (x, y, z); sin lugar, lo guarda. */
    pon(k, p) {
      const v = ahora[k], q = p ? [p.x - k * aparte, p.y, p.z] : null; if (q ? v && v[0] === q[0] && v[1] === q[1] && v[2] === q[2] : v === undefined) return; ahora[k] = q || undefined; const [X, Y, Z] = q || [0, HONDO, 0];
      for (const c of cosas) for (const i of c.k[k]) {
        if (c.at) { const j = i * c.s, a = c.at.array, b = c.base; a[j] = b[j] + X; a[j + 1] = b[j + 1] + Y; a[j + 2] = b[j + 2] + Z; c.at.needsUpdate = true; }
        else { const o = c.lee(c.L[i]), b = c.base[i]; if (Array.isArray(o)) { o[0] = b[0] + X; o[1] = b[1] + Y; o[2] = b[2] + Z; } else o.set(b[0] + X, b[1] + Y, b[2] + Z); }
      }
      const s = sect[k]; if (!s) return; s.s.puesto = !!q; if (!q) return;
      for (const { h, base, c } of s.g) { const at = h.attributes.position, a = at.array; for (let i = 0; i < a.length; i += 3) { a[i] = base[i] + X; a[i + 1] = base[i + 1] + Y; a[i + 2] = base[i + 2] + Z; } at.needsUpdate = true; h.boundingSphere.center.set(c.x + X, c.y + Y, c.z + Z); }
      s.s.c.min.set(s.a.x + X, s.a.y + Y, s.a.z + Z); s.s.c.max.set(s.b.x + X, s.b.y + Y, s.b.z + Z);
    },
    /* Deja la ciudad como dice el motor. */
    acomoda(puestos) { for (let k = 0; k < cuantos; k++) y.pon(k, puestos.find(p => p.k === k)); },
  };
  return y;
}
