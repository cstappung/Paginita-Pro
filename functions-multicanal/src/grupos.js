import { randomBytes, randomUUID } from 'node:crypto';
import { shared, cloud, inGroup } from './cloud.js';
import { AppError } from './http.js';

/**
 * Un grupo de canales es un espacio compartido: sus canales, claves, publicaciones y cifras son de todos los que están
 * dentro. Se entra con un enlace. Solo quien lo creó (o quien lo hereda) puede sacar gente o borrarlo.
 *
 * grupos/<id>          { name, created_at, seen_at, invite: { token, expires } | null, members: { <uid>: { name, photo, role, since } } }
 * miembros/<uid>       { groups: { <id>: true } }  — índice; manda siempre grupos/<id>.members
 * invitaciones/<token> { group, expires }
 * uso/<día>            { total, groups: { <id>: bytes }, youtube: { <id>: videos }, live: { <id o «sitio»>: consultas } }
 */
export const LIMITS = { groups: 5, members: 20, channels: 30, brands: 50, youtube: 20, liveReads: 5000, edits: 40, groupBytes: 3 * 1024 ** 3, allBytes: 25 * 1024 ** 3 };
const INVITE = 7 * 86_400_000;
const DAY = 86_400_000;
const ID = /^[0-9a-f-]{36}$/;
const TOKEN = /^[\w-]{20,60}$/;
const GONE = 'Ese enlace ya no sirve. Pide uno nuevo a alguien del grupo.';

const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const nameOf = (v) => { const name = clean(v, 60); if (!name) throw new AppError('Escribe un nombre para el grupo.'); return name; };
const photoOf = (v) => (/^https:\/\/[^\s"'<>\\]+$/.test(v ?? '') ? String(v).slice(0, 500) : '');
const person = (me, role, now) => ({ name: clean(me.name, 60) || 'Sin nombre', photo: photoOf(me.photo), role, since: now });
const index = (uid, id, on) => shared.db.change(`miembros/${uid}`, (row) => {
  const groups = { ...row?.groups };
  if (on) groups[id] = true; else delete groups[id];
  return Object.keys(groups).length ? { groups } : null;
});

/** El grupo, si esta persona está dentro. Para los demás es como si no existiera. */
export async function groupFor(me, id) {
  const g = ID.test(id) ? await shared.db.get(`grupos/${id}`) : null;
  if (!g || !Object.hasOwn(g.members, me.id)) throw new AppError('Este grupo no existe o ya no estás en él.', 404, 'sin-grupo');
  return { ...g, id };
}
const ownerOnly = (g, me, what) => { if (g.members[me.id]?.role !== 'owner') throw new AppError(`Solo quien administra el grupo puede ${what}.`, 403); };

export const publicGroup = (g, me) => ({
  id: g.id, name: g.name, mine: g.members[me.id].role === 'owner', me: me.id,
  invite: g.invite?.expires > Date.now() ? g.invite : null,
  members: Object.entries(g.members).map(([id, m]) => ({ id, ...m })).sort((a, b) => a.since - b.since),
});

export async function myGroups(me) {
  const ids = Object.keys((await shared.db.get(`miembros/${me.id}`))?.groups ?? {});
  const found = (await shared.db.getAll(ids.map((id) => `grupos/${id}`))).map((g, i) => g && { ...g, id: ids[i] }).filter((g) => g && Object.hasOwn(g.members, me.id));
  return Promise.all(found.sort((a, b) => a.created_at - b.created_at).map(async (g) => ({
    ...publicGroup(g, me), invite: undefined,
    channels: (await inGroup(g.id, () => cloud.db.list('channels'))).map(({ name, platform, avatar }) => ({ name, platform, avatar })),
  })));
}

export async function createGroup(me, b, now = Date.now()) {
  const name = nameOf(b.name);
  const id = randomUUID();
  // Se anota primero en el índice, que es de una sola persona: así el tope vale aunque pida varios a la vez.
  await shared.db.change(`miembros/${me.id}`, (row) => {
    const groups = { ...row?.groups };
    if (Object.keys(groups).length >= LIMITS.groups) throw new AppError(`Puedes estar en hasta ${LIMITS.groups} grupos.`);
    return { groups: { ...groups, [id]: true } };
  });
  await shared.db.set(`grupos/${id}`, { name, created_at: now, seen_at: now, invite: null, members: { [me.id]: person(me, 'owner', now) } });
  return { id };
}

/** Anota que alguien lo abrió (una vez al día) y mantiene al día el nombre y la foto de quien entra. */
export async function seen(g, me, now = Date.now()) {
  const m = g.members[me.id];
  const next = person(me, m.role, m.since);
  if (now - g.seen_at < DAY && next.name === m.name && next.photo === m.photo) return;
  await shared.db.change(`grupos/${g.id}`, (row) => (row?.members[me.id] ? { ...row, seen_at: now, members: { ...row.members, [me.id]: { ...next, role: row.members[me.id].role } } } : undefined));
}

export async function rename(g, b) {
  const name = nameOf(b.name);
  await shared.db.update(`grupos/${g.id}`, { name });
}

/** Un enlace nuevo reemplaza al anterior. */
export async function invite(g, now = Date.now()) {
  const next = { token: randomBytes(18).toString('base64url'), expires: now + INVITE };
  await shared.db.set(`invitaciones/${next.token}`, { group: g.id, expires: next.expires });
  let old;
  await shared.db.change(`grupos/${g.id}`, (row) => { old = row?.invite; return row ? { ...row, invite: next } : undefined; });
  if (old) await shared.db.del(`invitaciones/${old.token}`);
}
export async function closeInvite(g) {
  const { before } = await shared.db.change(`grupos/${g.id}`, (row) => (row ? { ...row, invite: null } : undefined));
  if (before?.invite) await shared.db.del(`invitaciones/${before.invite.token}`);
}

async function invited(token, now) {
  const i = TOKEN.test(token) ? await shared.db.get(`invitaciones/${token}`) : null;
  const g = i && i.expires > now ? await shared.db.get(`grupos/${i.group}`) : null;
  if (g?.invite?.token !== token) throw new AppError(GONE, 404);
  return { ...g, id: i.group };
}
export async function lookInvite(me, token, now = Date.now()) {
  const g = await invited(token, now);
  return { id: g.id, name: g.name, members: Object.values(g.members).map(({ name, photo }) => ({ name, photo })), inside: Object.hasOwn(g.members, me.id) };
}
export async function join(me, token, now = Date.now()) {
  const g = await invited(token, now);
  if (Object.hasOwn(g.members, me.id)) return { id: g.id };
  const mine = Object.keys((await shared.db.get(`miembros/${me.id}`))?.groups ?? {});
  if (mine.length >= LIMITS.groups && !mine.includes(g.id)) throw new AppError(`Puedes estar en hasta ${LIMITS.groups} grupos.`);
  await shared.db.change(`grupos/${g.id}`, (row) => {
    if (row?.invite?.token !== token) throw new AppError(GONE, 404); // cerraron el enlace mientras tanto
    if (row.members[me.id]) return undefined;
    if (Object.keys(row.members).length >= LIMITS.members) throw new AppError(`Este grupo ya tiene ${LIMITS.members} personas, que es el máximo.`);
    return { ...row, members: { ...row.members, [me.id]: person(me, 'member', now) } };
  });
  await index(me.id, g.id, true);
  return { id: g.id };
}

/** Sacar a alguien también cierra el enlace: si no, volvería a entrar con él. */
export async function kick(g, me, uid) {
  ownerOnly(g, me, 'sacar a alguien');
  if (uid === me.id) throw new AppError('Para irte, usa «Salir del grupo».');
  if (!Object.hasOwn(g.members, uid)) throw new AppError('Esa persona ya no está en el grupo.', 404);
  await shared.db.change(`grupos/${g.id}`, (row) => { if (!row) return undefined; const { [uid]: _, ...members } = row.members; return { ...row, members }; });
  await index(uid, g.id, false);
  await closeInvite(g);
}

export async function leave(g, me) {
  await shared.db.change(`grupos/${g.id}`, (row) => {
    if (!row) return undefined;
    const { [me.id]: mine, ...members } = row.members;
    const rest = Object.entries(members).sort(([, a], [, b]) => a.since - b.since);
    if (!rest.length) throw new AppError('Eres la única persona del grupo. Si ya no lo usas, elimínalo.');
    if (mine?.role === 'owner' && !rest.some(([, m]) => m.role === 'owner')) members[rest[0][0]] = { ...rest[0][1], role: 'owner' }; // lo hereda quien lleva más tiempo
    return { ...row, members };
  });
  await index(me.id, g.id, false);
}

export async function destroy(g, me) {
  ownerOnly(g, me, 'eliminarlo');
  await inGroup(g.id, async () => {
    if ((await cloud.db.list('posts')).some((p) => p.status === 'publishing')) throw new AppError('Hay un video subiendo. Espera a que termine para eliminar el grupo.', 409);
  });
  await shared.db.del(`grupos/${g.id}`); // desde aquí nadie más entra
  await Promise.all(Object.keys(g.members).map((uid) => index(uid, g.id, false)));
  if (g.invite) await shared.db.del(`invitaciones/${g.invite.token}`);
  for (const e of await shared.db.list('agenda')) if (e.group === g.id) await shared.db.del(`agenda/${e.id}`);
  await shared.db.del(`datos/${g.id}`);
  await inGroup(g.id, async () => { for (const f of await cloud.files.list()) await cloud.files.remove(f.path).catch(() => {}); });
}

/** Freno de gasto: cuánto se puede subir a la nube por día, en cada grupo y entre todos. */
export async function spend(id, bytes, day) {
  await shared.db.change(`uso/${day}`, (row) => {
    const total = (row?.total ?? 0) + bytes;
    const mine = (row?.groups?.[id] ?? 0) + bytes;
    if (mine > LIMITS.groupBytes) throw new AppError('Este grupo ya subió 3 GB hoy, que es el máximo diario. Vuelve a intentar mañana.', 429);
    if (total > LIMITS.allBytes) throw new AppError('Multicanal llegó a su máximo de subidas de hoy. Vuelve a intentar mañana.', 429);
    return { ...row, total, groups: { ...row?.groups, [id]: mine } };
  });
}
/** YouTube deja subir 100 videos al día con la app del sitio, entre todos: que un grupo no se los lleve. */
export async function spendYoutube(id, count, day) {
  await shared.db.change(`uso/${day}`, (row) => {
    const mine = (row?.youtube?.[id] ?? 0) + count;
    if (mine > LIMITS.youtube) throw new AppError(`Este grupo ya envió ${LIMITS.youtube} videos a YouTube hoy, que es el máximo diario. Vuelve a intentar mañana.`, 429);
    return { total: 0, groups: {}, ...row, youtube: { ...row?.youtube, [id]: mine } };
  });
}

/**
 * Aparta consultas de YouTube para una lectura rápida. Cada app tiene 10.000 al día y la del sitio la comparten todos los
 * grupos: la mitad queda siempre libre para lo demás. Devuelve false si ya no alcanza; la lectura de cada hora sigue igual.
 */
export async function spendReads(who, count, day) {
  let ok;
  await shared.db.change(`uso/${day}`, (row) => {
    const used = (row?.live?.[who] ?? 0) + count;
    ok = used <= LIMITS.liveReads;
    return ok ? { total: 0, groups: {}, ...row, live: { ...row?.live, [who]: used } } : undefined;
  });
  return ok;
}

/** Cada cambio a un video cuesta unas 50 consultas de YouTube, de las mismas 10.000 diarias. */
export async function spendEdit(who, day) {
  await shared.db.change(`uso/${day}`, (row) => {
    const used = (row?.edits?.[who] ?? 0) + 1;
    if (used > LIMITS.edits) throw new AppError(`Hoy ya se hicieron ${LIMITS.edits} cambios a videos de YouTube, que es el máximo diario. Vuelve a intentar mañana, o hazlo en YouTube Studio.`, 429);
    return { total: 0, groups: {}, ...row, edits: { ...row?.edits, [who]: used } };
  });
}

/** Una vez al día: borra invitaciones, conexiones a medias y cuentas de uso que ya vencieron. */
export async function purge(now = Date.now()) {
  for (const place of ['invitaciones', 'ingresos']) for (const x of await shared.db.list(place)) if (x.expires < now) await shared.db.del(`${place}/${x.id}`);
  for (const u of await shared.db.list('uso')) if (Date.parse(u.id) < now - 3 * DAY) await shared.db.del(`uso/${u.id}`);
}
