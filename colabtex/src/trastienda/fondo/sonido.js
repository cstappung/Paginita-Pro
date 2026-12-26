/* Lo que se oye en el hospital y en el supermercado. sonido.js pone las
   herramientas (de dónde viene cada ruido, los lazos, los subtítulos) y aquí se
   dice qué suena. Las muestras las fabrica audio/fuente/sonidos_fondo.py. */
const PASOS = { pie: ["s_pie", 6], charco: ["s_pie", 6], corre: ["s_corre", 4] };
export const OTRO = [{ ...PASOS, // el Camillero respira detrás de una mascarilla, y lo que se oye de él son las ruedas
  suyo: ["zueco", 5], garganta: "masca0", garganta2: "masca1", aliento: "masca0", grito: "cgrito", roce: "aparta", atrapa: "catrapa", edificio2: "megafono", salida: "pabellon",
}, { ...PASOS, // la Rastrera olfatea; cuando deja de olfatear, te encontró
  suyo: ["palma", 5], hurga: ["hielo", 2], garganta: "olf0", garganta2: "rgarg", aliento: "olf1", grito: "rgrito", roce: "olf1", atrapa: "ratrapa", lata0: "carne0", lata1: "carne1", edificio2: "carritol", salida: "automaticas",
}];
export const DICE = [{ cae: "", pasos: ["zuecos sobre piso encerado", "zuecos que corren"], oyo: "", llamado: "", ronca: "respira detrás de una mascarilla", busca: "respira detrás de una mascarilla" },
  { cae: "algo blando cae al piso", pasos: ["manos y pies descalzos en el piso", "manos y pies que corren"], oyo: "olfatea hacia acá", llamado: "un olfateo, lejos", ronca: "olfatea", busca: "olfatea" }];
export const CUARTO = [[[1.0, 0.44], [3.0, 0.30]], [[2.0, 0.42], [3.6, 0.30]]], VPIEZA = [1.4, 1.7];

// `h`: { suena, elige, azar, dice, alli, fijo, bucle, G, S, va, ctx }
export function crea(h) {
  const { suena, elige, azar, dice, alli, G, S } = h, en = (o, y = 1.2) => [o.x, y, o.z]; let L = null;
  const di = (t, D, o) => dice(t, D, o.x, o.z);
  return {
    bucles() { if (L) return; L = { alarma: [0, 1].map(() => h.fijo("l_alarma")), ruedas: h.fijo("l_ruedas"), hilo: h.fijo("l_hilo"), hilo2: h.fijo("l_hilo"), nevera: h.fijo("l_nevera"), frio: h.fijo("l_frio") }; },
    calla() { if (L) for (const u of Object.values(L).flat()) alli(u, 0, 0, 0, 0, 1); },
    evento(e, est, yo) {
      const m = est.mapa, q = est.inq;
      if (e[0] === "hace") { const [, k, que, i, x] = e, mio = k === yo;
        if (que === "tumba") { const o = m.tumbables[i]; di("algo cae al piso", suena({ percha: "cae0", repisa: "cae1", biombo: "cae2" }[o.t], { v: 1, r: azar(0.94, 1.06), en: en(o, 0.4), d: 10, eco: 1, t: 0.22 }), o); }
        else if (que === "cierra" || que === "abre") { const o = m.cortes[i]; di(que === "cierra" ? "se cierra una puerta pesada" : "se abre una puerta pesada", suena(que === "cierra" ? "cierraf" : "abref", { v: 1, en: en(o), d: 12, eco: 1 }), o); }
        else if (que === "cortina") { const o = m.camaras[i]; suena("mandazo", { v: 0.8, en: mio ? null : en(o), eco: 0.5 }); di("caen dos cortinas de metal", suena("cortina", { v: 1.1, en: en(o), d: 13, eco: 1.1, t: 0.08 }), o); }
        else if (que === "nevera") { const o = m.neveras[i]; suena("tapa", { v: 0.8, en: [o.fx, 0.9, o.fz], d: 5, eco: 0.5 }); if (mio && x) suena("toma", { v: 0.55, t: 0.3 }); }
        else if (que === "cerradas" && mio) suena("traba", { v: 0.6, eco: 0.5 });
        return true; }
      if (e[0] !== "pasa") return false; const [, que, a, b] = e;
      switch (que) {
        case "alarma": suena("pabellon", { v: 1, en: en(m.pabellon), d: 14, eco: 1.2, t: 0.5 }); if (h.ctx.ajustes.sustos) suena("grave", { v: 0.6 }); dice("suena una alarma"); break;
        case "sale": di("algo con ruedas, detrás", suena("grito", { v: 0.7, en: en(q, 1.6), d: 15, eco: 1.3 }), q); S.gar = 2; break;
        case "topa": di("choca contra la puerta", suena(elige("embate", 3), { v: 1.1, en: en(m.cortes[a]), d: 13, eco: 1 }), m.cortes[a]); break;
        case "golpe": di("golpes en la puerta cortafuego", suena(elige("embate", 3), { v: 1, r: azar(0.92, 1.05), en: en(m.cortes[a]), d: 12, eco: 1 }), m.cortes[a]); break;
        case "rompe": di("revienta la puerta", suena("rompef", { v: 1.15, en: en(m.cortes[a]), d: 16, eco: 1.2 }), m.cortes[a]); break;
        case "choca": di("la camilla choca", suena("choca", { v: 1, r: azar(0.94, 1.06), en: en(q, 0.7), d: 13, eco: 1 }), q); suena("garganta2", { v: 0.8, en: en(q, 1.7), d: 9, t: 0.4 }); S.gar = 2.4; break;
        case "aparta": suena("aparta", { v: 0.9, en: en(q, 0.4), d: 9, eco: 0.7 }); break;
        case "curva": di("ruedas que chillan en la curva", suena("curva", { v: 0.8, r: azar(0.9, 1.1), en: [a, 0.3, b], d: 10, eco: 1 }), { x: a, z: b }); break;
        case "encierra": di("algo golpea adentro de la cámara", suena("rgrito", { v: 0.9, r: azar(1.05, 1.15) * (q.madre ? 0.72 : 1), en: en(m.camaras[a]), d: 13, eco: 0.8, t: 0.25 }), m.camaras[a]); S.gar = 3; break;
        case "embiste": { const o = m.camaras[a]; di("golpes en la cortina de metal", suena(elige("lamina", 3), { v: 1.05, r: azar(0.92, 1.06) * (q.madre ? 0.86 : 1), en: [o.x, 1, b > 0 ? o.zb : o.za], d: 12, eco: 0.9 }), o); if (Math.random() < 0.4) suena("rgarg", { v: 0.6, r: 1.2, en: en(o, 0.8), d: 8, t: 0.3 }); break; }
        case "hiela": di("cruje el hielo", suena("congela", { v: 1, en: en(m.camaras[a]), d: 12, eco: 0.7 }), m.camaras[a]); if (b > 1) suena("automaticas", { v: 0.8, en: en(m.salida), d: 22, t: 2.6, eco: 1 }); break;
        case "abre": suena("cortinab", { v: 0.9, en: en(m.camaras[a]), d: 11, eco: 0.9 }); break;
        case "arregla": suena("cortinab", { v: 0.5, r: 1.1, en: en(m.camaras[a]), d: 9 }); break;
        case "revienta": di("revienta la cortina", suena("rompec", { v: 1.2, en: en(m.camaras[a]), d: 17, eco: 1.1 }), m.camaras[a]); break;
        case "madre": suena("madre", { v: 1, eco: 0.8, largo: 1 }); suena("corte", { v: 0.6, eco: 0.3, largo: 0.5, t: 0.3 }); dice("un chillido enorme, lejos"); S.gar = 5; break;
        case "husmea": di("encontró un rastro", suena("olf1", { v: 1, en: [a, 0.4, b], d: 9, eco: 0.7 }), { x: a, z: b }); S.gar = 2.5; break;
        case "duda": suena("rgarg", { v: 0.6, r: 1.1, en: [a, 0.6, b], d: 7 }); S.gar = 1.6; break;
        case "pierde": di("olfatea sin encontrar nada", suena("olf0", { v: 0.9, r: 1.1, en: [a, 0.5, b], d: 8 }), { x: a, z: b }); S.gar = 2; break;
        case "come": di("algo termina de comer", suena("rgarg", { v: 0.6, r: 0.8, en: [a, 0.5, b], d: 8 }), { x: a, z: b }); break;
        case "lava": if (a === yo) suena("charco0", { v: 0.4, igual: 1 }); break;
        case "vuelve": if (a === yo) { suena("zumbaoidos", { v: 0.5, bus: G.cuerpo }); suena("jadeo", { v: 0.7, bus: G.cuerpo, t: 0.7 }); S.fase = 2.8; } break;
      } return true;
    },
    // Lo que no para: la alarma por los pasillos, las ruedas de él, los motores de frío y el hilo musical.
    cuadro(est, j, dt, x, z) {
      if (!L || (S.tB = (S.tB || 0) - dt) > 0) return; S.tB = 0.1; const m = est.mapa, q = est.inq, cerca = (l, n = 1) => l.map(o => [Math.hypot(o.x - x, o.z - z), o]).sort((a, b) => a[0] - b[0]).slice(0, n).map(a => a[1]), nada = u => alli(u, 0, 0, 0, 0, 1);
      if (est.hos) {
        [L.hilo, L.hilo2, L.nevera, L.frio].forEach(nada); const on = est.hos.alarma && !est.fin; if (!S.bocinas || S.bocinas.m !== m) { S.bocinas = m.ruta.filter((_, i) => i % 9 === 4); S.bocinas.m = m; } const b = cerca(S.bocinas, 2); L.alarma.forEach((u, i) => (on && b[i] ? alli(u, b[i].x, 2.4, b[i].z, i ? 0.22 : 0.30, 6) : nada(u)));
        const v = !q.fuera && q.est !== "lejos" && q.est !== "atrapa" ? Math.min(1, (q.anda || 0) / 3.2) : 0; if (v > 0.03) { alli(L.ruedas, q.x, 0.4, q.z, 1.05 * v, 11); if (L.ruedas.s) L.ruedas.s.playbackRate.setTargetAtTime(0.72 + v * 0.38, G.fin.context.currentTime, 0.12); } else nada(L.ruedas);
      } else {
        L.alarma.forEach(nada); nada(L.ruedas); if (!S.parl || S.parl.m !== m) { S.parl = []; for (let a = 5.7; a < 44; a += 12) for (let b = 8; b < 32; b += 11) S.parl.push({ x: a, z: b }); S.parl.m = m; }
        const p = cerca(S.parl, 2), caza = q.est === "persigue" ? 0.35 : 1, o = est.sup; [L.hilo, L.hilo2].forEach((u, i) => (p[i] ? alli(u, p[i].x, 3.6, p[i].z, (i ? 0.2 : 0.34) * caza * (o.presas && !o.madre ? 0 : o.gana ? 1.3 : 1), 7) : nada(u)));
        for (const u of [L.hilo, L.hilo2]) if (u.s) u.s.playbackRate.setTargetAtTime(o.madre && !o.gana ? 0.80 : 1, G.fin.context.currentTime, 1.5); const n = cerca(m.neveras)[0]; if (n) alli(L.nevera, n.fx, 0.4, n.fz, 0.5, 2.6); else nada(L.nevera);
        const k = o.cam.findIndex((c, i) => c.st === 1 && q.est === "encerrada" && q.cam === i), c = k >= 0 ? m.camaras[k] : cerca(m.camaras)[0]; alli(L.frio, c.x, 2.8, c.z, k >= 0 ? 0.35 + o.cam[k].frio * 0.75 : 0.2, 4);
      }
      // mientras mantienes la barra o la palanca
      if (j.haz > 0 && (j.hazQ === "cortafuego" || j.hazQ === "destraba")) { if ((S.golpe -= 0.1) <= 0) { suena("barra", { v: 0.4, r: 0.9 + j.haz * 0.3, eco: 0.5 }); S.golpe = 0.55; } } else if (j.haz > 0 && j.hazQ === "nevera") { if ((S.golpe -= 0.1) <= 0) { suena(elige("hielo", 2), { v: 0.5, eco: 0.3 }); S.golpe = 0.5; } } else if (j.hazQ === "frio" && j.haz > 0) { if ((S.golpe -= 0.1) <= 0) { suena("rechina", { v: 0.22, r: 0.6, eco: 0.4 }); S.golpe = 1.3; } } else S.golpe = 0;
      if (est.sup && q.est === "come" && q.mastica > 0 && (S.mas = (S.mas || 0) - 0.1) <= 0) { dice("mastica", suena(elige("mastica", 3), { v: 0.9, r: azar(0.9, 1.1), en: [q.x, 0.4, q.z], d: 7 }), q.x, q.z); S.mas = azar(0.35, 0.6); }
    },
  };
}
