// Capa de "mapa de calor" continuo: promedio ponderado por kernel gaussiano
// (Nadaraya–Watson) de un valor por aviso, dibujado en canvas. La opacidad depende
// de la densidad de avisos: donde no hay datos, el mapa queda transparente.

const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export const HeatLayer = L.Layer.extend({
  initialize(opts = {}) {
    this.opts = { sigmaM: 450, maxAlpha: 0.78, densityRef: 1.6, shrink: 0, prior: 0, ...opts };
    this.pts = [];
    this.colorFn = () => [128, 128, 128];
  },

  onAdd(map) {
    this._map = map;
    this.canvas = L.DomUtil.create("canvas", "heat-canvas leaflet-zoom-hide");
    this.canvas.style.position = "absolute";
    this.canvas.style.pointerEvents = "none";
    map.getPane("overlayPane").appendChild(this.canvas);
    map.on("moveend resize", this._reset, this);
    map.on("zoomstart", this._hide, this);
    this._reset();
  },

  onRemove(map) {
    this.canvas.remove();
    map.off("moveend resize", this._reset, this);
    map.off("zoomstart", this._hide, this);
    this.grid = null;
  },

  /** pts: [{lat, lng, v}] ; colorFn(v) -> [r,g,b] */
  setData(pts, colorFn, opts = {}) {
    this.pts = pts;
    this.colorFn = colorFn;
    Object.assign(this.opts, opts);
    if (this._map) this._redraw();
  },

  _hide() { if (this.canvas) this.canvas.style.opacity = 0; },

  _reset() {
    const map = this._map;
    const size = map.getSize();
    L.DomUtil.setPosition(this.canvas, map.containerPointToLayerPoint([0, 0]));
    this.canvas.width = size.x;
    this.canvas.height = size.y;
    this._redraw();
    this.canvas.style.opacity = 1;
  },

  _redraw() {
    const map = this._map;
    if (!map || !this.canvas) return;
    const W = this.canvas.width, H = this.canvas.height;
    const ctx = this.canvas.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    if (!this.pts.length) { this.grid = null; return; }

    const c = map.getCenter();
    const mpp = (40075016.686 * Math.cos((c.lat * Math.PI) / 180)) / Math.pow(2, map.getZoom() + 8);
    const sig = this.opts.sigmaM / mpp;                     // sigma en píxeles
    const cell = Math.max(3, Math.ceil((sig * 3) / 11));   // radio ≤ ~11 celdas
    const R = Math.ceil((sig * 3) / cell);
    const gw = Math.ceil(W / cell) + 1, gh = Math.ceil(H / cell) + 1;
    const sw = new Float32Array(gw * gh), sv = new Float32Array(gw * gh);
    const inv2s2 = 1 / (2 * sig * sig);
    const pad = sig * 3;

    for (const p of this.pts) {
      const pt = map.latLngToContainerPoint([p.lat, p.lng]);
      if (pt.x < -pad || pt.y < -pad || pt.x > W + pad || pt.y > H + pad) continue;
      const gx = Math.round(pt.x / cell), gy = Math.round(pt.y / cell);
      for (let dy = -R; dy <= R; dy++) {
        const y = gy + dy;
        if (y < 0 || y >= gh) continue;
        const ddy = y * cell - pt.y;
        for (let dx = -R; dx <= R; dx++) {
          const x = gx + dx;
          if (x < 0 || x >= gw) continue;
          const ddx = x * cell - pt.x;
          const w = Math.exp(-(ddx * ddx + ddy * ddy) * inv2s2);
          if (w < 0.01) continue;
          const i = y * gw + x;
          sw[i] += w;
          sv[i] += w * p.v;
        }
      }
    }

    const off = document.createElement("canvas");
    off.width = gw; off.height = gh;
    const octx = off.getContext("2d");
    const img = octx.createImageData(gw, gh);
    const { maxAlpha, densityRef, shrink, prior } = this.opts;
    for (let i = 0; i < gw * gh; i++) {
      const w = sw[i];
      if (w < 0.12) continue;
      // con "shrink" > 0 las zonas con pocos avisos tienden al valor neutro (prior)
      const [r, g, b] = this.colorFn((sv[i] + shrink * prior) / (w + shrink));
      const a = maxAlpha * (1 - Math.exp(-w / densityRef));
      img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = Math.round(a * 255);
    }
    octx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(off, 0, 0, gw, gh, -cell / 2, -cell / 2, gw * cell, gh * cell);
    this.grid = { sw, sv, gw, gh, cell, shrink, prior };
  },

  /** Valor suavizado y densidad en un punto del contenedor (para tooltips) */
  sample(containerPt) {
    const g = this.grid;
    if (!g) return null;
    const x = Math.round(containerPt.x / g.cell), y = Math.round(containerPt.y / g.cell);
    if (x < 0 || y < 0 || x >= g.gw || y >= g.gh) return null;
    const i = y * g.gw + x;
    if (g.sw[i] < 0.12) return null;
    return { v: (g.sv[i] + g.shrink * g.prior) / (g.sw[i] + g.shrink), w: g.sw[i] };
  },
});

export { hex2rgb };
