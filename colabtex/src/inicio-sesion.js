"use strict";
/* Iniciar sesión con Google, Microsoft, GitHub o correo y contraseña.

   `iniciarSesion()` abre un cuadro para elegir la forma y devuelve lo que
   devolvía `loginGoogle()` (el UserCredential, con `.metodo` además), así
   que cada página solo cambia la llamada. Cerrar el cuadro rechaza con
   `auth/popup-closed-by-user`, igual que cerrar la ventana de Google:
   quien llama ya lo trataba como «cambió de idea» (o usa `esCancelado`).

   UNA CUENTA POR CORREO (lo que trae Firebase, y debe seguir así): quien
   entró con Google y después prueba otra forma con el mismo correo llega
   a la MISMA cuenta, con su uid, monedas y perfil.
   - Correo y contraseña sobre una cuenta de Google: la cuenta no tiene
     contraseña, así que «Entrar» falla y «Crear cuenta» dice que el
     correo ya existe. Los dos textos llevan a «¿Olvidaste tu
     contraseña?», cuyo enlace le pone contraseña a esa misma cuenta.
   - GitHub o Microsoft sobre una cuenta que ya existe: Firebase responde
     `account-exists-with-different-credential`. El cuadro lo explica, la
     persona entra con la forma de antes y se le ofrece unir la nueva con
     un clic (linkWithPopup). Desde ahí entra con cualquiera de las dos.
   - Google sobre una cuenta de correo sin verificar: Firebase la entrega a
     Google (mismo uid) y quita la contraseña; no hay nada que hacer aquí.

   En la app del iPhone (`conRedireccion`) los tres proveedores van por
   redirección, como Google antes: la forma elegida y lo pendiente de unir
   viajan en sessionStorage, y `resultadoLogin()` (de aquí, no el de
   firebase.js) los recoge al volver.

   El nombre: quien crea cuenta con correo escribe su nombre, y
   `beforeAuthStateChanged` se lo pone al usuario ANTES de que las páginas
   lo vean (watchAuth), para que nadie guarde «Usuario». Luego
   updateProfile lo deja en la cuenta. */
import { auth, conRedireccion } from "./firebase.js";
import {
  GoogleAuthProvider, GithubAuthProvider, OAuthProvider, signInWithPopup, signInWithRedirect,
  getRedirectResult, linkWithPopup, linkWithRedirect, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, sendPasswordResetEmail, updateProfile, beforeAuthStateChanged,
  getAdditionalUserInfo
} from "firebase/auth";
import { METODOS, nombreMetodo, CANCELADO, esCancelado, revisaFormulario, limpiaNombre, textoError, pideUnir } from "./inicio-sesion-datos.js";

export { esCancelado };

const CLAVE_METODO = "ins.metodo";   // la forma elegida, mientras dura una redirección
const CLAVE_UNIR = "ins.unir";       // la forma que falta unir tras volver

function proveedor(metodo) {
  if (metodo === "github") return new GithubAuthProvider();
  if (metodo === "microsoft") {
    const p = new OAuthProvider("microsoft.com");
    p.setCustomParameters({ prompt: "select_account" });   // cuentas personales y de trabajo ("common")
    return p;
  }
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: "select_account" });
  return p;
}

let nombreNuevo = "";
try {
  beforeAuthStateChanged(auth, u => {
    if (u && !u.displayName && nombreNuevo) { try { u.displayName = nombreNuevo; } catch (e) { /* solo lectura: queda el de updateProfile */ } }
  });
} catch (e) { /* SDK sin la función: el nombre llega con updateProfile */ }

/* GitHub no siempre trae nombre: se usa el usuario de GitHub (público). */
async function nombreSiFalta(r, metodo) {
  try {
    if (!r || !r.user || r.user.displayName || metodo !== "github") return;
    const u = getAdditionalUserInfo(r);
    if (u && u.username) await updateProfile(r.user, { displayName: String(u.username).slice(0, 40) });
  } catch (e) { /* el nombre es un detalle */ }
}

const leeSesion = k => { try { return sessionStorage.getItem(k) || ""; } catch (e) { return ""; } };
const ponSesion = (k, v) => { try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch (e) { /* sin almacenamiento */ } };

/* El resultado de una redirección que acaba de volver (null si no hubo),
   con `.metodo`. Si dejó algo por unir, lo guarda; si vuelve con cuenta y
   había algo por unir, lo ofrece. */
export async function resultadoLogin() {
  if (!conRedireccion) return null;
  const metodo = leeSesion(CLAVE_METODO) || "google";
  ponSesion(CLAVE_METODO, "");
  let r;
  try { r = await getRedirectResult(auth); }
  catch (e) {
    if (pideUnir(e, metodo)) ponSesion(CLAVE_UNIR, metodo);
    const err = new Error(textoError(e, metodo)); err.code = e && e.code; throw err;
  }
  if (!r) return null;
  r.metodo = metodo;
  await nombreSiFalta(r, metodo);
  const unir = leeSesion(CLAVE_UNIR);
  if (unir && unir !== metodo && r.user) { ponSesion(CLAVE_UNIR, ""); ofreceUnir(r.user, unir); }
  return r;
}

/* ---------- el cuadro ---------- */

const ICONOS = {
  google: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>',
  microsoft: '<svg viewBox="0 0 22 22" aria-hidden="true"><path fill="#F25022" d="M0 0h10.5v10.5H0z"/><path fill="#7FBA00" d="M11.5 0H22v10.5H11.5z"/><path fill="#00A4EF" d="M0 11.5h10.5V22H0z"/><path fill="#FFB900" d="M11.5 11.5H22V22H11.5z"/></svg>',
  github: '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>',
  correo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M3 6h18v12H3z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M3 7l9 7 9-7"/></svg>'
};

const CSS = `
.ins-fondo{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;background:rgba(15,18,28,.55);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-text-size-adjust:100%}
.ins-caja{--ins-fondo:#fff;--ins-texto:#1c1f2a;--ins-suave:#5d6273;--ins-borde:#d6d9e2;--ins-campo:#fff;--ins-boton:#fff;--ins-boton-hover:#f2f4f8;--ins-prim:#3b5bdb;--ins-error:#c92a2a;--ins-ok:#2b8a3e;
  position:relative;box-sizing:border-box;width:min(380px,100%);max-height:calc(100dvh - 32px);overflow:auto;padding:26px 22px 20px;border-radius:16px;background:var(--ins-fondo);color:var(--ins-texto);box-shadow:0 18px 50px rgba(0,0,0,.35);color-scheme:light}
.ins-oscuro .ins-caja{--ins-fondo:#1e2130;--ins-texto:#eceef5;--ins-suave:#a7acbd;--ins-borde:#3a3f55;--ins-campo:#141724;--ins-boton:#262a3c;--ins-boton-hover:#30354b;--ins-prim:#7b93ff;--ins-error:#ff8787;--ins-ok:#69db7c;color-scheme:dark}
.ins-caja *{box-sizing:border-box}
.ins-caja [hidden]{display:none!important}
.ins-caja h2{margin:0 0 4px;font-size:21px;line-height:1.2}
.ins-sub{margin:0 0 16px;color:var(--ins-suave);font-size:14px}
.ins-x{position:absolute;top:8px;right:8px;width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:var(--ins-suave);font-size:22px;line-height:1;cursor:pointer}
.ins-x:hover{background:var(--ins-boton-hover);color:var(--ins-texto)}
.ins-botones{display:grid;gap:10px}
.ins-b{display:flex;align-items:center;gap:12px;width:100%;min-height:46px;padding:0 16px;border:1px solid var(--ins-borde);border-radius:10px;background:var(--ins-boton);color:var(--ins-texto);font:inherit;font-weight:600;cursor:pointer;text-align:left}
.ins-b:hover{background:var(--ins-boton-hover)}
.ins-b:disabled{opacity:.6;cursor:progress}
.ins-b svg{width:20px;height:20px;flex:none}
.ins-aviso{margin:0 0 14px;padding:10px 12px;border-radius:10px;font-size:14px;border:1px solid currentColor;color:var(--ins-error)}
.ins-aviso.ok{color:var(--ins-ok)}
.ins-aviso span{color:var(--ins-texto)}
.ins-pestanas{display:flex;gap:4px;margin:0 0 14px;padding:3px;border-radius:10px;background:var(--ins-boton-hover)}
.ins-pestanas button{flex:1;min-height:36px;border:0;border-radius:8px;background:transparent;color:var(--ins-suave);font:inherit;font-weight:600;cursor:pointer}
.ins-pestanas button[aria-selected="true"]{background:var(--ins-fondo);color:var(--ins-texto);box-shadow:0 1px 3px rgba(0,0,0,.15)}
.ins-form label{display:block;margin:0 0 12px;font-size:13px;font-weight:600;color:var(--ins-suave)}
.ins-form input{display:block;width:100%;margin-top:4px;min-height:44px;padding:0 12px;border:1px solid var(--ins-borde);border-radius:10px;background:var(--ins-campo);color:var(--ins-texto);font:inherit;font-size:16px}
.ins-form input:focus{outline:2px solid var(--ins-prim);outline-offset:1px}
.ins-prim{width:100%;min-height:46px;margin-top:4px;border:0;border-radius:10px;background:var(--ins-prim);color:#fff;font:inherit;font-weight:700;cursor:pointer}
.ins-oscuro .ins-prim{color:#10142a}
.ins-prim:disabled{opacity:.6;cursor:progress}
.ins-enlace{display:block;margin:12px auto 0;padding:6px;border:0;background:transparent;color:var(--ins-prim);font:inherit;font-size:14px;cursor:pointer;text-decoration:underline}
.ins-nota{margin:14px 0 0;color:var(--ins-suave);font-size:12.5px;text-align:center}
`;

function ponCss() {
  if (document.getElementById("insCss")) return;
  const s = document.createElement("style");
  s.id = "insCss";
  s.textContent = CSS;
  document.head.appendChild(s);
}

/* Oscuro si la página está en oscuro. Juegos tiene su botón de tema
   (`data-tema`, y el claro elegido manda sobre el sistema); las demás
   páginas siguen al sistema. */
function esOscuro() {
  const html = document.documentElement;
  if (html.dataset.tema === "oscuro") return true;
  if (document.getElementById("btnTema")) return false;
  return typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches;
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* GitHub admite UNA sola URL de vuelta (la de firebaseapp.com), y la app
   del iPhone vuelve por paginita-pro.cl: ahí no se ofrece. */
function botonesHtml() {
  return METODOS.filter(m => !(conRedireccion && m.id === "github")).map(m => `<button class="ins-b" type="button" data-m="${m.id}">${ICONOS[m.id]}<span>Continuar con ${esc(m.nombre)}</span></button>`).join("");
}

function formHtml() {
  return `<form class="ins-form" novalidate hidden>
    <div class="ins-pestanas" role="tablist">
      <button type="button" role="tab" data-modo="entrar" aria-selected="true">Entrar</button>
      <button type="button" role="tab" data-modo="crear" aria-selected="false">Crear cuenta</button>
    </div>
    <label data-solo-crear hidden>Tu nombre<input name="nombre" autocomplete="name" maxlength="40" translate="no" spellcheck="false"></label>
    <label>Correo<input name="correo" type="email" autocomplete="email" inputmode="email" translate="no" spellcheck="false" autocapitalize="off"></label>
    <label data-sin-olvido>Contraseña<input name="clave" type="password" autocomplete="current-password" minlength="6"></label>
    <button class="ins-prim" type="submit">Entrar</button>
    <button class="ins-enlace" type="button" data-olvido>¿Olvidaste tu contraseña o nunca creaste una?</button>
    <button class="ins-enlace" type="button" data-volver>← Otras formas de entrar</button>
  </form>`;
}

let abierto = null;

/* Abre el cuadro. Resuelve con el UserCredential (+ `.metodo`) cuando
   hay cuenta; rechaza con `auth/popup-closed-by-user` si se cierra. En la
   app del iPhone, Google/Microsoft/GitHub se van de la página y la
   promesa no se cumple (vuelve por `resultadoLogin`). */
export function iniciarSesion() {
  if (abierto) return abierto.promesa;
  ponCss();
  let resolver, rechazar;
  const promesa = new Promise((res, rej) => { resolver = res; rechazar = rej; });
  const quien = document.activeElement;
  const fondo = document.createElement("div");
  fondo.className = "ins-fondo" + (esOscuro() ? " ins-oscuro" : "");
  fondo.innerHTML = `<div class="ins-caja" role="dialog" aria-modal="true" aria-labelledby="insT">
    <button class="ins-x" type="button" aria-label="Cerrar">×</button>
    <h2 id="insT">Iniciar sesión</h2>
    <p class="ins-sub">Elige cómo entrar. Si es tu primera vez, tu cuenta se crea en el mismo paso.</p>
    <p class="ins-aviso" role="alert" hidden></p>
    <div class="ins-botones">${botonesHtml()}</div>
    ${formHtml()}
  </div>`;
  const $ = s => fondo.querySelector(s);
  const aviso = $(".ins-aviso"), botones = $(".ins-botones"), form = $(".ins-form"), sub = $(".ins-sub");
  let modo = "entrar";
  let porUnir = "";    // la forma que falló por correo repetido

  const dice = (html, ok) => { aviso.innerHTML = html; aviso.classList.toggle("ok", !!ok); aviso.hidden = !html; };
  const ocupado = si => fondo.querySelectorAll("button,input").forEach(b => { if (!b.classList.contains("ins-x")) b.disabled = si; });
  const cierra = () => {
    fondo.remove();
    document.removeEventListener("keydown", tecla, true);
    abierto = null;
    try { quien && quien.focus && quien.focus({ preventScroll: true }); } catch (e) { /* nada */ }
  };
  const cancela = () => { cierra(); const e = new Error("Cerraste el cuadro de iniciar sesión."); e.code = CANCELADO; rechazar(e); };
  const tecla = ev => { if (ev.key === "Escape") { ev.stopPropagation(); cancela(); } };

  /* Hay cuenta: si quedó una forma por unir, se ofrece antes de cerrar. */
  const listo = async r => {
    if (porUnir && r.user && porUnir !== r.metodo) {
      const m = porUnir; porUnir = "";
      cierra();
      resolver(r);
      ofreceUnir(r.user, m);
      return;
    }
    cierra();
    resolver(r);
  };

  async function conProveedor(metodo) {
    dice("");
    if (conRedireccion) {
      ponSesion(CLAVE_METODO, metodo);
      if (porUnir) ponSesion(CLAVE_UNIR, porUnir);
      ocupado(true);
      try { await signInWithRedirect(auth, proveedor(metodo)); } catch (e) { ocupado(false); dice(esc(textoError(e, metodo))); }
      return;
    }
    ocupado(true);
    try {
      const r = await signInWithPopup(auth, proveedor(metodo));
      r.metodo = metodo;
      await nombreSiFalta(r, metodo);
      await listo(r);
    } catch (e) {
      ocupado(false);
      if (esCancelado(e)) return;
      if (pideUnir(e, metodo)) {
        porUnir = metodo;
        const correo = e.customData && e.customData.email;
        dice(esc(textoError(e, metodo)) + (correo ? ` <span translate="no">(${esc(correo)})</span>` : ""));
        return;
      }
      dice(esc(textoError(e, metodo)));
    }
  }

  const ponModo = m => {
    modo = m;
    fondo.querySelectorAll("[data-modo]").forEach(b => b.setAttribute("aria-selected", b.dataset.modo === m ? "true" : "false"));
    $(".ins-pestanas").hidden = m === "olvido";
    $("[data-solo-crear]").hidden = m !== "crear";
    $("[data-sin-olvido]").hidden = m === "olvido";
    $("[data-olvido]").hidden = m !== "entrar";
    form.clave.autocomplete = m === "crear" ? "new-password" : "current-password";
    $(".ins-prim").textContent = m === "crear" ? "Crear cuenta" : m === "olvido" ? "Enviarme el enlace" : "Entrar";
    sub.textContent = m === "olvido"
      ? "Te mandamos un enlace para crear una contraseña nueva. Sirve también si tu cuenta es de Google y quieres entrar con contraseña."
      : m === "crear" ? "Crea tu cuenta con tu correo y una contraseña." : "Entra con tu correo y tu contraseña.";
  };
  const muestraForm = si => {
    botones.hidden = si; form.hidden = !si; dice("");
    if (si) { ponModo("entrar"); form.correo.focus(); }
    else { sub.textContent = "Elige cómo entrar. Si es tu primera vez, tu cuenta se crea en el mismo paso."; botones.querySelector("button").focus(); }
  };

  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const datos = { modo, nombre: form.nombre.value, correo: form.correo.value.trim(), clave: form.clave.value };
    const falta = revisaFormulario(datos);
    if (falta) { dice(esc(falta)); return; }
    dice("");
    ocupado(true);
    try {
      if (modo === "olvido") {
        await sendPasswordResetEmail(auth, datos.correo);
        ocupado(false);
        dice(`Listo: si <span translate="no">${esc(datos.correo)}</span> tiene cuenta, te llegó un enlace para crear la contraseña. Revisa también la carpeta de spam. Después vuelve aquí y entra con ella.`, true);
        ponModo("entrar");
        return;
      }
      let r;
      if (modo === "crear") {
        const nombre = limpiaNombre(datos.nombre);
        nombreNuevo = nombre;
        try {
          r = await createUserWithEmailAndPassword(auth, datos.correo, datos.clave);
          await updateProfile(r.user, { displayName: nombre }).catch(() => {});
        } finally { nombreNuevo = ""; }
      } else {
        r = await signInWithEmailAndPassword(auth, datos.correo, datos.clave);
      }
      r.metodo = "correo";
      await listo(r);
    } catch (e) {
      ocupado(false);
      dice(esc(textoError(e, "correo")));
      if (e && e.code === "auth/email-already-in-use") ponModo("entrar");
    }
  });

  fondo.addEventListener("click", ev => {
    if (ev.target === fondo || ev.target.closest(".ins-x")) { cancela(); return; }
    const m = ev.target.closest("[data-m]");
    if (m) { m.dataset.m === "correo" ? muestraForm(true) : conProveedor(m.dataset.m); return; }
    const pest = ev.target.closest("[data-modo]");
    if (pest) { ponModo(pest.dataset.modo); dice(""); return; }
    if (ev.target.closest("[data-olvido]")) { ponModo("olvido"); dice(""); form.correo.focus(); return; }
    if (ev.target.closest("[data-volver]")) { modo === "olvido" ? ponModo("entrar") : muestraForm(false); }
  });
  document.addEventListener("keydown", tecla, true);
  document.body.appendChild(fondo);
  botones.querySelector("button").focus({ preventScroll: true });
  abierto = { promesa };
  return promesa;
}

/* Tras entrar con la forma de antes: unir la que falló por correo
   repetido. Es un clic (la ventana del proveedor necesita uno). */
export function ofreceUnir(user, metodo) {
  if (!user || !metodo || typeof document === "undefined") return;
  ponCss();
  const n = esc(nombreMetodo(metodo));
  const fondo = document.createElement("div");
  fondo.className = "ins-fondo" + (esOscuro() ? " ins-oscuro" : "");
  fondo.innerHTML = `<div class="ins-caja" role="dialog" aria-modal="true" aria-labelledby="insUT">
    <button class="ins-x" type="button" aria-label="Cerrar">×</button>
    <h2 id="insUT">¿Unir ${n} a tu cuenta?</h2>
    <p class="ins-sub">Ya entraste a tu cuenta de siempre. Si la unes, la próxima vez puedes entrar también con ${n} y llegas a esta misma cuenta, con todo lo tuyo.</p>
    <p class="ins-aviso" role="alert" hidden></p>
    <div class="ins-botones">
      <button class="ins-b" type="button" data-unir>${ICONOS[metodo] || ""}<span>Unir ${n}</span></button>
      <button class="ins-enlace" type="button" data-no>Ahora no</button>
    </div>
  </div>`;
  const aviso = fondo.querySelector(".ins-aviso");
  const cierra = () => { fondo.remove(); document.removeEventListener("keydown", tecla, true); };
  const tecla = ev => { if (ev.key === "Escape") { ev.stopPropagation(); cierra(); } };
  fondo.addEventListener("click", async ev => {
    if (ev.target === fondo || ev.target.closest(".ins-x") || ev.target.closest("[data-no]")) { cierra(); return; }
    if (!ev.target.closest("[data-unir]")) return;
    const b = fondo.querySelector("[data-unir]");
    b.disabled = true;
    try {
      if (conRedireccion) { ponSesion(CLAVE_METODO, metodo); await linkWithRedirect(user, proveedor(metodo)); return; }
      await linkWithPopup(user, proveedor(metodo));
      aviso.textContent = `Listo: ya puedes entrar también con ${nombreMetodo(metodo)}.`;
      aviso.classList.add("ok"); aviso.hidden = false;
      fondo.querySelector(".ins-botones").hidden = true;
      setTimeout(cierra, 2200);
    } catch (e) {
      b.disabled = false;
      if (esCancelado(e)) return;
      aviso.textContent = textoError(e, metodo);
      aviso.hidden = false;
    }
  });
  document.addEventListener("keydown", tecla, true);
  document.body.appendChild(fondo);
  fondo.querySelector("[data-unir]").focus({ preventScroll: true });
}
