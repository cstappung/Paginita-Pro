/* FILO, «Sin fin»: las zonas en pantalla (contrato: juegos/club/filo/ZONAS.md).
   Baja y arma la que viene mientras se corre, dibuja la compuerta del final y,
   al cruzarla, cambia una ciudad por la otra en el mismo cuadro: la carrera no
   se detiene. Lo nuevo se lee en un aviso arriba (`avisa`). Si alguien llega
   antes de que termine de armarse (una bajada muy lenta), ahí sí se tapa todo
   con la tarjeta y el motor espera (main.js, `cruza`). También enciende y apaga
   el módulo propio de cada zona (zonas/<id>.js). */
import * as THREE from 'three';
import { PANTALLAS } from './zonas/indice.js';
import * as compuerta from './compuerta.js';
import { BOTON } from './marcador.js';
import { ARMA } from './vidas.js';
import { ritmo } from './mundo.js';

const CERCA = 1800;                 // metros antes de la compuerta en que se empieza a preparar la zona que sigue: más de dos minutos
const LEE = 900;                    // lo que dura la tarjeta como mínimo, en ms, cuando hay que esperar
const TITULO = 2.6, PISTA = 3.6;    // segundos que se ve el nombre y cada cosa nueva
const n0 = m => m.toLocaleString('es-CL');

export function crea(ctx) {
  const T = ctx.trazado, Z = T.zonas, puerta = compuerta.crea(ctx), pantallas = Z.map(z => null); let ahora = 0, pedida = -1, tibio = false, armando = false, ultimo = null, quiero = 0;
  const x = document.createElement('div'); x.className = 'fi-zona'; x.hidden = true; x.setAttribute('role', 'status'); x.innerHTML = '<div><p class="fi-z-m"></p><h2></h2><p class="fi-z-l"></p><ul></ul><p class="fi-z-v"></p></div>'; ctx.caja.appendChild(x); const $ = s => x.querySelector(s);
  const luz = document.createElement('div'); luz.className = 'fi-cruce'; luz.setAttribute('aria-hidden', 'true'); const cinta = document.createElement('div'); cinta.className = 'fi-nz'; cinta.setAttribute('role', 'status'); cinta.innerHTML = '<p class="fi-l-m"></p><p class="fi-l-n"></p><p class="fi-l-p"></p>'; ctx.caja.append(luz, cinta); const [cM, cN, cP] = cinta.children;
  const ciudad = i => Z[i].ciudad === false ? null : i ? Z[i].id : ctx.nivel, viva = () => pantallas[ahora];
  /* Lo de una zona que hay que tener en la mano antes de entrar. */
  const listas = [], hechas = new Set(), TIBIO = new THREE.WebGLRenderTarget(32, 32, { type: THREE.HalfFloatType });
  let prisa = 0; const deprisa = async f => { prisa++; ctx.mundo.apura(1); try { return await f(); } finally { prisa--; ctx.mundo.apura(-1); } };      // alguien está esperando: sin repartir el trabajo entre cuadros
  const lista = i => hechas.has(i) && ctx.mundo.hay(ciudad(i));
  const prepara = i => { if (hechas.has(i) && !lista(i)) { hechas.delete(i); listas[i] = null; } return listas[i] ||= arma(i).catch(e => { listas[i] = null; throw e; }); };       // una sola vez: si se cruza antes de que termine, `pon` espera a esa misma (dos a la vez la dejaban escondida)
  async function arma(i) {
    const id = Z[i].id; ctx.sonido?.zona?.(Z[i], true); if (ciudad(i)) await ctx.mundo.prepara(ciudad(i));
    if (!pantallas[i] && PANTALLAS[id]) { const antes = new Set(ctx.escena.children); pantallas[i] = PANTALLAS[id].crea(ctx, Z[i]); await pantallas[i].listo; pantallas[i].calidad?.(ctx.calidad); pantallas[i].ve?.(false); await entibia(pantallas[i], ctx.escena.children.filter(o => !antes.has(o))); }
    hechas.add(i);
  }
  /* La primera vez que algo se dibuja, la tarjeta compila y se traba. Aquí se
     dibuja todo lo propio de la zona en un cuadrito que nadie ve, y se deja lo
     que está a la vista tal como estaba. */
  async function entibia(p, suyo) {
    const m = ctx.mundo, R = ctx.render, cam = ctx.camara, paso = ritmo(true, () => prisa);
    const con = f => {
      const en = ctx.escena.environment, lejos = cam.far, rt = R.getRenderTarget(), { piso, fuerza, espejo, destello } = m; p.ve?.(true); p.calienta?.(true); R.setRenderTarget(TIBIO);
      try { return f(); } finally { R.setRenderTarget(rt); p.calienta?.(false); p.ve?.(false); Object.assign(m, { piso, fuerza, espejo, destello }); ctx.escena.environment = en; cam.far = lejos; cam.updateProjectionMatrix(); }
    };
    await paso(true); await p.adelanta?.(paso); await paso(true); await con(() => Promise.all(suyo.map(o => R.compileAsync(o, cam, ctx.escena)))); await paso(true); con(() => R.render(ctx.escena, cam));
  }
  /* La deja puesta. Si ya estaba armada, todo pasa en el momento. */
  async function pon(i) {
    quiero = i; if (listas[i] && !lista(i) || !ctx.mundo.hay(ciudad(i)) || PANTALLAS[Z[i].id] && !pantallas[i]) { await deprisa(() => prepara(i)); if (quiero !== i) return; }      // mientras se armaba, empezaron de nuevo en otra
    const v = viva(); if (ahora !== i) { v?.ve?.(false); ahora = i; } const p = ctx.mundo.pon(ciudad(i)); viva()?.ve?.(true); ctx.zona = Z[i]; ctx.sonido?.zona?.(Z[i]); await p;
    if (quiero !== i) { await ctx.mundo.pon(ciudad(quiero)); if (ultimo) ctx.mundo.reinicia(ultimo); }
  }
  const botones = () => { const con = ctx.tactil ? 'dedo' : ctx.conMando?.() ? 'mando' : 'tecla'; return [BOTON[con] || BOTON.tecla, con]; }, tono = z => `rgb(${(z.color || [1, .6, .2]).map(c => Math.round(Math.min(1, c) * 255)).join()})`, pistasDe = z => typeof z.pistas === 'function' ? z.pistas(...botones()) : z.pistas || [];
  /* El aviso de la zona nueva: primero el nombre y después, una por una, lo que
     hay que saber. Va con el reloj de la pantalla y se detiene en la pausa. */
  let cola = [], falta = 0;
  function avisa(est, gana) {
    const z = Z[est.inf.zona]; for (const e of [cinta, luz]) e.style.setProperty('--z', tono(z)); const a = est.ev.find(q => q[0] === 'arma'); cM.textContent = [n0(z.desde) + ' m', gana && 'Vida extra', a && ARMA[a[1]].n].filter(Boolean).join(' · '); cN.textContent = z.nombre; cola = [z.lema || '', ...pistasDe(z)]; sigue(TITULO);
    cinta.classList.add('va', 'nombre'); luz.classList.remove('va'); void luz.offsetWidth; luz.classList.add('va');
  }
  function sigue(seg) { cP.innerHTML = cola.shift(); falta = seg; cP.classList.remove('entra'); void cP.offsetWidth; cP.classList.add('entra'); }
  function calla() { cola = []; falta = 0; cinta.classList.remove('va', 'nombre'); luz.classList.remove('va'); }
  function tarjeta(est, gana) {
    const z = Z[est.inf.zona]; x.style.setProperty('--z', tono(z));
    $('.fi-z-m').textContent = n0(z.desde) + ' m'; $('h2').textContent = z.nombre; $('.fi-z-l').textContent = z.lema || ''; $('ul').innerHTML = pistasDe(z).map(p => `<li>${p}</li>`).join('');
    $('.fi-z-v').textContent = gana ? 'Vida extra por llegar hasta aquí' : 'Ya tienes todas las vidas que caben';
  }
  return {
    pon, prepara, lista, cambia(e) { viva()?.cambia?.(e); if (e === 'portada' || e === 'fin') calla(); },
    /* Una partida de prueba que parte cerca de una compuerta: la que sigue se deja armada desde ya. */
    async cerca(m) { const i = Z.findIndex(z => z.desde > m); if (i > 0 && Z[i].desde - m < 700) await deprisa(() => prepara(i)).catch(() => {}); },
    /* Se cruzó la compuerta y la zona ya estaba armada: se cambia en este mismo cuadro. */
    pasa(est) { pon(est.inf.zona); viva()?.reinicia?.(est); avisa(est, est.ev.some(q => q[0] === 'vida')); },
    /* Se cruzó y todavía falta. `mientras()` corre con la ciudad nueva ya puesta y todo tapado. */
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
      pedida = -1; x.hidden = true; armando = false; calla(); ultimo = est; const i = est?.inf ? est.inf.zona : -1; if (i < 0) { viva()?.reinicia?.(est); return; }
      const lista = i === ahora, falta = !ctx.mundo.hay(ciudad(i)), acaba = () => { if (ultimo !== est) return; if (!lista) ctx.mundo.reinicia(est); viva()?.reinicia?.(est); if (falta) { armando = false; x.hidden = true; } };
      if (falta) { armando = true; tarjeta(est, true); $('.fi-z-v').textContent = 'Preparando la zona…'; x.classList.remove('sale'); x.hidden = false; }
      const p = pon(i); if (falta) p.then(acaba, acaba); else acaba();
    },
    evento(ev, est) { viva()?.evento?.(ev, est); },
    cuadro(est, dt, a) {
      if (tibio) return; const g = est.inf; if (!g) return; puerta.cuadro(est, dt); if (falta > 0 && ctx.estado() === 'juega' && (falta -= dt) <= 0) { if (cola.length) { cinta.classList.remove('nombre'); sigue(PISTA); } else calla(); } viva()?.cuadro?.(est, dt, a);
      const i = g.zona + 1; if (Z[i] && pedida !== i && Z[i].desde - g.metros < CERCA) { pedida = i; prepara(i).catch(() => setTimeout(() => { pedida = -1; }, 8000)); }
    },
    calidad(c) { for (const p of pantallas) p?.calidad?.(c); }, ajusta(a) { for (const p of pantallas) p?.ajusta?.(a); },
    calienta(si) { tibio = si; puerta.calienta(si); viva()?.calienta?.(si); },
    get armando() { return armando; },
    get tapado() { return !x.hidden && !x.classList.contains('sale'); },
    suelta() { puerta.suelta(); for (const p of pantallas) p?.suelta?.(); TIBIO.dispose(); x.remove(); luz.remove(); cinta.remove(); },
  };
}
