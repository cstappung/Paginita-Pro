/* FILO, La Corona: lo que suena propio. La tira se hace en
   juegos/club/filo/audio/fuente/corona.py; los avisos y golpes de los rivales
   los reparte sonido.js con `audio.suena` de la ficha. */
export function crea(ctx, U, zona) {
  const s = () => ctx.sonido, llamas = new Map(); let k = 0, dentro = false, vela = 0, pesa = 0;
  const toca = (n, o) => s()?.efecto?.(n, o), calla = i => { s()?.calma?.(llamas.get(i)); llamas.delete(i); };
  const lazo = (n, v, r, t) => s()?.lazo?.(n, v, r, t);
  return {
    ve(si) { dentro = si; if (!si) { for (const n of ['viento', 'cortina', 'peso']) lazo(n, 0); for (const i of [...llamas.keys()]) calla(i); } },
    evento(ev, est) {
      const [q, i] = ev, m = est.malos[i];
      if (q === 'voltea') toca('voltea' + (1 + (k ^= 1)), { g: 1.15, eco: .35 });
      else if (q === 'pesado') toca('pesado', { g: 1.2, eco: .1 });
      else if (q === 'aplasta') toca('aplasta', { g: 1.2, eco: .45 });
      else if (q === 'refleja') toca('refleja', { de: m, est, g: 1.5, eco: .25 });
      else if (q === 'llama') { calla(i); llamas.set(i, toca('llama', { de: m, est, g: 1.7, eco: .3, lejos: 24 })); }
      else if (q === 'levanta') { calla(i); toca('levanta', { de: m, est, g: 1.6, eco: .4, lejos: 24 }); }
      else if (q === 'corta') calla(i); else if (q === 'revive' || q === 'tramo' || q === 'zona') for (const j of [...llamas.keys()]) { const o = est.malos[j]; if (q !== 'tramo' || !o?.vivo) calla(j); }
    },
    cuadro(est, dt) {
      if (!dentro) return; const vivo = !est.muerto; let c = 0; const p = est.inf.puestos.find(o => o.n === est.inf.n), t = p && est.trazado.tramos[p.k];
      // arriba siempre sopla; al borde de una losa sopla más que en una galería
      lazo('viento', .42 + .10 * Math.min(1, Math.hypot(est.vx, est.vz) / 15), 1, .3);
      if (t?.cortinas && vivo) zona.reglas.cortinas(est, p, t, (_, z, v) => { const d = Math.abs(z - est.z); if (v > .2 && d < 22) c = Math.max(c, (1 - d / 22) ** 2 * v); return true; });
      vela += (c - vela) * Math.min(1, dt * 14); pesa += ((est.cor.peso && vivo ? 1 : 0) - pesa) * Math.min(1, dt * 6); lazo('cortina', vela > .01 ? vela * .9 : 0, .96 + .10 * vela); lazo('peso', pesa > .01 ? pesa * .8 : 0);
    },
  };
}
