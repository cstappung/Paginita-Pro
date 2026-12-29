/* Los grupos de canales: la lista de entrada, la invitación por enlace y las personas de un grupo. */
import { h, api, action, toast, icon, confirmDialog, ribbon, allNetworks, PLATFORM } from './ui.js';
import { common } from './api.js';

const home = () => { location.hash = '#/'; };
export const inviteLink = (token) => `${location.origin}${location.pathname}#/unirse/${token}`;
const face = (p) => {
  const letter = h('span.avatar.chico', { translate: 'no', title: p.name }, (p.name || '?')[0].toUpperCase());
  if (!p.photo) return letter;
  const img = h('img.avatar.chico', { src: p.photo, alt: '', title: p.name, referrerPolicy: 'no-referrer' });
  img.addEventListener('error', () => img.replaceWith(letter));
  return img;
};
const faces = (members) => h('div.caras', members.slice(0, 6).map(face), members.length > 6 && h('span.muted.small', `+${members.length - 6}`));
const people = (n) => (n === 1 ? '1 persona' : `${n} personas`);

function nameForm(label, button, value, save) {
  const name = h('input', { value, maxLength: 60, required: true, placeholder: 'Por ejemplo, Canales de la familia' });
  const error = h('p.err-t', { role: 'alert' });
  return h('form.stack', { onsubmit: async (e) => {
    e.preventDefault();
    const b = e.submitter; if (b) b.disabled = true;
    error.textContent = '';
    try { await save(name.value); } catch (err) { error.textContent = err.message; if (b) b.disabled = false; }
  } }, h('label.field', h('span', label), name), error, h('div', h('button.btn.primary', { type: 'submit' }, button)));
}
const createForm = () => nameForm('Nombre del grupo', 'Crear grupo de canales', '', async (name) => { const { id } = await common('POST', '/api/grupos', { name }); location.hash = `#/g/${id}/canales`; });

/* ---------- Entrada ---------- */
const siteLink = (admin) => admin && h('p.muted.small.aparte', h('a', { href: '#/sitio' }, 'Apps del sitio'), ' · Solo la ves tú, porque administras Paginita Pro.');
export async function homeView() {
  const { groups, max, admin } = await common('GET', '/api/grupos');
  if (!groups.length) {
    return h('div.angosto.stack', allNetworks(), h('h1', 'Crea tu grupo de canales'),
      h('p.lede', 'Un grupo junta canales de YouTube, TikTok, Instagram y Facebook, y a las personas que los manejan contigo. Todas pueden subir videos, ver las estadísticas y administrar los canales.'),
      h('section.card', createForm()),
      h('p.muted.small', '¿Te invitaron a uno? Abre el enlace que te mandaron y entrarás directo.'), siteLink(admin));
  }
  const creating = h('dialog', h('div.stack', h('h2', 'Nuevo grupo de canales'), createForm(), h('div.row', h('button.btn', { type: 'button', onclick: () => creating.close() }, 'Cancelar'))));
  return h('div', h('div.head', h('h1', 'Tus grupos de canales'), groups.length < max && h('button.btn.primary', { onclick: () => creating.showModal() }, 'Nuevo grupo')),
    h('div.cards', groups.map((g) => h('a.card.stack.grupo', { href: `#/g/${g.id}/` }, ribbon(Object.keys(PLATFORM).map((p) => [p, g.channels.filter((c) => c.platform === p).length])),
      h('h2', { translate: 'no' }, g.name),
      g.channels.length
        ? h('div.redes', Object.keys(PLATFORM).map((p) => [p, g.channels.filter((c) => c.platform === p).length]).filter(([, n]) => n).map(([p, n]) => h(`span.pf.c-${p}`, { title: PLATFORM[p] }, icon(p, 18), String(n))))
        : h('p.muted.small', 'Sin canales todavía'),
      h('div.row.pie', faces(g.members), h('span.muted.small', people(g.members.length)))))),
    siteLink(admin), creating);
}

/* ---------- Invitación ---------- */
export async function joinView(token) {
  const g = await common('GET', `/api/invitacion/${encodeURIComponent(token)}`);
  if (g.inside) { location.replace(`#/g/${g.id}/`); return h('p.muted', 'Abriendo el grupo…'); }
  return h('section.card.empty.angosto', faces(g.members), h('h1', 'Te invitaron a ', h('span', { translate: 'no' }, g.name)),
    h('p.lede', 'Podrás subir videos a sus canales, ver las estadísticas y administrarlos. Las demás personas del grupo verán tu nombre y tu foto.'),
    h('div.row', h('button.btn', { onclick: home }, 'Ahora no'), h('button.btn.primary', { onclick: action(async () => { const { id } = await common('POST', `/api/invitacion/${token}`); location.hash = `#/g/${id}/`; }) }, 'Entrar al grupo')));
}

/* ---------- Personas ---------- */
export function peopleView({ state, reload }) {
  const g = state.group;
  const act = (fn) => action(async () => { await fn(); await reload(); });
  const share = async (link) => {
    try { await navigator.share({ title: g.name, text: `Te invito a «${g.name}» en Multicanal`, url: link }); } catch (e) { if (e.name !== 'AbortError') throw e; }
  };
  const inviteCard = () => {
    if (!g.invite) return h('div', h('button.btn.primary', { onclick: act(() => api('POST', '/invitacion')) }, 'Crear enlace de invitación'));
    const link = inviteLink(g.invite.token);
    const days = Math.max(1, Math.ceil((g.invite.expires - Date.now()) / 86_400_000));
    return h('div.stack', h('code', { translate: 'no' }, link),
      h('div.row', h('button.btn.primary', { onclick: action(async () => { await navigator.clipboard.writeText(link); toast('Enlace copiado.'); }) }, 'Copiar enlace'),
        navigator.share && h('button.btn', { onclick: action(() => share(link)) }, 'Compartir'),
        h('button.btn.quiet', { onclick: act(() => api('POST', '/invitacion')) }, 'Crear otro'), h('button.btn.quiet.danger', { onclick: act(() => api('DELETE', '/invitacion')) }, 'Anular')),
      h('p.muted.small', days === 1 ? 'Vence en menos de un día.' : `Vence en ${days} días.`));
  };
  const groupCard = () => h('section.card.stack', h('h2', 'Este grupo'), nameForm('Nombre', 'Guardar nombre', g.name, async (name) => { await api('PUT', '/grupo', { name }); toast('Nombre guardado.'); await reload(); }),
      h('div.row', g.members.length > 1 && h('button.btn', { onclick: action(async () => {
        if (await confirmDialog('¿Salir del grupo?', g.mine ? 'Lo seguirá administrando quien lleva más tiempo. Para volver necesitarás una invitación.' : 'Para volver necesitarás una invitación.', 'Salir')) { await api('POST', '/salir'); home(); }
      }) }, 'Salir del grupo'),
      g.mine && h('button.btn.danger', { onclick: action(async () => {
        if (await confirmDialog('¿Eliminar el grupo?', 'Se borran para todos sus canales conectados, claves, estadísticas, historial y lo que esté programado. Lo ya publicado sigue en cada plataforma. No se puede deshacer.', 'Eliminar grupo')) { await api('DELETE', '/grupo'); home(); }
      }) }, 'Eliminar grupo')));
  return h('div', h('div.head', h('h1', 'Personas')), h('div.duo', h('div.stack',
    h('section.card.stack', h('h2', 'Invitar'),
      h('p', 'Quien abra el enlace e inicie sesión entra al grupo. Podrá subir videos, ver las estadísticas, conectar o quitar canales y cambiar las claves, igual que tú. Mándalo solo a gente de confianza.'), inviteCard()),
    groupCard()), h('section.card.stack', h('h2', people(g.members.length)), h('div.list', g.members.map((m) => h('div.item', h('div.who.grow', face(m), h('div', h('strong', { translate: 'no' }, m.name), h('span.muted.small', m.role === 'owner' ? 'Administra el grupo' : 'Integrante', m.id === g.me && ' · tú'))),
      g.mine && m.id !== g.me && h('button.btn.quiet.danger', { onclick: action(async () => {
        if (await confirmDialog('¿Sacar a esta persona?', 'Pierde el acceso al instante y el enlace de invitación se anula. Lo que dejó programado se publica igual.', 'Sacar', m.name)) { await api('DELETE', `/personas/${m.id}`); await reload(); }
      }) }, 'Sacar')))))));
}
