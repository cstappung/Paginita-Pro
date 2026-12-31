/* Comentarios de todos los canales: leerlos y contestarlos sin salir de aquí. */
import { h, api, ago, icon, num, toast, action, platformLabel, PLATFORM } from './ui.js';

/** Un comentario espera respuesta si lo escribió otra persona y el canal no ha contestado. */
export const waiting = (t) => !t.own && !t.replies.some((r) => r.own);
/** La conversación más nueva primero, según los filtros de la pantalla. */
export const sift = (threads, { platform, video, only }, platformOf) => threads.filter((t) => (!platform || platformOf(t) === platform) && (!video || t.video?.id === video) && (!only || waiting(t)));

const face = (t) => {
  const letter = h('span.avatar.chico', { 'aria-hidden': 'true', translate: 'no' }, String(t.author ?? '?').replace(/^@/, '').charAt(0).toUpperCase());
  if (!/^https:/.test(t.avatar ?? '')) return letter;
  const img = h('img.avatar.chico', { src: t.avatar, alt: '', referrerPolicy: 'no-referrer', loading: 'lazy' });
  img.addEventListener('error', () => img.replaceWith(letter));
  return img;
};
const said = (t, extra) => h('div.dicho', face(t), h('div', h('div.row', h('strong', { translate: 'no' }, t.author || 'Sin nombre'), t.own && h('span.tag', 'Tu canal'), h('span.muted.small', ago(t.at))), h('p.texto', { translate: 'no' }, t.text), extra));

/** Qué falta para leer los comentarios de un canal y cómo arreglarlo. */
function gaps(state, channels, connect, go) {
  const of = (why) => channels.filter((c) => !c.how && c.why === why).map((c) => state.channels.find((x) => x.id === c.id)).filter(Boolean);
  const names = (list) => h('b', { translate: 'no' }, list.map((c) => c.handle ?? c.name).join(', '));
  const meta = (c) => c.platform === 'instagram' || c.platform === 'facebook';
  const all = of('permiso');
  const app = all.filter((c) => meta(c) && !state.connections.instagram.comments); // la app aún no puede pedir ese permiso
  const permit = all.filter((c) => !app.includes(c));
  const viaBuffer = [...of('tiktok'), ...of('buffer')];
  return [
    ...permit.map((c) => h('div.note.fila', h('span', 'Para leer los comentarios de ', names([c]), ` en ${PLATFORM[c.platform]}, vuelve a conectar el canal y acepta el permiso nuevo.`), connect(c.platform, 'Volver a conectar'))),
    app.length && h('p.note', 'Los comentarios de ', names(app), ' se podrán leer cuando Meta apruebe ese permiso para la app.'),
    viaBuffer.length && h('div.note.fila', h('span', 'TikTok no entrega los comentarios a otras apps. Los de ', names(viaBuffer), ' se pueden leer y contestar conectando Buffer.'), h('a.btn', { href: go('conexiones') }, 'Configurar Buffer')),
    ...channels.filter((c) => c.error).map((c) => h('p.note.warn', { translate: 'no' }, `${state.channels.find((x) => x.id === c.id)?.name ?? ''}: ${c.error}`)),
  ];
}

export async function commentsView({ state, go, query, connect }) {
  let d; let seen = 0; let list = [];
  const filter = { platform: '', video: query.get('video') ?? '', only: false };
  const drafts = new Map(); // lo que se estaba escribiendo no se pierde al filtrar o actualizar
  const channelOf = (id) => state.channels.find((c) => c.id === id) ?? { platform: 'youtube', name: '' };
  const platformOf = (t) => channelOf(t.channel_id).platform;
  const bar = h('div.barrafiltro'); const box = h('div.stack'); const notices = h('div.stack.tight'); const read = h('span.muted.small');
  const more = h('button.btn', { type: 'button', onclick: () => show() }, 'Ver más');

  function reply(t, redraw) {
    const max = d.longest[platformOf(t)];
    const count = h('span.muted.small'); const send = h('button.btn.primary', { type: 'submit' }, 'Responder');
    const input = h('textarea.corta', { value: drafts.get(t.id) ?? '', 'aria-label': 'Tu respuesta', placeholder: 'Escribe una respuesta', oninput: () => { drafts.set(t.id, input.value); size(); } });
    const size = () => { const n = [...input.value.trim()].length; count.textContent = n > max * 0.7 ? `${n} de ${max}` : ''; count.classList.toggle('err-t', n > max); send.disabled = !n || n > max; };
    size();
    return [h('form.responder', { onsubmit: async (e) => {
      e.preventDefault();
      if (send.disabled) return;
      send.disabled = input.disabled = true;
      try {
        t.replies.push(await api('POST', `/api/comentarios/${t.channel_id}`, { id: t.id, text: input.value.trim() }));
        drafts.delete(t.id);
        toast(`Respuesta publicada en ${PLATFORM[platformOf(t)]}.`);
        redraw(false); drawBar();
      } catch (err) { toast(err.message, true); input.disabled = false; size(); }
    } }, input, h('div.row', count, h('button.btn.quiet', { type: 'button', onclick: () => redraw(false) }, 'Cancelar'), send)), input];
  }
  function card(t) {
    const el = h('article.card.comentario');
    const draw = (writing) => {
      const [form, input] = writing ? reply(t, draw) : [];
      const v = t.video;
      el.replaceChildren(
        h('header', platformLabel(platformOf(t)), v ? h('a.small', { href: go(`video/${t.channel_id}/${encodeURIComponent(v.id)}`), translate: 'no' }, v.title || 'Sin título') : h('span.muted.small', { translate: 'no' }, channelOf(t.channel_id).name)),
        said(t, t.likes > 0 && h('span.muted.small', t.likes === 1 ? '1 me gusta' : `${num(t.likes)} me gusta`)),
        ...(t.replies.length ? [h('div.hilo', t.replies.map((r) => said(r)))] : []),
        form ?? h('div.row', t.canReply && h('button.btn', { type: 'button', onclick: () => draw(true) }, 'Responder'), t.url && h('a.btn.quiet', { href: t.url, target: '_blank', rel: 'noreferrer' }, `Ver en ${PLATFORM[platformOf(t)]}`)));
      input?.focus();
    };
    draw(drafts.has(t.id));
    return el;
  }
  function show() { box.append(...list.slice(seen, seen += 20).map(card)); more.hidden = seen >= list.length; }
  function drawBar() {
    const networks = Object.keys(PLATFORM).filter((p) => d.threads.some((t) => platformOf(t) === p));
    const open = sift(d.threads, { ...filter, only: true }, platformOf).length;
    const chip = (text, on, pick, cls = '', pic) => h(`button.chip${cls}`, { type: 'button', 'aria-pressed': String(on), onclick: () => { pick(); draw(); } }, pic && icon(pic, 15), text);
    bar.replaceChildren(h('div.chips', { role: 'group', 'aria-label': 'Filtros' },
      chip('Todos', !filter.only, () => { filter.only = false; }), chip(`Sin responder (${open})`, filter.only, () => { filter.only = true; }),
      networks.length > 1 && [h('span.corte', { 'aria-hidden': 'true' }), networks.map((p) => chip(PLATFORM[p], filter.platform === p, () => { filter.platform = filter.platform === p ? '' : p; }, `.c-${p}`, p))]));
    if (filter.video) bar.append(h('button.btn.quiet', { type: 'button', onclick: () => { filter.video = ''; draw(); } }, 'Ver los de todos los videos'));
  }
  function draw() {
    list = sift(d.threads, filter, platformOf);
    seen = 0;
    drawBar();
    bar.hidden = !d.threads.length;
    box.replaceChildren();
    show();
    if (!list.length) box.append(h('section.card.empty', h('h2', d.threads.length ? 'No hay comentarios con estos filtros' : 'Todavía no hay comentarios'), h('p.lede', d.threads.length ? (filter.only ? 'Ya contestaste todo lo que se ve aquí.' : 'Prueba con otra red u otro video.') : d.channels.some((c) => c.how) ? 'Aquí verás los comentarios nuevos de tus videos y podrás contestarlos.' : 'Cuando un canal nos dé permiso, sus comentarios aparecerán aquí.')));
  }
  const load = async (fresh) => {
    d = await api('GET', fresh ? '/api/comentarios?fresh=1' : '/api/comentarios');
    const times = d.channels.filter((c) => c.at).map((c) => c.at);
    read.textContent = times.length ? `Leídos ${ago(Math.min(...times))}` : '';
    notices.replaceChildren(...gaps(state, d.channels, connect, go).filter(Boolean));
    draw();
  };
  await load();
  return h('div.lado', h('div.head', h('div.stack.tight', h('h1', 'Comentarios'), h('p', read)), d.channels.some((c) => c.how) && h('button.btn', { type: 'button', onclick: action(() => load(true)) }, icon('actualizar'), 'Buscar nuevos')),
    h('div.stack', notices, h('div', bar, box), h('div', more)));
}
