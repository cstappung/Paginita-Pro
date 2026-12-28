/* Grabar lo que suena un juego sin esperar a que suene: el audio de un video
   de la pestaña «Videos» (shorts-sonido.js).

   Los sonidos de cada juego son sintetizados: osciladores que parten «ahora»,
   temporizadores que agendan la música y relojes. En vez de reescribirlos, se
   les pasa un `OfflineAudioContext` que se detiene 60 veces por segundo de
   audio: en cada parada el juego avanza un paso y pide sus sonidos, y el
   navegador sigue calculando. `currentTime`, `.value =` y `onended` valen lo
   mismo que en vivo, y un minuto se graba en unos segundos.

   Con una ventana (el marco de un juego o la cabina de abajo), además, sus
   `AudioContext`, `setTimeout`, `setInterval`, `performance.now` y `Date.now`
   pasan a ir al ritmo de la cinta. Esa ventana ya no sirve para nada más: se
   usa una por grabación y se bota. */
export const HZ = 48000, PASOS = 60;
export const sePuedeGrabar = () => typeof OfflineAudioContext === "function" && typeof OfflineAudioContext.prototype.suspend === "function";

/* Los temporizadores de mentira: `hasta(ms)` dispara los que vencieron, en
   orden. Los de cada `ms` se ponen al día solos. */
export function crearRelojes() {
  const vivos = new Map();
  let t = 0, id = 0;
  const pon = (f, ms, cada, args) => { vivos.set(++id, { f, en: t + Math.max(cada ? 1 : 0, +ms || 0), cada: cada ? Math.max(1, +ms || 0) : 0, args }); return id; };
  return {
    get ahora() { return t; },
    setTimeout: (f, ms, ...args) => pon(f, ms, false, args),
    setInterval: (f, ms, ...args) => pon(f, ms, true, args),
    borra: n => { vivos.delete(n); },
    hasta(ms) {
      for (let n = 0; n < 2000; n++) {
        let k = 0, r = null;
        for (const [i, x] of vivos) if (x.en <= ms && (!r || x.en < r.en)) { k = i; r = x; }
        if (!r) break;
        t = Math.max(t, r.en);
        if (r.cada) r.en += r.cada; else vivos.delete(k);
        if (typeof r.f === "function") r.f(...r.args);
      }
      t = Math.max(t, ms);
    }
  };
}

/* `w`: la ventana cuyo audio se graba (null: solo quien reciba `ctx`). */
export function crearCinta(w, segundos) {
  const ctx = new OfflineAudioContext(2, Math.max(1, Math.ceil(segundos * HZ)), HZ);
  const sigue = ctx.resume.bind(ctx), para = ctx.suspend.bind(ctx), relojes = crearRelojes();
  // Para el juego es un contexto común y corriente que siempre está sonando.
  const nada = () => Promise.resolve();
  Object.defineProperties(ctx, {
    state: { get: () => "running" }, onstatechange: { value: null, writable: true },
    resume: { value: nada }, suspend: { value: nada }, close: { value: nada }, baseLatency: { value: 0 }, outputLatency: { value: 0 }
  });
  if (w) {
    const base = w.performance.now(), fecha = w.Date.now(), Falso = function () { return ctx; };
    w.AudioContext = w.webkitAudioContext = Falso;
    w.setTimeout = relojes.setTimeout; w.setInterval = relojes.setInterval; w.clearTimeout = w.clearInterval = relojes.borra;
    Object.defineProperty(w.performance, "now", { value: () => base + relojes.ahora });
    w.Date.now = () => fecha + relojes.ahora;
  }
  return {
    ctx,
    /* `alPaso(ms)` en cada parada; `espera()` en true detiene la cinta (algo
       se está bajando); `vivo()` en false la abandona y devuelve null. */
    async graba(alPaso, { avance, vivo = () => true, espera } = {}) {
      const n = Math.floor(segundos * PASOS);
      let fallo = null, dejada = false;
      const paso = async i => {
        try {
          const hasta = performance.now() + 20000;
          while (espera && espera() && vivo() && performance.now() < hasta) await new Promise(r => setTimeout(r, 40));
          if (!vivo()) { dejada = true; return; }
          const ms = i * 1000 / PASOS;
          relojes.hasta(ms); alPaso(ms);
          if (avance && i % 30 === 0) avance(i / n);
        } catch (e) { fallo = e; }
      };
      const agenda = i => {
        if (i >= n || fallo || dejada) return;
        para(i / PASOS).then(async () => { await paso(i); agenda(i + 1); sigue(); }, () => {});
      };
      await paso(0);
      if (fallo) throw fallo;
      if (dejada) return null;
      agenda(1);
      const buf = await ctx.startRendering();
      if (fallo) throw fallo;
      return dejada ? null : buf;
    }
  };
}

/* Una ventana vacía con los archivos de sonido de un juego que no se está
   mostrando a sí mismo: los que buscan `AudioContext` en su ventana. */
export async function abreCabina(archivos) {
  const marco = document.createElement("iframe");
  marco.className = "jg-sh-marco"; marco.tabIndex = -1; marco.inert = true; marco.setAttribute("aria-hidden", "true");
  document.body.append(marco);
  try {
    const d = marco.contentDocument;
    marco.contentWindow.fetch = null;   // sin sus grabaciones: solo lo que se sintetiza
    for (const a of archivos) await new Promise((ok, mal) => {
      const s = d.createElement("script");
      s.src = new URL(a + "?v=videos-2", document.baseURI).href; s.onload = ok; s.onerror = () => mal(new Error("no se pudo cargar " + a));
      d.head.append(s);
    });
    return { w: marco.contentWindow, cierra: () => marco.remove() };
  } catch (e) { marco.remove(); throw e; }
}
