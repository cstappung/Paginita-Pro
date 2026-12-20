"use strict";
/* Lo que no toca el navegador del inicio de sesión (inicio-sesion.js):
   las formas de entrar, los textos de error en castellano y la revisión
   del formulario de correo. Puro, para probarlo desde Node
   (tests/inicio-sesion.test.cjs). */

/* El orden es el de los botones. `id` es el que viaja a Analytics como
   `method` y el que guarda la vuelta de una redirección. */
export const METODOS = [
  { id: "google", nombre: "Google", proveedor: "google.com" },
  { id: "microsoft", nombre: "Microsoft", proveedor: "microsoft.com" },
  { id: "github", nombre: "GitHub", proveedor: "github.com" },
  { id: "correo", nombre: "correo", proveedor: "password" }
];
export const nombreMetodo = id => (METODOS.find(m => m.id === id) || { nombre: id }).nombre;
export const metodoDeProveedor = p => (METODOS.find(m => m.proveedor === p) || { id: "" }).id;

/* Cerrar la ventana del proveedor, o el cuadro de elegir, es cambiar de
   idea, no un error: quien llama no muestra nada. */
export const CANCELADO = "auth/popup-closed-by-user";
export const esCancelado = e => /popup-closed-by-user|cancelled-popup-request|user-cancelled/.test((e && e.code) || "");

/* El correo y la contraseña, antes de molestar a Firebase. Devuelve el
   texto del problema o "" si está bien. */
export const CLAVE_MIN = 6;
export const NOMBRE_MAX = 40;
export function revisaFormulario({ modo, nombre, correo, clave }) {
  const c = String(correo || "").trim();
  if (modo === "crear" && !limpiaNombre(nombre)) return "Escribe tu nombre: es el que verán los demás.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return "Ese correo no parece válido.";
  if (modo === "olvido") return "";
  if (String(clave || "").length < CLAVE_MIN) return `La contraseña necesita al menos ${CLAVE_MIN} caracteres.`;
  return "";
}
export const limpiaNombre = n => String(n || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, NOMBRE_MAX);

/* Los errores de Firebase dichos para una persona. `metodo` es la forma
   que se intentó. Lo que no se reconoce lleva el código al final, para
   poder buscarlo en un reporte. */
export function textoError(e, metodo) {
  const cod = (e && e.code) || "";
  const n = nombreMetodo(metodo);
  switch (cod) {
    case "auth/account-exists-with-different-credential":
    case "auth/credential-already-in-use":
      return `Ya tienes una cuenta con ese correo, creada con otra forma de entrar. Entra como lo hiciste antes (por ejemplo, con Google) y te ofrecemos unir ${n} a esa misma cuenta.`;
    case "auth/email-already-in-use":
      return "Ese correo ya tiene cuenta. Si la creaste con Google, Microsoft o GitHub, entra con ese botón; si prefieres usar contraseña, pulsa «¿Olvidaste tu contraseña?» y te mandamos un enlace para crearla.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-login-credentials":
      return "Correo o contraseña incorrectos. Si antes entraste con Google, Microsoft o GitHub, usa ese botón, o crea una contraseña con «¿Olvidaste tu contraseña?».";
    case "auth/invalid-email":
      return "Ese correo no parece válido.";
    case "auth/weak-password":
      return `La contraseña es muy débil: usa al menos ${CLAVE_MIN} caracteres.`;
    case "auth/too-many-requests":
      return "Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.";
    case "auth/operation-not-allowed":
      return `Entrar con ${n} todavía no está activado en este sitio. Usa otra forma por ahora.`;
    case "auth/popup-blocked":
      return `El navegador bloqueó la ventana de ${n}: permite las ventanas emergentes de este sitio y vuelve a pulsar.`;
    case "auth/network-request-failed":
      return "No hay conexión. Revisa internet y vuelve a probar.";
    case "auth/user-disabled":
      return "Esta cuenta está desactivada.";
    case "auth/provider-already-linked":
      return `${n} ya está unido a tu cuenta.`;
    case "auth/unauthorized-domain":
      return "Este sitio no está autorizado para iniciar sesión (dominio no autorizado).";
    default:
      return "No se pudo iniciar sesión" + (cod ? ` (${cod})` : (e && e.message ? `: ${e.message}` : "")) + ".";
  }
}

/* ¿Este error deja algo pendiente de unir? Con «una cuenta por correo»
   (lo que trae Firebase), entrar con GitHub o Microsoft usando el correo
   de una cuenta que ya existe falla así; la salida es entrar con la forma
   de antes y unir la nueva con un clic (linkWithPopup: Microsoft no
   admite unir con la credencial guardada). */
export const pideUnir = (e, metodo) => metodo !== "google" && metodo !== "correo" &&
  /account-exists-with-different-credential/.test((e && e.code) || "");
