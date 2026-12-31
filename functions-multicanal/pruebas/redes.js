/** Imita a Buffer, YouTube y TikTok para probar sin publicar nada de verdad. */
export const J = (b, status = 200, headers) => new Response(JSON.stringify(b), { status, headers });

export function bufFake({ handle = 'tt', statuses = ['sending', 'sent'], reject, cut = false, extra = [], sent = {}, scope = true, phone = false, size: SIZE = 0 } = {}) {
  const uploads = []; const posts = []; let n = 0; let failed = false; let polls = 0;
  const len = (u) => u.parts.reduce((s, b) => s + b.length, 0);
  const noScope = () => J({ errors: [{ message: 'Missing scope', extensions: { code: 'INSUFFICIENT_SCOPE' } }] }, 403);
  return { posts, data: (i = 0) => Buffer.concat(uploads[i]?.parts ?? []), handler: (c) => {
    if (c.url.host === 'uploads.buffer.com') {
      if (c.method === 'POST') { uploads.push({ parts: [], size: Number(c.headers.get('upload-length')) }); return new Response(null, { status: 201, headers: { location: `/uploads/${n++}` } }); }
      const i = Number(c.url.pathname.split('/').at(-1)); const u = uploads[i];
      if (c.method === 'HEAD') return new Response(null, { status: 200, headers: { 'upload-offset': String(len(u)) } });
      if (cut && !failed) { failed = true; u.parts.push(c.body.subarray(0, 1000)); throw new TypeError('corte'); }
      if (Number(c.headers.get('upload-offset')) !== len(u)) throw new Error('trozo fuera de lugar');
      u.parts.push(c.body);
      return len(u) === u.size ? J({ id: `asset${i + 1}` }) : new Response(null, { status: 204 });
    }
    const { query, variables: v } = JSON.parse(c.body);
    if (query.includes('organizations')) return J({ data: { account: { organizations: [{ id: 'org' }] } } });
    if (query.includes('channels(')) return J({ data: { channels: [{ id: 'tk', name: handle, service: 'tiktok', organizationId: 'org', hasActiveMemberDevice: phone }, ...extra] } });
    if (query.includes('aggregatedPostMetrics')) return scope ? J({ data: { aggregatedPostMetrics: {} } }) : noScope();
    if (query.includes('posts(')) return query.includes('metrics') && !scope ? noScope() : J({ data: { posts: { edges: (sent[v.input.filter.channelIds[0]] ?? []).map((node) => ({ node })), pageInfo: { hasNextPage: false } } } });
    if (query.includes('createPost')) { if (reject) return J({ data: { createPost: { message: reject } } }); posts.push(v.input); return J({ data: { createPost: { post: { id: `p${posts.length}` } } } }); }
    const status = statuses[Math.min(polls++, statuses.length - 1)];
    return J({ data: { post: { status, externalLink: status === 'sent' ? 'https://www.tiktok.com/@tt/video/1' : null, error: status === 'error' ? { message: 'Video muy corto' } : null } } });
  } };
}
export function ytFake({ failOnce = false, privacy = 'public' } = {}) {
  const got = []; let failed = false; let total = 0;
  const size = () => got.reduce((n, b) => n + b.length, 0);
  return { data: () => Buffer.concat(got), handler: (c) => {
    if (c.url.pathname.startsWith('/upload/')) { total = Number(c.headers.get('x-upload-content-length')); return new Response('', { status: 200, headers: { location: 'https://www.googleapis.com/session' } }); }
    const range = c.headers.get('content-range');
    if (range.startsWith('bytes */')) return new Response(null, { status: 308, headers: size() ? { range: `bytes=0-${size() - 1}` } : {} });
    if (failOnce && !failed && size()) { failed = true; return new Response('', { status: 503 }); }
    if (Number(range.match(/bytes (\d+)-/)[1]) !== size()) throw new Error('trozo fuera de lugar');
    got.push(c.body);
    return size() === total ? J({ id: 'vid1', status: { privacyStatus: privacy } }, 201) : new Response(null, { status: 308, headers: { range: `bytes=0-${size() - 1}` } });
  } };
}
export function ttFake(final) {
  const got = [];
  return { data: () => Buffer.concat(got), handler: (c) => {
    if (c.url.pathname.endsWith('/video/init/')) return J({ data: { publish_id: 'p1', upload_url: 'https://up.tiktokapis.com/x' }, error: { code: 'ok' } });
    if (c.url.host === 'up.tiktokapis.com') { got.push(c.body); return new Response(null, { status: 201 }); }
    if (c.url.pathname.endsWith('/creator_info/query/')) return J({ data: { privacy_level_options: ['SELF_ONLY'], max_video_post_duration_sec: 60 }, error: { code: 'ok' } });
    return J({ data: final, error: { code: 'ok' } });
  } };
}
/** `cut`: la subida directa responde 400 como lo hace Meta. `direct` y `link`: en qué termina cada forma de mandar el video. */
export function igFake({ cut = false, status = 400, direct = 'FINISHED', link = 'FINISHED' } = {}) {
  let bytes; const published = []; const links = [];
  return { data: () => bytes, published, links, handler: (c) => {
    if (c.url.host === 'rupload.facebook.com') {
      bytes = c.body;
      return cut ? J({ debug_info: { retriable: false, type: 'ProcessingFailedError', message: 'Request processing failed' } }, status) : J({ success: true });
    }
    if (c.url.pathname.endsWith('/178/media')) {
      const url = new URLSearchParams(c.body).get('video_url');
      if (url) links.push(url);
      return J({ id: url ? 'cont2' : 'cont' });
    }
    if (c.url.pathname.endsWith('/media_publish')) { published.push(new URLSearchParams(c.body).get('creation_id')); return J({ id: 'med' }); }
    if (c.url.pathname.endsWith('/cont')) return J({ status_code: direct });
    if (c.url.pathname.endsWith('/cont2')) return J({ status_code: link, status: 'Error: formato no admitido' });
    return J({ permalink: 'https://www.instagram.com/reel/x/' });
  } };
}
/** Reemplaza las llamadas hacia afuera. Lo que va a este computador pasa igual. */
export function fakeInternet() {
  const real = globalThis.fetch;
  const net = { calls: [], answer: () => { throw new Error('sin respuesta simulada'); }, real };
  globalThis.fetch = async (url, o = {}) => {
    if (/^http:\/\/(localhost|127\.0\.0\.1)/.test(String(url))) return real(url, o);
    const body = o.body instanceof Blob ? Buffer.from(await o.body.arrayBuffer()) : o.body instanceof FormData ? o.body : o.body?.toString();
    const c = { url: new URL(url), method: o.method ?? 'GET', headers: new Headers(o.headers), body };
    net.calls.push(c);
    return net.answer(c);
  };
  return net;
}
