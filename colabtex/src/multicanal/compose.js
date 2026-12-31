/* Publicar: elegir el video, su sonido, los textos de cada red y cuándo sale. */
import { h, api, toast, icon, platformLabel, who, action, allNetworks, dateTime, PLATFORM } from './ui.js';
import { upload } from './subida.js';
import { tagField } from './etiquetas.js';
import { tagsFor, fit, suggest, written, tiktokMode, MAX_TAGS } from './sugerencias.js';

/** Una publicación en blanco, con las opciones de siempre del grupo ya puestas. `open`: qué redes se dejaron abiertas. */
const fresh = (p) => ({
  file: null, fileId: null, url: null, meta: null, title: '', description: '', tags: [...(p?.tags?.general ?? [])], closing: !!p?.closing, selected: new Set(p?.channels ?? []), open: {},
  youtube: { privacy: p?.youtube?.privacy ?? '', madeForKids: p?.youtube?.madeForKids ?? undefined, text: '' }, instagram: { mode: p?.instagram?.mode ?? '', text: '' }, facebook: { visibility: p?.facebook?.visibility ?? 'public', text: '' }, tiktok: {},
  when: 'now', date: '', sound: { mute: false, file: null, id: null, volume: 25, moved: false, start: 0, duck: true },
});
let draft = null;
let used = null; // etiquetas que ya usaron estos canales
let hours = null; // cuándo conviene publicar
const creators = new Map();
let phone = null; // ¿puede Buffer avisar al celular? null = sin preguntar, undefined = no se pudo saber
let heard = null; // enlace al video con el sonido elegido, para escucharlo antes de publicar
/** Al cambiar de grupo no se arrastra lo que se estaba preparando en otro. */
export function resetDraft() { if (draft?.url) URL.revokeObjectURL(draft.url); draft = null; creators.clear(); phone = null; heard = null; used = null; hours = null; }
const forget = () => { heard = null; };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const soundOf = ({ sound: s }) => ({ mute: s.mute, music: s.file ? s.id : null, musicName: s.file?.name, volume: s.volume, start: s.start, duck: s.duck });
const PRIVACY = { PUBLIC_TO_EVERYONE: 'Todo el mundo', MUTUAL_FOLLOW_FRIENDS: 'Amigos', FOLLOWER_OF_CREATOR: 'Seguidores', SELF_ONLY: 'Solo yo' };

const field = (label, input, hint) => h('label.field', h('span', label), input, hint && h('span.muted.small', hint));
const check = (label, obj, key, { disabled, after } = {}) => h('label.check', h('input', { type: 'checkbox', checked: !!obj[key], disabled, onchange: (e) => { obj[key] = e.target.checked; after?.(); } }), h('span', label));
const select = (obj, key, options, after) => h('select', { onchange: (e) => { obj[key] = e.target.value; after?.(); } }, options.map(([v, t, disabled]) => h('option', { value: v, selected: (obj[key] ?? '') === v, disabled }, t)));

/** Redibuja un bloque sin perder el foco del teclado ni la posición de las listas. */
function keep(box, draw) {
  const controls = () => [...box.querySelectorAll('input, select, textarea, button')];
  const at = controls().indexOf(document.activeElement);
  const scroll = box.querySelector('.pick')?.scrollTop ?? 0;
  draw();
  const list = box.querySelector('.pick');
  if (list) list.scrollTop = scroll;
  if (at >= 0) controls()[at]?.focus({ preventScroll: true });
}

const VISIBILITY = { public: 'Público', unlisted: 'Oculto', private: 'Privado' };
const HOW = { buffer: 'Directo con Buffer', notify: 'Aviso al celular', draft: 'A borradores', direct: 'Privado, sin Buffer' };
/** Lo que admite un campo de fecha y hora, en la hora de este equipo. */
const forInput = (ms) => { const d = new Date(ms); return new Date(ms - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); };

export function composeView({ state, go }) {
  const defaults = state.ajustes?.publicar ?? null;
  draft ??= fresh(defaults);
  for (const id of draft.selected) if (!state.channels.some((c) => c.id === id)) draft.selected.delete(id);
  const picked = () => state.channels.filter((c) => draft.selected.has(c.id));
  const viaBuffer = (p) => picked().some((c) => c.platform === p && c.buffer);
  const media = h('div'); const sound = h('section.card.stack'); const options = h('div.stack'); const where = h('section.card.stack'); const send = h('div.stack');
  const aside = h('div.stack.aside');

  /* ---------- Textos y etiquetas ---------- */
  const general = () => [draft.description.trim(), draft.closing && defaults?.closing].filter(Boolean).join('\n\n');
  const textFor = (o) => o.text?.trim() || general() || draft.title;
  /** Las etiquetas de una red: las generales más las fijas, o las que se hayan escrito solo para ella. */
  const tagsNow = (platform, o) => (o.tagList ? fit(platform, o.tagList, platform === 'youtube' ? '' : textFor(o)) : tagsFor(platform, { tags: draft.tags, fixed: defaults?.tags, text: platform === 'youtube' ? '' : textFor(o) }));
  const vertical = () => !draft.meta || draft.meta.height >= draft.meta.width;
  const ideas = (platforms, have, max) => suggest({ platforms, title: draft.title, used: used ?? {}, have, max }).filter((s) => vertical() || !['shorts', 'reels'].includes(s.tag));
  let tagViews = []; // campos y resúmenes que cambian con las etiquetas, sin rehacer las tarjetas
  const redrawTags = () => { for (const f of tagViews) f(); };
  const mainTags = tagField({ label: 'Etiquetas', get: () => draft.tags, set: (list) => { draft.tags = list; redrawTags(); },
    ideas: () => ideas([...new Set(picked().map((c) => c.platform))], draft.tags),
    shown: () => 'Van a todas las redes. En YouTube se guardan aparte; en las demás quedan al final del texto, con #.' });
  function networkTags(platform, o) {
    const field = tagField({ label: `Etiquetas para ${PLATFORM[platform]}`, mark: platform === 'youtube' ? '' : '#', get: () => tagsNow(platform, o).tags, set: (list) => { o.tagList = list; redrawTags(); },
      ideas: () => ideas([platform], tagsNow(platform, o).tags, 8),
      shown: () => {
        const { tags, left } = tagsNow(platform, o);
        const max = MAX_TAGS[platform];
        return [max ? `${tags.length} de ${max}.` : null, left > 0 && (max ? `${PLATFORM[platform]} admite hasta ${max} por publicación: ${left === 1 ? 'quedó 1 fuera' : `quedaron ${left} fuera`}.` : 'Algunas quedaron fuera: YouTube admite 500 caracteres en total.')].filter(Boolean).join(' ') || null;
      } });
    const back = h('button.btn.quiet', { type: 'button', onclick: () => { delete o.tagList; redrawTags(); } }, 'Volver a las etiquetas generales');
    const show = () => { field.draw(); back.hidden = !o.tagList; };
    show();
    tagViews.push(show);
    return h('div.stack.tight', field.el, h('div', back));
  }
  if (!used) { used = {}; api('GET', '/api/etiquetas').then((r) => { used = r; mainTags.draw(); redrawTags(); }, () => {}); } // sin historial quedan las del título

  /**
   * Las opciones de una red. Si ya están completas se ven en una línea, y se abren para cambiarlas. Una que se abrió sola porque
   * le faltaba algo no se cierra al completarla: sería perder el lugar.
   */
  function network(key, head, { gap, summary }, parts) {
    const line = h('span.resumen');
    const show = () => { const g = gap(); line.replaceChildren(g ? h('span.tag.warn', g) : h('span.muted.small', summary().filter(Boolean).join(' · '))); };
    show();
    tagViews.push(show);
    if (gap()) draft.open[key] = true;
    return h('details.card.plegable', { open: !!draft.open[key], ontoggle: (e) => { draft.open[key] = e.target.open; }, onchange: show, oninput: show }, h('summary', head, line), h('div.stack', parts));
  }
  const count = (platform, o) => { const n = tagsNow(platform, o).tags.length; return n ? `${n} ${n === 1 ? 'etiqueta' : 'etiquetas'}` : 'Sin etiquetas'; };
  const quiet = (o) => state.canEditSound && draft.file && (o.sound === 'mute' || (o.sound !== 'original' && draft.sound.mute && !draft.sound.file)) && 'Sin sonido';
  const own = (o) => o.text?.trim() && 'Texto propio';

  function setFile(file) {
    if (!file) return;
    if (!file.type.startsWith('video/')) return toast('Elige un archivo de video, por ejemplo MP4 o MOV.');
    if (file.size > state.maxVideo) return toast(`Cada video puede pesar hasta ${Math.round(state.maxVideo / 1048576)} MB.`);
    if (draft.url) URL.revokeObjectURL(draft.url);
    Object.assign(draft, { file, fileId: null, url: URL.createObjectURL(file), meta: null });
    forget();
    drawMedia(); drawSound(); drawOptions(); drawAside();
  }
  function drawMedia() {
    if (!draft.file) {
      const drop = h('div.drop', { ondragover: () => drop.classList.add('over'), ondragleave: () => drop.classList.remove('over'), ondrop: () => drop.classList.remove('over') },
        icon('publicar', 30), h('strong', matchMedia('(pointer: coarse)').matches ? 'Toca para elegir un video' : 'Arrastra un video o haz clic para elegirlo'), h('span.muted.small', 'MP4 o MOV. Para TikTok, Reels y Shorts, mejor en vertical.'),
        h('input', { type: 'file', accept: 'video/*', 'aria-label': 'Elegir video', onchange: (e) => setFile(e.target.files[0]) }));
      return media.replaceChildren(drop);
    }
    const info = h('p.muted.small');
    const describe = () => { info.textContent = [`${(draft.file.size / 1048576).toFixed(1).replace('.', ',')} MB`, draft.meta && `${Math.floor(draft.meta.duration / 60)}:${String(Math.round(draft.meta.duration % 60)).padStart(2, '0')} min`, draft.meta?.width && `${draft.meta.width} × ${draft.meta.height}`].filter(Boolean).join(' · '); };
    describe();
    const video = h('video', { src: draft.url, controls: true, preload: 'metadata', onloadedmetadata: () => {
      if (Number.isFinite(video.duration)) draft.meta = { duration: video.duration, width: video.videoWidth, height: video.videoHeight };
      describe(); drawOptions();
    } });
    media.replaceChildren(h('div.preview', video, h('div.stack.tight', h('strong', { translate: 'no' }, draft.file.name), info,
      h('div', h('button.btn', { onclick: () => { URL.revokeObjectURL(draft.url); Object.assign(draft, { file: null, fileId: null, url: null, meta: null }); forget(); drawMedia(); drawSound(); drawAside(); } }, 'Cambiar video')))));
  }

  const drawSound = () => keep(sound, buildSound);
  function buildSound() {
    const s = draft.sound;
    sound.hidden = !draft.file;
    if (!draft.file) return;
    if (!state.canEditSound) return sound.replaceChildren(h('h2', 'Sonido'), h('p.muted', 'La herramienta de sonido no está disponible. Puedes publicar el video con su audio original.'));
    const changed = () => { forget(); drawSound(); drawOptions(); };
    const level = () => { if (!s.moved) s.volume = s.mute ? 80 : 25; }; // con voz, la música parte más baja
    const shown = h('span', `Volumen de la música: ${s.volume} %`);
    const listen = async () => {
      await prepare();
      const wanted = JSON.stringify([draft.fileId, soundOf(draft)]);
      const { id } = await api('POST', '/api/preview', { fileId: draft.fileId, fileName: draft.file.name, sound: soundOf(draft) });
      for (let i = 0; i < 150; i++) {
        await wait(2000);
        const p = await api('GET', `/api/preview/${id}`);
        if (p.status === 'error') throw new Error(p.error);
        if (p.status !== 'ready') continue;
        if (JSON.stringify([draft.fileId, soundOf(draft)]) === wanted) { heard = p.url; drawSound(); } // si cambió el sonido mientras tanto, ya no sirve
        return;
      }
      throw new Error('La vista previa tardó demasiado. Vuelve a intentar.');
    };
    sound.replaceChildren(h('h2', 'Sonido'),
      check('Quitar el audio original del video', s, 'mute', { after: () => { level(); changed(); } }),
      s.file
        ? h('div.stack.tight', h('div.row', h('strong.grow', { translate: 'no' }, s.file.name), h('button.btn', { type: 'button', onclick: () => { Object.assign(s, { file: null, id: null }); changed(); } }, 'Quitar música')),
          h('label.field', shown, h('input', { type: 'range', min: 0, max: 100, step: 5, value: s.volume, oninput: (e) => { s.volume = Number(e.target.value); s.moved = true; shown.textContent = `Volumen de la música: ${s.volume} %`; }, onchange: changed })),
          h('div.two', field('Empezar la canción en el segundo', h('input', { type: 'number', min: 0, step: 1, value: s.start, onchange: (e) => { s.start = Math.max(0, Number(e.target.value) || 0); changed(); } }))),
          !s.mute && check('Bajar la música cuando haya voz', s, 'duck', { after: changed }))
        : field('Música de fondo', h('input', { type: 'file', accept: 'audio/*', onchange: (e) => { if (!e.target.files[0]) return; Object.assign(s, { file: e.target.files[0], id: null, start: 0 }); level(); changed(); } }), 'Opcional. Usa música con una licencia que cubra todas las redes donde vas a publicar.'),
      ...(s.mute && !s.file ? [h('p.note.warn', 'El video quedará sin sonido.')] : []),
      ...(s.mute || s.file ? [heard
        ? h('div.preview', h('video', { src: heard, controls: true }), h('div.stack.tight', h('strong', 'Así quedará'), h('a.btn', { href: heard, rel: 'noreferrer' }, 'Descargar este video')))
        : h('div', h('button.btn', { type: 'button', onclick: action(async (e) => { const b = e.currentTarget; const label = b.textContent; b.textContent = 'Subiendo y preparando…'; try { await listen(); } finally { b.textContent = label; } }) }, 'Ver cómo queda'))] : []));
  }

  /** Sonido de cada red y qué pasa si el video llega mudo. */
  function soundField(o, platform, onPhone) {
    const s = draft.sound;
    if (!state.canEditSound || !draft.file) return null;
    const silent = o.sound === 'mute' || (o.sound !== 'original' && s.mute && !s.file);
    const hint = silent ? {
      youtube: ['muted.small', 'Se subirá sin sonido. Después puedes agregar música gratuita en YouTube Studio, desde el computador. Déjalo privado hasta terminar.'],
      facebook: ['note.warn', 'Se publicará sin sonido. Para usar una canción de Facebook, descarga el video en «Sonido» y publícalo desde su app.'],
      instagram: ['note.warn', 'Se publicará sin sonido, y después no podrás agregarle música. Para ponerla antes, elige «Avisarme en el celular».'],
      tiktok: ['note.warn', 'Se publicará sin sonido, y después no podrás agregarle música. Para ponerla antes, elige «Avisarme en el celular».'],
    }[platform] : s.file && (o.sound ?? '') === '' && ['note.warn', 'El video llegará con la música de fondo que elegiste. Si vas a poner otra en la app, cambia el sonido de esta red.'];
    return [field('Sonido', select(o, 'sound', [['', 'Como lo configuraste en «Sonido»'], ['original', 'Audio original, sin cambios'], ['mute', 'Sin sonido']], drawOptions)),
      hint && (onPhone ? !silent : silent) && h(`p.${hint[0]}`, hint[1])];
  }
  const askPhone = () => api('GET', '/api/buffer/phone').then((r) => { phone = r.ready; }, () => { phone = undefined; }).then(() => { drawOptions(); drawAside(); });
  /** Explica los pasos del aviso y revisa que el celular pueda recibirlo. */
  function phoneHelp(app) {
    if (phone === null) askPhone();
    return [h('p.muted.small', `En uno o dos minutos, Buffer envía un aviso a tu celular con el video. Espéralo sin editar la publicación en Buffer. Lo abres, agregas la canción en ${app} y publicas ahí. El texto se copia para que lo pegues.`),
      phone === false && h('div.note.warn.stack.tight', h('span', 'Falta tu celular: instala la app de Buffer, entra con la misma cuenta y permite las notificaciones y el acceso a tus fotos.'), h('div', h('button.btn', { type: 'button', onclick: action(askPhone) }, 'Ya la instalé, comprobar')))];
  }

  const textField = (platform, o, max) => field(`Texto para ${PLATFORM[platform]}`, h('textarea.corta', { value: o.text ?? '', maxLength: max, placeholder: 'Si lo dejas vacío, se usa la descripción general.', oninput: (e) => { o.text = e.target.value; redrawTags(); } }));
  const words = (o) => [textField('tiktok', o, 2200), networkTags('tiktok', o)];

  /** Lo que TikTok pide en toda publicación directa, con o sin Buffer. */
  function details(o, redraw) {
    return [
      ...words(o),
      check('Hecho con inteligencia artificial', o, 'synthetic'),
      check('Promociona una marca, producto o servicio', o, 'commercial', { after: redraw }),
      o.commercial && h('div.stack.tight', check('Tu marca (se etiqueta como «Contenido promocional»)', o, 'yourBrand', { after: redraw }),
        check('Marca de un tercero (se etiqueta como «Colaboración pagada»)', o, 'brandedContent', { after: () => { if (o.brandedContent && o.privacy === 'SELF_ONLY') o.privacy = ''; redraw(); } }),
        h('p.muted.small', `Marca al menos una.${o.mode === 'direct' ? ' Una colaboración pagada no puede ser privada.' : ''}`)),
    ];
  }

  const tiktokGap = (o) => (o?.mode === 'direct' && !o.privacy ? 'Falta elegir quién lo ve' : ['buffer', 'direct'].includes(o?.mode) && o?.commercial && !o.yourBrand && !o.brandedContent ? 'Falta el tipo de promoción' : null);
  function tiktokCard(c) {
    const canDirect = c.direct;
    const inBuffer = state.buffer.accounts.includes((c.handle ?? '').replace(/^@/, '').toLowerCase());
    const o = (draft.tiktok[c.id] ??= { mode: tiktokMode(defaults?.tiktok?.mode, { canDirect, buffer: state.buffer.ready, inBuffer }), privacy: '', text: '' });
    draft.open[c.id] ??= true; // cómo se publica cambia dónde termina el video: queda a la vista
    const strange = o.mode === 'buffer' && !inBuffer;
    const info = creators.get(c.id);
    if (o.mode === 'direct' && !info) {
      api('GET', `/api/tiktok/${c.id}/creator`).then((r) => creators.set(c.id, r), (e) => creators.set(c.id, { error: e.message })).then(drawOptions);
    }
    const redraw = () => { drawOptions(); drawAside(); };
    const parts = [field('Cómo publicar', select(o, 'mode', [['buffer', state.buffer.ready ? 'Publicar directo con Buffer' : 'Publicar directo con Buffer (configúralo en Claves)', !state.buffer.ready], ['notify', 'Avisarme en el celular (agregas la música en TikTok)', !state.buffer.ready], ['draft', 'Enviar a borradores (terminas en TikTok)'], ['direct', canDirect ? 'Publicar en privado, sin Buffer' : 'Publicar en privado, sin Buffer (actívalo en Claves)', !canDirect]], () => { creators.delete(c.id); redraw(); }))];
    if (o.mode === 'draft') parts.push(h('p.muted.small', 'El video llega a TikTok, en Notificaciones › Plataforma TikTok. Ahí eliges quién lo ve y publicas. TikTok no recibe el texto junto con el borrador: lo dejas listo aquí y lo copias desde «Publicaciones» con un toque.'), ...words(o));
    else if (o.mode === 'notify') parts.push(...phoneHelp('TikTok'), ...words(o), check('Hecho con inteligencia artificial', o, 'synthetic'));
    else if (o.mode === 'buffer') {
      if (strange) parts.push(h('p.note.err', { translate: 'no' }, `Buffer no tiene conectada la cuenta ${c.handle ?? c.name}. Conéctala allí y comprueba la clave en Claves.`));
      parts.push(h('p.muted.small', 'El video pasa por Buffer, que lo publica en TikTok sin que tengas que usar el teléfono.'), ...details(o, redraw));
    }
    else if (!info) parts.push(h('p.muted', 'Consultando los permisos de la cuenta…'));
    else if (info.error) parts.push(h('p.note.err', info.error));
    else {
      const max = info.max_video_post_duration_sec;
      parts.push(h('p.muted.small', { translate: 'no' }, `Se publicará como ${info.creator_nickname}.`),
        draft.meta && max && draft.meta.duration > max && h('p.note.err', `El video supera los ${max} segundos que admite esta cuenta.`),
        field('Quién puede verlo', select(o, 'privacy', [['', 'Elige una opción', true], ...info.privacy_level_options.map((p) => [p, PRIVACY[p] ?? p, p === 'SELF_ONLY' && o.commercial && o.brandedContent])], drawAside)),
        h('div.row', check('Comentarios', o, 'comment', { disabled: info.comment_disabled }), check('Dúo', o, 'duet', { disabled: info.duet_disabled }), check('Pegar', o, 'stitch', { disabled: info.stitch_disabled })),
        ...details(o, redraw));
    }
    parts.splice(1, 0, soundField(o, 'tiktok', ['notify', 'draft'].includes(o.mode)));
    return network(c.id, who(c), {
      gap: () => (strange ? 'Falta conectarla en Buffer' : tiktokGap(o)), summary: () => [HOW[o.mode], count('tiktok', o), own(o), o.synthetic && 'Hecho con IA', o.commercial && 'Promocional', quiet(o)],
    }, parts);
  }

  const drawOptions = () => keep(options, buildOptions);
  function buildOptions() {
    const has = (p) => picked().some((c) => c.platform === p);
    const y = draft.youtube; const ig = draft.instagram; const fb = draft.facebook;
    const canNotify = has('instagram') && picked().every((c) => c.platform !== 'instagram' || c.buffer);
    if (!canNotify) ig.mode = '';
    tagViews = [];
    const badReel = () => draft.meta && (draft.meta.duration < 3 || draft.meta.duration > 900);
    options.replaceChildren(...[
      has('youtube') && network('youtube', h('h2', platformLabel('youtube')), {
        gap: () => (!y.privacy ? 'Falta la visibilidad' : y.madeForKids == null ? 'Falta decir si es para niños' : null),
        summary: () => [VISIBILITY[y.privacy], y.madeForKids ? 'Para niños' : 'No es para niños', count('youtube', y), own(y), y.synthetic && 'Con IA', quiet(y)] }, [
        h('div.two', field('Visibilidad', select(y, 'privacy', [['', 'Elige una opción', true], ['public', 'Público'], ['unlisted', 'Oculto (solo con el enlace)'], ['private', 'Privado']], drawAside)),
          field('¿Es contenido para niños?', h('select', { onchange: (e) => { y.madeForKids = e.target.value === 'yes'; drawAside(); } }, [['', 'Elige una opción'], ['no', 'No'], ['yes', 'Sí']].map(([v, t]) => h('option', { value: v, disabled: !v, selected: v === (y.madeForKids == null ? '' : y.madeForKids ? 'yes' : 'no') }, t))))),
        field('Descripción para YouTube', h('textarea.corta', { value: y.text, placeholder: 'Si la dejas vacía, se usa la descripción general.', oninput: (e) => { y.text = e.target.value; } })),
        networkTags('youtube', y),
        check('Tiene contenido alterado o generado con IA que parece real', y, 'synthetic'),
        soundField(y, 'youtube'),
        draft.meta && draft.meta.height >= draft.meta.width && draft.meta.duration <= 180 && h('p.muted.small', 'Por su formato y duración, YouTube debería mostrarlo como Short.')]),
      has('instagram') && network('instagram', h('h2', platformLabel('instagram')), {
        gap: () => badReel() && 'El video no sirve como reel', summary: () => [ig.mode === 'notify' ? HOW.notify : 'Reel directo', count('instagram', ig), own(ig), ig.synthetic && 'Hecho con IA', quiet(ig)] }, [
        canNotify && field('Cómo publicar', select(ig, 'mode', [['', 'Publicar directo como reel'], ['notify', 'Avisarme en el celular (agregas la música en Instagram)']], () => { drawOptions(); drawAside(); })),
        soundField(ig, 'instagram', ig.mode === 'notify'),
        ig.mode === 'notify' ? phoneHelp('Instagram') : h('p.muted.small', `Se publica como reel, visible según la privacidad de cada cuenta.${viaBuffer('instagram') ? ' El video pasa por Buffer.' : ''}`),
        badReel() && h('p.note.err', 'Un reel debe durar entre 3 segundos y 15 minutos.'),
        textField('instagram', ig, 2200), networkTags('instagram', ig),
        check('Hecho con inteligencia artificial', ig, 'synthetic')]),
      has('facebook') && network('facebook', h('h2', platformLabel('facebook')), {
        gap: () => viaBuffer('facebook') && fb.visibility === 'draft' && 'Buffer no guarda borradores', summary: () => [fb.visibility === 'draft' ? 'Como borrador' : 'Público en la página', count('facebook', fb), own(fb), quiet(fb)] }, [
        field('Cómo publicar', select(fb, 'visibility', [['public', 'Publicar en la página'], ['draft', 'Guardar como borrador en la página', viaBuffer('facebook')]], () => { drawOptions(); drawAside(); })),
        viaBuffer('facebook') && (fb.visibility === 'draft' ? h('p.note.err', 'Buffer no guarda borradores en Facebook. Elige publicar en la página.') : h('p.muted.small', 'El video pasa por Buffer, que lo publica en la página.')),
        soundField(fb, 'facebook'),
        textField('facebook', fb), networkTags('facebook', fb),
        h('p.muted.small', 'Si muestra algo realista hecho con IA, agrégale la etiqueta desde Facebook.')]),
      ...picked().filter((c) => c.platform === 'tiktok').map(tiktokCard),
    ].filter(Boolean));
  }

  function missing() {
    const c = picked();
    if (!draft.file) return 'Falta elegir el video.';
    if (!draft.title.trim()) return 'Falta el título.';
    if (!c.length) return 'Falta elegir al menos un canal.';
    if (c.some((x) => x.platform === 'youtube') && (!draft.youtube.privacy || draft.youtube.madeForKids == null)) return 'Faltan las opciones de YouTube.';
    if (viaBuffer('facebook') && draft.facebook.visibility === 'draft') return 'Buffer no guarda borradores en Facebook.';
    for (const x of c.filter((k) => k.platform === 'tiktok')) {
      const o = draft.tiktok[x.id];
      if (tiktokGap(o)) return `Faltan las opciones de TikTok de ${x.name}.`;
    }
    if (phone === false && draft.when === 'now' && c.some((x) => (x.platform === 'tiktok' ? draft.tiktok[x.id] : x.platform === 'instagram' ? draft.instagram : {})?.mode === 'notify')) return 'Falta la app de Buffer en tu celular.';
    for (const x of c) {
      const [o, max] = [x.platform === 'tiktok' ? draft.tiktok[x.id] : draft[x.platform], MAX_TAGS[x.platform]];
      if (max && o?.mode !== 'draft' && written(textFor(o ?? {})).length > max) return `El texto para ${PLATFORM[x.platform]} tiene más de ${max} etiquetas.`;
    }
    if (draft.when === 'later' && !draft.date) return 'Falta la fecha de publicación.';
    return null;
  }

  function drawWhere() {
    const toggle = (ids, on) => { for (const id of ids) draft.selected[on ? 'add' : 'delete'](id); drawOptions(); drawWhere(); drawAside(); mainTags.draw(); };
    const chip = (name, ids, own) => { const on = ids.length > 0 && ids.every((i) => draft.selected.has(i)); return h('button.chip', { type: 'button', translate: own && 'no', 'aria-pressed': String(on), onclick: () => toggle(ids, !on) }, name); };
    keep(where, () => where.replaceChildren(h('h2', 'Dónde publicar'),
      h('div.chips', chip('Todos', state.channels.map((c) => c.id)), state.marcas.filter((g) => g.channels.length).map((g) => chip(g.name, g.channels, true))),
      h('div.pick', state.channels.map((c) => h('label.check', h('input', { type: 'checkbox', checked: draft.selected.has(c.id), onchange: (e) => toggle([c.id], e.target.checked) }), who(c))))));
  }

  const date = h('input', { type: 'datetime-local', value: draft.date, oninput: (e) => { draft.date = e.target.value; drawAside(); } });
  const when = h('div.stack.tight', { hidden: true });
  const later = h('div.stack.tight', field('Fecha y hora', date, 'Se publicará a esa hora aunque tu computador esté apagado. Usa la hora de este equipo.'), when);
  /** Las próximas horas en que estos canales suelen tener más vistas. */
  function drawHours() {
    const next = (hours?.next ?? []).filter((ms) => ms > Date.now());
    when.hidden = !next.length;
    when.replaceChildren(h('span.muted.small', 'Tus mejores momentos:'), h('div.chips', next.map((ms) => h('button.chip', { type: 'button', 'aria-pressed': String(draft.date === forInput(ms)), onclick: () => { draft.date = date.value = forInput(ms); drawAside(); } }, dateTime(ms)))));
  }
  const askHours = () => { hours = {}; api('GET', '/api/mejor-hora').then((r) => { hours = r; drawHours(); }, () => {}); };
  aside.append(h('section.card.stack', h('h2', 'Cuándo'),
    h('div.seg.ancho', { role: 'radiogroup', 'aria-label': 'Cuándo' }, [['now', 'Ahora'], ['later', 'Programar']].map(([v, t]) => h('label', h('input', { type: 'radio', name: 'when', checked: draft.when === v, onchange: () => { draft.when = v; drawAside(); } }), t))),
    later, send));

  const tiktoks = () => picked().filter((c) => c.platform === 'tiktok').map((c) => draft.tiktok[c.id]).filter(Boolean);
  /** Guarda canales y opciones para que la próxima publicación parta igual. Las etiquetas fijas y el cierre se editan en Ajustes. */
  async function saveUsual() {
    const has = (p) => picked().some((c) => c.platform === p);
    const { youtube: y, instagram: ig, facebook: fb } = draft;
    const before = state.ajustes?.publicar ?? {};
    const r = await api('PUT', '/api/ajustes', { publicar: { ...before, channels: [...draft.selected],
      ...(has('youtube') && { youtube: { privacy: y.privacy, madeForKids: y.madeForKids ?? null } }), ...(tiktoks().length && { tiktok: { mode: tiktoks()[0].mode } }),
      ...(has('instagram') && { instagram: { mode: ig.mode } }), ...(has('facebook') && { facebook: { visibility: fb.visibility } }) } });
    state.ajustes = r.ajustes;
    toast('Listo. La próxima publicación partirá con estos canales y opciones.');
  }
  /** Actualiza el botón y dice qué falta. */
  function drawAside() {
    later.hidden = draft.when !== 'later';
    if (!later.hidden) { if (!hours) askHours(); drawHours(); }
    const gap = missing();
    const bar = h('progress', { max: 100, value: 0, hidden: true, 'aria-label': 'Subiendo el video' });
    const n = draft.selected.size;
    const consent = tiktoks().filter((o) => ['buffer', 'direct'].includes(o.mode));
    const link = (url, text) => h('a', { href: `https://www.tiktok.com/legal/page/global/${url}/en`, target: '_blank', rel: 'noreferrer' }, text);
    const chosen = Object.keys(PLATFORM).map((p) => [p, picked().filter((c) => c.platform === p).length]).filter(([, k]) => k);
    send.replaceChildren(...(chosen.length ? [h('div.redes', chosen.map(([p, k]) => h(`span.pf.c-${p}`, icon(p, 16), k > 1 ? `${PLATFORM[p]} · ${k}` : PLATFORM[p])))] : []),
      h('button.btn.primary', { disabled: !!gap, onclick: action((e) => submit(e.currentTarget, bar)) }, draft.when === 'later' ? 'Programar publicación' : n > 1 ? `Publicar en ${n} canales` : 'Publicar'), bar, ...(gap ? [h('p.muted.small', { translate: gap.startsWith('Faltan las opciones de TikTok') ? 'no' : null }, gap)] : []),
      ...(consent.length ? [h('p.muted.small', 'Al publicar, aceptas ', consent.some((o) => o.commercial && o.brandedContent) && [link('bc-policy', 'la Política de contenido de marca'), ' y '], link('music-usage-confirmation', 'la Confirmación de uso de música'), ' de TikTok. El video puede tardar unos minutos en aparecer.')] : []),
      ...(n ? [h('button.btn.quiet', { type: 'button', onclick: action(saveUsual) }, 'Usar siempre estas opciones')] : []));
  }

  async function prepare(onProgress = () => {}) {
    draft.fileId ??= await upload(draft.file, 'video', onProgress);
    const song = draft.sound.file;
    if (song && !draft.sound.id) { const id = await upload(song, 'music'); await api('POST', `/api/music/${id}/check`); draft.sound.id = id; }
  }

  async function submit(button, bar) {
    if (!draft.fileId || (draft.sound.file && !draft.sound.id)) {
      bar.hidden = false;
      const label = button.textContent; button.textContent = 'Subiendo el video…';
      try { await prepare((p) => { bar.value = p; }); } finally { button.textContent = label; bar.hidden = true; }
    }
    const ready = (platform, { tagList, ...o }) => ({ ...o, tags: tagsNow(platform, { tagList, ...o }).tags });
    await api('POST', '/api/posts', {
      fileId: draft.fileId, fileName: draft.file.name, mime: draft.file.type, duration: draft.meta?.duration, title: draft.title, description: general(), sound: soundOf(draft),
      scheduledAt: draft.when === 'later' ? new Date(draft.date).getTime() : null,
      targets: picked().map((c) => ({ channelId: c.id, options: ready(c.platform, c.platform === 'tiktok' ? draft.tiktok[c.id] : draft[c.platform]) })),
    });
    if (draft.url) URL.revokeObjectURL(draft.url);
    forget();
    draft = null;
    creators.clear();
    location.hash = go('publicaciones');
  }

  if (!state.channels.length) {
    return h('div', h('div.head', h('h1', 'Publicar')), h('section.card.empty', allNetworks(), h('h2', 'Primero conecta un canal'), h('p.lede', 'Cuando tengas al menos uno, podrás subir un video y enviarlo a varios a la vez.'), h('a.btn.primary', { href: go('canales') }, 'Ir a Canales')));
  }
  drawMedia(); drawSound(); drawOptions(); drawWhere(); drawAside();
  const counter = h('span.muted.small', `${[...draft.title].length} de 100 caracteres`);
  return h('div', h('div.head', h('h1', 'Publicar')), h('div.compose',
    h('div.stack', h('section.card', media), where,
      h('section.card.stack', field('Título', h('input', { value: draft.title, maxLength: 100, oninput: (e) => { draft.title = e.target.value; counter.textContent = `${[...draft.title].length} de 100 caracteres`; drawAside(); mainTags.draw(); redrawTags(); } }), counter),
        field('Descripción', h('textarea', { value: draft.description, oninput: (e) => { draft.description = e.target.value; redrawTags(); } }), 'Se usa en todos los canales. Puedes cambiarla por red más abajo.'),
        defaults?.closing && h('div.stack.tight', check('Agregar mi texto de cierre', draft, 'closing', { after: redrawTags }), h('p.muted.small.cierre', { translate: 'no' }, defaults.closing)),
        mainTags.el),
      sound, options),
    aside));
}
