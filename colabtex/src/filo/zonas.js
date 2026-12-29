/* FILO, «Sin fin»: las zonas en pantalla (contrato: juegos/club/filo/ZONAS.md).
   Baja la que viene mientras se corre, dibuja la compuerta del final y, al
   cruzarla, tapa todo con la tarjeta de la zona nueva mientras se arma su
   ciudad: el motor y el reloj de la carrera esperan (main.js, `cruza`). También
   enciende y apaga el módulo propio de cada zona (zonas/<id>.js). */
import { PANTALLAS } from './zonas/indice.js';
import * as compuerta from './compuerta.js';
import { BOTON } from './marcador.js';

const CERCA = 1500;                 // metros antes de la compuerta en que se empieza a bajar la zona que sigue
const LEE = 3400;                   // lo que dura la tarjeta como mínimo, en ms: trae la mecánica nueva
const n0 = m => m.toLocaleString('es-CL');

export function crea(ctx) {
  const T = ctx.trazado, Z = T.zonas, puerta = compuerta.crea(ctx), pantallas = Z.map(z => null); let ahora = 0, pedida = -1, tibio = false, armando = false, ultimo = null, quiero = 0;
  const x = document.createElement('div'); x.className = 'fi-zona'; x.hidden = true; x.setAttribute('role', 'status'); x.innerHTML = '<div><p class="fi-z-m"></p><h2></h2><p class="fi-z-l"></p><ul></ul><p class="fi-z-v"></p></div>'; ctx.caja.appendChild(x); const $ = s => x.querySelector(s);
  const ciudad = i => Z[i].ciudad === false ? null : i ? Z[i].id : ctx.nivel, viva = () => pantallas[ahora];
  /* Lo de una zona que hay que tener en la mano antes de entrar. */
  const listas = [], hechas = new Set(); const prepara = i => listas[i] ||= arma(i).catch(e => { listas[i] = null; throw e; });       // una sola vez: si se cruza antes de que termine, `pon` espera a esa misma (dos a la vez la dejaban escondida)
  async function arma(i) {
    const id = Z[i].id; ctx.sonido?.zona?.(Z[i], true); if (ciudad(i)) await ctx.mundo.trae(ciudad(i)).catch(() => {});
    if (!pantallas[i] && PANTALLAS[id]) { pantallas[i] = PANTALLAS[id].crea(ctx, Z[i]); await pantallas[i].listo; pantallas[i].calidad?.(ctx.calidad); pantallas[i].ve?.(false); }
    hechas.add(i);
  }
  /* La deja puesta. Si ya estaba armada, todo pasa en el momento. */
  async function pon(i) {
    quiero = i; if (listas[i] && !hechas.has(i) || !ctx.mundo.hay(ciudad(i)) || PANTALLAS[Z[i].id] && !pantallas[i]) { await prepara(i); if (quiero !== i) return; }      // mientras se armaba, empezaron de nuevo en otra
    const v = viva(); if (ahora !== i) { v?.ve?.(false); ahora = i; } const p = ctx.mundo.pon(ciudad(i)); viva()?.ve?.(true); ctx.zona = Z[i]; ctx.sonido?.zona?.(Z[i]); await p;
    if (quiero !== i) { await ctx.mundo.pon(ciudad(quiero)); if (ultimo) ctx.mundo.reinicia(ultimo); }
  }
  function tarjeta(est, gana) {
    const z = Z[est.inf.zona], con = ctx.tactil ? 'dedo' : ctx.conMando?.() ? 'mando' : 'tecla', b = BOTON[con] || BOTON.tecla; x.style.setProperty('--z', `rgb(${(z.color || [1, .6, .2]).map(c => Math.round(Math.min(1, c) * 255)).join()})`);
    $('.fi-z-m').textContent = n0(z.desde) + ' m'; $('h2').textContent = z.nombre; $('.fi-z-l').textContent = z.lema || ''; $('ul').innerHTML = (typeof z.pistas === 'function' ? z.pistas(b, con) : z.pistas || []).map(p => `<li>${p}</li>`).join('');
    $('.fi-z-v').textContent = gana ? 'Vida extra por llegar hasta aquí' : 'Ya tienes todas las vidas que caben';
  }
  return {
    pon, prepara, cambia(e) { viva()?.cambia?.(e); },
    /* Se cruzó la compuerta. `mientras()` corre con la ciudad nueva ya puesta y todo tapado. */
    async cruza(est, mientras) {
      const t0 = performance.now(), i = est.inf.zona; tarjeta(est, est.ev.some(q => q[0] === 'vida')); x.hidden = false; x.classList.remove('sale'); void x.offsetWidth;
      await new Promise(y => requestAnimationFrame(() => setTimeout(y, 0)));     // que la tarjeta se pinte antes del trabajo pesado
      await pon(i); mientras();
      await new Promise(y => setTimeout(y, Math.max(0, LEE - (performance.now() - t0)))); x.classList.add('sale'); setTimeout(() => { if (x.classList.contains('sale')) x.hidden = true; }, 500);
    },
    /* Empezar de nuevo puede devolver a otra zona: `mundo` ya acomodó los tramos
       de la que se deja, así que se acomodan otra vez con la buena puesta. Solo
       en una práctica puede faltar armarla: se tapa y la carrera espera. */
    reinicia(est) {
      pedida = -1; x.hidden = true; armando = false; ultimo = est; const i = est?.inf ? est.inf.zona : -1; if (i < 0) { viva()?.reinicia?.(est); return; }
      const lista = i === ahora, falta = !ctx.mundo.hay(ciudad(i)), acaba = () => { if (ultimo !== est) return; if (!lista) ctx.mundo.reinicia(est); viva()?.reinicia?.(est); if (falta) { armando = false; x.hidden = true; } };
      if (falta) { armando = true; tarjeta(est, true); $('.fi-z-v').textContent = 'Preparando la zona…'; x.classList.remove('sale'); x.hidden = false; }
      const p = pon(i); if (falta) p.then(acaba, acaba); else acaba();
    },
    evento(ev, est) { viva()?.evento?.(ev, est); },
    cuadro(est, dt, a) {
      if (tibio) return; const g = est.inf; if (!g) return; puerta.cuadro(est, dt); viva()?.cuadro?.(est, dt, a);
      const i = g.zona + 1; if (Z[i] && pedida !== i && Z[i].desde - g.metros < CERCA) { pedida = i; prepara(i).catch(() => { pedida = -1; }); }
    },
    calidad(c) { for (const p of pantallas) p?.calidad?.(c); }, ajusta(a) { for (const p of pantallas) p?.ajusta?.(a); },
    calienta(si) { tibio = si; puerta.calienta(si); viva()?.calienta?.(si); },
    get armando() { return armando; },
    get tapado() { return !x.hidden && !x.classList.contains('sale'); },
    suelta() { puerta.suelta(); for (const p of pantallas) p?.suelta?.(); x.remove(); },
  };
}
