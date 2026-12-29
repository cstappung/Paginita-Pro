/* Las pantallas de un grupo de canales y la navegación. Notas: docs/claude/multicanal.md. */
import { h, api, icon, num, numFull, signed, dateTime, dateShort, toast, action, confirmDialog, who, platformLabel, PLATFORM } from './ui.js';
import { lineChart } from './chart.js';
import { composeView, resetDraft } from './compose.js';
import { useGroup, common } from './api.js';
import { SETUP, appName, keysCard, siteView } from './claves.js';
import { homeView, joinView, peopleView } from './grupos.js';

const main = document.getElementById('main');
const shell = document.querySelector('.shell');
let state;
let gid = ''; // grupo de canales abierto
const go = (view) => `#/g/${gid}/${view}`;
let filters = { days: 28, marca: '', platform: '' };
let timer; // actualización de Publicaciones mientras hay subidas

const NAV = [['', 'panel', 'Panel'], ['publicar', 'publicar', 'Publicar'], ['publicaciones', 'publicaciones', 'Publicaciones'], ['canales', 'canales', 'Canales'], ['marcas', 'grupos', 'Marcas'], ['conexiones', 'conexiones', 'Claves'], ['personas', 'personas', 'Personas']];
const refresh = async () => { state = await api('GET', '/api/state'); };

/* ---------- Panel ---------- */
async function panel() {
  if (!state.channels.length) return welcome();
  const body = h('div');
  const load = async () => {
    body.classList.add('fade');
    const d = await api('GET', `/api/dashboard?${new URLSearchParams(filters)}`);
    body.replaceChildren(dashboard(d));
    body.classList.remove('fade');
  };
  if (!state.marcas.some((g) => g.id === filters.marca)) filters.marca = '';
  const seg = h('div.seg', { role: 'group', 'aria-label': 'Período' });
  const drawSeg = () => seg.replaceChildren(...[7, 28, 90].map((d) => h('button', { 'aria-pressed': String(filters.days === d), onclick: () => { filters.days = d; drawSeg(); load().catch((e) => toast(e.message, true)); } }, `${d} días`)));
  drawSeg();
  const pick = (key, label, options, cast) => h('select', { 'aria-label': label, onchange: (e) => { filters[key] = cast(e.target.value); load().catch((err) => toast(err.message, true)); } }, options.map(([v, t]) => h('option', { value: v, translate: key === 'marca' && v && 'no', selected: filters[key] === v }, t)));
  await load();
  return h('div', h('div.head', h('h1', 'Panel'), h('div.row', h('button.btn', { onclick: action(async () => { const r = await api('POST', '/api/sync'); state = r.state; await load(); toast(r.finished ? 'Datos actualizados.' : 'Algunos canales tardan más. Se actualizarán solos en unos minutos.'); }) }, 'Actualizar datos'), h('a.btn.primary', { href: go('publicar') }, 'Publicar video'))),
    h('div.filters', seg, pick('marca', 'Marca', [['', 'Todas las marcas'], ...state.marcas.map((g) => [g.id, g.name])], String), pick('platform', 'Plataforma', [['', 'Todas las plataformas'], ...Object.entries(PLATFORM)], String)),
    body);
}

function welcome() {
  return h('div', h('div.head', h('h1', 'Tus canales, en un solo lugar')), h('section.card.empty', h('h2', 'Conecta el primer canal'),
    h('p.lede', 'Verán las estadísticas de YouTube, TikTok, Instagram y Facebook juntas y podrán publicar un video en varios canales a la vez.'),
    h('div.row', h('a.btn.primary', { href: go('canales') }, 'Conectar un canal'), h('a.btn', { href: go('personas') }, 'Invitar a alguien'))));
}

function change(m, days) {
  if (m.value == null) return h('span.muted.small', 'Aún sin datos');
  if (m.change == null) return h('span.muted.small', `Últimos ${days} días`);
  const pct = Math.round(m.change * 100);
  return h('span.small', h(`span.${pct > 0 ? 'up' : pct < 0 ? 'down' : 'muted'}`, pct > 0 ? `▲ ${pct} %` : pct < 0 ? `▼ ${-pct} %` : 'Sin cambios'), h('span.muted', ` vs. ${days} días antes`));
}

/** Qué parte del gráfico es una estimación y por qué: cada red entrega algo distinto. */
function notes(d) {
  const est = Object.fromEntries(d.series.map((s) => [s.platform, s.est.some((e, i) => e && s.values[i] != null)]));
  return [
    est.youtube && 'YouTube entrega las vistas por día con 2 o 3 días de atraso. Las más recientes son una estimación y se corrigen solas.',
    ...Object.entries(d.since).map(([p, day]) => `${PLATFORM[p]} no entrega el historial de vistas por día: las contamos desde el ${dateShort(day)}.${est[p] ? ' Antes de esa fecha estimamos con los videos recientes.' : ''}`),
    Object.values(est).some(Boolean) && 'La línea punteada marca lo estimado.',
  ].filter(Boolean).map((t) => h('p.muted.small', t));
}
const missing = (v, show) => (v == null ? h('span.muted.small', 'Sin dato') : show(v));
const videoRow = (v) => h('div.item',
  v.thumb ? h('img.thumb', { src: v.thumb, alt: '', referrerPolicy: 'no-referrer', loading: 'lazy' }) : h('span.thumb', icon(v.platform, 18)),
  h('div.grow', v.url ? h('a', { href: v.url, target: '_blank', rel: 'noreferrer', translate: 'no' }, v.title || 'Sin título') : h('span', { translate: 'no' }, v.title || 'Sin título'), h('div', { translate: 'no' }, platformLabel(v.platform, v.channel)), v.published_at && h('div.muted.small', dateTime(v.published_at))),
  h('div.num', h('div', v.views == null ? 'Sin dato' : `${num(v.views)} vistas`), v.likes != null && h('div.muted.small', `${num(v.likes)} me gusta`)));

function dashboard(d) {
  if (!d.channels.length) return h('section.card.empty', h('h2', 'No hay canales con estos filtros'), h('p.muted', 'Prueba con otra marca u otra plataforma.'));
  const tile = (label, value, foot) => h('div.tile', h('div.muted.small', label), h('div.v', num(value)), foot);
  const g = d.followers.gained;
  const max = Math.max(1, ...d.channels.map((c) => c.views ?? 0));
  return h('div.stack',
    h('section.tiles', { 'aria-label': 'Resumen' },
      tile('Seguidores', d.followers.value, g == null ? h('span.muted.small', 'Total actual') : h('span.small', h(`span.${g > 0 ? 'up' : g < 0 ? 'down' : 'muted'}`, signed(g)), h('span.muted', ` en ${d.days} días`))),
      tile('Vistas', d.views.value, change(d.views, d.days)), tile('Interacciones', d.interactions.value, change(d.interactions, d.days)),
      tile('Videos publicados', d.publishedCount, h('span.muted.small', `Últimos ${d.days} días`))),
    h('section.card', h('header', h('h2', 'Vistas por día'), d.series.length > 1 ? h('div.legend', d.series.map((s) => h(`span.c-${s.platform}`, h('i'), PLATFORM[s.platform]))) : d.series[0] && platformLabel(d.series[0].platform)),
      d.series.length ? lineChart(d) : h('p.muted', 'Todavía no hay vistas por día. Pulsa «Actualizar datos» para leerlas ahora.'), notes(d)),
    h('section.card', h('header', h('h2', 'Rendimiento por canal'), h('span.muted.small', `${dateShort(d.from)} al ${dateShort(d.to)}`)),
      h('div.tablewrap', h('table', h('thead', h('tr', h('th', 'Canal'), h('th', 'Vistas'), h('th.num', 'Seguidores'), h('th.num', 'Nuevos'), h('th.num.hide-s', 'Interacciones'))),
        h('tbody', d.channels.map((c) => {
          const bar = h('i'); bar.style.width = `${((c.views ?? 0) / max) * 100}%`;
          return h('tr', h('td', who(c), c.last_error && h('p.err-t', { translate: 'no' }, c.last_error)), h('td', h(`div.bar.c-${c.platform}`, h('span', c.views != null && bar), h('b', missing(c.views, num)))), h('td.num', missing(c.followers, num)), h('td.num', missing(c.followersDelta, signed)), h('td.num.hide-s', missing(c.interactions, num)));
        }))))),
    h('section.card', h('header', h('h2', 'Videos más vistos'), h('span.muted.small', `Publicados en los últimos ${d.days} días`)),
      d.videos.length ? h('div.videos', d.videos.map(videoRow))
        : h('p.muted', 'No hay videos publicados en este período.')));
}

/* ---------- Publicaciones ---------- */
/** Lo que ya está en los canales, se haya subido desde aquí o no. */
function channelVideos(videos) {
  if (!videos.length) return h('p.muted', state.channels.length ? 'Todavía no vemos videos en tus canales. Se leen cada 6 horas; también puedes pulsar «Actualizar datos» en el Panel.' : 'Conecta un canal para ver aquí sus videos.');
  const list = h('div.videos');
  const more = h('button.btn', { onclick: () => show() }, 'Ver más');
  let seen = 0;
  const show = () => { list.append(...videos.slice(seen, seen += 20).map(videoRow)); more.hidden = seen >= videos.length; };
  show();
  return [list, more];
}
const POST = { queued: ['En cola', ''], scheduled: ['Programada', ''], publishing: ['Publicando', ''], done: ['Lista', 'ok'], partial: ['Con errores', 'warn'], error: ['Falló', 'err'], missed: ['No se publicó', 'warn'] };
const TARGET = { pending: ['En espera', ''], uploading: ['Subiendo', ''], processing: ['Procesando', ''], done: ['Enviado', 'ok'], phone: ['Termina en el celular', 'warn'], error: ['Error', 'err'] };
const tag = ([text, cls]) => h(`span.tag${cls ? `.${cls}` : ''}`, text);

async function postsView() {
  const list = h('div.stack');
  let previous = '';
  const load = async () => {
    const posts = await api('GET', '/api/posts');
    const key = JSON.stringify(posts);
    if (key !== previous) { previous = key; list.replaceChildren(...(posts.length ? posts.map(card) : [h('section.card.empty', h('h2', 'No hay subidas en curso'), h('p.lede', 'Aquí verás el avance de lo que publiques desde Multicanal y los videos programados.'), h('a.btn.primary', { href: go('publicar') }, 'Publicar video'))])); }
    const busy = posts.some((p) => ['publishing', 'queued'].includes(p.status));
    clearTimeout(timer);
    if (list.isConnected || !previous) timer = setTimeout(() => list.isConnected && load().catch(() => {}), busy ? 3000 : 30_000);
    else timer = setTimeout(() => list.isConnected && load().catch(() => {}), 500);
  };
  const act = (method, url) => action(async () => { await api(method, url); await load(); });
  const card = (p) => h('section.card', h('header', h('div', h('h2', { translate: 'no' }, p.title), h('p.muted.small', p.scheduled_at ? `${p.status === 'scheduled' ? 'Se publicará' : 'Programada para'} ${dateTime(p.scheduled_at)}` : dateTime(p.created_at), h('span', { translate: 'no' }, [p.file_name, p.by].filter(Boolean).map((t) => ` · ${t}`).join('')))),
    h('div.row', tag(p.status === 'done' && p.targets.some((t) => t.status === 'phone') ? ['Falta tu parte', 'warn'] : POST[p.status]),
      ['scheduled', 'missed'].includes(p.status) && h('button.btn', { onclick: act('POST', `/api/posts/${p.id}/publish`) }, 'Publicar ahora'),
      p.status !== 'publishing' && h('button.btn.quiet.danger', { onclick: action(async () => {
        const planned = p.status === 'scheduled';
        if (await confirmDialog(planned ? '¿Cancelar esta publicación?' : '¿Quitar del historial?', planned ? 'No se publicará en ningún canal y se borrará la copia del video.' : 'Se borra de esta lista. Lo que ya se publicó sigue en cada plataforma.', planned ? 'Cancelar publicación' : 'Quitar')) { await api('DELETE', `/api/posts/${p.id}`); await load(); }
      }) }, p.status === 'scheduled' ? 'Cancelar' : 'Quitar'))),
  p.status === 'missed' && h('p.note.warn', 'No se pudo publicar a tiempo. Publícala ahora o quítala.'),
  h('div.list', p.targets.map((t) => h('div.item', h('div.grow', h('strong', { translate: 'no' }, t.channel_name), h('div', platformLabel(t.platform)), t.note && h(`p.${t.status === 'error' ? 'err-t' : 'muted.small'}`, { translate: 'no' }, t.note), t.status === 'uploading' && h('progress', { max: 100, value: t.progress, translate: 'no', 'aria-label': `Subida a ${t.channel_name}` })),
    tag(t.status === 'uploading' ? [`Subiendo ${t.progress} %`, ''] : TARGET[t.status]), t.url && h('a', { href: t.url, target: '_blank', rel: 'noreferrer' }, 'Ver'), t.status === 'error' && !p.old && !['publishing', 'queued'].includes(p.status) && h('button.btn', { onclick: act('POST', `/api/posts/${p.id}/targets/${t.id}/retry`) }, 'Reintentar')))));
  const [videos] = await Promise.all([api('GET', '/api/videos'), load()]);
  return h('div', h('div.head', h('h1', 'Publicaciones'), h('a.btn.primary', { href: go('publicar') }, 'Publicar video')), h('div.stack', list,
    h('section.card', h('header', h('h2', 'En tus canales'), h('span.muted.small', 'Lo más reciente primero')), channelVideos(videos))));
}

/* ---------- Canales ---------- */
/** Lleva a la plataforma a dar el permiso; vuelve por multicanal/conectar.html. */
const connectButton = (p, label) => h('button.btn.primary', { type: 'button', onclick: action(async () => { location.href = (await api('POST', `/connect/${p}`)).url; }) }, label);
const ABOUT = { youtube: 'Entra con la cuenta de Google del canal.', tiktok: 'Entra con la cuenta que publica los videos.', instagram: 'Entra con tu cuenta de Facebook. Tu Instagram debe ser de empresa o creador y estar vinculado a una página.' };
function connectCard() {
  return h('section.card.stack', h('h2', state.channels.length ? 'Conectar otro canal' : 'Conecta tu primer canal'),
    h('p.muted', 'Inicias sesión en la red y le das permiso a Multicanal. No necesitas claves, y tu contraseña no pasa por aquí.'),
    h('div.list', Object.keys(SETUP).map((p) => {
      const { app, testing } = state.connections[p];
      return h('div.item.red', h(`span.pf.c-${p}`, icon(p, 22)), h('div.grow', h('strong', appName(p)), h('div.muted.small', app ? ABOUT[p] : 'Todavía no se puede conectar.'), testing && h('div.muted.small', 'En prueba: por ahora solo la ves tú.')),
        app ? connectButton(p, 'Conectar') : h('span.tag', 'Próximamente'));
    })));
}
function channelsView(query) {
  const brandsOf = (c) => state.marcas.filter((g) => g.channels.includes(c.id)).map((g) => g.name);
  return h('div.stack', h('div.head', h('h1', 'Canales')),
    query.get('error') && h('p.note.err', { translate: 'no' }, query.get('error')), query.get('ok') && h('p.note', 'Conectado: ', h('b', { translate: 'no' }, query.get('ok')), '. Estamos trayendo sus estadísticas.'),
    state.channels.length ? h('section.card.list', state.channels.map((c) => h('div.item', h('div.grow', who(c), c.last_error && h('p.err-t', { translate: 'no' }, c.last_error)),
      h('span.muted.small', brandsOf(c).join(', ') || 'Sin marca'), c.buffer ? h('span.muted.small', 'Mediante Buffer') : h('span.num', `${num(c.followers)} seguidores`),
      c.last_error && (c.buffer ? h('a.btn', { href: go('conexiones') }, 'Revisar Buffer') : connectButton(c.platform, 'Volver a conectar')),
      h('button.btn.quiet.danger', { onclick: action(async () => {
        if (await confirmDialog('¿Desconectar este canal?', 'Se borran para todo el grupo sus estadísticas y su permiso, y fallarán las publicaciones que tenga programadas. El canal no cambia en la plataforma.', 'Desconectar', c.name)) { await api('DELETE', `/api/channels/${c.id}`); await refresh(); render(); }
      }) }, 'Desconectar'))))
      : null,
    connectCard());
}

/* ---------- Marcas ---------- */
function brandsView() {
  const edit = (g) => {
    const name = h('input', { value: g?.name ?? '', maxLength: 60 });
    const chosen = new Set(g?.channels ?? []);
    const error = h('p.err-t', { role: 'alert' });
    const d = h('dialog', { onclose: () => d.remove() }, h('form.stack', { onsubmit: async (e) => {
      e.preventDefault();
      try { await api(g ? 'PUT' : 'POST', g ? `/api/marcas/${g.id}` : '/api/marcas', { name: name.value, channels: [...chosen] }); await refresh(); d.close(); render(); } catch (err) { error.textContent = err.message; }
    } }, h('h2', g ? 'Editar marca' : 'Nueva marca'), h('label.field', h('span', 'Nombre'), name),
    h('div.pick', { role: 'group', 'aria-label': 'Canales de la marca' }, state.channels.map((c) => h('label.check', h('input', { type: 'checkbox', checked: chosen.has(c.id), onchange: (e) => chosen[e.target.checked ? 'add' : 'delete'](c.id) }), who(c)))),
    error, h('div.row', h('button.btn', { type: 'button', onclick: () => d.close() }, 'Cancelar'), h('button.btn.primary', { type: 'submit' }, g ? 'Guardar cambios' : 'Crear marca'))));
    document.body.append(d);
    d.showModal();
  };
  return h('div', h('div.head', h('h1', 'Marcas'), state.channels.length > 0 && h('button.btn.primary', { onclick: () => edit() }, 'Nueva marca')),
    state.marcas.length ? h('div.cards', state.marcas.map((g) => h('section.card.stack', h('h2', { translate: 'no' }, g.name),
      g.channels.length ? h('div.stack.tight', state.channels.filter((c) => g.channels.includes(c.id)).map(who)) : h('p.muted', 'Sin canales todavía.'),
      h('div.row', h('button.btn', { onclick: () => { filters.marca = g.id; location.hash = go(''); } }, 'Ver estadísticas'), h('button.btn.quiet', { onclick: () => edit(g) }, 'Editar'),
        h('button.btn.quiet.danger', { onclick: action(async () => { if (await confirmDialog('¿Eliminar esta marca?', 'Los canales siguen conectados; solo se borra la marca.', 'Eliminar marca', g.name)) { await api('DELETE', `/api/marcas/${g.id}`); await refresh(); render(); } }) }, 'Eliminar')))))
      : h('section.card.empty', h('h2', 'Junta canales que van de la mano'), h('p.lede', 'Por ejemplo, el YouTube, TikTok, Instagram y Facebook de una misma marca. Después filtras el panel por marca o publicas en todos sus canales con un clic.'), state.channels.length ? h('button.btn.primary', { onclick: () => edit() }, 'Crear marca') : h('a.btn.primary', { href: go('canales') }, 'Conectar un canal')));
}

/* ---------- Conexiones ---------- */
function bufferCard() {
  const { ready, accounts, insights } = state.buffer;
  const linked = [...accounts.map((a) => `@${a} (TikTok)`), ...state.channels.filter((c) => c.buffer).map((c) => `${c.handle ?? c.name} (${PLATFORM[c.platform]})`)];
  const input = h('input', { type: 'text', className: 'secret', autocomplete: 'off', spellcheck: false, placeholder: ready ? 'Guardada. Escribe solo si quieres cambiarla.' : '' });
  return h('section.card.stack', h('header', h('h2', 'Buffer'), ready ? h('span.tag.ok', '✓ Configurado') : h('span.tag', 'Opcional')),
    h('p', 'Publica directo en TikTok, Instagram y Facebook sin registrar una app de Meta ni terminar en el teléfono. El video pasa por Buffer, que lo publica por ti. El plan gratis admite 3 canales.'),
    h('ol', ['Crea una cuenta en Buffer y conecta ahí TikTok, tu Instagram de empresa o creador y tu página de Facebook.', 'En Settings › API de Buffer, crea una clave con los permisos account:read, posts:read, posts:write, assets:read, assets:write e insights:read.', 'Pégala aquí. Se guarda cifrada y la usa todo el grupo. Si después conectas otro canal en Buffer, vuelve a comprobar.'].map((t) => h('li', t))),
    h('div.row', h('a', { href: 'https://publish.buffer.com/settings/api', target: '_blank', rel: 'noreferrer' }, 'Abrir Buffer')),
    ready && h('p.note', { translate: linked.length ? 'no' : null }, linked.length ? `Canales en Buffer: ${linked.join(', ')}.` : 'Buffer todavía no tiene canales. Conéctalos allí y vuelve a comprobar.'),
    ready && insights === false && h('p.note.warn', 'Esta clave permite publicar, pero no leer estadísticas de Instagram y Facebook. Crea otra que incluya insights:read y pégala aquí.'),
    h('form.stack', { onsubmit: async (e) => {
      e.preventDefault();
      const button = e.submitter; button.disabled = true;
      try { state = await api('POST', '/api/buffer', { key: input.value }); toast('Buffer respondió bien.'); render(); } catch (err) { toast(err.message, true); button.disabled = false; }
    } }, h('label.field', h('span', 'Clave de Buffer'), input),
    h('div.row', h('button.btn.primary', { type: 'submit' }, ready ? 'Guardar y comprobar' : 'Guardar'), ready && h('button.btn.quiet.danger', { type: 'button', onclick: action(async () => {
      if (await confirmDialog('¿Quitar Buffer?', 'Se borra la clave para todo el grupo. TikTok volverá a usar borradores y no podrás publicar en los canales conectados solo con Buffer.', 'Quitar')) { state = await api('DELETE', '/api/buffer'); render(); }
    }) }, 'Quitar'))));
}
const importInput = () => h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    let data;
    try { data = JSON.parse(await file.text()); } catch { throw new Error('Ese archivo no es un traspaso de Multicanal.'); }
    const r = await api('POST', '/api/import', data);
    state = r.state;
    toast(r.channels || r.posts ? `Trajimos ${r.channels} canales y ${r.posts} publicaciones. Ahora borra el archivo de tu computador.` : 'Todo eso ya estaba aquí.');
    render();
  } catch (err) { toast(err.message, true); e.target.value = ''; }
} });
function importButton(kind) {
  const input = importInput();
  return [input, h(`button.${kind}`, { type: 'button', onclick: () => input.click() }, 'Traer mis datos del computador')];
}
const moveCard = () => h('details.card', h('summary', '¿Usabas Multicanal en tu computador?'), h('div.stack', h('h2', 'Traer datos del computador'),
  h('p', 'Pasa tus canales, claves, marcas, estadísticas e historial de la versión que usabas en el computador. Lo que ya está aquí no se cambia.'),
  h('ol', ['En la carpeta de Multicanal, abre nube › Exportar.bat. Crea el archivo traspaso-multicanal.json.', 'Elige ese archivo aquí.', 'Bórralo del computador: contiene tus claves sin cifrar.', 'Deja de usar la versión del computador. Si las dos renuevan el permiso de TikTok, una se desconecta.'].map((t) => h('li', t))),
  h('div.row', importButton('btn'))));
function connectionsView() {
  const draw = (next) => { state = next; render(); };
  const own = Object.keys(SETUP).some((p) => state.connections[p].ready) || state.buffer.ready;
  return h('div.stack', h('div.head', h('div.stack.tight', h('h1', 'Claves propias'), h('p.lede', 'Esto es opcional: para conectar un canal basta con «Conectar». Si tu grupo tiene su propia app registrada en una red, pega aquí sus claves y se usará esa. Se guardan cifradas, sirven para todo el grupo y no se vuelven a mostrar.'))),
    !own && h('p.note', 'Tu grupo no tiene claves propias. No hace falta agregarlas.'),
    Object.keys(SETUP).map((p) => {
      const c = state.connections[p];
      return keysCard({ platform: p, keys: c, redirectUri: c.redirectUri,
        save: async (data) => draw(await api('POST', `/api/settings/${p}`, data)),
        remove: async () => { if (await confirmDialog('¿Quitar estas claves?', 'Se borran para todo el grupo. Los canales que se conectaron con ellas dejarán de funcionar hasta que los conectes otra vez.', 'Quitar')) draw(await api('DELETE', `/api/settings/${p}`)); } });
    }), bufferCard(), moveCard());
}

/* ---------- Navegación ----------
   #/ mis grupos · #/unirse/<token> · #/conectar?… vuelta de una plataforma · #/g/<grupo>/<pantalla> */
const reload = async () => { await refresh(); await render(); };
const VIEWS = { '': panel, publicar: () => composeView({ state, go }), publicaciones: postsView, canales: channelsView, marcas: brandsView, conexiones: connectionsView, personas: () => peopleView({ state, reload }) };
let turn = 0;
const wait = (text) => h('p.muted.espera', text);
function problem(title, e, retry) {
  return h('section.card.empty.angosto', h('h2', title), h('p.muted', e.message), h('div.row', h('a.btn', { href: '#/' }, 'Ir a mis grupos'), retry && h('button.btn.primary', { onclick: action(retry) }, 'Reintentar')));
}
/** Pinta fuera de un grupo: sin menú lateral. */
async function outside(title, draw, failed) {
  const mine = ++turn;
  clearTimeout(timer);
  gid = '';
  shell.classList.add('fuera');
  document.title = `${title} · Multicanal`;
  main.replaceChildren(wait('Cargando…'));
  let view;
  try { view = await draw(); } catch (e) { view = problem(failed, e, e.status !== 404 && route); }
  if (mine === turn) main.replaceChildren(view);
}

async function render() {
  const mine = ++turn;
  clearTimeout(timer);
  const [, view = '', query] = /^#\/g\/[\w-]+\/?([^?]*)\??(.*)$/.exec(location.hash) ?? [];
  const name = Object.hasOwn(VIEWS, view) ? view : '';
  const label = NAV.find(([r]) => r === name)[2];
  document.title = `${label} · ${state.group.name} · Multicanal`;
  shell.classList.remove('fuera');
  document.getElementById('grupo').textContent = state.group.name;
  document.getElementById('nav').replaceChildren(...NAV.map(([r, i, t]) => h('a', { href: go(r), 'aria-current': r === name ? 'page' : null }, icon(i, 17), t)));
  document.querySelector('#nav [aria-current]').scrollIntoView({ block: 'nearest', inline: 'center' });
  let next;
  try { next = await VIEWS[name](new URLSearchParams(query)); } catch (e) { next = problem('No se pudo cargar esta pantalla', e, route); }
  if (mine === turn) main.replaceChildren(next);
}

/** Vuelta de la plataforma: el código se usa una vez y se quita de la dirección. */
async function finishConnect(query) {
  const q = new URLSearchParams(query);
  history.replaceState(null, '', '#/');
  const r = await common('POST', '/api/conexion', { state: q.get('state'), code: q.get('code'), error: q.get('error'), detail: q.get('error_description') });
  location.replace(`#/g/${r.group}/canales?${new URLSearchParams(r.error ? { error: r.error } : { ok: r.ok })}`);
  return wait('Abriendo tus canales…');
}

export async function route() {
  for (const d of document.querySelectorAll('dialog[open]')) d.close(); // «atrás» con un cuadro abierto
  const hash = location.hash;
  const [, token] = /^#\/unirse\/([\w-]+)/.exec(hash) ?? [];
  if (token) return outside('Invitación', () => joinView(token), 'No se pudo abrir la invitación');
  if (hash.startsWith('#/conectar?')) return outside('Conectando', () => finishConnect(hash.slice(11)), 'No se pudo conectar la cuenta');
  if (hash === '#/sitio') return outside('Apps del sitio', siteView, 'No se pudo abrir esta pantalla');
  const [, id] = /^#\/g\/([\w-]+)/.exec(hash) ?? [];
  if (!id) return outside('Mis grupos', homeView, 'No pudimos cargar tus grupos');
  const mine = ++turn;
  if (id !== gid) {
    state = null; filters = { days: 28, marca: '', platform: '' };
    resetDraft();
    shell.classList.add('fuera');
    main.replaceChildren(wait('Abriendo el grupo…'));
  }
  gid = id;
  useGroup(id);
  try { await refresh(); } catch (e) {
    if (mine !== turn) return;
    shell.classList.add('fuera');
    gid = '';
    return main.replaceChildren(problem('No se pudo abrir el grupo', e, e.status !== 404 && route));
  }
  if (mine !== turn) return;
  await render();
}
window.addEventListener('hashchange', async () => { if (!started) return; await route(); main.focus({ preventScroll: true }); window.scrollTo(0, 0); });
let started = false;
export function start() { started = true; return route(); }
export function stop() { started = false; turn++; clearTimeout(timer); gid = ''; state = null; resetDraft(); main.replaceChildren(); }
