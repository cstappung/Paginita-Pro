/* El campo de etiquetas: se escriben, se pegan o se eligen de las sugeridas. */
import { h, num } from './ui.js';
import { readTags, addTags } from './sugerencias.js';

/**
 * `get`/`set`: la lista. `ideas`: () => sugerencias [{ tag, uses, views }]. `shown`: () => texto bajo el campo.
 * Se redibuja solo, sin rehacer lo que hay alrededor: si no, al salir del campo se perdería el clic en otro botón.
 */
export function tagField({ label, get, set, ideas = () => [], shown = () => null, mark = '#' }) {
  const chips = h('span.fichitas'); const row = h('div.sugeridas'); const foot = h('span.muted.small');
  const input = h('input', { type: 'text', 'aria-label': `${label}: agregar`, autocomplete: 'off', autocapitalize: 'none', enterKeyHint: 'enter',
    onkeydown: (e) => {
      if (e.isComposing) return;
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit(); }
      else if (e.key === 'Backspace' && !input.value && get().length) change(get().slice(0, -1));
    },
    onpaste: (e) => { const text = e.clipboardData.getData('text'); if (/[#,\n]/.test(text)) { e.preventDefault(); input.value += text; commit(); } },
    onblur: () => commit() });
  const change = (list) => { set(list); draw(); };
  const commit = () => { const more = readTags(input.value); input.value = ''; if (more.length) change(addTags(get(), more)); };
  function draw() {
    const list = get();
    chips.replaceChildren(...list.map((t) => h('span.fichita', { translate: 'no' }, mark + t, h('button', { type: 'button', 'aria-label': `Quitar ${t}`, onclick: () => { change(get().filter((x) => x !== t)); input.focus(); } }, '×'))));
    input.placeholder = list.length ? '' : 'Escribe una y presiona Enter';
    const text = shown();
    foot.textContent = text ?? ''; foot.hidden = !text;
    const some = ideas();
    row.hidden = !some.length;
    row.replaceChildren(h('span.muted.small', 'Sugeridas:'), ...some.map((s) => h('button.idea', { type: 'button', translate: 'no', title: s.uses ? `${s.uses === 1 ? 'La usaste 1 vez' : `La usaste ${s.uses} veces`}${s.views ? `, con ${num(s.views)} vistas en promedio` : ''}` : null,
      onpointerdown: (e) => e.preventDefault(), // que el campo no pierda el foco antes del clic
      onclick: () => { const more = readTags(input.value); input.value = ''; change(addTags(get(), [...more, s.tag])); } }, `+ ${s.tag}`, s.views > 0 && h('span', num(s.views)))));
  }
  draw();
  const el = h('div.field', h('span', label), h('div.etiquetas', { onclick: (e) => { if (e.target === e.currentTarget || e.target === chips) input.focus(); } }, chips, input), foot, row);
  return { el, draw };
}
