/* Cambiar un video que ya está publicado: título, descripción, etiquetas y quién puede verlo. */
import { h, api, toast, dateTime, platformLabel, PLATFORM } from './ui.js';
import { tagField } from './etiquetas.js';
import { fit } from './sugerencias.js';
import { changed } from './cambios.js';

export const PRIVACY = { public: 'Público', unlisted: 'Oculto', private: 'Privado' };
const SEES = { public: 'Cualquiera puede verlo.', unlisted: 'Solo quien tenga el enlace. No aparece en tu canal ni en las búsquedas.', private: 'Solo tú y quienes invites en YouTube.' };
const WHY = {
  tiktok: 'TikTok no deja que otras apps cambien un video ya publicado. El texto y quién puede verlo se cambian en TikTok.',
  instagram: 'Instagram no deja que otras apps cambien el texto de un reel ni que lo archiven. Eso se hace en Instagram.',
  buffer: 'Este canal está conectado con Buffer, que no puede cambiar lo que ya se publicó. Hazlo en la red.',
  permiso: 'Falta el permiso para cambiar videos. Vuelve a conectar el canal y acéptalo en la pantalla de Google.',
};

/** `done()`: se llama cuando la red ya guardó los cambios. `connect(red, texto)`: el botón para volver a conectar. */
export function editDialog({ channel, video, connect, done }) {
  const place = `/api/videos/${channel}/${encodeURIComponent(video.id)}/edicion`;
  const box = h('div.stack', h('p.muted', `Leyendo cómo está ahora en ${PLATFORM[video.platform]}…`));
  const d = h('dialog.ancho', { onclose: () => d.remove() }, h('div.stack', h('header', h('h2', 'Editar video'), platformLabel(video.platform)), box));
  const close = (label) => h('button.btn', { type: 'button', onclick: () => d.close() }, label);
  const open = video.url && h('a.btn', { href: video.url, target: '_blank', rel: 'noreferrer' }, `Abrir en ${PLATFORM[video.platform]}`);
  document.body.append(d);
  d.showModal();
  api('GET', place).then(({ fields, why, longest, now }) => {
    if (!fields.length) { box.replaceChildren(h('p.note', WHY[why]), h('div.row', close('Cerrar'), why === 'permiso' ? connect(video.platform, 'Volver a conectar') : open)); return; }
    const after = Object.fromEntries(fields.map((k) => [k, now[k]]));
    const error = h('p.err-t', { role: 'alert', hidden: true });
    const save = h('button.btn.primary', { type: 'submit', disabled: true }, 'Guardar cambios');
    const check = () => { save.disabled = !Object.keys(changed(now, after)).length; };
    const text = (k, label, tagName, props) => {
      const count = h('span.muted.small');
      const input = h(tagName, { value: now[k], translate: 'no', ...props, oninput: () => { after[k] = input.value; size(); check(); } });
      const size = () => { const n = [...input.value].length; count.textContent = n > longest[k] * 0.7 ? `${n} de ${longest[k]}` : ''; count.hidden = !count.textContent; count.classList.toggle('err-t', n > longest[k]); };
      size();
      return h('label.field', h('span', label), input, count);
    };
    const sees = h('span.muted.small');
    const tell = () => { sees.textContent = SEES[after.privacy] ?? ''; };
    tell();
    box.replaceChildren(h('form.stack', { onsubmit: async (e) => {
      e.preventDefault();
      save.disabled = true; error.hidden = true; save.textContent = 'Guardando…';
      try { await api('PUT', place, changed(now, after)); d.close(); toast(`Listo, ya está cambiado en ${PLATFORM[video.platform]}.`); done(); } catch (err) { error.textContent = err.message; error.hidden = false; save.textContent = 'Guardar cambios'; check(); }
    } },
    text('title', 'Título', 'input', { type: 'text', required: video.platform === 'youtube' }),
    text('description', 'Descripción', 'textarea', { rows: 6 }),
    fields.includes('tags') && tagField({ label: 'Etiquetas', mark: '', get: () => after.tags, set: (list) => { after.tags = fit('youtube', list).tags; check(); } }).el,
    fields.includes('privacy') && h('label.field', h('span', 'Quién puede verlo'), h('select', { onchange: (e) => { after.privacy = e.target.value; tell(); check(); } }, Object.entries(PRIVACY).map(([v, t]) => h('option', { value: v, selected: v === now.privacy }, t))), sees),
    now.goes_at > Date.now() && h('p.note', `YouTube lo tiene programado para el ${dateTime(now.goes_at)}. Si cambias quién puede verlo, esa programación se pierde.`),
    !fields.includes('privacy') && h('p.muted.small', 'Para ocultarlo o borrarlo, entra a Meta Business Suite.'),
    error, h('div.row', close('Cancelar'), save)));
  }, (e) => box.replaceChildren(h('p.note.warn', { translate: 'no' }, e.message), h('div.row', close('Cerrar'), open)));
}
