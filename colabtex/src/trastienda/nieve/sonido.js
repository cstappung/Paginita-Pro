/* Lo que se oye en La cumbre. Aquí el oído es el mapa: el canto dice dónde hay
   un pájaro que cobija, los callados chasquean la garganta, y el viento sube
   antes de que se vea. Las muestras las fabrica audio/fuente/sonidos_nieve.py. */
export const OTRO = [{ pie: ["n_pie", 6], charco: ["n_pie", 6], corre: ["n_corre", 4], agacha: ["n_lento", 4], hurga: ["pluma", 4], garganta: "resopla0", garganta2: "grune", aliento: "resopla1", grito: "lejos", roce: "pluma0", atrapa: "toma", salida: "puertan", edificio0: "cruje", edificio2: "cruje" }];
export const DICE = [{ cae: "", pasos: ["pasos en la nieve", "pasos en la nieve"], oyo: "", llamado: "", ronca: "", busca: "" }];
export const CUARTO = [[[0.5, 0.20], [3.4, 0.16]]], VPIEZA = [0.45]; // al aire libre casi no hay eco: solo el del cerro de enfrente

export function crea(h) {
  const { suena, elige, azar, dice, alli, G, S } = h, en = (o, y = 3) => [o.x, y, o.z], D2 = (o, x, z) => Math.hypot(o.x - x, o.z - z); let L = null, R = null;
  const cero = () => ({ calla: 0, raf: 0.4, rafM: 0.5, tR: 0, pl: 2, cu: 4, mu: 5, re: 2.5, lej: 18, cr: 9, ti: 2, vis: 0, cara: false, modo: "" }), di = (t, D, o) => dice(t, D, o.x, o.z);
  return {
    bucles() { // el viento pasa por un filtro propio: debajo de las plumas se oye como desde adentro de una frazada
      if (L) return; const ac = G.fin.context, f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 12000; f.Q.value = 0.3; f.connect(G.casa); R = cero();
      L = { f, viento: h.bucle("l_viento", 0, f), silba: h.bucle("l_silba", 0, f), blanco: h.bucle("l_blanco", 0, f), abrigo: h.bucle("l_abrigo", 0, G.cuerpo), canto: [] };
    },
    /* El canto suena dos veces, en el mismo compás: en todo el cerro, parejo y bajo
       (`lecho`), y desde el pájaro más cercano (`canto[0]`), que es el que guía. Solo con
       el segundo, al partir quedaba a 17 m y el viento lo tapaba. Parte al empezar a jugar,
       desde su comienzo. `l_cancion`: una canción que reemplaza al canto propio, si la tira la trae. */
    canta() {
      const ac = G.fin.context, t = ac.currentTime + 0.06, voz = h.hay("l_cancion") ? "l_cancion" : "l_canto", f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 9000; f.Q.value = 0.3; f.connect(G.casa);
      L.afina = voz === "l_canto" ? 0.944 : 1.0595; /* la segunda garganta: desafinada del canto propio, o en el tono de la canción */ L.fl = f; L.lecho = h.bucle(voz, 0, f, 0, t); L.canto = [h.fijo(voz, 0, t), h.fijo("l_canto")];
    },
    calla() { if (!L) return; const t = G.fin.context.currentTime; for (const g of [L.viento, L.silba, L.blanco, L.abrigo, L.lecho]) if (g) g.gain.setTargetAtTime(0, t, 0.3); L.canto.forEach(u => alli(u, 0, 0, 0, 0, 1)); },
    evento(e, est, yo) {
      const m = est.mapa, o = est.nie, j = est.jug[yo];
      if (e[0] === "hace") { const [, k, que, i] = e, mio = k === yo, a = o.aves[i], P = mio ? null : a && en(a, 1.4);
        if (que === "entra") { suena("abraza", { v: mio ? 0.95 : 0.7, en: P, d: 5, bus: mio ? G.cuerpo : null }); if (mio && R) { R.re = 2.2; R.cara = false; } }
        else if (que === "sale") suena(elige("pluma", 4), { v: 0.7, en: mio ? null : [est.jug[k].x, 1.4, est.jug[k].z] });
        else if (que === "mudo") suena("abraza", { v: 0.8, r: 0.9, en: P }); else if (que === "helada" && mio) suena("traba", { v: 0.6, r: 0.8, eco: 0.3 });
        return true; }
      if (e[0] !== "pasa") return false; const [, que, a, b, c] = e;
      if (que === "modo") {
        if (!R) return true; R.modo = a;
        if (a === "aviso") { suena("llega", { v: 0.55, bus: G.casa }); R.calla = 2.6; dice("se levanta viento"); } // se callan todos a la vez, y eso avisa antes que el viento
        else if (a === "blanco") { suena("grave", { v: h.ctx.ajustes.sustos ? 0.6 : 0.3 }); dice("el canto, muy cerca"); }
        else if (a === "calma") { suena("silencio", { v: 0.45, bus: G.casa }); R.calla = 3.2; }
        else if (a === "cima") { suena("silencio", { v: 0.9, bus: G.casa }); dice("el viento se corta"); R.cu = 2.5; }
      } else if (que === "molesta") { di("un gruñido", suena("grune", { v: 0.95, r: azar(0.92, 1.05), en: [b, 4.4, c], d: 8, eco: 0.6 }), { x: b, z: c }); suena("sacude", { v: 0.7, en: [b, 3, c], d: 6, t: 0.3 }); }
      else if (que === "sigue" || que === "torna") { const v = o.aves[a]; if (v && D2(v, j.x, j.z) < 16) suena("pluma2", { v: 0.8, r: 0.7, en: en(v), d: 6 }); }
      else if (que === "vuelve") { if (a === yo) { suena("zumbaoidos", { v: 0.5, bus: G.cuerpo }); suena("jadeo", { v: 0.7, bus: G.cuerpo, t: 0.7 }); S.fase = 2.8; } }
      void m; return true;
    },
    cuadro(est, j, dt, x, z) {
      if (!L || (S.tB = (S.tB || 0) - dt) > 0) return; S.tB = 0.1; dt = 0.1; const m = est.mapa, o = est.nie, t = G.fin.context.currentTime, va = (g, v, s = 0.5) => g.setTargetAtTime(v, t, s), jug = h.ctx.estado() === "juega" || est.varios, debajo = j.bajo >= 0, sube = m.cerro.donde(j.x, j.z).u;
      if ((R.tR -= dt) <= 0) { R.rafM = Math.random() < 0.3 ? azar(0.75, 1) : azar(0.1, 0.6); R.tR = azar(1.2, 4.5); } R.raf += (R.rafM - R.raf) * 0.09; const r = R.raf; R.calla = Math.max(0, R.calla - dt);
      const sopla = o.modo === "blanco" ? 1 : o.modo === "aviso" ? Math.min(1, 0.25 + o.mt / 9) : 0, quieto = o.modo === "cima" ? 0.10 : 1;
      if (!L.lecho) { if (!jug) return; this.canta(); }
      // El viento va por debajo del canto (Pía, 27 dic 2026: «está muy fuerte»). Al subirlo, volver a medir los dos.
      va(L.viento.gain, (0.09 + 0.04 * sube + 0.09 * r) * quieto * (1 - 0.4 * sopla)); va(L.silba.gain, (0.01 + 0.07 * r * r * (0.5 + sube)) * quieto * (debajo ? 0.4 : 1)); va(L.blanco.gain, sopla * sopla * (0.18 + 0.08 * r) * (debajo ? 0.62 : 1), 0.7); va(L.abrigo.gain, debajo ? 0.6 : 0, debajo ? 0.5 : 0.18); va(L.f.frequency, debajo ? 380 : 12000, debajo ? 0.25 : 0.12);
      // El canto. Dos gargantas a la vez como mucho: las más cercanas de los que cobijan.
      const lej = o.aves.map((a, i) => [D2(a, x, z), a, i]).sort((a, b) => a[0] - b[0]), can = lej.filter(a => m.aves[a[2]].t === "canta"), con = R.calla > 0 || o.modo === "cima" || est.fin ? 0 : o.modo === "blanco" ? 1.5 : o.modo === "aviso" ? 1.1 : 0.9;
      va(L.lecho.gain, con ? (o.modo === "calma" ? 0.25 : 0.2) : 0, con ? 0.8 : 0.15); va(L.fl.frequency, debajo ? 1500 : 9000, 0.3); const tasa = (debajo ? 0.97 : 1) * (1 - 0.05 * sube); L.lecho.src.playbackRate.setTargetAtTime(tasa, t, 1.2);
      L.canto.forEach((u, i) => { const c = can[i]; if (!c || !con || debajo && i) { alli(u, 0, 0, 0, 0, 1); return; } alli(u, c[1].x, debajo ? 3 : 4.6, c[1].z, con * (i ? 0.3 : 1) * (debajo ? 0.62 : 1), o.modo === "calma" ? 9 : 12); if (u.s) u.s.playbackRate.setTargetAtTime(tasa * (i ? L.afina : 1), t, 1.2); });
      if (!jug || est.fin || j.caido > 0) return;
      const mud = lej.find(a => m.aves[a[2]].t === "mudo"), cer = lej[0];
      if ((R.mu -= dt) <= 0) { R.mu = azar(5, 10); if (mud && mud[0] < 9) { const D = suena(elige("mudo", 2), { v: 0.9, r: azar(0.85, 1.05), en: en(mud[1], 4.5), d: 5, eco: 0.5 }); if (mud[0] < 6) di("algo chasquea la garganta", D, mud[1]); } }
      if ((R.pl -= dt) <= 0) { R.pl = azar(1.4, 4) * (1.5 - r); if (cer && cer[0] < 8) suena(elige("pluma", 4), { v: 0.30 + 0.45 * r, r: azar(0.75, 1.05), en: en(cer[1], 2.5), d: 3.5 }); }
      if ((R.cu -= dt) <= 0) { R.cu = o.modo === "cima" ? azar(1.6, 4) : azar(6, 14); const c = lej.filter(a => a[0] < (o.modo === "cima" ? 14 : 7) && a[2] !== j.bajo); if (c.length) { const a = c[Math.floor(Math.random() * Math.min(4, c.length))]; di("cruje un cuello", suena(elige("cuello", 3), { v: 0.6, r: azar(0.85, 1.1), en: en(a[1], 4.3), d: 5, eco: 0.5 }), a[1]); } }
      if (debajo) { // encima tuyo hay alguien: respira, tararea, y cuando baja la cara se le oye el pico
        const a = o.aves[j.bajo], cara = j.bajoT > 2.2; if (cara && !R.cara) { suena("cuello1", { v: 0.7, bus: G.cuerpo }); suena("pico0", { v: 0.35, bus: G.cuerpo, t: 0.9 }); R.cara = true; }
        if ((R.re -= dt) <= 0) { R.re = azar(3.6, 5.6); suena(elige("resopla", 2), { v: cara ? 0.65 : 0.4, r: azar(0.85, 1), en: [a.x, 2.2, a.z], d: 5 }); }
        if (j.vis > 0.3 && R.vis <= 0) { suena(Math.random() < 0.5 ? "pico1" : "grune", { v: 0.35 + 0.6 * j.vis, r: 0.9 + 0.2 * j.vis, bus: G.cuerpo }); R.vis = 1.5; } R.vis -= dt;
      } else if (j.frio > 0.35 && (R.ti -= dt) <= 0) { suena("tiembla", { v: 0.25 + 0.5 * j.frio, r: azar(0.94, 1.1), bus: G.cuerpo }); R.ti = azar(2.2, 4.5) * (1.3 - j.frio); S.fase = 0.7; }
      const ge = m.gente.reduce((a, g) => { const d = D2(g, x, z); return d < a[0] ? [d, g] : a; }, [6, null])[1]; if (ge && Math.random() < 0.02 + 0.05 * r) suena("capa", { v: 0.5, r: azar(0.85, 1.1), en: [ge.x, 1.2, ge.z], d: 3 });
      if ((R.cr -= dt) <= 0) { R.cr = azar(14, 34); const g = azar(0, 6.28); suena("cruje", { v: 0.35, r: azar(0.6, 0.9), en: [x + Math.sin(g) * 14, 0, z + Math.cos(g) * 14], d: 12, eco: 1.4 }); }
      if ((R.lej -= dt) <= 0 && o.modo === "calma") { R.lej = azar(24, 50); const g = azar(0, 6.28), q = { x: x + Math.sin(g) * 18, z: z + Math.cos(g) * 18 }; di("algo llama, lejos", suena("lejos", { v: 0.6, r: azar(0.75, 0.95), en: en(q, 6), d: 14, eco: 1.6 }), q); }
    },
  };
}
