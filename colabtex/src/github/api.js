"use strict";
/* ============================================================
   ColabTeX ⇄ GitHub — cliente de la API REST y la cuenta

   Todo va del navegador a api.github.com (admite CORS); no hay servidor
   en medio. Se usa la API de «Git Data» (blobs, árboles, commits, refs)
   y no un clon de verdad: un `git clone` en el navegador necesitaría un
   proxy CORS para el protocolo de git, y la API ya da todo lo que hace
   falta para traer y subir un árbol.

   La credencial es de CADA persona, nunca del proyecto: vive en el
   localStorage de su navegador (como las API keys del asistente) y solo
   viaja a api.github.com. Los commits salen a su nombre. Dos formas de
   conseguirla:
   1. «Iniciar sesión con GitHub»: el proveedor GitHub de Firebase Auth,
      vinculado a la cuenta de Google que ya tiene la persona. Devuelve
      el token OAuth con el permiso `repo`. Requiere configurarlo una vez
      en la consola (firebase/CONFIGURAR-FIREBASE.md, «GitHub»); si no
      está, Firebase responde `auth/operation-not-allowed` y se ofrece:
   2. Un token personal (fine-grained) pegado a mano.
   ============================================================ */
import { GithubAuthProvider, linkWithPopup, reauthenticateWithPopup } from "firebase/auth";

const API = "https://api.github.com";

export class GitHubError extends Error {
  constructor(status, message, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

/* Mensajes en castellano para lo que de verdad pasa. */
function explain(status, data, path) {
  const msg = (data && data.message) || "";
  if (status === 401) return "GitHub rechazó tu credencial (venció o la revocaste). Vuelve a conectar tu cuenta.";
  if (status === 403 && /rate limit/i.test(msg)) return "Llegaste al límite de peticiones de GitHub por hora. Espera unos minutos.";
  if (status === 403 && /Resource not accessible/i.test(msg))
    return "Tu token no tiene permiso para esto. Si es fine-grained, dale acceso a este repositorio con «Contents: Read and write».";
  if (status === 403) return "GitHub no te deja hacer esto en el repositorio (" + msg + ").";
  if (status === 404) return /\/git\/ref/.test(path)
    ? "La rama no existe en GitHub."
    : "No se encontró el repositorio, o tu cuenta no tiene acceso a él.";
  if (status === 409 && /empty/i.test(msg)) return "El repositorio está vacío.";
  if (status === 422 && /fast forward/i.test(msg)) return "Alguien subió cambios a GitHub mientras tanto.";
  return `GitHub respondió ${status}${msg ? ": " + msg : ""}`;
}

/* Base64 ⇄ bytes sin reventar la pila con archivos grandes. */
export function b64FromBytes(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
export function bytesFromB64(b64) {
  const s = atob(String(b64 || "").replace(/\s+/g, ""));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

const seg = s => String(s).split("/").map(encodeURIComponent).join("/");

export function createClient(token, { fetchImpl } = {}) {
  const f = fetchImpl || ((...a) => fetch(...a));

  async function req(method, path, body, { etag, cache } = {}) {
    const headers = { Accept: "application/vnd.github+json", Authorization: "Bearer " + token };
    if (body) headers["Content-Type"] = "application/json";
    if (etag) headers["If-None-Match"] = etag;
    let r;
    try {
      /* `no-store`: GitHub manda `max-age=60` y el navegador serviría una
         rama de hace un minuto — justo lo que no puede pasar al comparar
         con la base antes de subir. Los blobs son inmutables y sí pueden
         venir de la caché. */
      r = await f(API + path, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: cache || "no-store" });
    } catch (e) {
      throw new GitHubError(0, "No se pudo conectar con GitHub (¿sin internet?).");
    }
    if (r.status === 304) return { notModified: true, etag };
    let data = null;
    const txt = await r.text();
    try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = null; }
    if (!r.ok) throw new GitHubError(r.status, explain(r.status, data, path), data);
    if (data && typeof data === "object" && !Array.isArray(data)) {
      Object.defineProperty(data, "_etag", { value: r.headers.get("ETag"), enumerable: false });
    }
    return data;
  }
  const R = full => "/repos/" + seg(full);

  return {
    token,
    me: () => req("GET", "/user"),
    myRepos: () => req("GET", "/user/repos?per_page=100&sort=pushed&affiliation=owner,collaborator,organization_member"),
    repo: full => req("GET", R(full)),
    branches: full => req("GET", R(full) + "/branches?per_page=100"),
    createRepo: (name, priv) => req("POST", "/user/repos", { name, private: !!priv, auto_init: false, description: "Proyecto LaTeX sincronizado con ColabTeX" }),

    /* Cabeza de la rama. Devuelve {sha, etag} | {notModified} | {empty} | {missing}. */
    async head(full, branch, etag) {
      try {
        const d = await req("GET", R(full) + "/git/ref/heads/" + seg(branch), null, { etag });
        if (d.notModified) return d;
        return { sha: d.object.sha, etag: d._etag };
      } catch (e) {
        if (e.status === 409) return { empty: true };
        if (e.status === 404) {
          /* 404 en la ref es «no hay rama»… o «no hay repo/acceso». Se
             distingue preguntando por el repo. */
          const repo = await req("GET", R(full));
          return repo.size === 0 && !repo.pushed_at ? { empty: true } : { missing: true };
        }
        throw e;
      }
    },
    commit: (full, sha) => req("GET", R(full) + "/git/commits/" + sha, null, { cache: "default" }),
    tree: (full, sha) => req("GET", R(full) + "/git/trees/" + sha + "?recursive=1", null, { cache: "default" }),
    async blob(full, sha) {
      const d = await req("GET", R(full) + "/git/blobs/" + sha, null, { cache: "default" });
      return bytesFromB64(d.content);
    },
    createBlob: (full, bytes) => req("POST", R(full) + "/git/blobs", { content: b64FromBytes(bytes), encoding: "base64" }),
    createTree: (full, base, entries) => req("POST", R(full) + "/git/trees", base ? { base_tree: base, tree: entries } : { tree: entries }),
    createCommit: (full, message, tree, parents) => req("POST", R(full) + "/git/commits", { message, tree, parents }),
    updateRef: (full, branch, sha) => req("PATCH", R(full) + "/git/refs/heads/" + seg(branch), { sha, force: false }),
    createRef: (full, branch, sha) => req("POST", R(full) + "/git/refs", { ref: "refs/heads/" + branch, sha }),
    /* Solo para el primer commit de un repo vacío: la API de Git Data no
       funciona hasta que exista alguno (responde 409). */
    putFile: (full, path, bytes, message, branch) =>
      req("PUT", R(full) + "/contents/" + seg(path), { message, content: b64FromBytes(bytes), branch }),
    commits: (full, branch, n = 8) => req("GET", R(full) + "/commits?per_page=" + n + "&sha=" + encodeURIComponent(branch)),
    compare: (full, a, b) => req("GET", R(full) + "/compare/" + a + "..." + b)
  };
}

/* ---------------------------------------------------------- la cuenta */

const KEY = uid => "colabtex.github." + uid;

/* {token, login, name, avatar, via: "oauth"|"pat"} o null */
export function loadAccount(uid) {
  try {
    const a = JSON.parse(localStorage.getItem(KEY(uid)) || "null");
    return a && a.token ? a : null;
  } catch (e) { return null; }
}
export function saveAccount(uid, acc) {
  try { localStorage.setItem(KEY(uid), JSON.stringify(acc)); } catch (e) {}
}
export function forgetAccount(uid) {
  try { localStorage.removeItem(KEY(uid)); } catch (e) {}
}

/* Comprueba el token contra /user y arma la cuenta. */
export async function accountFromToken(token, via) {
  token = String(token || "").trim();
  if (!/^[A-Za-z0-9_]{20,255}$/.test(token)) throw new Error("Eso no parece un token de GitHub.");
  const me = await createClient(token).me();
  return { token, via, login: me.login, name: me.name || me.login, avatar: me.avatar_url || "" };
}

/* Vincular GitHub a la cuenta del sitio es solo el camino para conseguir el
   token: ColabTeX no necesita el vínculo. Cuando Firebase se niega a
   vincular porque esa cuenta de GitHub, o su CORREO, ya pertenece a OTRA
   cuenta del sitio (por ejemplo, otra cuenta de Google con el mismo
   correo), el error trae igual la respuesta de GitHub con el token
   (`returnIdpCredential`), y ese token sirve. `email-already-in-use`
   faltaba aquí: con él el botón fallaba para quien tuviera dos cuentas. */
const SIN_VINCULO = new Set([
  "auth/credential-already-in-use",
  "auth/account-exists-with-different-credential",
  "auth/email-already-in-use"
]);
export function tokenDeError(e) {
  if (!e || !SIN_VINCULO.has(e.code)) return null;
  try {
    const cred = GithubAuthProvider.credentialFromError(e);
    return (cred && cred.accessToken) || null;
  } catch (err) { return null; }
}

/* «Iniciar sesión con GitHub» a través de Firebase. */
export async function tokenFromFirebase(auth) {
  const provider = new GithubAuthProvider();
  provider.addScope("repo");
  const user = auth.currentUser;
  if (!user) throw new Error("Inicia sesión en ColabTeX primero.");
  const linked = (user.providerData || []).some(p => p && p.providerId === "github.com");
  try {
    const res = linked ? await reauthenticateWithPopup(user, provider) : await linkWithPopup(user, provider);
    const cred = GithubAuthProvider.credentialFromResult(res);
    if (!cred || !cred.accessToken) throw new Error("GitHub no devolvió un token.");
    return cred.accessToken;
  } catch (e) {
    const rescatado = tokenDeError(e);
    if (rescatado) return rescatado;
    if (e && e.code === "auth/provider-already-linked") {
      const res = await reauthenticateWithPopup(user, provider);
      return GithubAuthProvider.credentialFromResult(res).accessToken;
    }
    if (e && e.code === "auth/operation-not-allowed") {
      const err = new Error("El inicio de sesión con GitHub no está activado en este sitio todavía. Usa un token personal (abajo).");
      err.code = e.code;
      throw err;
    }
    if (e && e.code === "auth/user-mismatch")
      throw new Error("Esa no es la cuenta de GitHub que vinculaste antes. Entra con esa, o usa un token personal.");
    if (e && (e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request"))
      throw new Error("Cerraste la ventana de GitHub antes de terminar.");
    if (e && e.code === "auth/popup-blocked")
      throw new Error("El navegador bloqueó la ventana emergente de GitHub. Permítela e inténtalo otra vez.");
    throw e;
  }
}
