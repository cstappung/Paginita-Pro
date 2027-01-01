/* Las claves de las apps registradas en cada red: las del sitio, que usan todos los grupos, y las propias de un grupo, que
   son opcionales. Las secretas entran y no vuelven a salir. */
import { h, toast, action, platformLabel, confirmDialog, PLATFORM } from './ui.js';
import { common } from './api.js';

const META = 'https://developers.facebook.com/apps';
/** Instagram y Facebook comparten app e inicio de sesión. `steps`: qué hacer en la red antes de pegar las claves. */
export const SETUP = {
  youtube: { url: 'https://console.cloud.google.com/apis/credentials', site: 'Google Cloud', fields: [['client_id', 'ID de cliente'], ['client_secret', 'Secreto de cliente']],
    steps: ['Activa «YouTube Data API v3» y «YouTube Analytics API» en un proyecto.', 'Configura la pantalla de consentimiento y publícala: en modo de prueba, los permisos vencen cada 7 días.', 'En «Acceso a los datos» agrega los permisos youtube.upload, youtube.readonly, yt-analytics.readonly y youtube.force-ssl. El último es para leer y contestar comentarios, y para cambiar videos ya publicados.', 'Crea un ID de cliente OAuth de tipo «Aplicación web» con la dirección de abajo.'],
    open: 'Mientras Google no verifique la app, muestra una advertencia y admite 100 personas en total.' },
  tiktok: { url: 'https://developers.tiktok.com/apps', site: 'TikTok for Developers', fields: [['client_key', 'Client key'], ['client_secret', 'Client secret']],
    steps: ['Crea una app de tipo «Web» y usa su Sandbox mientras pruebas.', 'Agrega los productos Login Kit y Content Posting API, y la dirección de abajo.', 'Activa los permisos user.info.basic, user.info.profile, user.info.stats, video.list y video.upload.'],
    open: 'Ábrela cuando TikTok apruebe la app. En Sandbox solo entran las cuentas que agregues allí.' },
  instagram: { name: 'Instagram y Facebook', url: META, site: 'Meta for Developers', fields: [['app_id', 'Identificador de la app'], ['app_secret', 'Clave secreta de la app'], ['config_id', 'ID de configuración (solo si usas Facebook Login for Business)']],
    steps: ['Crea una app de empresa con Instagram y Facebook Login for Business. Sirve para las dos redes.', 'Agrega la dirección de abajo en «URI de redireccionamiento de OAuth válidos».'],
    open: 'Ábrela cuando Meta apruebe el acceso avanzado. Antes, solo entran quienes tienen un rol en la app.' },
};
export const appName = (p) => SETUP[p].name ?? PLATFORM[p];

/** `site`: es la app del sitio, que además se puede abrir a todos. */
export function keysCard({ platform, keys, redirectUri, save, remove, site }) {
  const s = SETUP[platform];
  const inputs = s.fields.map(([key, label]) => [key, label, h('input', { type: 'text', className: key.endsWith('secret') ? 'secret' : '', // no es type=password: Chrome rellenaría la clave de una plataforma en otra
    value: keys.values[key] ?? '', autocomplete: 'off', spellcheck: false, placeholder: key.endsWith('secret') && keys.hasSecret ? 'Guardado. Escribe solo si quieres cambiarlo.' : '' })]);
  const direct = platform === 'tiktok' && h('input', { type: 'checkbox', checked: !!keys.values.direct_post });
  const comments = platform === 'instagram' && h('input', { type: 'checkbox', checked: !!keys.values.comments });
  const open = site && h('input', { type: 'checkbox', checked: !!keys.open });
  const status = !keys.ready ? h('span.tag', 'Sin configurar') : site ? (keys.open ? h('span.tag.ok', '✓ Abierta a todos') : h('span.tag.warn', 'En prueba')) : h('span.tag.ok', '✓ Configurado');
  return h('details.card', { open: site && !keys.open && platform !== 'instagram' }, h('summary.fila', platformLabel(platform, platform === 'instagram' && 'Facebook'), status),
    h('div.stack', h('ol', s.steps.map((t) => h('li', t))),
      h('div.field', h('span', 'Dirección de redirección'), h('div.row', h('code', { translate: 'no' }, redirectUri), h('button.btn.quiet', { type: 'button', onclick: action(async () => { await navigator.clipboard.writeText(redirectUri); toast('Dirección copiada.'); }) }, 'Copiar'), h('a', { href: s.url, target: '_blank', rel: 'noreferrer' }, `Abrir ${s.site}`))),
      h('form.stack', { onsubmit: async (e) => {
        e.preventDefault();
        const b = e.submitter; if (b) b.disabled = true;
        try { await save({ ...Object.fromEntries(inputs.map(([k, , i]) => [k, i.value])), ...(direct && { direct_post: direct.checked }), ...(comments && { comments: comments.checked }), ...(open && { open: open.checked }) }); toast(`Guardamos las claves de ${appName(platform)}.`); } catch (err) { toast(err.message, true); if (b) b.disabled = false; }
      } }, h('div.two', inputs.map(([, label, input]) => h('label.field', h('span', label), input))),
      direct && h('label.check', direct, h('span', 'Pedir permiso para publicar directo (video.publish). Hasta que TikTok audite la app, solo funciona con cuentas privadas.')),
      comments && h('div.stack.tight', h('label.check', comments, h('span', 'Pedir permiso para leer y contestar comentarios')), h('p.muted.small', 'Actívalo solo cuando la app tenga instagram_manage_comments, pages_read_user_content y pages_manage_engagement: con un permiso que la app no tiene, Meta no deja conectar a nadie. Después, cada canal se conecta otra vez.')),
      open && h('div.stack.tight', h('label.check', open, h('span', 'Abierta a todos')), h('p.muted.small', s.open, ' Si está cerrada, solo tú puedes conectar y los demás ven «Próximamente».')),
      h('div.row', h('button.btn.primary', { type: 'submit' }, 'Guardar'), keys.ready && h('button.btn.quiet.danger', { type: 'button', onclick: action(remove) }, 'Quitar')))));
}

/** Las apps de Paginita Pro en cada red. Solo para quien administra el sitio (el servidor lo comprueba). */
export async function siteView() {
  const box = h('div.stack');
  const draw = ({ apps, redirectUri }) => box.replaceChildren(...Object.keys(SETUP).map((platform) => keysCard({ platform, keys: apps[platform], redirectUri, site: true,
    save: async (data) => draw(await common('POST', `/api/sitio/${platform}`, data)),
    remove: async () => { if (await confirmDialog('¿Quitar la app del sitio?', 'Nadie podrá conectar canales de esta red, y los ya conectados dejarán de funcionar.', 'Quitar', appName(platform))) draw(await common('DELETE', `/api/sitio/${platform}`)); } })));
  draw(await common('GET', '/api/sitio'));
  return h('div.stack.medio', h('div.head', h('div.stack.tight', h('h1', 'Apps del sitio'), h('p.lede', 'Una sola app por red para todos los grupos. Con esto guardado, la gente conecta sus canales con un clic y nunca ve estas claves.')), h('a.btn', { href: '#/' }, 'Mis grupos')), box);
}
