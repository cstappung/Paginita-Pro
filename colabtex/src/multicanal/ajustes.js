/* Ajustes del grupo: cada cuánto se leen los datos y con qué opciones parte cada publicación. */
import { h, api, toast, action, who, platformLabel, PLATFORM } from './ui.js';
import { tagField } from './etiquetas.js';
import { fit, MAX_TAGS } from './sugerencias.js';

const EVERY = [[0.05, 'Cada 3 minutos'], [1, 'Cada hora'], [3, 'Cada 3 horas'], [6, 'Cada 6 horas'], [12, 'Cada 12 horas'], [24, 'Una vez al día'], [0, 'Solo a mano, con «Actualizar datos»']];
const field = (label, input, hint) => h('label.field', h('span', label), input, hint && h('span.muted.small', hint));
const select = (value, options, set) => h('select', { onchange: (e) => set(e.target.value) }, options.map(([v, t]) => h('option', { value: v, selected: v === value }, t)));

/** `saved(ajustes)`: deja los ajustes nuevos en el estado de la página. */
export function settingsView({ state, go, saved }) {
  const now = state.ajustes ?? { every: 6, publicar: null };
  const save = async (change) => { const r = await api('PUT', '/api/ajustes', change); saved(r.ajustes); };
  const status = h('p.muted.small');
  const tell = (n) => { status.textContent = n && n < 1 ? 'Cada 3 minutos se leen los contadores de los últimos videos, y cada hora todo lo demás. En el Panel aparece el período «3 horas». Si nadie abre Multicanal en dos días, baja solo a cada hora hasta que vuelvan. Los canales conectados con Buffer se leen cada hora.' : n ? 'Cada lectura queda guardada, así que mientras más seguido, más detalle verás en los gráficos. Corre en la nube, aunque nadie tenga la página abierta.' : 'Los gráficos solo tendrán un punto cada vez que alguien actualice.'; };
  tell(now.every);
  const every = h('section.card.stack', h('h2', 'Actualizar los datos'),
    field('Leer vistas, me gusta y comentarios', h('select', { onchange: async (e) => {
      const s = e.target; const n = Number(s.value); s.disabled = true;
      try { await save({ every: n }); tell(n); toast('Guardado.'); } catch (err) { toast(err.message, true); s.value = String((state.ajustes ?? now).every); } finally { s.disabled = false; }
    } }, EVERY.map(([v, t]) => h('option', { value: v, selected: v === now.every }, t)))), status);

  const p = now.publicar ?? {};
  const o = { channels: new Set(p.channels ?? []), youtube: { privacy: '', madeForKids: null, ...p.youtube }, tiktok: { mode: '', ...p.tiktok }, instagram: { mode: '', ...p.instagram }, facebook: { visibility: 'public', ...p.facebook }, tags: { general: [], youtube: [], tiktok: [], instagram: [], facebook: [], ...p.tags }, closing: p.closing ?? '' };
  const has = (x) => state.channels.some((c) => c.platform === x);
  const buffer = state.buffer.ready;
  const tags = (key, label, hint) => tagField({ label, mark: key === 'youtube' ? '' : '#', get: () => o.tags[key], set: (list) => { o.tags[key] = key === 'general' ? list : fit(key, list).tags; }, shown: () => hint }).el;
  const block = (x, ...inputs) => has(x) && h('section.card.stack', h('h2', platformLabel(x)), inputs, tags(x, 'Etiquetas fijas', MAX_TAGS[x] ? `Se suman a las generales. ${PLATFORM[x]} admite ${MAX_TAGS[x]} por publicación: si no caben todas, primero van las de cada video.` : 'Se suman a las generales.'));
  const usual = h('form.stack', { onsubmit: async (e) => {
    e.preventDefault();
    const b = e.submitter; if (b) b.disabled = true;
    try { await save({ publicar: { ...o, channels: [...o.channels] } }); toast('Listo. La próxima publicación partirá con estas opciones.'); } catch (err) { toast(err.message, true); } finally { if (b) b.disabled = false; }
  } },
  h('div.stack.tight', h('h2', 'Publicar con menos pasos'), h('p.muted', 'Cada publicación nueva parte con esto ya puesto. Siempre puedes cambiarlo en el momento.')),
  h('section.card.stack', h('h2', 'Para todas las redes'),
    h('div.field', h('span', 'Canales ya marcados'), h('div.pick.ancha', { role: 'group', 'aria-label': 'Canales ya marcados' }, state.channels.map((c) => h('label.check', h('input', { type: 'checkbox', checked: o.channels.has(c.id), onchange: (e) => o.channels[e.target.checked ? 'add' : 'delete'](c.id) }), who(c))))),
    tags('general', 'Etiquetas fijas', 'Aparecen en cada publicación nueva.'),
    field('Texto de cierre', h('textarea.corta', { value: o.closing, maxLength: 1000, placeholder: 'Por ejemplo: Juega gratis en paginita-pro.cl', oninput: (e) => { o.closing = e.target.value; } }), 'Se agrega al final de la descripción.')),
  block('youtube', h('div.two', field('Visibilidad', select(o.youtube.privacy, [['', 'Preguntar cada vez'], ['public', 'Público'], ['unlisted', 'Oculto (solo con el enlace)'], ['private', 'Privado']], (v) => { o.youtube.privacy = v; })),
    field('¿Es contenido para niños?', select(o.youtube.madeForKids == null ? '' : o.youtube.madeForKids ? 'yes' : 'no', [['', 'Preguntar cada vez'], ['no', 'No'], ['yes', 'Sí']], (v) => { o.youtube.madeForKids = v ? v === 'yes' : null; })))),
  block('tiktok', field('Cómo publicar', select(o.tiktok.mode, [['', buffer ? 'Automático: directo con Buffer' : 'Automático: a borradores'], ...(buffer ? [['buffer', 'Publicar directo con Buffer'], ['notify', 'Avisarme en el celular (agregas la música en TikTok)']] : []), ['draft', 'Enviar a borradores (terminas en TikTok)'], ...(state.channels.some((c) => c.direct) ? [['direct', 'Publicar en privado, sin Buffer']] : [])], (v) => { o.tiktok.mode = v; }))),
  block('instagram', state.channels.some((c) => c.platform === 'instagram' && c.buffer) && field('Cómo publicar', select(o.instagram.mode, [['', 'Publicar directo como reel'], ['notify', 'Avisarme en el celular (agregas la música en Instagram)']], (v) => { o.instagram.mode = v; }))),
  block('facebook', field('Cómo publicar', select(o.facebook.visibility, [['public', 'Publicar en la página'], ['draft', 'Guardar como borrador en la página']], (v) => { o.facebook.visibility = v; }))),
  h('div.row', h('button.btn.primary', { type: 'submit' }, 'Guardar opciones')));

  return h('div.stack.lado', h('div.head', h('h1', 'Ajustes')), every,
    state.channels.length ? usual : h('p.note', 'Cuando conectes un canal podrás dejar listas tus opciones para publicar. ', h('a', { href: go('canales') }, 'Conectar un canal')));
}
