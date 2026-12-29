/* Publicar: elegir el video, su sonido, los textos de cada red y cuándo sale. */
import { h, api, toast, icon, platformLabel, who, action, allNetworks, PLATFORM } from './ui.js';
import { upload } from './subida.js';

const fresh = () => ({ file: null, fileId: null, url: null, meta: null, title: '', description: '', selected: new Set(), youtube: { privacy: '', text: '' }, instagram: { text: '' }, facebook: { visibility: 'public', text: '' }, tiktok: {}, when: 'now', date: '', sound: { mute: false, file: null, id: null, volume: 25, moved: false, start: 0, duck: true } });
let draft = fresh();
const creators = new Map();
let phone = null; // ¿puede Buffer avisar al celular? null = sin preguntar, undefined = no se pudo saber
let heard = null; // enlace al video con el sonido elegido, para escucharlo antes de publicar
/** Al cambiar de grupo no se arrastra lo que se estaba preparando en otro. */
export function resetDraft() { if (draft.url) URL.revokeObjectURL(draft.url); draft = fresh(); creators.clear(); phone = null; heard = null; }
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

export function composeView({ state, go }) {
  for (const id of draft.selected) if (!state.channels.some((c) => c.id === id)) draft.selected.delete(id);
  const picked = () => state.channels.filter((c) => draft.selected.has(c.id));
  const viaBuffer = (p) => picked().some((c) => c.platform === p && c.buffer);
  const media = h('div'); const sound = h('section.card.stack'); const options = h('div.stack'); const where = h('section.card.stack'); const send = h('div.stack');
  const aside = h('div.stack.aside');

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

  /** Texto y etiquetas que TikTok pide en toda publicación directa, con o sin Buffer. */
  function details(o, redraw) {
    return [
      field('Texto para TikTok', h('textarea', { value: o.text, maxLength: 2200, placeholder: 'Si lo dejas vacío, se usa la descripción general.', oninput: (e) => { o.text = e.target.value; } })),
      check('Hecho con inteligencia artificial', o, 'synthetic'),
      check('Promociona una marca, producto o servicio', o, 'commercial', { after: redraw }),
      o.commercial && h('div.stack.tight', check('Tu marca (se etiqueta como «Contenido promocional»)', o, 'yourBrand', { after: redraw }),
        check('Marca de un tercero (se etiqueta como «Colaboración pagada»)', o, 'brandedContent', { after: () => { if (o.brandedContent && o.privacy === 'SELF_ONLY') o.privacy = ''; redraw(); } }),
        h('p.muted.small', `Marca al menos una.${o.mode === 'direct' ? ' Una colaboración pagada no puede ser privada.' : ''}`)),
      h('p.muted.small', 'Al publicar, aceptas ', o.commercial && o.brandedContent && [h('a', { href: 'https://www.tiktok.com/legal/page/global/bc-policy/en', target: '_blank', rel: 'noreferrer' }, 'la Política de contenido de marca'), ' y '],
        h('a', { href: 'https://www.tiktok.com/legal/page/global/music-usage-confirmation/en', target: '_blank', rel: 'noreferrer' }, 'la Confirmación de uso de música'), ' de TikTok. El video puede tardar unos minutos en aparecer.'),
    ];
  }

  function tiktokCard(c) {
    const o = (draft.tiktok[c.id] ??= { mode: state.buffer.ready ? 'buffer' : 'draft', privacy: '', text: '' });
    const canDirect = c.direct;
    const info = creators.get(c.id);
    if (o.mode === 'direct' && !info) {
      api('GET', `/api/tiktok/${c.id}/creator`).then((r) => creators.set(c.id, r), (e) => creators.set(c.id, { error: e.message })).then(drawOptions);
    }
    const redraw = () => { drawOptions(); drawAside(); };
    const parts = [field('Cómo publicar', select(o, 'mode', [['buffer', state.buffer.ready ? 'Publicar directo con Buffer' : 'Publicar directo con Buffer (configúralo en Claves)', !state.buffer.ready], ['notify', 'Avisarme en el celular (agregas la música en TikTok)', !state.buffer.ready], ['draft', 'Enviar a borradores (terminas en TikTok)'], ['direct', canDirect ? 'Publicar en privado, sin Buffer' : 'Publicar en privado, sin Buffer (actívalo en Claves)', !canDirect]], () => { creators.delete(c.id); redraw(); }))];
    if (o.mode === 'draft') parts.push(h('p.muted.small', 'El video llega a TikTok, en Notificaciones › Plataforma TikTok. Ahí agregas el texto, eliges quién lo ve y publicas.'));
    else if (o.mode === 'notify') parts.push(...phoneHelp('TikTok'), field('Texto para TikTok', h('textarea', { value: o.text, maxLength: 2200, placeholder: 'Si lo dejas vacío, se usa la descripción general.', oninput: (e) => { o.text = e.target.value; } })), check('Hecho con inteligencia artificial', o, 'synthetic'));
    else if (o.mode === 'buffer') {
      if (!state.buffer.accounts.includes((c.handle ?? '').replace(/^@/, '').toLowerCase())) parts.push(h('p.note.err', { translate: 'no' }, `Buffer no tiene conectada la cuenta ${c.handle ?? c.name}. Conéctala allí y comprueba la clave en Claves.`));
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
    return h('section.card.stack', who(c), parts);
  }

  const drawOptions = () => keep(options, buildOptions);
  function buildOptions() {
    const has = (p) => picked().some((c) => c.platform === p);
    const y = draft.youtube; const ig = draft.instagram; const fb = draft.facebook;
    const canNotify = has('instagram') && picked().every((c) => c.platform !== 'instagram' || c.buffer);
    if (!canNotify) ig.mode = '';
    options.replaceChildren(...[
      has('youtube') && h('section.card.stack', h('h2', platformLabel('youtube')),
        h('div.two', field('Visibilidad', select(y, 'privacy', [['', 'Elige una opción', true], ['public', 'Público'], ['unlisted', 'Oculto (solo con el enlace)'], ['private', 'Privado']], drawAside)),
          field('¿Es contenido para niños?', h('select', { onchange: (e) => { y.madeForKids = e.target.value === 'yes'; drawAside(); } }, [['', 'Elige una opción'], ['no', 'No'], ['yes', 'Sí']].map(([v, t]) => h('option', { value: v, disabled: !v, selected: v === (y.madeForKids == null ? '' : y.madeForKids ? 'yes' : 'no') }, t))))),
        field('Descripción para YouTube', h('textarea', { value: y.text, placeholder: 'Si la dejas vacía, se usa la descripción general.', oninput: (e) => { y.text = e.target.value; } })),
        field('Etiquetas', h('input', { value: y.tagText ?? '', placeholder: 'receta, pan, cocina fácil', oninput: (e) => { y.tagText = e.target.value; } }), 'Sepáralas con comas.'),
        check('Tiene contenido alterado o generado con IA que parece real', y, 'synthetic'),
        soundField(y, 'youtube'),
        draft.meta && draft.meta.height >= draft.meta.width && draft.meta.duration <= 180 && h('p.muted.small', 'Por su formato y duración, YouTube debería mostrarlo como Short.')),
      has('instagram') && h('section.card.stack', h('h2', platformLabel('instagram')),
        canNotify && field('Cómo publicar', select(ig, 'mode', [['', 'Publicar directo como reel'], ['notify', 'Avisarme en el celular (agregas la música en Instagram)']], () => { drawOptions(); drawAside(); })),
        soundField(ig, 'instagram', ig.mode === 'notify'),
        ig.mode === 'notify' ? phoneHelp('Instagram') : h('p.muted.small', `Se publica como reel, visible según la privacidad de cada cuenta.${viaBuffer('instagram') ? ' El video pasa por Buffer.' : ''}`),
        draft.meta && (draft.meta.duration < 3 || draft.meta.duration > 900) && h('p.note.err', 'Un reel debe durar entre 3 segundos y 15 minutos.'),
        field('Texto para Instagram', h('textarea', { value: ig.text, maxLength: 2200, placeholder: 'Si lo dejas vacío, se usa la descripción general.', oninput: (e) => { ig.text = e.target.value; } })),
        check('Hecho con inteligencia artificial', ig, 'synthetic')),
      has('facebook') && h('section.card.stack', h('h2', platformLabel('facebook')),
        field('Cómo publicar', select(fb, 'visibility', [['public', 'Publicar en la página'], ['draft', 'Guardar como borrador en la página', viaBuffer('facebook')]], () => { drawOptions(); drawAside(); })),
        viaBuffer('facebook') && (fb.visibility === 'draft' ? h('p.note.err', 'Buffer no guarda borradores en Facebook. Elige publicar en la página.') : h('p.muted.small', 'El video pasa por Buffer, que lo publica en la página.')),
        soundField(fb, 'facebook'),
        field('Texto para Facebook', h('textarea', { value: fb.text, placeholder: 'Si lo dejas vacío, se usa la descripción general.', oninput: (e) => { fb.text = e.target.value; } })),
        h('p.muted.small', 'Si muestra algo realista hecho con IA, agrégale la etiqueta desde Facebook.')),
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
      if ((o?.mode === 'direct' && !o.privacy) || (['buffer', 'direct'].includes(o?.mode) && o?.commercial && !o.yourBrand && !o.brandedContent)) return `Faltan las opciones de TikTok de ${x.name}.`;
    }
    if (phone === false && draft.when === 'now' && c.some((x) => (x.platform === 'tiktok' ? draft.tiktok[x.id] : x.platform === 'instagram' ? draft.instagram : {})?.mode === 'notify')) return 'Falta la app de Buffer en tu celular.';
    if (draft.when === 'later' && !draft.date) return 'Falta la fecha de publicación.';
    return null;
  }

  function drawWhere() {
    const toggle = (ids, on) => { for (const id of ids) draft.selected[on ? 'add' : 'delete'](id); drawOptions(); drawWhere(); drawAside(); };
    const chip = (name, ids, own) => { const on = ids.length > 0 && ids.every((i) => draft.selected.has(i)); return h('button.chip', { type: 'button', translate: own && 'no', 'aria-pressed': String(on), onclick: () => toggle(ids, !on) }, name); };
    keep(where, () => where.replaceChildren(h('h2', 'Dónde publicar'),
      h('div.chips', chip('Todos', state.channels.map((c) => c.id)), state.marcas.filter((g) => g.channels.length).map((g) => chip(g.name, g.channels, true))),
      h('div.pick', state.channels.map((c) => h('label.check', h('input', { type: 'checkbox', checked: draft.selected.has(c.id), onchange: (e) => toggle([c.id], e.target.checked) }), who(c))))));
  }

  const later = field('Fecha y hora', h('input', { type: 'datetime-local', value: draft.date, oninput: (e) => { draft.date = e.target.value; drawAside(); } }), 'Se publicará a esa hora aunque tu computador esté apagado. Usa la hora de este equipo.');
  aside.append(h('section.card.stack', h('h2', 'Cuándo'),
    h('div.seg.ancho', { role: 'radiogroup', 'aria-label': 'Cuándo' }, [['now', 'Ahora'], ['later', 'Programar']].map(([v, t]) => h('label', h('input', { type: 'radio', name: 'when', checked: draft.when === v, onchange: () => { draft.when = v; drawAside(); } }), t))),
    later, send));

  /** Actualiza el botón y dice qué falta. */
  function drawAside() {
    later.hidden = draft.when !== 'later';
    const gap = missing();
    const bar = h('progress', { max: 100, value: 0, hidden: true, 'aria-label': 'Subiendo el video' });
    const n = draft.selected.size;
    const count = Object.keys(PLATFORM).map((p) => [p, picked().filter((c) => c.platform === p).length]).filter(([, k]) => k);
    send.replaceChildren(...(count.length ? [h('div.redes', count.map(([p, k]) => h(`span.pf.c-${p}`, icon(p, 16), k > 1 ? `${PLATFORM[p]} · ${k}` : PLATFORM[p])))] : []),
      h('button.btn.primary', { disabled: !!gap, onclick: action((e) => submit(e.currentTarget, bar)) }, draft.when === 'later' ? 'Programar publicación' : n > 1 ? `Publicar en ${n} canales` : 'Publicar'), bar, ...(gap ? [h('p.muted.small', { translate: gap.startsWith('Faltan las opciones de TikTok') ? 'no' : null }, gap)] : []));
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
    const { tagText, ...y } = draft.youtube;
    await api('POST', '/api/posts', {
      fileId: draft.fileId, fileName: draft.file.name, mime: draft.file.type, duration: draft.meta?.duration, title: draft.title, description: draft.description, sound: soundOf(draft),
      scheduledAt: draft.when === 'later' ? new Date(draft.date).getTime() : null,
      targets: picked().map((c) => ({ channelId: c.id, options: c.platform === 'youtube' ? { ...y, tags: (tagText ?? '').split(',').map((t) => t.trim()).filter(Boolean) } : c.platform === 'instagram' ? draft.instagram : c.platform === 'facebook' ? draft.facebook : draft.tiktok[c.id] })),
    });
    if (draft.url) URL.revokeObjectURL(draft.url);
    forget();
    draft = fresh();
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
      h('section.card.stack', field('Título', h('input', { value: draft.title, maxLength: 100, oninput: (e) => { draft.title = e.target.value; counter.textContent = `${[...draft.title].length} de 100 caracteres`; drawAside(); } }), counter),
        field('Descripción', h('textarea', { value: draft.description, oninput: (e) => { draft.description = e.target.value; } }), 'Se usa en todos los canales. Puedes cambiarla por plataforma más abajo.')),
      sound, options),
    aside));
}
