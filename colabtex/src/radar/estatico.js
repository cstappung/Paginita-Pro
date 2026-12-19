// Radar en Paginita Pro: responde lo que la app pide a /api/... con los archivos publicados en Firebase Storage
// (RADAR_NUBE.leer) y lo de cada cuenta con RADAR_NUBE.rutas (nube.js), y dibuja un mapa base propio a partir de
// OpenStreetMap (mapabase.json, calles.json). Viene de web/estatico/estatico.js de la app original.
import { leer as leerNube, rutas as rutasNube } from "./nube.js";
(() => {
  const root = document.documentElement;
  if (!root.dataset.theme) root.dataset.theme = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  document.body.classList.add("estatico");

  const realFetch = window.fetch.bind(window);
  const cache = {};
  const file = (name) => (cache[name] ??= leerNube(name).catch((e) => { delete cache[name]; throw e; }));
  // Al llegar datos nuevos se olvida lo leído (lo llama radar-main.js)
  window.RADAR_OLVIDAR = () => { for (const k of Object.keys(cache)) if (k !== "mapabase" && k !== "calles") delete cache[k]; };

  // ------------------------------------------------------------------ avisos
  let listings = null, pos = null;
  async function data() {
    const { partes, n, ...meta } = await file("meta");
    const cols = Object.assign({}, ...(await Promise.all(Array.from({ length: partes }, (_, i) => file(`avisos-${i}`)))));
    listings = Array.from({ length: n }, () => ({}));
    for (const [k, { d, v, b }] of Object.entries(cols)) {
      for (let i = 0; i < n; i++) if (v[i] !== null) listings[i][k] = d ? d[v[i]] : b ? !!v[i] : v[i];
    }
    for (let i = 0; i < partes; i++) delete cache[`avisos-${i}`];
    pos = new Map(listings.map((l, i) => [l.id, i]));
    return { ...meta, listings };
  }

  // ------------------------------------------------------------------ ficha: lo mismo que listing_detail en analysis.py
  const grp = (pt) => (["departamento", "casa", "oficina"].includes(pt) ? pt : "otro");
  const KX = Math.cos((33.45 * Math.PI) / 180) * 111320, KY = 110540;
  const dist = (a, b) => Math.hypot((a.lng - b.lng) * KX, (a.lat - b.lat) * KY);

  function nearest(l, op, lo, hi, n, dorms) {
    if (l.lat == null || !l.area) return [];
    const g = grp(l.pt), out = [];
    for (const x of listings) {
      if (x.op !== op || x.id === l.id || !x.valid || x.outlier || !x.exact || grp(x.pt) !== g) continue;
      const q = x.area / l.area;
      if (!(q >= lo && q <= hi)) continue;
      if (dorms && l.dorms != null && x.dorms != null && Math.abs(x.dorms - l.dorms) > 1) continue;
      const m = dist(l, x);
      if (m <= 2500) out.push([m, x]);
    }
    return out.sort((a, b) => a[0] - b[0]).slice(0, n).map(([m, x]) => ({ ...x, dist_m: Math.floor(m) }));
  }

  function cerca(l, pois) {
    if (l.lat == null || !pois) return {};
    const by = {};
    for (const p of pois.items) (by[p.c] ??= []).push([dist(l, p), p]);
    return Object.fromEntries(Object.entries(by).map(([c, v]) => {
      v.sort((a, b) => a[0] - b[0]);
      let rows = v.slice(0, 3).filter(([m]) => m <= 2000);
      if (c === "metro" && !rows.length) rows = v.slice(0, 1);
      return [c, rows.map(([m, p]) => ({ n: p.n, m: Math.floor(m), lat: p.lat, lng: p.lng }))];
    }));
  }

  async function detail(id) {
    const i = pos.get(id), l = listings[i];
    const [f, ent, pois, meta] = await Promise.all([file("fichas"), file("entorno"), file("pois").catch(() => null), file("meta")]);
    const e = { exacta: !!l.exact };
    const cc = ent.seguridad, c = cc?.comunas[l.comuna];
    if (c) e.comuna = { ...c, n: cc.n, anios: cc.anios, mediana: cc.mediana, hasta: cc.hasta };
    if (l.exact) {
      if (f.delitos[i]) e.delitos = { desde: f.delitos_desde, hasta: f.delitos_hasta, casos: f.tipos_delito.map((n, k) => ({ n, v: f.delitos[i][k], med: f.delitos_med[k] })) };
      if (f.riesgos[i]) e.riesgos = f.riesgos[i].map((k) => f.tablas.riesgos[k]);
      e.zona = f.zona[i] == null ? null : f.tablas.zonas[f.zona[i]];
    }
    if (f.pagado[i] != null) e.pagado = { ...f.tablas.pagado[f.pagado[i]], ...f.ventanas[grp(l.pt)], brecha: meta.brechas[`${grp(l.pt)}|${l.comuna}`] };
    const h = f.historial[id] || [[l.first_seen, l.cur === "UF" ? l.price_uf : l.price_clp, l.cur]];
    return {
      listing: l, comparables: nearest(l, l.op, 0.65, 1.5, 10, true),
      comparables_arriendo: l.op === "venta" ? nearest(l, "arriendo", 0.6, 1.6, 6, false) : [],
      historial: h.map(([fecha, valor, moneda]) => ({ fecha, valor, moneda })), cerca: cerca(l, pois), entorno: e, uf: meta.uf,
    };
  }

  const ROUTES = {
    data, entorno: () => file("entorno"), riesgos: () => file("riesgos"), pois: () => file("pois"), buses: () => file("buses"),
  };
  window.fetch = async (url, opts) => {
    const m = /^\/api\/([a-z]+)(?:\/([^?]*))?/.exec(String(url));
    if (!m) return realFetch(url, opts);
    if (m[1] === "listing") return ok(await detail(decodeURIComponent(m[2])));
    if (!ROUTES[m[1]]) return ok(await rutasNube(url, opts));      // favoritos, notas y alertas: la cuenta de cada uno
    return ok(await ROUTES[m[1]]());
  };
  const ok = (d) => ({ ok: true, status: 200, json: async () => d });

  // ------------------------------------------------------------------ guardar el CSV (en un artifact no funcionan los enlaces de descarga)
  window.RADAR_SAVE = async (filename, text) => {
    if (!window.claude) {      // publicada en un sitio normal
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      return "";
    }
    try {
      const dl = await window.claude?.use("downloads");
      if (!dl) return "Esta vista no permite guardar archivos.";
      await dl.save({ filename, data: text });
      return "";
    } catch (e) { return e?.code === "declined" ? "" : "No se guardó el archivo."; }
  };

  // ------------------------------------------------------------------ mapa base vectorial
  const COLORS = {
    light: { bg: "#f3f1ea", agua: "#a9cfe6", verde: "#d3e6c2", calle: "#ffffff", borde: "#d8d4c8", via: ["#f0a85a", "#f7cf7a", "#fbe7ae", "#ffffff"], viaB: ["#c98435", "#d6ab52", "#d9c485", "#cfcabc"], lim: "#8f7fa8", txt: "#57544b", halo: "#ffffff" },
    dark: { bg: "#1d1f21", agua: "#1d3a4d", verde: "#22351f", calle: "#34373a", borde: "#1d1f21", via: ["#8a6330", "#6f5a34", "#55503c", "#424549"], viaB: ["#1d1f21", "#1d1f21", "#1d1f21", "#1d1f21"], lim: "#7c6f94", txt: "#b5b2a8", halo: "#1d1f21" },
  };
  /** Enteros en diferencias -> coordenadas del mundo entre 0 y 1 (Mercator) y su caja */
  function decode(a) {
    const p = new Float64Array(a.length);
    let la = 0, lo = 0, x0 = 2, y0 = 2, x1 = -1, y1 = -1;
    for (let i = 0; i < a.length; i += 2) {
      la += a[i]; lo += a[i + 1];
      const s = Math.sin((la / 1e5) * Math.PI / 180);
      const x = lo / 1e5 / 360 + 0.5, y = 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI);
      p[i] = x; p[i + 1] = y;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { p, x0, y0, x1, y1 };
  }

  let base = null, streets = null;
  const loadBase = () => (base ??= file("mapabase").then((d) => ({
    vias: d.vias.map(([k, n, a]) => ({ k, n: n < 0 ? "" : d.nombres[n], ...decode(a) })).sort((a, b) => b.k - a.k),
    agua: d.agua.map(decode), rios: d.rios.map(decode), verde: d.verde.map(decode), limites: d.limites.map(decode),
  })));
  const loadStreets = () => (streets ??= file("calles").then((d) => d.calles.map(([n, a]) => ({ n: n < 0 ? "" : d.nombres[n], ...decode(a) }))));

  const Vector = L.GridLayer.extend({
    createTile(co, done) {
      const size = 256, dpr = Math.min(2, window.devicePixelRatio || 1);
      const cv = document.createElement("canvas");
      cv.width = cv.height = size * dpr;
      const need = [loadBase(), co.z >= 14 ? loadStreets().catch(() => []) : []];
      Promise.all(need).then(([b, st]) => { this._paint(cv, co, b, st, dpr, size); done(null, cv); }).catch((e) => done(e, cv));
      return cv;
    },
    _paint(cv, { x, y, z }, b, st, dpr, size) {
      const c = cv.getContext("2d"), C = COLORS[this.options.look];
      const S = size * 2 ** z, ox = x * size, oy = y * size, m = 12 / S;
      const vx0 = ox / S - m, vy0 = oy / S - m, vx1 = (ox + size) / S + m, vy1 = (oy + size) / S + m;
      const see = (L_) => L_.filter((f) => f.x1 > vx0 && f.x0 < vx1 && f.y1 > vy0 && f.y0 < vy1);
      const path = (f) => { const p = f.p; c.moveTo(p[0] * S - ox, p[1] * S - oy); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i] * S - ox, p[i + 1] * S - oy); };
      const draw = (L_, color, w, fill) => {
        c.beginPath();
        L_.forEach(path);
        if (fill) { c.fillStyle = color; c.fill("evenodd"); } else { c.strokeStyle = color; c.lineWidth = w; c.stroke(); }
      };
      c.scale(dpr, dpr);
      c.lineCap = c.lineJoin = "round";
      c.fillStyle = C.bg;
      c.fillRect(0, 0, size, size);
      draw(see(b.verde), C.verde, 0, true);
      draw(see(b.agua), C.agua, 0, true);
      draw(see(b.rios), C.agua, z >= 14 ? 4 : 2);
      const g = 2 ** ((z - 15) / 1.6), small = see(st), vias = see(b.vias);
      if (small.length) { if (z >= 15) draw(small, C.borde, 7 * g + 1.6); draw(small, C.calle, Math.max(1, 7 * g)); }
      const W = [13, 11, 9, 8].map((v) => Math.max(0.8, v * g)), maxK = z >= 13 ? 3 : z >= 11 ? 2 : 1;
      for (const pass of [0, 1]) for (let k = maxK; k >= 0; k--) {
        const V = vias.filter((f) => f.k === k);
        if (pass === 0) { if (z >= 13) draw(V, C.viaB[k], W[k] + 1.8); } else draw(V, C.via[k], W[k]);
      }
      c.setLineDash([6, 5]);
      draw(see(b.limites), C.lim, 1.2);
      c.setLineDash([]);
      if (z >= 14) this._names(c, C, vias.filter((f) => z >= 15 || f.k <= 2).concat(z >= 16 ? small : []), S, ox, oy, size, z);
    },
    /** Nombre de la calle sobre su tramo recto más largo, solo si cabe entero en la tesela */
    _names(c, C, feats, S, ox, oy, size, z) {
      const used = new Set(), boxes = [];
      c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 3; c.strokeStyle = C.halo; c.fillStyle = C.txt;
      c.font = `${z >= 17 ? 12 : 11}px Inter, system-ui, sans-serif`;
      for (const f of feats) {
        if (!f.n || used.has(f.n)) continue;
        const w = c.measureText(f.n).width, p = f.p;
        let best = null, bl = w * 0.8;
        for (let i = 0; i + 3 < p.length; i += 2) {
          let ax = p[i] * S - ox, ay = p[i + 1] * S - oy, bx = p[i + 2] * S - ox, by = p[i + 3] * S - oy;
          const len = Math.hypot(bx - ax, by - ay);
          if (len <= bl) continue;
          const t = Math.min(Math.max(((size / 2 - ax) * (bx - ax) + (size / 2 - ay) * (by - ay)) / (len * len), Math.min(0.5, w / 2 / len)), Math.max(0.5, 1 - w / 2 / len));
          const mx = ax + (bx - ax) * t, my = ay + (by - ay) * t;
          let an = Math.atan2(by - ay, bx - ax);
          if (an > Math.PI / 2) an -= Math.PI; else if (an < -Math.PI / 2) an += Math.PI;
          const hx = (Math.abs(Math.cos(an)) * w) / 2 + 7, hy = (Math.abs(Math.sin(an)) * w) / 2 + 7;
          if (mx - hx < 0 || mx + hx > size || my - hy < 0 || my + hy > size) continue;
          if (boxes.some((q) => Math.abs(q[0] - mx) < q[2] + hx && Math.abs(q[1] - my) < q[3] + hy)) continue;
          bl = len; best = [mx, my, an, hx, hy];
        }
        if (!best) continue;
        used.add(f.n);
        boxes.push([best[0], best[1], best[3], best[4]]);
        c.save(); c.translate(best[0], best[1]); c.rotate(best[2]);
        c.strokeText(f.n, 0, 0); c.fillText(f.n, 0, 0);
        c.restore();
      }
    },
  });

  /** Nombre de cada comuna sobre el punto típico de sus avisos */
  const Comunas = L.LayerGroup.extend({
    onAdd(map) {
      L.LayerGroup.prototype.onAdd.call(this, map);
      const tick = () => {
        if (!listings) return (this._t = setTimeout(tick, 500));
        const g = {};
        for (const l of listings) if (l.exact && l.comuna) (g[l.comuna] ??= []).push(l);
        const med = (v) => v.sort((a, b) => a - b)[v.length >> 1];
        for (const [n, v] of Object.entries(g)) {
          if (v.length < 15) continue;
          const el = L.divIcon({ className: "comuna-label", html: "<span></span>", iconSize: [0, 0] });
          const mk = L.marker([med(v.map((l) => l.lat)), med(v.map((l) => l.lng))], { icon: el, interactive: false, keyboard: false, pane: "labels" }).addTo(this);
          mk.getElement().firstChild.textContent = n;
        }
      };
      if (!this.getLayers().length) tick();
    },
    onRemove(map) { clearTimeout(this._t); L.LayerGroup.prototype.onRemove.call(this, map); },
  });

  const ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
  const vec = (look) => new Vector({ look, attribution: ATTR, maxZoom: 19, keepBuffer: 1, updateWhenZooming: false });
  window.RADAR_BASE = {
    calles: { name: "Claro", layers: () => [vec("light"), new Comunas()] },
    minimal: { name: "Oscuro", layers: () => [vec("dark"), new Comunas()] },
  };
})();
