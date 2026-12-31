/* Los videos que destacan: los que están pegando, los que traen suscriptores, los que retienen y los que más gustan. */
import { h, api, svg, num, signed, platformLabel, segment } from './ui.js';
import { cover, target, name } from './videos.js';
import { clock, one, percent } from './retencion.js';

/** Por qué destaca. Cada marca dice contra qué se compara: sin eso, «está pegando» no significa nada. */
const MARKS = {
  pega: (v) => `${one(v.times)} veces el promedio del canal hoy`,
  sube: (v) => `Acelerando: ${one(v.boost)} veces más rápido que antes`,
  supera: (v) => `${one(v.usual)} veces un video normal del canal`,
  gusta: () => 'Recibe más reacciones que el resto',
  suma: () => 'Trae más suscriptores que el resto',
};
const views = (v) => (v.views == null ? null : `${num(v.views)} vistas en total`);
/** Las listas. `of`: por qué se ordena · `big`, `small`: la cifra y lo que la explica · `floor`: desde cuándo vale la pena mostrarlo. */
const LISTS = {
  pega: { text: 'Pegando', of: (v) => v.day, floor: 1, big: (v) => signed(v.day), small: (v) => (v.hours < 23 ? `vistas en ${one(v.hours)} h medidas` : 'vistas en 24 horas'), more: (v) => [v.speed > 0 && `${one(v.speed)} por hora ahora`, views(v)],
    empty: 'Ningún video sumó vistas en las últimas 24 horas. Hacen falta al menos dos lecturas para saberlo.' },
  suma: { text: 'Traen suscriptores', of: (v) => v.subs, floor: 1, big: (v) => signed(v.subs), small: () => 'suscriptores', more: (v) => [v.views > 0 && `${one((v.subs / v.views) * 1000)} cada 1.000 vistas`, v.lost > 0 && (v.lost === 1 ? '1 se fue' : `${num(v.lost)} se fueron`), views(v)],
    empty: 'Todavía no hay suscriptores contados por video.', note: 'Solo YouTube dice cuántos suscriptores trae cada video, y tarda 2 o 3 días en contarlos. TikTok e Instagram no lo entregan.' },
  retiene: { text: 'Retienen más', of: (v) => v.pct ?? (v.avg == null ? null : v.avg / 1e6), floor: 0, big: (v) => (v.pct != null ? percent(v.pct) : clock(v.avg)), small: (v) => (v.pct != null ? 'del video, en promedio' : 'de promedio'),
    more: (v) => [v.pct != null && v.avg != null && `${clock(v.avg)}${v.duration ? ` de ${clock(v.duration)}` : ''}`, v.skip != null && `${percent(v.skip)} se va antes de 3 segundos`, views(v)],
    empty: 'Todavía no hay datos de retención.', note: 'YouTube entrega el porcentaje visto, e Instagram el tiempo promedio. TikTok no entrega la retención a las apps: se ve solo en TikTok Studio.' },
  gusta: { text: 'Gustan más', of: (v) => (v.views >= 50 ? v.rate : null), floor: 0.1, big: (v) => one(v.rate), small: () => 'reacciones cada 100 vistas', more: (v) => [v.likes != null && `${num(v.likes)} me gusta`, v.comments != null && `${num(v.comments)} comentarios`, v.shares > 0 && `${num(v.shares)} compartidos`],
    empty: 'Ningún video llega todavía a 50 vistas.', note: 'Suma me gusta, comentarios y compartidos. Solo entran videos con 50 vistas o más.' },
};

/** La forma de las últimas 24 horas, sin ejes: la cifra va escrita al lado. */
function spark(v) {
  const list = (v.spark ?? []).map((n) => n ?? 0);
  if (!list.some(Boolean)) return h('span.chispa');
  const max = Math.max(...list);
  const at = (n, i) => `${((i / (list.length - 1)) * 96).toFixed(1)} ${(27 - (n / max) * 24).toFixed(1)}`;
  return h(`span.chispa.c-${v.platform}`, { 'aria-hidden': 'true', title: 'Vistas por hora en las últimas 24 horas' }, svg('svg', { viewBox: '0 0 96 30', preserveAspectRatio: 'none' }, svg('path', { class: 'area', d: `M0 28L${list.map(at).join('L')}L96 28Z` }), svg('path', { class: 'line', d: `M${list.map(at).join('L')}` })));
}

export function trendCard({ go }) {
  let data = { videos: [] }; let list = 'pega'; let shown = 6; let last = '';
  const card = h('section.card', { hidden: true });
  const draw = () => {
    const l = LISTS[list];
    const rows = data.videos.filter((v) => l.of(v) != null && l.of(v) >= l.floor).sort((a, b) => l.of(b) - l.of(a));
    const row = (v, i) => {
      const marks = (v.marks ?? []).filter((k) => list === 'pega' || k === list).slice(0, 2);
      const to = target(v, go);
      return h('li.item', h('span.puesto', String(i + 1)), cover(v),
        h('div.grow', to ? h('a', { ...to, translate: 'no' }, name(v)) : h('span', { translate: 'no' }, name(v)), h('div.row.junto', platformLabel(v.platform), h('span.muted.small', l.more(v).filter(Boolean).join(' · '))), marks.length > 0 && h('div.row.junto', marks.map((k) => h('span.tag', MARKS[k](v))))),
        list === 'pega' && spark(v), h('div.num', h('strong', l.big(v)), h('div.muted.small', l.small(v))));
    };
    card.replaceChildren(h('header', h('h2', 'Los que destacan'), segment('Ordenar por', Object.entries(LISTS).map(([k, x]) => [k, x.text]), list, (k) => { list = k; shown = 6; draw(); })),
      rows.length ? h('ol.videos.destacados', rows.slice(0, shown).map(row)) : h('p.muted', l.empty),
      rows.length > shown && h('button.btn.quiet', { type: 'button', onclick: () => { shown += 12; draw(); } }, 'Ver más'),
      h('div.avisos', h('p.muted.small', list === 'pega' ? 'Calculado por Multicanal con sus lecturas, comparando cada video con los demás del mismo canal.' : l.note)));
  };
  return { el: card, async load(filter) {
    const d = await api('GET', `/api/tendencias?${new URLSearchParams(filter)}`);
    card.hidden = !d.videos.length;
    const now = JSON.stringify(d);
    if (now !== last) { last = now; data = d; draw(); }
  } };
}
