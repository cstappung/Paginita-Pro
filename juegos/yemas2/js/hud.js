// Lo que se ve encima del juego: puntos, ronda, munición, avisos y notas.
// Cada pedazo se vuelve a pintar solo cuando cambia su firma.
import { BEBIDAS } from './mapa.js';
import { MEJORAS } from './direccion.js';
import { NOTAS_TEXTO, NOTAS_MAR } from './uso.js';
import { ID } from './mapa.js';

const $ = s => document.querySelector(s), hex = n => '#' + n.toString(16).padStart(6, '0');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const svg = (d, c = 'currentColor') => `<svg viewBox="0 0 48 48" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const HUEVO = 'M24 8c7 0 13 11 13 19a13 13 0 0 1-26 0c0-8 6-19 13-19z';
const DIB = {
  segundo: `<path d="${HUEVO}"/><path d="M17 27h4l3-6 4 11 2-5h3"/>`, dura: `<path d="M24 7l15 5v11c0 10-7 15-15 18C16 38 9 33 9 23V12z"/><path d="M17 23l5 6 9-11"/>`,
  batida: `<path d="M12 36l12-12M22 14c4-5 12-7 15-3s1 11-4 15-10 1-11-1-2-8 0-11zM26 22l9-9"/>`, doble: `<circle cx="18" cy="24" r="9"/><circle cx="31" cy="24" r="9"/>`,
  patas: `<path d="M20 8v18l-9 11M20 26l3 13M20 26l12 9M31 8v12"/>`, canasta: `<path d="M8 22h32l-5 17H13zM14 22c0-18 20-18 20 0M18 28v6M24 28v6M30 28v6"/>`,
  despensa: `<path d="M8 17l16-8 16 8v16l-16 8-16-8zM8 17l16 8 16-8M24 25v16"/>`, mata: `<path d="M24 8c9 0 14 6 14 14 0 5-3 7-4 9v5H14v-5c-1-2-4-4-4-9 0-8 5-14 14-14z"/><circle cx="18" cy="23" r="3"/><circle cx="30" cy="23" r="3"/>`,
  bomba: `<circle cx="21" cy="28" r="12"/><path d="M30 19l5-5c3-3 6 0 4 3"/>`, tablas: `<path d="M12 40l16-20M20 10l16 12-5 7-16-12z"/>`, venta: `<path d="M9 9h15l16 16-15 15L9 24z"/><circle cx="17" cy="17" r="2"/>`,
};
const medalla = (id, c) => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#0b1015"/><circle cx="24" cy="24" r="21" fill="${c}33" stroke="${c}" stroke-width="2.5"/><g transform="translate(24 24) scale(.68) translate(-24 -24)" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">${DIB[id]}</g></svg>`;
const X2 = '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#0b1015"/><circle cx="24" cy="24" r="21" fill="#ffb62e33" stroke="#ffb62e" stroke-width="2.5"/><text x="24" y="33" text-anchor="middle" font-size="24" font-weight="700" fill="#ffb62e">×2</text></svg>';
// rayitas de tiza para las primeras cinco rondas
const RAYA = ['M8 6c3 26 1 52 3 76', 'M30 9c-2 24 3 50 1 74', 'M52 5c3 28-1 52 2 78', 'M74 8c-1 26 2 50 0 75', 'M-4 66C24 52 58 34 88 16'];
export const NOMBRE_MEJORA = { despensa: 'Despensa llena', mata: 'Un solo golpe', doble: 'Puntos dobles', bomba: 'Cáscara al suelo', tablas: 'Carpintero', venta: 'Liquidación' };

export class Hud {
  constructor() {
    this.f = {}; this.mapa = new Map(); this.toca = false;
    this.e = {}; for (const id of ['hud', 'danos', 'mira', 'marca', 'marcas', 'fx', 'anuncio', 'aviso', 'caido', 'equipo', 'puntos', 'sumas', 'ronda', 'bebidas', 'arma', 'municion', 'lanza', 'dice', 'tabla', 'nota', 'reto', 'grande', 'meta', 'chaleco']) this.e[id] = $('#' + id);
    this.cola = []; this.tA = 0; this.tD = 0; this.ver = 500; this.notaI = -1;
  }
  // pinta solo si cambió
  si(k, firma, fn) { if (this.f[k] === firma) return; this.f[k] = firma; fn(this.e[k], firma); }
  muestra(on) { this.e.hud.hidden = !on; }
  suma(n) {
    if (!n) return; const i = document.createElement('i'); i.textContent = (n > 0 ? '+' : '−') + Math.abs(n); if (n < 0) i.className = 'm';
    i.style.setProperty('--x', Math.random() * 26 + 'px'); i.style.setProperty('--y', (Math.random() * 46 - 34) + 'px');
    this.e.sumas.append(i); setTimeout(() => i.remove(), 900); while (this.e.sumas.childElementCount > 9) this.e.sumas.firstChild.remove();
  }
  marca(k) { const m = this.e.marca; m.className = ''; void m.offsetWidth; m.className = 'da ' + (k || ''); }
  dano(g) { const i = document.createElement('i'); i.style.setProperty('--g', g + 'rad'); this.e.danos.append(i); setTimeout(() => i.remove(), 1100); while (this.e.danos.childElementCount > 5) this.e.danos.firstChild.remove(); }
  anuncia(titulo, sub = '', clase = '', dura = 3.6) { if (this.cola.length < 4) this.cola.push([titulo, sub, clase, dura]); }
  di(t, dura = 4) { const e = this.e.dice; e.textContent = t; e.classList.add('va'); this.tD = dura; }
  ronda(n) {
    this.si('ronda', n, e => {
      if (!n) { e.innerHTML = ''; return; }
      e.innerHTML = n <= 5 ? `<svg viewBox="-6 0 98 90">${RAYA.slice(0, n).map(d => `<path d="${d}"/>`).join('')}</svg>` : `<span>${n}</span>`;
      e.className = ''; void e.offsetWidth; e.className = 'nueva';
    });
  }
  // la nota se abre encima; main congela la mirada mientras tanto
  nota(i, alCerrar) {
    const [t, x] = (ID === 'balneario' ? NOTAS_MAR : NOTAS_TEXTO)[i], e = this.e.nota; this.notaI = i; e.querySelector('h2').textContent = t;
    e.querySelector('article>div').innerHTML = x.split('\n\n').map(p => `<p>${esc(p)}</p>`).join('');
    e.hidden = false; this.alCerrar = alCerrar; const b = e.querySelector('button'); b.onclick = () => this.cierraNota(); b.focus({ preventScroll: true });
  }
  cierraNota() { if (this.notaI < 0) return; this.notaI = -1; this.e.nota.hidden = true; this.alCerrar?.(); }
  aviso(a) {
    const k = a ? [a.v, a.q, a.c, a.no, a.dura, a.falta, this.toca].join('|') : '';
    this.si('aviso', k, e => {
      document.body.querySelector('#tactil').classList.toggle('usa', !!a && !a.no);
      if (!a) { e.innerHTML = ''; return; }
      const q = a.q ? (a.persona ? ` a <span translate="no">${esc(a.q)}</span>` : ' ' + esc(a.q)) : '';
      const c = a.c ? ` <em class="${a.falta ? 'falta' : ''}">${a.c}</em>` : '';
      const pre = a.no ? '' : this.toca ? '' : (a.dura ? 'Mantén <kbd>E</kbd> para ' : '<kbd>E</kbd> ');
      const v = esc(a.v || ''), V = a.dura && !this.toca && !a.no ? v.charAt(0).toLowerCase() + v.slice(1) : v.charAt(0).toUpperCase() + v.slice(1);
      e.innerHTML = `${pre}${V}${q}${c}<div class="barra" hidden><i></i></div>`;
    });
    const b = this.e.aviso.lastElementChild; if (b?.className === 'barra') { b.hidden = !(a?.p > 0); if (a?.p > 0) b.firstChild.style.setProperty('--p', a.p.toFixed(3)); }
  }
  paso(dt, s) {
    const e = this.e, yo = s.yo, d = yo.d, arma = yo.arma;
    if (this.tA > 0) this.tA -= dt; else if (this.cola.length) {
      const [t, u, c, dura] = this.cola.shift(), a = e.anuncio; a.firstElementChild.textContent = t; a.lastElementChild.textContent = u;
      a.className = c; a.style.setProperty('--d', dura + 's'); void a.offsetWidth; a.classList.add('va'); this.tA = dura + .1;
    }
    if (this.tD > 0 && (this.tD -= dt) <= 0) e.dice.classList.remove('va');
    this.ver += (yo.puntos - this.ver) * Math.min(1, dt * 14); if (Math.abs(this.ver - yo.puntos) < 1) this.ver = yo.puntos;
    this.si('puntos', Math.round(this.ver), (x, v) => x.textContent = v);
    this.ronda(s.ronda);
    this.si('bebidas', [...yo.bebidas].join(), x => x.innerHTML = [...yo.bebidas].map(b => medalla(b, hex(BEBIDAS[b].color))).join(''));
    const vivo = yo.est !== 'fuera';
    this.si('arma', vivo && d ? d.nombre + (arma.pap ? '*' : '') : '', x => { x.textContent = vivo && d ? d.nombre : ''; x.className = arma?.pap ? 'pap' : ''; });
    this.si('municion', vivo && arma ? arma.bal + '/' + arma.res : '', x => {
      x.style.visibility = vivo && arma ? '' : 'hidden'; if (!arma) return;
      x.firstElementChild.textContent = arma.bal; x.lastElementChild.textContent = arma.res; x.className = arma.bal <= d.cargador * .25 ? 'poca' : '';
    });
    this.si('lanza', yo.duros + '/' + yo.gallinas, x => x.innerHTML =
      `${`<svg viewBox="0 0 16 22"><path d="M8 1c4 0 7 7 7 12a7 7 0 0 1-14 0C1 8 4 1 8 1z" fill="#efe6cf"/></svg>`.repeat(yo.duros)}${`<svg viewBox="0 0 26 22"><path d="M3 9c0 7 4 11 10 11s10-4 10-11l-6 2-4-8-5-2-1 4-4 2z" fill="#ffb62e"/></svg>`.repeat(yo.gallinas)}`);
    const fx = s.fx || {}, lista = ['doble', 'mata', 'venta'].filter(k => fx[k] > 0);
    this.si('fx', lista.map(k => k + Math.ceil(fx[k])).join(), x => x.innerHTML = lista.map(k => `<div class="${fx[k] < 6 ? 'poco' : ''}">${k === 'doble' ? X2 : medalla(k, k === 'mata' ? '#ff6a4a' : '#8fd0ff')}${Math.ceil(fx[k])}</div>`).join(''));
    this.si('equipo', s.otros.map(o => [o.nombre, o.puntos, o.est].join()).join('|'), x => x.innerHTML = s.otros.map(o => `<div class="${o.est === 'pie' ? '' : o.est}" style="--c:${hex(o.color)}"><b>${o.puntos}</b><span translate="no">${esc(o.nombre)}</span></div>`).join(''));
    this.aviso(s.aviso);
    const q = s.reto; this.si('reto', q && vivo ? [q.texto, q.van, q.listo, s.hechos].join('|') : '', x => {
      x.hidden = !(q && vivo); if (x.hidden) return; x.className = q.listo ? 'listo' : '';
      x.innerHTML = `<b>${esc(q.texto)}</b><span>${q.listo ? `Cumplido, +${q.paga}` : `${q.van} de ${q.n}, paga ${q.paga}`}</span><div class="barra"><i style="--p:${Math.min(1, q.van / q.n)}"></i></div><em>${[0, 1, 2].map(i => `<i class="${i < (s.hechos % 3 || (s.hechos && q.listo ? 3 : 0)) ? 'va' : ''}"></i>`).join('')}</em>`;
    });
    const me = s.meta; this.si('meta', me && vivo ? me.join('|') : '', x => { x.hidden = !(me && vivo); if (x.hidden) return; x.innerHTML = `<b>${esc(me[0])}</b><span>${esc(me[1])}</span>${me[2] == null ? '' : `<div class="barra"><i style="--p:${me[2].toFixed(3)}"></i></div>`}`; });
    this.si('chaleco', vivo && yo.chaleco > 0 ? Math.ceil(yo.chaleco / 5) : '', (x, v) => { x.hidden = v === ''; if (!x.hidden) x.firstElementChild.style.setProperty('--p', Math.min(1, yo.chaleco / 100)); });
    const g = s.grande; this.si('grande', g ? [g.nombre, g.queda.toFixed(2), g.abre, g.pista].join('|') : '', x => {
      x.hidden = !g; if (!g) return; x.className = g.abre ? 'abre' : ''; x.innerHTML = `<b>${esc(g.nombre)}</b><div class="barra"><i style="--p:${g.queda.toFixed(3)}"></i></div><span>${esc(g.pista)}</span>`;
    });
    // la cruz se abre con la puntería y desaparece al apuntar
    const c = Math.round(s.cruz); this.si('mira', vivo && yo.est === 'pie' || yo.est === 'caido' ? (s.apunta > .5 || s.sinCruz ? -1 : c) : -1, (x, v) => { x.style.opacity = v < 0 ? 0 : 1; if (v >= 0) x.style.setProperty('--s', v + 'px'); });
    const cae = yo.est === 'caido'; this.si('caido', cae ? (yo.auxilio > 0 ? 'a' : s.revive > 0 ? 'v' : 'c') : '', (x, v) => { x.hidden = !v; if (v) { x.className = v === 'v' ? 'viene' : ''; x.children[1].textContent = v === 'v' ? 'Te están pegando la cáscara, aguanta' : v === 'a' ? 'Segundo Hervor te levanta en un momento' : 'Dispara y espera a que te levanten'; } });
    if (cae) e.caido.lastElementChild.firstChild.style.setProperty('--p', (s.revive > 0 ? s.revive : s.queda).toFixed(3));
    for (const [k, el] of this.mapa) if (!s.marcas.some(m => m.id === k)) { el.remove(); this.mapa.delete(k); }
    for (const m of s.marcas) {
      let el = this.mapa.get(m.id); if (!el) { el = document.createElement('div'); el.setAttribute('translate', 'no'); this.e.marcas.append(el); this.mapa.set(m.id, el); }
      if (el.textContent !== m.nombre) el.textContent = m.nombre; el.className = m.ay ? 'ay' : m.cosa ? 'cosa' : ''; el.style.opacity = m.op; el.style.transform = `translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px) translate(-50%,-100%)`;
    }
  }
  tabla(on, filas, tiempo) {
    const e = this.e.tabla; e.hidden = !on; if (!on) return;
    this.si('tabla', JSON.stringify(filas) + tiempo, x => x.innerHTML = `<table><tr><th>${esc(tiempo)}</th><th>Puntos</th><th>Zombies</th><th>Cabezas</th><th>Caídas</th><th>Rescates</th></tr>${filas.map(f =>
      `<tr><td><i style="background:${hex(f.color)}"></i><span translate="no">${esc(f.nombre)}</span></td><td>${f.puntos}</td><td>${f.bajas}</td><td>${f.cabezas}</td><td>${f.caidas}</td><td>${f.revividos}</td></tr>`).join('')}</table>`);
  }
}
export { medalla, MEJORAS };
