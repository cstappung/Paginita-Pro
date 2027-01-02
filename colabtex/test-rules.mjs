/* Verificación de TODAS las operaciones contra las reglas de seguridad
   (Auth + Database emulados; FIREBASE_EMU=1). */
import { auth, db } from "./src/firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { ref, get, set, push, remove, update, query, orderByChild, equalTo, startAt, limitToLast } from "firebase/database";
import * as Y from "yjs";
import * as fb from "./src/fb-api.js";
import * as rep from "./src/fb-reports.js";
import { RtdbProvider, b64FromBytes } from "./src/y-rtdb.js";

let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log((cond ? "  ✓ " : "  ✗ FALLO: ") + name); };
const denied = async (name, fn) => {
  try { await fn(); ok(name + " (debía denegarse)", false); }
  catch (e) { ok(name, /PERMISSION_DENIED|permission/i.test(String(e))); }
};
const allowed = async (name, fn) => {
  try { await fn(); ok(name, true); }
  catch (e) { console.log("    error:", String(e).slice(0, 120)); ok(name, false); }
};

const A = { email: "ana@test.com", pass: "secret123" };
const B = { email: "beto@test.com", pass: "secret123" };

async function loginAs(u) {
  await signOut(auth).catch(() => {});
  try { const c = await signInWithEmailAndPassword(auth, u.email, u.pass); return c.user; }
  catch (e) { const c = await createUserWithEmailAndPassword(auth, u.email, u.pass); return c.user; }
}

console.log("— Usuario A: crear proyecto y operar —");
const userA = await loginAs(A);
await allowed("perfil de usuario propio", () => fb.ensureUserRecord(userA, "#0d9488"));
let pid = null;
await allowed("crear proyecto", async () => {
  pid = await fb.createProject({ title: "Reglas Test", uid: userA.uid, userName: "Ana", files: { "main.tex": "\\documentclass{article}\\begin{document}x\\end{document}" } });
});
const listA = await fb.listProjects(userA.uid);
ok("listado del propietario", listA.some(p => p.id === pid));
const projA = await fb.getProject(pid, userA.uid);
ok("propietario ve tokens", !!(projA.tokens && projA.tokens.edit && projA.tokens.view));
await allowed("propietario escribe update Yjs", () =>
  set(push(ref(db, `projects/${pid}/doc/updates`)), { u: "AAA=", t: Date.now(), by: 1 }));
await allowed("renombrar (propietario)", () => fb.renameProject(pid, "Reglas Test v2"));
let invite = null;
await allowed("crear invitación (edit)", async () => { invite = await fb.createInvite(pid, { email: "beto@test.com", role: "edit" }); });

console.log("— Usuario B sin acceso —");
const userB = await loginAs(B);
await denied("B no lee meta ajena", () => get(ref(db, `projects/${pid}/meta`)));
await denied("B no lee el documento ajeno", () => get(ref(db, `projects/${pid}/doc`)));
await denied("B no escribe en el documento ajeno", () =>
  set(push(ref(db, `projects/${pid}/doc/updates`)), { u: "AAA=", t: Date.now(), by: 2 }));
await denied("B no puede autoinvitarse con token falso", () =>
  set(ref(db, `projects/${pid}/members/${userB.uid}`), { name: "Beto", role: "edit", viaToken: "tokenfalso" }));

console.log("— Usuario B se une con enlace de SOLO LECTURA —");
const roleView = await fb.joinWithToken(pid, projA.tokens.view, { uid: userB.uid, userName: "Beto" });
ok("unirse con token view → rol view", roleView === "view");
await allowed("viewer lee meta", () => get(ref(db, `projects/${pid}/meta`)));
await allowed("viewer lee el documento", () => get(ref(db, `projects/${pid}/doc/snapshot`)));
await denied("viewer NO escribe el documento", () =>
  set(push(ref(db, `projects/${pid}/doc/updates`)), { u: "AAA=", t: Date.now(), by: 2 }));
await denied("viewer NO lee tokens de compartir", () => get(ref(db, `projects/${pid}/tokens`)));
await denied("viewer NO renombra", () => fb.renameProject(pid, "hackeado"));
await allowed("viewer publica presencia (cursores)", () =>
  set(ref(db, `presence/${pid}/12345`), { b64: "AA==", t: Date.now() }));

console.log("— Usuario B mejora a EDITOR con la invitación —");
const roleEdit = await fb.joinWithToken(pid, invite.token, { uid: userB.uid, userName: "Beto" });
ok("unirse con invitación edit → rol edit", roleEdit === "edit");
await allowed("editor escribe update Yjs", () =>
  set(push(ref(db, `projects/${pid}/doc/updates`)), { u: "AAA=", t: Date.now(), by: 2 }));
await allowed("editor renombra", () => fb.renameProject(pid, "Reglas Test v3"));
const projB = await fb.getProject(pid, userB.uid);
ok("editor ve tokens", !!(projB.tokens && projB.tokens.edit));
await allowed("editor sube asset (respaldo RTDB)", () => fb.uploadAsset(pid, "logo.png", new Uint8Array([137, 80, 78, 71]).buffer));
const assets = await fb.listAssets(pid);
ok("asset en índice (loc rtdb)", assets.length === 1 && assets[0].loc === "rtdb");
const bytes = await fb.fetchAssetBytes(pid, assets[0]);
ok("asset se recupera íntegro", bytes.length === 4 && bytes[0] === 137);
await denied("editor NO elimina el proyecto", () => remove(ref(db, `projects/${pid}`)));
await allowed("editor duplica el proyecto (como suyo)", async () => {
  const dupId = await fb.duplicateProject(pid, { uid: userB.uid, userName: "Beto" });
  const dup = await fb.getProject(dupId, userB.uid);
  ok("duplicado: B es owner", dup.role === "owner");
  await fb.deleteProject(dupId);
});

console.log("— Configuración y membresías —");
await allowed("editor fija el archivo principal", () => fb.updateProjectMeta(pid, { mainFile: "main.tex" }));
await denied("editor NO se autoasciende a owner", () =>
  set(ref(db, `projects/${pid}/members/${userB.uid}/role`), "owner"));
await allowed("editor abandona el proyecto", () => fb.leaveProject(pid, userB.uid));
await denied("tras abandonar ya no lee meta", () => get(ref(db, `projects/${pid}/meta`)));
await allowed("B se vuelve a unir con la invitación", async () => {
  const r = await fb.joinWithToken(pid, invite.token, { uid: userB.uid, userName: "Beto" });
  if (r !== "edit") throw new Error("rol inesperado: " + r);
});

await loginAs(A);
await allowed("owner cambia el rol de B a view", () => fb.setMemberRole(pid, userB.uid, "view"));
await allowed("owner devuelve el rol edit a B", () => fb.setMemberRole(pid, userB.uid, "edit"));
await allowed("owner quita a B del proyecto", () => fb.removeMember(pid, userB.uid));

await loginAs(B);
await denied("B expulsado no lee el documento", () => get(ref(db, `projects/${pid}/doc/snapshot`)));
await allowed("B se reincorpora con la invitación", () =>
  fb.joinWithToken(pid, invite.token, { uid: userB.uid, userName: "Beto" }));
await denied("un editor no fabrica un enlace de dueño", () =>
  set(ref(db, "tokenIndex/tokendueno"), { pid, role: "owner" }));
await denied("ni se nombra dueño con él", () =>
  set(ref(db, `projects/${pid}/members/${userB.uid}`), { name: "Beto", role: "owner", viaToken: "tokendueno" }));

console.log("— Registro de usuario privado, perfil público —");
await denied("B no lee el registro de A (su correo)", () => get(ref(db, `users/${userA.uid}`)));
await allowed("B escribe su perfil", () =>
  set(ref(db, `users/${userB.uid}/perfil`), { nick: "Beto", color: "#112233", at: Date.now() }));
await denied("un color con HTML no cuela", () =>
  set(ref(db, `users/${userB.uid}/perfil/color`), '"><img src=x onerror=alert(1)>'));
await denied("una foto javascript: no cuela", () =>
  set(ref(db, `users/${userB.uid}/perfil/foto`), "javascript:alert(1)"));
await denied("un campo inventado no cuela", () =>
  set(ref(db, `users/${userB.uid}/perfil/otro`), "x"));
/* El color del nombre (juegos/tintas.js): solo uno de los cuatro. Si la
   regla no lo nombra, `$otro` rechaza el perfil entero al guardarlo. */
await allowed("B guarda su perfil con color de nombre", () =>
  set(ref(db, `users/${userB.uid}/perfil`), { nick: "Beto", color: "#112233", tinta: "dorado", at: Date.now() }));
await denied("un color de nombre inventado no cuela", () =>
  set(ref(db, `users/${userB.uid}/perfil/tinta`), "red;}body{display:none"));
await loginAs(A);
ok("A lee el perfil de B", (await get(ref(db, `users/${userB.uid}/perfil/nick`))).val() === "Beto");
await denied("A no lee el registro entero de B", () => get(ref(db, `users/${userB.uid}`)));
/* El castigo del antitrampas (juegos/castigo.js) cuelga del registro
   privado: lo escribe y lo lee su dueño, y nadie más. */
await allowed("A apunta su castigo del antitrampas", () => set(ref(db, `users/${userA.uid}/castigo`), { at: Date.now() }));
ok("y lo vuelve a leer al cargar", (await get(ref(db, `users/${userA.uid}/castigo/at`))).val() > 0);
await loginAs(B);
await denied("B no lee el castigo de A", () => get(ref(db, `users/${userA.uid}/castigo`)));
await denied("ni se lo borra", () => set(ref(db, `users/${userA.uid}/castigo`), null));

console.log("— Sincronización Yjs completa entre A y B (con reglas) —");
const docB = new Y.Doc();
const provB = new RtdbProvider(pid, docB);
await new Promise(r => provB.once("synced", r));
docB.getMap("files").get("main.tex") || docB.getMap("files").set("main.tex", new Y.Text());
docB.getMap("files").get("main.tex").insert(0, "% B editor\n");
await new Promise(r => setTimeout(r, 1200));
provB.destroy();

await loginAs(A);
const docA = new Y.Doc();
const provA = new RtdbProvider(pid, docA);
await new Promise(r => provA.once("synced", r));
ok("A recibe la edición de B", docA.getMap("files").get("main.tex").toString().includes("% B editor"));
provA.destroy();

console.log("— Eliminación por el propietario —");
await allowed("propietario elimina el proyecto", () => fb.deleteProject(pid));
ok("tokenIndex limpio", (await get(ref(db, `tokenIndex/${projA.tokens.edit}`))).val() === null);
await loginAs(B);
ok("índice de B limpio", (await get(ref(db, `userProjects/${userB.uid}/${pid}`))).val() === null);
const listB = await fb.listProjects(userB.uid);
ok("listado de B no revienta tras el borrado", Array.isArray(listB) && !listB.some(p => p.id === pid));

console.log("— Informes: errores y sugerencias (nodos compartidos) —");
/* Estos dos nodos están FUERA del árbol de proyectos a propósito: los ve
   cualquiera con sesión, que es de lo que va un informe de equipo. Lo que
   sí se acota es el tamaño y quién puede tocar lo ajeno. */
const errRec = {
  app: "colabtex", donde: "compilar el documento", huella: "epruebas1",
  mensaje: "File `pgf.sty' not found", pila: ["f (colabtex-app.js:1:4)"],
  nav: "Chrome 141 · Windows 10/11", ver: "202608030427", at: Date.now()
};
const userA2 = await loginAs(A);
await allowed("A publica un error", () => rep.publishError(errRec, userA2.uid));
await allowed("A vuelve a publicarlo (suma)", () => rep.publishError(errRec, userA2.uid));
ok("el mismo error es UNA fila con contador 2",
  (await get(ref(db, "errors/epruebas1/veces"))).val() === 2);
await denied("nadie cuela un mensaje de 500 caracteres", () =>
  set(ref(db, "errors/egordo"), { app: "colabtex", at: Date.now(), mensaje: "x".repeat(500) }));

let fbId = null;
await allowed("A escribe una sugerencia", async () => {
  fbId = await rep.sendFeedback(
    { tipo: "idea", app: "colabdraw", titulo: "Duplicar una capa entera", cuerpo: "Me ahorraría rehacerla." },
    { uid: userA2.uid, userName: "Ana" });
});
await denied("A no puede firmar algo con el uid de otro", () =>
  set(ref(db, "feedback/falso"), { tipo: "bug", titulo: "x", uid: "otro-uid", at: Date.now() }));

const userB2 = await loginAs(B);
const todo = await rep.readAll();
ok("B ve el informe entero", todo.errores.length >= 1 && todo.feedback.some(f => f.id === fbId));
await denied("B NO marca como resuelto lo de A (solo admins)", () => rep.setFeedbackState(fbId, "hecho"));
await denied("B NO borra un error del informe", () => rep.deleteError("epruebas1"));
await denied("B NO reescribe el mensaje de un error", () => set(ref(db, "errors/epruebas1/mensaje"), "otra cosa"));
await denied("B NO infla el contador", () => set(ref(db, "errors/epruebas1/veces"), 1000));
await allowed("B sí suma una vez", () => rep.publishError(errRec, userB2.uid));
await allowed("B lee el webhook de Discord (para anunciar sus salas)", () => get(ref(db, "discord")));
await allowed("B lee la clave de GIPHY (los GIFs de Memazo)", () => get(ref(db, "giphy")));
await denied("B no puede cambiar la clave de GIPHY", () => set(ref(db, "giphy/clave"), "abcdefghijkl"));
await denied("B NO puede reescribir el texto de A", () =>
  set(ref(db, `feedback/${fbId}/titulo`), "secuestrado"));
await denied("B NO puede borrar lo de A", () => rep.deleteFeedback(fbId));
await denied("un estado inventado no cuela", () => set(ref(db, `feedback/${fbId}/estado`), "loquesea"));

await loginAs(A);
await allowed("A marca como resuelto lo suyo", () => rep.setFeedbackState(fbId, "hecho"));
await allowed("A sí borra lo suyo", () => rep.deleteFeedback(fbId));
await denied("sin ser admin no se quita un error", () => rep.deleteError("epruebas1"));

console.log("— Monedas: días seguidos (diario) —");
{
  const { registraDia, diaChile } = await import("./src/juegos/monedas.js");
  const { serverTimestamp } = await import("firebase/database");
  const ua = await loginAs(A), hoy = diaChile();
  const apunta = reg => set(ref(db, `diario/${ua.uid}`), Object.assign({}, reg, { at: serverTimestamp() }));
  await remove(ref(db, `diario/${ua.uid}`)).catch(() => {});
  await denied("ni con el pago viejo de 10", () => apunta({ dia: hoy, racha: 1, mejor: 1, dias: 1, bono: 10 }));
  await denied("no se empieza con una racha inventada", () => apunta({ dia: hoy, racha: 5, mejor: 5, dias: 5, bono: 2500 }));
  await denied("no se apunta mañana", () => apunta(registraDia(null, hoy + 1)));
  await denied("ni un día de hace una semana", () => apunta(registraDia(null, hoy - 7)));
  await allowed("A apunta hoy", () => apunta(registraDia(null, hoy)));
  await denied("hoy no se apunta dos veces", () => apunta({ dia: hoy, racha: 2, mejor: 2, dias: 2, bono: 750 }));
  await denied("un campo de más no cuela", () => set(ref(db, `diario/${ua.uid}/extra`), 1));
  await loginAs(B);
  ok("B lee el diario de A (para el top)", (await get(ref(db, `diario/${ua.uid}/bono`))).val() === 250);
  await denied("B no escribe el diario de A", () => set(ref(db, `diario/${ua.uid}`), { dia: hoy, racha: 1, mejor: 1, dias: 1, bono: 250, at: serverTimestamp() }));
  await loginAs(A);
}

console.log("— Casino —");
{
  const { serverTimestamp } = await import("firebase/database");
  const ua = await loginAs(A);
  const ronda = (uid, k, x) => set(ref(db, `casino/${uid}/${k}`), Object.assign({ at: serverTimestamp() }, x));
  await denied("no se apuesta menos de 10", () => ronda(ua.uid, "rondaA0001", { j: "a", p: 5 }));
  await denied("ni más del tope del avión", () => ronda(ua.uid, "rondaA0001", { j: "a", p: 501 }));
  await denied("ni del tope del pingüino extremo", () => ronda(ua.uid, "rondaP0001", { j: "p", p: 51, d: 3 }));
  await denied("ni una dificultad que no existe", () => ronda(ua.uid, "rondaP0001", { j: "p", p: 10, d: 4 }));
  await denied("ni un juego que no existe", () => ronda(ua.uid, "rondaX0001", { j: "x", p: 10 }));
  await denied("ni monedas con decimales", () => ronda(ua.uid, "rondaA0001", { j: "a", p: 10.5 }));
  await denied("ni se elige la hora", () => set(ref(db, `casino/${ua.uid}/rondaA0001`), { j: "a", p: 10, at: 1700000000000 }));
  await denied("ni se cuela el resultado", () => ronda(ua.uid, "rondaA0001", { j: "a", p: 10, choque: 50 }));
  await allowed("A apuesta en el avión", () => ronda(ua.uid, "rondaA0001", { j: "a", p: 500 }));
  await allowed("A apuesta en el pingüino fácil", () => ronda(ua.uid, "rondaP0001", { j: "p", p: 1000, d: 0 }));
  await denied("una ronda no se reescribe", () => ronda(ua.uid, "rondaA0001", { j: "a", p: 10 }));
  await denied("ni se borra (es gasto)", () => remove(ref(db, `casino/${ua.uid}/rondaA0001`)));
  await allowed("A avisa que sigue volando", () => set(ref(db, `casino/${ua.uid}/rondaA0001/t/0`), serverTimestamp()));
  await denied("un aviso no se reescribe", () => set(ref(db, `casino/${ua.uid}/rondaA0001/t/0`), serverTimestamp()));
  await denied("ni lleva otra hora", () => set(ref(db, `casino/${ua.uid}/rondaA0001/t/1`), 1700000000000));
  await denied("el avión no salta", () => set(ref(db, `casino/${ua.uid}/rondaA0001/s/0`), serverTimestamp()));
  await denied("ni hay avisos de una ronda que no existe", () => set(ref(db, `casino/${ua.uid}/noexiste01/t/0`), serverTimestamp()));
  await allowed("A salta con el pingüino", () => set(ref(db, `casino/${ua.uid}/rondaP0001/s/0`), serverTimestamp()));
  await denied("el pingüino no avisa", () => set(ref(db, `casino/${ua.uid}/rondaP0001/t/0`), serverTimestamp()));
  await allowed("A se retira", () => set(ref(db, `casino/${ua.uid}/rondaA0001/c`), serverTimestamp()));
  await denied("y no se retira dos veces", () => set(ref(db, `casino/${ua.uid}/rondaA0001/c`), serverTimestamp()));
  await denied("ni se retira de una ronda que no existe", () => set(ref(db, `casino/${ua.uid}/noexiste01/c`), serverTimestamp()));
  // ruleta, blackjack, póker y plinko
  await allowed("A apuesta en la ruleta", () => ronda(ua.uid, "rondaR0001", { j: "r", p: 30, b: { rojo: 20, n17: 10 } }));
  await denied("una ruleta sin apuestas no vale", () => ronda(ua.uid, "rondaR0002", { j: "r", p: 30 }));
  await denied("ni una casilla que no existe", () => ronda(ua.uid, "rondaR0002", { j: "r", p: 30, b: { n37: 30 } }));
  await denied("ni una ficha con decimales", () => ronda(ua.uid, "rondaR0002", { j: "r", p: 30, b: { rojo: 29.5, negro: 0.5 } }));
  await denied("ni la ruleta sobre 500", () => ronda(ua.uid, "rondaR0002", { j: "r", p: 501, b: { rojo: 501 } }));
  await denied("las fichas son solo de la ruleta", () => ronda(ua.uid, "rondaB0002", { j: "b", p: 30, b: { rojo: 30 } }));
  await allowed("A apuesta en el blackjack", () => ronda(ua.uid, "rondaB0001", { j: "b", p: 500 }));
  await denied("ni el blackjack sobre 500", () => ronda(ua.uid, "rondaB0002", { j: "b", p: 510 }));
  await allowed("A pide carta", () => set(ref(db, `casino/${ua.uid}/rondaB0001/a/0`), { t: "p", at: serverTimestamp() }));
  await denied("una acción no se reescribe", () => set(ref(db, `casino/${ua.uid}/rondaB0001/a/0`), { t: "q", at: serverTimestamp() }));
  await denied("ni es una que no existe", () => set(ref(db, `casino/${ua.uid}/rondaB0001/a/1`), { t: "x", at: serverTimestamp() }));
  await denied("ni lleva otra hora", () => set(ref(db, `casino/${ua.uid}/rondaB0001/a/1`), { t: "q", at: 1700000000000 }));
  await denied("ni carga nada más", () => set(ref(db, `casino/${ua.uid}/rondaB0001/a/1`), { t: "q", at: serverTimestamp(), carta: 0 }));
  await denied("el póker no pide carta", () => set(ref(db, `casino/${ua.uid}/rondaR0001/a/0`), { t: "p", at: serverTimestamp() }));
  await allowed("A apuesta en el póker", () => ronda(ua.uid, "rondaV0001", { j: "v", p: 100 }));
  await denied("ni el póker sobre 100", () => ronda(ua.uid, "rondaV0002", { j: "v", p: 101 }));
  await denied("cambiar: la máscara va de 0 a 31", () => set(ref(db, `casino/${ua.uid}/rondaV0001/x`), { m: 32, at: serverTimestamp() }));
  await allowed("A cambia cartas", () => set(ref(db, `casino/${ua.uid}/rondaV0001/x`), { m: 5, at: serverTimestamp() }));
  await denied("y no cambia dos veces", () => set(ref(db, `casino/${ua.uid}/rondaV0001/x`), { m: 0, at: serverTimestamp() }));
  await denied("ni cambia en el blackjack", () => set(ref(db, `casino/${ua.uid}/rondaB0001/x`), { m: 0, at: serverTimestamp() }));
  await allowed("A tira una bola de plinko", () => ronda(ua.uid, "rondaL0001", { j: "l", p: 50, d: 2, n: 16 }));
  await denied("plinko alto no pasa de 50", () => ronda(ua.uid, "rondaL0002", { j: "l", p: 51, d: 2, n: 16 }));
  await denied("ni hay filas de 10", () => ronda(ua.uid, "rondaL0002", { j: "l", p: 10, d: 0, n: 10 }));
  await denied("ni plinko sin filas", () => ronda(ua.uid, "rondaL0002", { j: "l", p: 10, d: 0 }));
  await denied("ni filas en otro juego", () => ronda(ua.uid, "rondaA0002", { j: "a", p: 10, n: 8 }));
  await loginAs(B);
  ok("B lee la ronda de A (el saldo de todos sale de ahí)", (await get(ref(db, `casino/${ua.uid}/rondaA0001/p`))).val() === 500);
  await denied("B no apuesta a nombre de A", () => ronda(ua.uid, "rondaA0002", { j: "a", p: 10 }));
  await denied("ni se retira por A", () => set(ref(db, `casino/${ua.uid}/rondaP0001/c`), serverTimestamp()));
  await loginAs(A);
}

console.log("— Referidos —");
{
  const { serverTimestamp } = await import("firebase/database");
  const fb2 = await import("./src/fb-juegos.js");
  const C = { email: "cata@test.com", pass: "secret123" };
  const usa = (uid, c, r, extra) => set(ref(db, `referidos/u/${uid}`), Object.assign({ c, r, at: serverTimestamp() }, extra || {}));
  const ua = await loginAs(A);
  await denied("no se reserva un código sin que sea el tuyo", () => set(ref(db, "referidos/c/ANA2024"), ua.uid));
  await denied("ni el de otro a su nombre", () => update(ref(db), { "referidos/c/ANA2024": "otro", [`referidos/m/${ua.uid}`]: { c: "ANA2024", at: serverTimestamp() } }));
  await denied("ni un código con minúsculas", () => update(ref(db), { "referidos/c/ana2024": ua.uid, [`referidos/m/${ua.uid}`]: { c: "ana2024", at: serverTimestamp() } }));
  await denied("ni el propio sin su código", () => set(ref(db, `referidos/m/${ua.uid}`), { c: "ANA2024", at: serverTimestamp() }));
  await allowed("A configura su código", () => fb2.configuraCodigo(ua.uid, "ANA2024"));
  await denied("una sola vez: no lo cambia", () => fb2.configuraCodigo(ua.uid, "ANA2025"));
  await denied("ni lo reescribe", () => set(ref(db, `referidos/m/${ua.uid}`), { c: "ANA2024", at: serverTimestamp() }));
  await denied("ni se usa el propio", () => usa(ua.uid, "ANA2024", ua.uid));
  const ub = await loginAs(B);
  ok("B lee de quién es el código", (await get(ref(db, "referidos/c/ANA2024"))).val() === ua.uid);
  await denied("B no se queda con el código de A", () => fb2.configuraCodigo(ub.uid, "ANA2024"));
  await denied("B no inventa el dueño", () => usa(ub.uid, "ANA2024", "otro"));
  await denied("ni un código que no existe", () => usa(ub.uid, "NOEXISTE", ua.uid));
  await denied("ni elige la hora", () => set(ref(db, `referidos/u/${ub.uid}`), { c: "ANA2024", r: ua.uid, at: 1700000000000 }));
  await denied("ni cuela un campo", () => usa(ub.uid, "ANA2024", ua.uid, { x: 1 }));
  await denied("ni usa un código a nombre de A", () => usa(ua.uid, "ANA2024", ua.uid));
  await allowed("B usa el código de A", () => fb2.usaCodigo(ub.uid, "ANA2024", ua.uid));
  await denied("solo un código por persona", () => usa(ub.uid, "ANA2024", ua.uid));
  await denied("ni se borra", () => remove(ref(db, `referidos/u/${ub.uid}`)));
  await allowed("B configura su código", () => fb2.configuraCodigo(ub.uid, "BETO"));
  await loginAs(A);
  await denied("A no usa el de B, que entró con el suyo", () => usa(ua.uid, "BETO", ub.uid));
  const uc = await loginAs(C);
  await allowed("C usa el de B", () => fb2.usaCodigo(uc.uid, "BETO", ub.uid));
  await loginAs(A);
}

console.log("— Tienda del perfil —");
{
  const { serverTimestamp } = await import("firebase/database");
  const ua = await loginAs(A);
  const compra = (uid, item, p, extra) => set(ref(db, `tienda/${uid}/${item}`), Object.assign({ at: serverTimestamp(), p }, extra || {}));
  await denied("no se paga menos", () => compra(ua.uid, "cometa", 1));
  await denied("ni se compra lo que no existe", () => compra(ua.uid, "dorado", 5000));
  await denied("ni se elige la hora", () => set(ref(db, `tienda/${ua.uid}/cometa`), { at: 1700000000000, p: 5000 }));
  await denied("ni se cuela un campo", () => compra(ua.uid, "cometa", 5000, { gratis: true }));
  await allowed("A compra un marco", () => compra(ua.uid, "cometa", 5000));
  await denied("una compra no se reescribe", () => compra(ua.uid, "cometa", 5000));
  await denied("ni se borra (es gasto)", () => remove(ref(db, `tienda/${ua.uid}/cometa`)));
  const ub = await loginAs(B);
  ok("B lee la compra de A (para ver su marco)", (await get(ref(db, `tienda/${ua.uid}/cometa/p`))).val() === 5000);
  await denied("B no compra a nombre de A", () => compra(ua.uid, "olas", 5000));
  await allowed("B compra un fondo", () => compra(ub.uid, "olas", 5000));
  /* La tienda de Halloween: precio por rareza y solo hasta el cierre
     (VENTA_HALLOWEEN en src/juegos/tienda.js; la regla repite la hora). */
  const abierta = Date.now() >= 1790823600000 && Date.now() < 1793588400000;
  await denied("Halloween no se paga al precio de siempre", () => compra(ub.uid, "parca", 5000));
  await denied("ni al de otra rareza", () => compra(ub.uid, "parca", 7500));
  await denied("el premio de coleccionista no se vende", () => compra(ub.uid, "reycalabaza", 10000));
  if (abierta) await allowed("B compra la Parca a 10 000 mientras se vende", () => compra(ub.uid, "parca", 10000));
  else await denied("con la tienda de Halloween cerrada no se compra", () => compra(ub.uid, "parca", 10000));
  const fbJ = await import("./src/fb-juegos.js");
  await allowed("B se pone un marco de Halloween (solo el campo marco)", () => fbJ.ponEnPerfil(ub.uid, "marco", "parca"));
  await loginAs(A);
}

console.log("— Pro Kingdoms: Pase del Reino —");
{
  const { serverTimestamp } = await import("firebase/database");
  const { periodoPase, PRECIO_PASE } = await import("./src/juegos/pase-pk.js");
  const ua = await loginAs(A), n = periodoPase(Date.now());
  const compra = (uid, k, p, s) => set(ref(db, `pkPase/${uid}/${k}`), { at: serverTimestamp(), p, s });
  await denied("el pase no se paga menos", () => compra(ua.uid, n, 100, n));
  await denied("ni se compra uno pasado", () => compra(ua.uid, n - 1, PRECIO_PASE, n - 1));
  await denied("ni uno futuro", () => compra(ua.uid, n + 1, PRECIO_PASE, n + 1));
  await denied("ni con otro período adentro", () => compra(ua.uid, n, PRECIO_PASE, n + 1));
  await denied("ni se elige la hora", () => set(ref(db, `pkPase/${ua.uid}/${n}`), { at: 1700000000000, p: PRECIO_PASE, s: n }));
  await allowed("A compra el pase de este período", () => compra(ua.uid, n, PRECIO_PASE, n));
  await denied("una sola vez", () => compra(ua.uid, n, PRECIO_PASE, n));
  await denied("ni se borra (es gasto)", () => remove(ref(db, `pkPase/${ua.uid}/${n}`)));
  const ub = await loginAs(B);
  await denied("B no compra a nombre de A", () => compra(ua.uid, n, PRECIO_PASE, n));
  ok("B ve la compra de A (la economía la repite en todas las pestañas)", (await get(ref(db, `pkPase/${ua.uid}/${n}/p`))).val() === PRECIO_PASE);
  await loginAs(A);
}

console.log("— PRODROP: sobres y graduaciones —");
{
  const { serverTimestamp, push } = await import("firebase/database");
  const PM = (await import("../juegos/prodrop/motor.js")).default;
  const ua = await loginAs(A), precio = PM.precioSobre(Date.now());
  const sobre = (uid, p, extra) => set(push(ref(db, `cartas/s/${uid}`)), Object.assign({ at: serverTimestamp(), p }, extra || {}));
  await allowed("A compra un sobre al precio de hoy", () => sobre(ua.uid, precio));
  await denied("no se paga menos", () => sobre(ua.uid, precio - 1));
  await denied("ni se elige la hora (sin `now`)", () => set(push(ref(db, `cartas/s/${ua.uid}`)), { at: 1700000000000, p: precio }));
  await denied("ni se cuela un campo", () => sobre(ua.uid, precio, { dios: true }));
  const k = Object.keys((await get(ref(db, `cartas/s/${ua.uid}`))).val())[0];
  await denied("un sobre no se reescribe", () => set(ref(db, `cartas/s/${ua.uid}/${k}`), { at: serverTimestamp(), p: precio }));
  await denied("ni se borra (es gasto)", () => remove(ref(db, `cartas/s/${ua.uid}/${k}`)));
  const grad = (kk, i, p) => set(ref(db, `cartas/g/${ua.uid}/${kk}/${i}`), { at: serverTimestamp(), p });
  await denied("graduar cuesta 100, no 1", () => grad(k, 0, 1));
  await denied("no se gradúa la carta 7", () => grad(k, 7, 100));
  await denied("ni una carta de un sobre que no existe", () => grad("noexisteeste", 0, 100));
  await allowed("A gradúa la carta 4 de su sobre", () => grad(k, 4, 100));
  await denied("la misma carta no se gradúa dos veces", () => grad(k, 4, 100));
  await allowed("A exhibe esa carta en su perfil", () => set(ref(db, `users/${ua.uid}/perfil/cartas`), [k + ".4"]));
  await denied("una clave rara no se exhibe", () => set(ref(db, `users/${ua.uid}/perfil/cartas`), ["<img>.4"]));
  await loginAs(B);
  ok("B ve los sobres de A (para los mejores drops)", !!(await get(ref(db, `cartas/s/${ua.uid}/${k}`))).val());
  await denied("B no compra a nombre de A", () => sobre(ua.uid, precio));
  await denied("B no gradúa las cartas de A", () => set(ref(db, `cartas/g/${ua.uid}/${k}/3`), { at: serverTimestamp(), p: 100 }));
  await loginAs(A);
}

console.log("— PRODROP: desafíos de plantilla —");
{
  const { serverTimestamp, push, update } = await import("firebase/database");
  const ua = await loginAs(A);
  const once = Array.from({ length: 11 }, (_, i) => `${ua.uid}~-Nabcdefgh${String(i).padStart(2, "0")}.0`);
  await allowed("A sube su plantilla a la clasificación de un club", () => set(ref(db, `plantillas/s/club-realmadrid/${ua.uid}`), { at: serverTimestamp(), c: once }));
  await allowed("y la reescribe al mejorarla", () => set(ref(db, `plantillas/s/club-realmadrid/${ua.uid}`), { at: serverTimestamp(), c: once }));
  await denied("una plantilla con diez casillas no", () => set(ref(db, `plantillas/s/club-realmadrid/${ua.uid}`), { at: serverTimestamp(), c: once.slice(0, 10) }));
  await allowed("con su formación (`f`)", () => set(ref(db, `plantillas/s/club-realmadrid/${ua.uid}`), { at: serverTimestamp(), c: once, f: "4231" }));
  await denied("pero no una formación que no es un número", () => set(ref(db, `plantillas/s/club-realmadrid/${ua.uid}`), { at: serverTimestamp(), c: once, f: "<b>" }));
  await denied("ni con una clave de plantilla inventada", () => set(ref(db, `plantillas/s/club-real_madrid/${ua.uid}`), { at: serverTimestamp(), c: once }));
  // un premio con sus sobres (`pres`: el prefijo de cada uno) en un solo update, como fb.cobrarPlantilla
  const premio = (id, pres, p = 0) => {
    const ks = pres.map(pre => pre + push(ref(db, `cartas/s/${ua.uid}`)).key);
    const w = { [`plantillas/p/${ua.uid}/${id}`]: Object.assign({ at: serverTimestamp(), c: once, k: ks[0] }, ks[1] ? { k2: ks[1] } : {}) };
    ks.forEach(k => { w[`cartas/s/${ua.uid}/${k}`] = { at: serverTimestamp(), p, pl: id }; });
    return update(ref(db), w);
  };
  await denied("el premio 1 sin sobre no", () => set(ref(db, `plantillas/p/${ua.uid}/club-realmadrid_1`), { at: serverTimestamp(), c: once }));
  await allowed("A cobra el premio 1 con su sobre de fútbol", () => premio("club-realmadrid_1", ["g"]));
  await denied("el premio 1 no se cobra dos veces", () => premio("club-realmadrid_1", ["g"]));
  await denied("ni se borra para cobrarlo de nuevo", () => remove(ref(db, `plantillas/p/${ua.uid}/club-realmadrid_1`)));
  await denied("el premio 2 ya no trae dos sobres normales", () => premio("club-barcelona_2", ["g", "g"]));
  await denied("ni un sobre normal", () => premio("club-barcelona_2", ["g"]));
  await denied("ni sobres con precio", () => premio("club-barcelona_2", ["h"], 160));
  await allowed("A cobra el premio 2 con su sobre Plus", () => premio("club-barcelona_2", ["h"]));
  await denied("el 3 no trae un solo Plus", () => premio("club-barcelona_3", ["h"]));
  await denied("ni un Plus y un normal", () => premio("club-barcelona_3", ["h", "g"]));
  await allowed("y el 3 con sus dos sobres Plus", () => premio("club-barcelona_3", ["h", "h"]));
  await allowed("un reto con nombre largo (albiceleste) vale", () => premio("reto-albiceleste-50_1", ["g"]));
  await allowed("la mejor plantilla se sube", () => set(ref(db, `plantillas/s/mejor/${ua.uid}`), { at: serverTimestamp(), c: once }));
  await allowed("y su premio 1 se cobra", () => premio("mejor_1", ["g"]));
  await denied("un sobre a 0 que nombra un premio que no lo trae no cuela", () => set(ref(db, `cartas/s/${ua.uid}/g${push(ref(db, `cartas/s/${ua.uid}`)).key}`), { at: serverTimestamp(), p: 0, pl: "club-psg_2" }));
  await denied("un premio 2 sin sus sobres tampoco", () => set(ref(db, `plantillas/p/${ua.uid}/club-psg_2`), { at: serverTimestamp(), c: once, k: "gNoExiste000", k2: "gNoExiste001" }));
  // la versión de cada subida (fb.subirPlantillaReto): una vez, nunca se reescribe
  const kv = push(ref(db, `plantillas/v/club-realmadrid/${ua.uid}`)).key;
  await allowed("subir deja su versión en plantillas/v", () => update(ref(db), { [`plantillas/s/club-realmadrid/${ua.uid}`]: { at: serverTimestamp(), c: once }, [`plantillas/v/club-realmadrid/${ua.uid}/${kv}`]: { at: serverTimestamp(), c: once } }));
  await denied("la versión no se reescribe", () => set(ref(db, `plantillas/v/club-realmadrid/${ua.uid}/${kv}`), { at: serverTimestamp(), c: once }));
  await denied("ni se borra", () => remove(ref(db, `plantillas/v/club-realmadrid/${ua.uid}/${kv}`)));
  await denied("ni lleva otra hora", () => set(ref(db, `plantillas/v/club-realmadrid/${ua.uid}/vOtraHora0001`), { at: 1, c: once }));
  // los sobres del podio de un reto (fb.cobrarPodio)
  const podio = (id, pres, p = 0) => {
    const ks = pres.map(pre => pre + push(ref(db, `cartas/s/${ua.uid}`)).key);
    const w = { [`plantillas/q/${ua.uid}/${id}`]: Object.assign({ at: serverTimestamp(), k: ks[0] }, ks[1] ? { k2: ks[1] } : {}, ks[2] ? { k3: ks[2] } : {}) };
    ks.forEach(k => { w[`cartas/s/${ua.uid}/${k}`] = { at: serverTimestamp(), p, pl: id }; });
    return update(ref(db), w);
  };
  await denied("el 1.º del reto no cobra con dos sobres", () => podio("reto-clasico-42_p1", ["h", "h"]));
  await denied("ni con sobres normales", () => podio("reto-clasico-42_p1", ["g", "g", "g"]));
  await allowed("el 1.º del reto cobra sus tres sobres Plus", () => podio("reto-clasico-42_p1", ["h", "h", "h"]));
  await denied("una sola vez", () => podio("reto-clasico-42_p1", ["h", "h", "h"]));
  await denied("el 2.º no cobra tres", () => podio("reto-bleus-43_p2", ["h", "h", "h"]));
  await allowed("el 2.º cobra un sobre Plus", () => podio("reto-bleus-43_p2", ["h"]));
  await denied("el 3.º no cobra un Plus", () => podio("reto-lions-44_p3", ["h"]));
  await allowed("el 3.º cobra un sobre normal", () => podio("reto-lions-44_p3", ["g"]));
  await denied("un club no tiene podio con sobres", () => podio("club-psg_p1", ["h", "h", "h"]));
  await denied("ni sobres con precio", () => podio("reto-furia-45_p2", ["h"], 160));
  // el álbum completo de un club (fb.cobrarAlbum): la lista de copias y su sobre Plus
  const album = (id, pres, c = once.concat(once.slice(0, 4))) => {
    const ks = pres.map(pre => pre + push(ref(db, `cartas/s/${ua.uid}`)).key);
    const w = { [`plantillas/a/${ua.uid}/${id}`]: Object.assign({ at: serverTimestamp(), c }, ks[0] ? { k: ks[0] } : {}, ks[1] ? { k2: ks[1] } : {}, ks[2] ? { k3: ks[2] } : {}) };
    ks.forEach(k => { w[`cartas/s/${ua.uid}/${k}`] = { at: serverTimestamp(), p: 0, pl: id }; });
    return update(ref(db), w);
  };
  await allowed("desde el 4-11-2026, el álbum trae tres sobres Plus", () => album("album-chelsea", ["h", "h", "h"]));
  await denied("el tercero tampoco puede ser normal", () => album("album-napoli", ["h", "h", "g"]));
  await allowed("el álbum con nota 6 va sin sobres", () => album("album6-roma", []));
  await allowed("y el de nota 10 también", () => album("album10-roma", []));
  await denied("el álbum con nota no trae sobres", () => album("album6-chelsea", ["h"]));
  await denied("ni otra nota", () => album("album7-roma", []));
  await denied("el álbum normal no va sin sobres", () => album("album-milan", []));
  await denied("el álbum no trae un sobre normal", () => album("album-roma", ["h", "g"]));
  await denied("ni un solo Plus", () => album("album-roma", ["h"]));
  await denied("ni una lista corta", () => album("album-roma", ["h", "h"], once.slice(0, 5)));
  await allowed("A cobra el álbum de la Roma con sus dos sobres Plus", () => album("album-roma", ["h", "h"]));
  await denied("una sola vez", () => album("album-roma", ["h", "h"]));
  await denied("ni con una clave inventada", () => album("album-Roma", ["h", "h"]));
  await denied("un sobre a 0 que nombra un álbum sin reclamo no cuela", () => set(ref(db, `cartas/s/${ua.uid}/h${push(ref(db, `cartas/s/${ua.uid}`)).key}`), { at: serverTimestamp(), p: 0, pl: "album-inter" }));
  await denied("un sobre a 0 que nombra un podio sin reclamo no cuela", () => set(ref(db, `cartas/s/${ua.uid}/h${push(ref(db, `cartas/s/${ua.uid}`)).key}`), { at: serverTimestamp(), p: 0, pl: "reto-furia-45_p2" }));
  const ub = await loginAs(B);
  await denied("B no sube a nombre de A", () => set(ref(db, `plantillas/s/club-realmadrid/${ua.uid}`), { at: serverTimestamp(), c: once }));
  await denied("ni cobra a nombre de A", () => set(ref(db, `plantillas/p/${ua.uid}/club-psg_1`), { at: serverTimestamp(), c: once, k: "gNoExiste002" }));
  await denied("ni escribe versiones a nombre de A", () => set(ref(db, `plantillas/v/club-realmadrid/${ua.uid}/vDeB00000001`), { at: serverTimestamp(), c: once }));
  await denied("ni cobra un podio a nombre de A", () => set(ref(db, `plantillas/q/${ua.uid}/reto-calcio-46_p3`), { at: serverTimestamp(), k: "gNoExiste003" }));
  void ub;
  await loginAs(A);
}

console.log("— PRODROP: sobre gratis, mercado e intercambios —");
{
  const { serverTimestamp, push, update } = await import("firebase/database");
  const ua = await loginAs(A);
  const gratis = () => { const k = push(ref(db, `cartas/s/${ua.uid}`)).key;
    return update(ref(db), { [`cartas/s/${ua.uid}/${k}`]: { at: serverTimestamp(), p: 0 }, [`cartas/gratis/${ua.uid}`]: { at: serverTimestamp(), k } }); };
  await remove(ref(db, `cartas/gratis/${ua.uid}`)).catch(() => {});
  await denied("un sobre a 0 sin el registro de gratis no cuela", () => set(push(ref(db, `cartas/s/${ua.uid}`)), { at: serverTimestamp(), p: 0 }));
  await allowed("A saca su sobre gratis", gratis);
  await denied("y otro gratis antes de 6 horas, no", gratis);
  await denied("el registro de gratis no se borra para empezar de nuevo", () => remove(ref(db, `cartas/gratis/${ua.uid}`)));
  const k = Object.keys((await get(ref(db, `cartas/s/${ua.uid}`))).val())[0], copia = `${ua.uid}~${k}.3`;
  const oferta = push(ref(db, "mercado/o"));
  await denied("no se vende a nombre de otro", () => set(oferta, { u: "otro123456", c: copia, p: 10, at: serverTimestamp() }));
  await denied("ni a precio 0", () => set(oferta, { u: ua.uid, c: copia, p: 0, at: serverTimestamp() }));
  await denied("ni con una venta ya puesta", () => set(oferta, { u: ua.uid, c: copia, p: 10, at: serverTimestamp(), v: { u: ua.uid, at: serverTimestamp() } }));
  await allowed("A pone una carta a la venta", () => set(oferta, { u: ua.uid, c: copia, p: 120, at: serverTimestamp() }));
  await denied("el precio no se cambia", () => set(ref(db, `mercado/o/${oferta.key}/p`), 1));
  await denied("A no se compra a sí mismo", () => set(ref(db, `mercado/o/${oferta.key}/v`), { u: ua.uid, at: serverTimestamp() }));
  const ub = await loginAs(B);
  await denied("B no retira la oferta de A", () => set(ref(db, `mercado/o/${oferta.key}/x`), serverTimestamp()));
  await denied("B no compra a nombre de otro", () => set(ref(db, `mercado/o/${oferta.key}/v`), { u: ua.uid, at: serverTimestamp() }));
  await allowed("B compra la oferta de A", () => set(ref(db, `mercado/o/${oferta.key}/v`), { u: ub.uid, at: serverTimestamp() }));
  await denied("nadie la compra dos veces", () => set(ref(db, `mercado/o/${oferta.key}/v`), { u: ub.uid, at: serverTimestamp() }));
  await loginAs(A);
  await denied("vendida, ya no se retira", () => set(ref(db, `mercado/o/${oferta.key}/x`), serverTimestamp()));
  const o2 = push(ref(db, "mercado/o"));
  await allowed("A pone otra", () => set(o2, { u: ua.uid, c: `${ua.uid}~${k}.2`, p: 50, at: serverTimestamp() }));
  await allowed("y la retira", () => set(ref(db, `mercado/o/${o2.key}/x`), serverTimestamp()));
  await loginAs(B);
  await denied("retirada, ya no se compra", () => set(ref(db, `mercado/o/${o2.key}/v`), { u: ub.uid, at: serverTimestamp() }));
  await loginAs(A);
  const t = push(ref(db, "mercado/t"));
  await denied("un intercambio no nace aceptado", () => set(t, { de: ua.uid, para: ub.uid, dar: [`${ua.uid}~${k}.1`], at: serverTimestamp(), ok: serverTimestamp() }));
  await denied("ni con uno mismo", () => set(t, { de: ua.uid, para: ua.uid, dar: [`${ua.uid}~${k}.1`], at: serverTimestamp() }));
  await allowed("A propone un intercambio a B", () => set(t, { de: ua.uid, para: ub.uid, dar: [`${ua.uid}~${k}.1`], pedir: [`${ua.uid}~${k}.3`], at: serverTimestamp() }));
  await denied("A no acepta por B", () => set(ref(db, `mercado/t/${t.key}/ok`), serverTimestamp()));
  await loginAs(B);
  await allowed("B lo acepta", () => set(ref(db, `mercado/t/${t.key}/ok`), serverTimestamp()));
  await denied("aceptado, ya no se cierra", () => set(ref(db, `mercado/t/${t.key}/x`), serverTimestamp()));
  await allowed("B gradúa una carta de un sobre de A (o = A)", () => set(ref(db, `cartas/g/${ub.uid}/${k}/3`), { at: serverTimestamp(), p: 100, o: ua.uid }));
  await loginAs(A);
}

console.log("— Mascotas: adopciones, regalos, compras y estado —");
{
  const { serverTimestamp, push } = await import("firebase/database");
  const ua = await loginAs(A);
  const adopta = (uid, e, p, extra) => { const r = push(ref(db, `mascotas/a/${uid}`)); return set(r, Object.assign({ at: serverTimestamp(), e, p }, extra || {})).then(() => r.key); };
  const compra = (uid, x) => set(push(ref(db, `mascotas/c/${uid}`)), Object.assign({ at: serverTimestamp() }, x));
  await remove(ref(db, `mascotas/a/${ua.uid}`)).catch(() => {});
  await denied("la primera adopción no se paga 1000", () => adopta(ua.uid, "chicken", 1000));
  await denied("ni es de una especie inventada", () => adopta(ua.uid, "dragon", 0));
  await denied("ni elige la hora", () => set(push(ref(db, `mascotas/a/${ua.uid}`)), { at: 1700000000000, e: "chicken", p: 0 }));
  let k1 = null;
  await allowed("A adopta la primera gratis", async () => { k1 = await adopta(ua.uid, "chicken", 0); });
  await denied("la segunda gratis, no", () => adopta(ua.uid, "cat", 0));
  await allowed("la segunda cuesta 1000", () => adopta(ua.uid, "cat", 1000));
  /* La mascota del perfil: una copia ma: y un baile (ob: o inicial). Que sea
     suya lo re-chequea quien pinta (no la regla: la economía no cabe en ella). */
  const mc = `ma:${ua.uid}~${k1}`;
  await allowed("A pone su mascota en el perfil, con un baile inicial", () => set(ref(db, `users/${ua.uid}/perfil/mascota`), { m: mc, b: "start-dance-salsa" }));
  await allowed("o con un baile de regalo", () => set(ref(db, `users/${ua.uid}/perfil/mascota`), { m: mc, b: `ob:${ua.uid}~-Nregalo0001` }));
  await denied("una carta no es una mascota del perfil", () => set(ref(db, `users/${ua.uid}/perfil/mascota`), { m: `${ua.uid}~p-Npack0001.0` }));
  await denied("ni va sin mascota", () => set(ref(db, `users/${ua.uid}/perfil/mascota`), { b: "start-dance-salsa" }));
  await denied("ni con un baile con HTML", () => set(ref(db, `users/${ua.uid}/perfil/mascota`), { m: mc, b: "<img>" }));
  await denied("ni con campos inventados", () => set(ref(db, `users/${ua.uid}/perfil/mascota`), { m: mc, x: 1 }));
  await denied("una adopción no se reescribe", () => set(ref(db, `mascotas/a/${ua.uid}/${k1}`), { at: serverTimestamp(), e: "cat", p: 0 }));
  await denied("ni se borra (es gasto)", () => remove(ref(db, `mascotas/a/${ua.uid}/${k1}`)));
  await denied("un regalo a menos de 500, no", () => set(push(ref(db, `mascotas/r/${ua.uid}`)), { at: serverTimestamp(), p: 100 }));
  await allowed("A abre un regalo a 500", () => set(push(ref(db, `mascotas/r/${ua.uid}`)), { at: serverTimestamp(), p: 500 }));
  const m1 = `ma:${ua.uid}~${k1}`;
  await allowed("comida: 20 por ración", () => compra(ua.uid, { k: "comida", n: 5, p: 100 }));
  await denied("comida más barata, no", () => compra(ua.uid, { k: "comida", n: 5, p: 20 }));
  await denied("ni más de 50 raciones de una vez", () => compra(ua.uid, { k: "comida", n: 60, p: 1200 }));
  await allowed("poción para una mascota: 1000", () => compra(ua.uid, { k: "pocion", p: 1000, m: m1 }));
  await denied("poción sin decir para quién, no", () => compra(ua.uid, { k: "pocion", p: 1000 }));
  await denied("ni más barata", () => compra(ua.uid, { k: "pocion", p: 300, m: m1 }));
  await allowed("un fondo a su precio", () => compra(ua.uid, { k: "fondo-snow", p: 25 }));
  await denied("un fondo más barato, no", () => compra(ua.uid, { k: "fondo-snow", p: 1 }));
  await denied("ni uno que no existe", () => compra(ua.uid, { k: "fondo-espacio", p: 0 }));
  await allowed("despedirse es gratis", () => compra(ua.uid, { k: "adios", p: 0, m: m1 }));
  await denied("ni se cuela un campo", () => compra(ua.uid, { k: "comida", n: 1, p: 20, gratis: true }));
  await allowed("comida premium: 40 por ración", () => compra(ua.uid, { k: "comida-premium", n: 3, p: 120 }));
  await allowed("comida gourmet: 70 por ración", () => compra(ua.uid, { k: "comida-gourmet", n: 2, p: 140 }));
  await denied("premium al precio de la común, no", () => compra(ua.uid, { k: "comida-premium", n: 3, p: 60 }));
  await denied("ni una comida inventada", () => compra(ua.uid, { k: "comida-caviar", n: 1, p: 1 }));
  /* Las piezas de regalo: {at} junto con `pu` = la misma hora, y un respiro de 5 min entre dos. */
  const pieza = uid => { const k = push(ref(db, `mascotas/p/${uid}`)).key; return update(ref(db), { [`mascotas/p/${uid}/${k}`]: { at: serverTimestamp() }, [`mascotas/pu/${uid}`]: serverTimestamp() }); };
  await remove(ref(db, `mascotas/pu/${ua.uid}`)).catch(() => {});
  await denied("una pieza sola (sin pu), no", () => set(push(ref(db, `mascotas/p/${ua.uid}`)), { at: serverTimestamp() }));
  await allowed("A gana una pieza (con pu)", () => pieza(ua.uid));
  await denied("otra al tiro, no (respiro)", () => pieza(ua.uid));
  await denied("ni se borra el pu para saltarse el respiro", () => remove(ref(db, `mascotas/pu/${ua.uid}`)));
  await denied("ni se pone pu en el pasado", () => set(ref(db, `mascotas/pu/${ua.uid}`), 1700000000000));
  await denied("ni la pieza elige la hora", () => update(ref(db), { [`mascotas/p/${ua.uid}/-Npieza00001`]: { at: 1700000000000 }, [`mascotas/pu/${ua.uid}`]: serverTimestamp() }));
  await allowed("un regalo canjeado con piezas: p 0 y z 5", () => set(push(ref(db, `mascotas/r/${ua.uid}`)), { at: serverTimestamp(), p: 0, z: 5 }));
  await denied("un regalo gratis sin z, no", () => set(push(ref(db, `mascotas/r/${ua.uid}`)), { at: serverTimestamp(), p: 0 }));
  await denied("ni con otra cantidad de piezas", () => set(push(ref(db, `mascotas/r/${ua.uid}`)), { at: serverTimestamp(), p: 0, z: 1 }));
  const est = { v: 1, n: "Pío", e: "baby", g: 3.5, s: { hunger: 80, happiness: 70, energy: 60, hygiene: 90 }, ls: Date.now(), w: { hat: "start-hat-beanie" } };
  const ke = `${ua.uid}~${k1}`;
  await allowed("A guarda el estado de su mascota", () => set(ref(db, `mascotasEstado/${ua.uid}/${ke}`), est));
  await allowed("y lo actualiza", () => set(ref(db, `mascotasEstado/${ua.uid}/${ke}`), Object.assign({}, est, { e: "adult", g: 0 })));
  await denied("la etapa no retrocede", () => set(ref(db, `mascotasEstado/${ua.uid}/${ke}`), Object.assign({}, est, { e: "egg" })));
  await denied("ni los stats pasan de 100", () => set(ref(db, `mascotasEstado/${ua.uid}/${ke}`), Object.assign({}, est, { e: "adult", s: { hunger: 500, happiness: 70, energy: 60, hygiene: 90 } })));
  await denied("ni se cuela un campo", () => set(ref(db, `mascotasEstado/${ua.uid}/${ke}`), Object.assign({}, est, { e: "adult", monedas: 1 })));
  await denied("ni la hora va al futuro", () => set(ref(db, `mascotasEstado/${ua.uid}/${ke}`), Object.assign({}, est, { e: "adult", ls: Date.now() + 3600000 })));
  const ub = await loginAs(B);
  ok("B lee el estado de una mascota de A por su clave", (await get(ref(db, `mascotasEstado/${ua.uid}/${ke}/e`))).val() === "adult");
  await denied("pero no todas las de A", () => get(ref(db, `mascotasEstado/${ua.uid}`)));
  await denied("ni la colección entera", () => get(ref(db, "mascotasEstado")));
  await denied("B no escribe el estado de A", () => set(ref(db, `mascotasEstado/${ua.uid}/${ke}`), est));
  await denied("B no adopta a nombre de A", () => adopta(ua.uid, "chicken", 1000));
  await denied("ni gana piezas a nombre de A", () => update(ref(db), { [`mascotas/p/${ua.uid}/-Npieza00002`]: { at: serverTimestamp() }, [`mascotas/pu/${ua.uid}`]: serverTimestamp() }));
  ok("B lee las adopciones (la economía las necesita)", !!(await get(ref(db, `mascotas/a/${ua.uid}`))).val());
  const o = push(ref(db, "mercado/o"));
  await denied("una copia con prefijo y número de carta no vale", () => set(o, { u: ub.uid, c: `ob:${ub.uid}~-Nabcdefgh.3`, p: 10, at: serverTimestamp() }));
  await allowed("B pone a la venta un objeto (ob:)", () => set(o, { u: ub.uid, c: `ob:${ub.uid}~-Nabcdefgh`, p: 10, at: serverTimestamp() }));
  await allowed("y una mascota (ma:)", () => set(push(ref(db, "mercado/o")), { u: ub.uid, c: `ma:${ub.uid}~-Nabcdefgh`, p: 10, at: serverTimestamp() }));
  await allowed("un intercambio mezcla carta, objeto y mascota", () => set(push(ref(db, "mercado/t")), { de: ub.uid, para: ua.uid, dar: [`ob:${ub.uid}~-Nabcdefgh`, `${ub.uid}~-Nabcdefgh.1`], pedir: [m1], at: serverTimestamp() }));
  /* El Pueblo: la plaza (cada uno escribe la suya; se lee solo con la
     consulta de los frescos) y los cariños (uno al día por visita). */
  const enPlaza = { m: `ma:${ub.uid}~-Nabcdefgh`, x: 1.5, z: -2, at: serverTimestamp() };
  const plazaB = ref(db, `mascotasPlaza/${ub.uid}`);
  await allowed("B sale a pasear a la plaza", () => set(plazaB, enPlaza));
  await allowed("con un gesto, un baile y algo dicho", () => set(plazaB, Object.assign({}, enPlaza, { em: "baile", ea: Date.now(), b: "start-dance-salsa", t: "¡hola!", ta: Date.now() })));
  await denied("B no pasea por A", () => set(ref(db, `mascotasPlaza/${ua.uid}`), enPlaza));
  await denied("ni fuera de la plaza", () => set(plazaB, Object.assign({}, enPlaza, { x: 50 })));
  await denied("ni dice un testamento", () => set(plazaB, Object.assign({}, enPlaza, { t: "x".repeat(101), ta: Date.now() })));
  await denied("ni con un gesto con HTML", () => set(plazaB, Object.assign({}, enPlaza, { em: "<b>", ea: Date.now() })));
  await denied("ni con la hora inventada", () => set(plazaB, Object.assign({}, enPlaza, { at: 1 })));
  await denied("ni con campos de más", () => set(plazaB, Object.assign({}, enPlaza, { monedas: 1 })));
  await allowed("la plaza se lee con la consulta de los 40 más recientes", () => get(query(ref(db, "mascotasPlaza"), orderByChild("at"), limitToLast(40))));
  await denied("pero no entera", () => get(ref(db, "mascotasPlaza")));
  await denied("ni con un tope mayor", () => get(query(ref(db, "mascotasPlaza"), orderByChild("at"), limitToLast(41))));
  await denied("ni la de alguien por su clave", () => get(plazaB));
  await allowed("B se va de la plaza", () => remove(plazaB));
  const carino = ref(db, `mascotasCarinos/${ua.uid}/${ke}/${ub.uid}`);
  await allowed("B le hace cariño a la mascota de A", () => set(carino, { at: serverTimestamp() }));
  await denied("pero no dos veces el mismo día", () => set(carino, { at: serverTimestamp() }));
  await denied("ni lo borra", () => remove(carino));
  await denied("ni con la hora inventada", () => set(ref(db, `mascotasCarinos/${ua.uid}/${ke}/${ub.uid}`), { at: 1 }));
  await denied("ni firma por otro", () => set(ref(db, `mascotasCarinos/${ua.uid}/${ke}/zz${ub.uid}`), { at: serverTimestamp() }));
  await denied("ni a una mascota sin casa", () => set(ref(db, `mascotasCarinos/${ua.uid}/${ua.uid}~-Nnoexiste1/${ub.uid}`), { at: serverTimestamp() }));
  ok("B ve los cariños de esa mascota", !!(await get(ref(db, `mascotasCarinos/${ua.uid}/${ke}`))).val());
  await denied("pero no todos los de A", () => get(ref(db, `mascotasCarinos/${ua.uid}`)));
  await loginAs(A);
  await denied("A no se hace cariño a sí misma", () => set(ref(db, `mascotasCarinos/${ua.uid}/${ke}/${ua.uid}`), { at: serverTimestamp() }));
  ok("A lee todos sus cariños", !!(await get(ref(db, `mascotasCarinos/${ua.uid}`))).val());
}

console.log("— Monedas: partidas del club y podios —");
{
  const { registraJugadaClub, diaChile } = await import("./src/juegos/monedas.js");
  const { serverTimestamp } = await import("firebase/database");
  const ua = await loginAs(A), hoy = diaChile();
  const apunta = reg => set(ref(db, `clubJugadas/${ua.uid}/bbtan`), Object.assign({}, reg, { at: serverTimestamp() }));
  await remove(ref(db, `clubJugadas/${ua.uid}/bbtan`)).catch(() => {});
  await denied("no se empieza con muchas partidas", () => apunta({ dia: hoy, hoy: 1, total: 50 }));
  await denied("ni en un juego que no es del club", () => set(ref(db, `clubJugadas/${ua.uid}/uno`), { dia: hoy, hoy: 1, total: 1, at: serverTimestamp() }));
  let reg = registraJugadaClub(null, hoy, "bbtan");
  await allowed("A apunta su primera partida del club", () => apunta(reg));
  await denied("no se salta de a dos", () => apunta({ dia: hoy, hoy: reg.hoy + 2, total: reg.total + 2 }));
  for (let i = 0; i < 9; i++) { reg = registraJugadaClub(reg, hoy, "bbtan"); await set(ref(db, `clubJugadas/${ua.uid}/bbtan`), Object.assign({}, reg, { at: serverTimestamp() })); }
  ok("diez partidas hoy", reg.hoy === 10);
  await denied("la undécima de hoy ya no paga", () => apunta({ dia: hoy, hoy: 11, total: reg.total + 1 }));
  await denied("ni mañana", () => apunta({ dia: hoy + 1, hoy: 1, total: reg.total + 1 }));
  {
    const minas = r => set(ref(db, `clubJugadas/${ua.uid}/minas`), Object.assign({}, r, { at: serverTimestamp() }));
    await remove(ref(db, `clubJugadas/${ua.uid}/minas`)).catch(() => {});
    let m = registraJugadaClub(null, hoy, "minas");
    await minas(m);
    for (let i = 0; i < 14; i++) { m = registraJugadaClub(m, hoy, "minas"); await minas(m); }
    ok("en Mina Club pagan quince al día", m.hoy === 15);
    await denied("la decimosexta ya no", () => minas({ dia: hoy, hoy: 16, total: m.total + 1 }));
  }
  // antitrampas: una fila del club necesita su prueba (docs/antitrampas.md)
  const prueba = (c, k, x) => set(ref(db, `soloPruebas/${c}/${ua.uid}/${k}`), Object.assign({ v: 1, d: "{}", at: serverTimestamp() }, x));
  await denied("una fila sin prueba no entra", () => set(ref(db, `soloRanks/club-bbtan-rondas/${ua.uid}`), { nombre: "A", puntos: 5, tiempo: 1000, partida: "sinPrueba1" }));
  await denied("la prueba no inventa la hora", () => prueba("club-bbtan-rondas", "partidaA1", { at: Date.now() - 9000 }));
  await denied("ni pasa del tamaño", () => prueba("club-bbtan-rondas", "partidaA1", { d: "x".repeat(200001) }));
  await allowed("la de «Sin fin» de FILO puede ser más larga", () => prueba("club-filo-sinfin", "partidaS1", { d: "x".repeat(1600000) }));
  await denied("pero también tiene tope", () => prueba("club-filo-sinfin", "partidaS2", { d: "x".repeat(1600001) }));
  await denied("y es solo para ella", () => prueba("club-filo-techos1", "partidaS3", { d: "x".repeat(200001) }));
  await denied("ni es de una categoría inventada", () => prueba("club-inventada-x", "partidaA1", {}));
  await allowed("A guarda la prueba de su partida", () => prueba("club-bbtan-rondas", "partidaA1", {}));
  await denied("y no la reescribe", () => prueba("club-bbtan-rondas", "partidaA1", { d: "[]" }));
  await allowed("A sospechosa se apunta a sí misma", () => set(push(ref(db, `sospechas/${ua.uid}`)), { c: "club-bbtan-rondas", m: "prueba", at: serverTimestamp() }));
  await denied("pero no lee la lista de sospechas", () => get(ref(db, "sospechas")));
  await denied("ni se veta ni se desveta sola", () => set(ref(db, `vetados/${ua.uid}`), { at: serverTimestamp() }));
  // rachas diarias del club: solo suben de a uno por día, y la tabla no pasa de ellas
  const racha = (c, x) => set(ref(db, `rachasClub/${ua.uid}/${c}`), Object.assign({ at: serverTimestamp() }, x));
  await denied("una racha no arranca en 5", () => racha("club-sopa-racha", { dia: hoy, n: 5 }));
  await denied("ni se apunta mañana", () => racha("club-sopa-racha", { dia: hoy + 1, n: 1 }));
  await denied("ni en una categoría que no es racha", () => racha("club-sopa-facil-8", { dia: hoy, n: 1 }));
  await allowed("A empieza su racha de la sopa", () => racha("club-sopa-racha", { dia: hoy, n: 1 }));
  await denied("y no la sube dos veces el mismo día", () => racha("club-sopa-racha", { dia: hoy, n: 2 }));
  await prueba("club-sopa-racha", "rachaA1", {});
  const filaRacha = (c, puntos, partida) => set(ref(db, `soloRanks/${c}/${ua.uid}`), { nombre: "A", puntos, tiempo: 1000, partida });
  await denied("la tabla no pasa de la racha contada", () => filaRacha("club-sopa-racha", 3, "rachaA1"));
  await allowed("pero sí la iguala", () => filaRacha("club-sopa-racha", 1, "rachaA1"));
  await prueba("club-sudoku-racha", "rachaA2", {});
  await denied("sin racha contada no hay fila de racha", () => filaRacha("club-sudoku-racha", 1, "rachaA2"));
  // podios: solo justo después del récord que nombra
  await set(ref(db, `soloRanks/club-bbtan-rondas/${ua.uid}`), { nombre: "A", puntos: 7, tiempo: 1000, partida: "partidaA1" }).catch(() => {});
  const fila = (await get(ref(db, `soloRanks/club-bbtan-rondas/${ua.uid}`))).val() || {};
  const cobra = (k, x) => set(ref(db, `podios/${ua.uid}/${k}`), Object.assign({ at: serverTimestamp() }, x));
  await denied("no se cobra un podio de un récord que no existe", () => cobra("otraPartida", { c: "club-bbtan-rondas", p: 1, q: "usuarioOtro1" }));
  await denied("ni a uno mismo", () => cobra(fila.partida, { c: "club-bbtan-rondas", p: 1, q: ua.uid }));
  await denied("ni un puesto 4", () => cobra(fila.partida, { c: "club-bbtan-rondas", p: 4, q: "usuarioOtro1" }));
  await allowed("A cobra el podio de su récord", () => cobra(fila.partida, { c: "club-bbtan-rondas", p: 1, q: "usuarioOtro1" }));
  await denied("y no lo cobra dos veces", () => cobra(fila.partida, { c: "club-bbtan-rondas", p: 1, q: "usuarioOtro2" }));
  // la misión del Balneario (Yemas 2): una vez por día, y solo de una partida que terminó así
  const mar = async (k, extra, fin) => {
    await set(ref(db, `partidas/${k}`), Object.assign({ juego: "yemas2", estado: "jugando", anfitrion: ua.uid, nombre: "A", semilla: 1, cupo: 4, mapa: "balneario", at: Date.now() - 3600000, jugadores: { [ua.uid]: { nombre: "A", orden: 0 } } }, extra));
    if (fin) await set(ref(db, `partidas/${k}/fin`), fin);
  };
  const bien = { ganador: "eq:granja", motivo: "marea", at: Date.now() }, z = Date.now().toString(36);
  const marea = (n, dia, p) => set(ref(db, `mareas/${ua.uid}`), { n, dia, p, at: serverTimestamp() });
  await mar("mareaSinFin" + z, {}, null); await mar("mareaMal" + z, {}, { ganador: "", motivo: "cocinados", at: 1 }); await mar("mareaNidal" + z, { mapa: "nidal" }, bien);
  await mar("mareaCorta" + z, { at: serverTimestamp() }, bien); await mar("mareaA" + z, {}, bien); await mar("mareaB" + z, {}, bien);
  for (const [t, k] of [["sin terminar", "mareaSinFin"], ["perdida", "mareaMal"], ["de otro mapa", "mareaNidal"], ["de un minuto", "mareaCorta"], ["que no existe", "mareaNada"]])
    await denied(`la marea no se cobra con una partida ${t}`, () => marea(1, hoy, k + z));
  await denied("ni dos de una vez", () => marea(2, hoy, "mareaA" + z));
  await denied("ni con fecha de mañana", () => marea(1, hoy + 1, "mareaA" + z));
  await allowed("A cobra la misión del Balneario", () => marea(1, hoy, "mareaA" + z));
  await denied("y no otra vez el mismo día", () => marea(2, hoy, "mareaB" + z));
  await denied("ni borra el registro para volver a cobrar 10.000", () => remove(ref(db, `mareas/${ua.uid}`)));
  // una sola prueba por récord (PRO DEFENDER): el dueño borra la que ya no nombra su fila, nunca la vigente
  await prueba("club-bbtan-rondas", "partidaA0", {}).catch(() => {});
  await denied("A no borra la prueba de su récord vigente", () => remove(ref(db, `soloPruebas/club-bbtan-rondas/${ua.uid}/${fila.partida}`)));
  await loginAs(B);
  await denied("B no cobra la marea a nombre de A", () => set(ref(db, `mareas/${ua.uid}`), { n: 2, dia: hoy, p: "mareaB" + z, at: serverTimestamp() }));
  await denied("B no cobra a nombre de A", () => set(ref(db, `podios/${ua.uid}/x123456`), { c: "club-bbtan-rondas", p: 1, q: "usuarioOtro1", at: serverTimestamp() }));
  await denied("B no borra las pruebas de A", () => remove(ref(db, `soloPruebas/club-bbtan-rondas/${ua.uid}/partidaA0`)));
  await loginAs(A);
  await allowed("A borra su prueba que ya no respalda la fila", () => remove(ref(db, `soloPruebas/club-bbtan-rondas/${ua.uid}/partidaA0`)));
  // FILO: puntos siempre 1 y gana el menor tiempo
  const F1 = "club-filo-techos1", filaFilo = (c, puntos, tiempo, partida) => set(ref(db, `soloRanks/${c}/${ua.uid}`), { nombre: "A", puntos, tiempo, partida });
  for (const k of ["filoA1", "filoA2", "filoA3"]) await prueba(F1, k, {});
  await denied("FILO: los puntos no pueden ser 2", () => filaFilo(F1, 2, 60000, "filoA1"));
  await denied("ni entra una carrera sin prueba", () => filaFilo(F1, 1, 60000, "filoSin1"));
  await allowed("A guarda su tiempo", () => filaFilo(F1, 1, 60000, "filoA1"));
  await denied("no lo cambia por uno peor", () => filaFilo(F1, 1, 61000, "filoA2"));
  await allowed("y sí por uno mejor", () => filaFilo(F1, 1, 52825, "filoA3"));
  await denied("un nivel inventado no tiene tabla", () => prueba("club-filo-techos9", "filoA1", {}));
  // «Sin fin»: compiten los metros
  const F2 = "club-filo-sinfin"; for (const k of ["filoS1", "filoS2", "filoS3"]) await prueba(F2, k, {});
  await denied("FILO sin fin: nadie corre cien kilómetros", () => filaFilo(F2, 100000, 60000, "filoS1"));
  await allowed("A guarda sus metros", () => filaFilo(F2, 812, 90000, "filoS1"));
  await denied("no los cambia por menos", () => filaFilo(F2, 700, 60000, "filoS2"));
  await allowed("y sí por más", () => filaFilo(F2, 1300, 140000, "filoS3"));
  // la Batalla ELO de Tetris: la fila se reescribe en cada partida, suba o baje, pero de a poco
  const E = "club-tetris-elo";
  const filaElo = (puntos, tiempo, partida) => set(ref(db, `soloRanks/${E}/${ua.uid}`), { nombre: "A", puntos, tiempo, partida });
  for (const k of ["eloA1", "eloA2", "eloA3", "eloA4", "eloA5"]) await prueba(E, k, {});
  await denied("el ELO no arranca en 1500", () => filaElo(1500, 1, "eloA1"));
  await allowed("A guarda su primer ELO", () => filaElo(1040, 1, "eloA1"));
  await allowed("y lo baja en la partida siguiente", () => filaElo(995, 2, "eloA2"));
  await denied("pero no reescribe la misma partida", () => filaElo(990, 2, "eloA3"));
  await denied("ni vuelve a una partida anterior", () => filaElo(1000, 1, "eloA3"));
  await denied("ni salta más de 100 por partida", () => filaElo(1200, 3, "eloA3"));
  await denied("ni repite la prueba de la fila", () => filaElo(1000, 3, "eloA2"));
  await allowed("dos partidas de una vez, hasta 200", () => filaElo(1150, 4, "eloA3"));
  await denied("ni sale de 100–4000", () => filaElo(50, 5, "eloA4"));
  await denied("el ELO no cobra podios", () => cobra("eloA3", { c: E, p: 1, q: "usuarioOtro1" }));
  await allowed("A borra la prueba de su ELO anterior", () => remove(ref(db, `soloPruebas/${E}/${ua.uid}/eloA2`)));
  await denied("pero no la de la fila de ahora", () => remove(ref(db, `soloPruebas/${E}/${ua.uid}/eloA3`)));
}

console.log("— PRODROP: re-roll —");
{
  const { serverTimestamp } = await import("firebase/database");
  const ua = await loginAs(A);
  const diez = Array.from({ length: 10 }, (_, i) => `${ua.uid}~-Nk00000000${i}.${i % 5}`);
  const r = push(ref(db, `cartas/r/${ua.uid}`));
  await denied("nueve no son un re-roll", () => set(r, { at: serverTimestamp(), c: diez.slice(0, 9) }));
  await denied("la hora no se inventa", () => set(r, { at: Date.now() - 5000, c: diez }));
  await denied("ni una copia mal escrita", () => set(r, { at: serverTimestamp(), c: [...diez.slice(0, 9), "<script>"] }));
  await allowed("A hace un re-roll con diez copias", () => set(r, { at: serverTimestamp(), c: diez }));
  await denied("y no lo reescribe", () => set(ref(db, `cartas/r/${ua.uid}/${r.key}/c/0`), diez[1]));
  await allowed("A gradúa la carta que salió", () => set(ref(db, `cartas/g/${ua.uid}/${r.key}/0`), { at: serverTimestamp(), p: 100 }));
  await denied("cuatro tampoco", () => set(push(ref(db, `cartas/r/${ua.uid}`)), { at: serverTimestamp(), c: diez.slice(0, 4) }));
  await denied("ni seis", () => set(push(ref(db, `cartas/r/${ua.uid}`)), { at: serverTimestamp(), c: diez.slice(0, 6) }));
  await allowed("cinco sí (las legendarias de fútbol)", () => set(push(ref(db, `cartas/r/${ua.uid}`)), { at: serverTimestamp(), c: diez.slice(0, 5) }));
  await allowed("y varios re-rolls de una vez", () => update(ref(db), { [`cartas/r/${ua.uid}/${push(ref(db, `cartas/r/${ua.uid}`)).key}`]: { at: serverTimestamp(), c: diez.slice(0, 5) }, [`cartas/r/${ua.uid}/${push(ref(db, `cartas/r/${ua.uid}`)).key}`]: { at: serverTimestamp(), c: diez } }));
  await denied("pero un re-roll tiene una sola carta", () => set(ref(db, `cartas/g/${ua.uid}/${r.key}/1`), { at: serverTimestamp(), p: 100 }));
  const ub = await loginAs(B);
  await denied("B no escribe re-rolls de A", () => set(push(ref(db, `cartas/r/${ua.uid}`)), { at: serverTimestamp(), c: diez }));
  await allowed("B gradúa la carta de A si la tiene (o = A)", () => set(ref(db, `cartas/g/${ub.uid}/${r.key}/0`), { at: serverTimestamp(), p: 100, o: ua.uid }));
  await loginAs(A);
}

console.log("— Salas dormidas: se cierran solas a las seis horas —");
{
  const { serverTimestamp } = await import("firebase/database");
  const ua = await loginAs(A);
  const SEIS = 6 * 3600e3;
  const sala = async (at, extra) => {
    const r = push(ref(db, "partidas"));
    await set(r, Object.assign({ juego: "reversi", estado: "esperando", anfitrion: ua.uid, at, cupo: 2,
      jugadores: { [ua.uid]: { nombre: "Ana", orden: 0 } } }, extra || {}));
    return r.key;
  };
  const vieja = await sala(Date.now() - SEIS - 60e3), nueva = await sala(Date.now() - 60e3), tocada = await sala(Date.now() - SEIS - 60e3);
  await allowed("un jugador apunta el toque de su sala", () => set(ref(db, `partidas/${tocada}/toque`), serverTimestamp()));
  await denied("el toque no se inventa", () => set(ref(db, `partidas/${tocada}/toque`), Date.now() + SEIS));
  await loginAs(B);
  const cierra = (k, x) => set(ref(db, `partidas/${k}/fin`), Object.assign({ ganador: "", motivo: "inactiva", at: Date.now() }, x || {}));
  await denied("B no apunta el toque de una sala ajena", () => set(ref(db, `partidas/${nueva}/toque`), serverTimestamp()));
  await denied("B no cierra una sala reciente", () => cierra(nueva));
  await denied("ni una vieja con jugadas recientes", () => cierra(tocada));
  await denied("ni dándole la victoria a alguien", () => cierra(vieja, { ganador: ua.uid }));
  await denied("ni con otro motivo", () => cierra(vieja, { motivo: "abandono" }));
  await denied("no pone el estado en fin antes de cerrarla", () => set(ref(db, `partidas/${vieja}/estado`), "fin"));
  await allowed("B cierra la sala dormida seis horas", () => cierra(vieja));
  await allowed("y la saca del vestíbulo", () => set(ref(db, `partidas/${vieja}/estado`), "fin"));
  await denied("pero no la reabre", () => set(ref(db, `partidas/${vieja}/estado`), "esperando"));
  await denied("ni toca su cierre", () => cierra(vieja, { motivo: "inactiva", at: 1 }));
  await loginAs(A);
}

console.log("— Yemas: la malla del directo (vivo/<pid>/rtc) —");
{
  const { update } = await import("firebase/database");
  const ua = await loginAs(A);
  const r = push(ref(db, "partidas"));
  await set(r, { juego: "yemas", estado: "esperando", anfitrion: ua.uid, at: Date.now(), cupo: 2,
    jugadores: { [ua.uid]: { nombre: "Ana", orden: 0 } } });
  const k = r.key;
  await denied("el jugador ya no escribe su huevo en la base (el respaldo viejo)", () => set(ref(db, `vivo/${k}/y/${ua.uid}`), { x: 1, q: 1 }));
  await denied("ni de un golpe, escribiendo todo el nodo", () => set(ref(db, `vivo/${k}/y`), { [ua.uid]: { x: 1 } }));
  await denied("ni por un update al padre", () => update(ref(db, `vivo/${k}`), { [`y/${ua.uid}`]: { x: 1 } }));
  await allowed("el jugador se presenta en la malla", () => set(ref(db, `vivo/${k}/rtc/en/${ua.uid}`), "s1"));
  const ub = await loginAs(B);
  await allowed("un mirón se presenta en la malla", () => set(ref(db, `vivo/${k}/rtc/en/${ub.uid}`), "s2"));
  await allowed("el mirón le manda señal al jugador", () => set(push(ref(db, `vivo/${k}/rtc/b/${ua.uid}`)), { de: ub.uid, t: "ice", s: "s2" }));
  await denied("el mirón no firma por otro", () => set(push(ref(db, `vivo/${k}/rtc/b/${ua.uid}`)), { de: ua.uid, t: "ice" }));
  await denied("el mirón no presenta a otro", () => set(ref(db, `vivo/${k}/rtc/en/${ua.uid}`), "x"));
  await denied("el mirón no escribe huevos", () => set(ref(db, `vivo/${k}/y/${ub.uid}`), { x: 1 }));
  await denied("ni borra los de la sala", () => remove(ref(db, `vivo/${k}/y`)));
  await allowed("el mirón lee vivo (vacío: no hay respaldo que descargar)", () => get(ref(db, `vivo/${k}/y/${ua.uid}`)));
  /* Nada de bajar colecciones enteras (consumo.js): solo la consulta del
     vestíbulo, y cada sala, chat o pizarra por su pid. */
  await allowed("el vestíbulo consulta las salas que esperan", () => get(query(ref(db, "partidas"), orderByChild("estado"), equalTo("esperando"))));
  await denied("pero no baja todas las partidas", () => get(ref(db, "partidas")));
  await denied("ni otra consulta sobre partidas", () => get(query(ref(db, "partidas"), orderByChild("estado"), equalTo("jugando"))));
  await allowed("una sala sí, por su pid", () => get(ref(db, `partidas/${k}`)));
  await denied("ni vivo entero", () => get(ref(db, "vivo")));
  await denied("ni todo el chat", () => get(ref(db, "chat")));
  await denied("ni todas las pruebas del club", () => get(ref(db, "soloPruebas")));
  await allowed("y se va de la malla", () => remove(ref(db, `vivo/${k}/rtc/en/${ub.uid}`)));
  await loginAs(A);
  await allowed("el jugador lee y borra su buzón", () => remove(ref(db, `vivo/${k}/rtc/b/${ua.uid}`)));
  await set(ref(db, `partidas/${k}/fin`), { ganador: ua.uid, motivo: "bajas", at: Date.now() });
  await denied("con fin no se escribe el huevo", () => set(ref(db, `vivo/${k}/y/${ua.uid}`), { x: 2 }));
  await allowed("con fin se borran los huevos", () => remove(ref(db, `vivo/${k}/y`)));
  await allowed("y la malla", () => remove(ref(db, `vivo/${k}/rtc`)));
}

console.log("— Salón: chat general y repeticiones del día —");
{
  const fj = await import("./src/fb-juegos.js");
  const { entradaRep } = await import("./src/juegos/rieles-datos.js");
  const { diaChile } = await import("./src/juegos/monedas.js");
  const { serverTimestamp, update } = await import("firebase/database");
  const ua = await loginAs(A);
  await allowed("A escribe en el chat general", () => fj.mandaChatGeneral({ uid: ua.uid, nombre: "Ana" }, "hola salón", 200));
  await denied("A no escribe otro antes de 20 s", () => fj.mandaChatGeneral({ uid: ua.uid, nombre: "Ana" }, "otra vez", 200));
  await denied("ni un mensaje sin su «último» (saltándose la espera)", () => set(ref(db, "chatGeneral/abcdefghij"), { uid: ua.uid, n: "Ana", t: "x", at: serverTimestamp() }));
  await denied("ni firmado por otro", () => update(ref(db), { "chatGeneral/abcdefghik": { uid: "otro", n: "X", t: "x", at: serverTimestamp() }, [`chatGeneralUlt/${ua.uid}`]: { at: serverTimestamp(), k: "abcdefghik" } }));
  await allowed("A lee el chat general", () => get(ref(db, "chatGeneral")));
  await allowed("A lee su último mensaje", () => fj.leerUltimoChatGeneral(ua.uid));
  const ub = await loginAs(B);
  await denied("B no lee el «último» de A", () => get(ref(db, `chatGeneralUlt/${ua.uid}`)));
  await allowed("B escribe (su espera es suya)", () => fj.mandaChatGeneral({ uid: ub.uid, nombre: "Beto" }, "hola Ana", 200));
  await denied("un mensaje de más de 200 caracteres", async () => { await new Promise(r => setTimeout(r, 20500)); await fj.mandaChatGeneral({ uid: ub.uid, nombre: "Beto" }, "x".repeat(201), 300); });
  await allowed("a los 20 s B vuelve a escribir", () => fj.mandaChatGeneral({ uid: ub.uid, nombre: "Beto" }, "ya pasaron 20 s", 200));
  const unoDeA = Object.entries((await get(ref(db, "chatGeneral"))).val() || {}).find(([, m]) => m.uid === ua.uid)[0];
  await denied("B no borra un mensaje reciente de A", () => remove(ref(db, `chatGeneral/${unoDeA}`)));
  await allowed("barrer lo de hace más de un día no borra nada reciente", () => fj.barreChatGeneral(Date.now() - 86400000 - 60000, 10));

  // Los super chats: el mensaje y su cobro en una actualización, con el mismo precio.
  await loginAs(A);
  await new Promise(r => setTimeout(r, 20500));
  await allowed("A manda un super chat de 100", () => fj.mandaChatGeneral({ uid: ua.uid, nombre: "Ana" }, "¡hola a todos!", 200, 100));
  await allowed("cualquiera con sesión lee los cobros (la economía los suma)", () => get(ref(db, "superChat")));
  await allowed("y pide los super vivos por `sa`", () => get(query(ref(db, "chatGeneral"), orderByChild("sa"), startAt(Date.now() - 7200000))));
  const supA = Object.keys((await get(ref(db, `superChat/${ua.uid}`))).val() || {})[0];
  await denied("un cobro no se reescribe", () => set(ref(db, `superChat/${ua.uid}/${supA}`), { at: serverTimestamp(), p: 300 }));
  await denied("ni se borra", () => remove(ref(db, `superChat/${ua.uid}/${supA}`)));
  await new Promise(r => setTimeout(r, 20500));
  await denied("no un super sin su cobro", () => update(ref(db), { "chatGeneral/supSinCobro1": { uid: ua.uid, n: "Ana", t: "x", at: serverTimestamp(), s: 300, sa: serverTimestamp() }, [`chatGeneralUlt/${ua.uid}`]: { at: serverTimestamp(), k: "supSinCobro1" } }));
  await denied("ni con el cobro de otro precio", () => update(ref(db), { "chatGeneral/supOtroPrec1": { uid: ua.uid, n: "Ana", t: "x", at: serverTimestamp(), s: 300, sa: serverTimestamp() }, [`chatGeneralUlt/${ua.uid}`]: { at: serverTimestamp(), k: "supOtroPrec1" }, [`superChat/${ua.uid}/supOtroPrec1`]: { at: serverTimestamp(), p: 100 } }));
  await denied("ni de un precio que no es un nivel", () => fj.mandaChatGeneral({ uid: ua.uid, nombre: "Ana" }, "barato", 200, 50));
  await denied("ni un cobro suelto, sin mensaje", () => set(ref(db, `superChat/${ua.uid}/cobroSuelto1`), { at: serverTimestamp(), p: 100 }));
  await denied("ni a nombre de otro", () => set(ref(db, `superChat/${ub.uid}/cobroAjeno1`), { at: serverTimestamp(), p: 100 }));
  await allowed("A manda uno de 300", () => fj.mandaChatGeneral({ uid: ua.uid, nombre: "Ana" }, "¡estelar!", 200, 300));
  await loginAs(B);

  const hoy = diaChile(Date.now());
  const dato = { puntos: 1, tiempo: 42000 };
  const e = entradaRep("club-minas-medium", hoy, dato, 1, '{"v":1}', "Beto");
  await allowed("B guarda su mejor partida del día", () => fj.guardarRepeticion("club-minas-medium", ub.uid, e));
  await denied("no una peor del mismo día", () => fj.guardarRepeticion("club-minas-medium", ub.uid, entradaRep("club-minas-medium", hoy, { puntos: 1, tiempo: 50000 }, 1, '{"v":1}', "Beto")));
  await allowed("sí una mejor", () => fj.guardarRepeticion("club-minas-medium", ub.uid, entradaRep("club-minas-medium", hoy, { puntos: 1, tiempo: 30000 }, 1, '{"v":1}', "Beto")));
  await denied("no con la clave de orden inventada", () => fj.guardarRepeticion("club-minas-medium", ub.uid, Object.assign({}, entradaRep("club-minas-medium", hoy, { puntos: 1, tiempo: 20000 }, 1, '{"v":1}', "Beto"), { o: hoy * 1e10 + 999999999 })));
  await denied("no de mañana", () => fj.guardarRepeticion("club-minas-medium", ub.uid, entradaRep("club-minas-medium", hoy + 2, dato, 1, '{"v":1}', "Beto")));
  await denied("no de otra categoría", () => fj.guardarRepeticion("club-minas-hard", ub.uid, Object.assign({}, e)));
  await denied("no a nombre de otro", () => fj.guardarRepeticion("club-minas-medium", ua.uid, e));
  const sinC = Object.assign({}, entradaRep("club-minas-medium", hoy, { puntos: 1, tiempo: 25000 }, 1, '{"v":1}', "Beto"));
  delete sinC.c;
  await allowed("una sin categoría (la de una pestaña vieja) todavía vale", () => fj.guardarRepeticion("club-minas-medium", ub.uid, sinC));
  await allowed("una de Tetris por puntos", () => fj.guardarRepeticion("club-tetris-maraton", ub.uid, entradaRep("club-tetris-maraton", hoy, { puntos: 12345, tiempo: 99000 }, 1, '{"v":1}', "Beto")));
  await loginAs(A);
  await allowed("A lee las mejores del día", () => new Promise((res, rej) => { const off = fj.watchRepeticiones("club-minas-medium", (f, err) => { off(); err ? rej(err) : res(f); }); }));
}

console.log("— El Lienzo: cinco píxeles por minuto —");
{
  const { serverTimestamp } = await import("firebase/database");
  const { escritura } = await import("./src/juegos/lienzo/datos.js");
  const comoDueno = (ruta, v) => fetch(`http://127.0.0.1:9000/${ruta}.json?ns=mi-pagina-pro-default-rtdb`,
    { method: v === null ? "DELETE" : "PUT", headers: { Authorization: "Bearer owner" }, body: v === null ? undefined : JSON.stringify(v) });
  const ua = await loginAs(A);
  await comoDueno(`lienzoCupo/${ua.uid}`, null);
  const hk = () => push(ref(db, "lienzoHistoria")).key;
  const esc = (u, x, y, c, s) => escritura(u, x, y, c, s, serverTimestamp(), hk());
  const pinta = (x, y, c, s) => update(ref(db), esc(ua.uid, x, y, c, s));
  for (let s = 0; s < 5; s++) await allowed(`A pinta su píxel ${s + 1} de 5`, () => pinta(10 + s, 20, 5, s));
  await denied("el sexto antes de un minuto, no", () => pinta(15, 20, 5, 0));
  await denied("ni con una tiza que no existe", () => pinta(15, 20, 5, 5));
  await denied("ni sin gastar tiza", () => update(ref(db), { "lienzo/15_20": { c: 5, t: serverTimestamp() } }));
  await denied("ni dos píxeles con la misma tiza", () => update(ref(db), Object.assign(esc(ua.uid, 30, 30, 1, 0), { "lienzo/31_30": { c: 1, t: serverTimestamp() } })));
  /* Que pase el minuto: la tiza vieja se echa atrás a mano. */
  await comoDueno(`lienzoCupo/${ua.uid}/0`, { k: "10_20", t: Date.now() - 61000 });
  await allowed("pasado un minuto, la tiza vuelve", () => pinta(15, 20, 3, 0));
  await comoDueno(`lienzoCupo/${ua.uid}/1`, { k: "11_20", t: Date.now() - 61000 });
  await denied("fuera del lienzo, no", () => pinta(500, 0, 3, 1));
  await denied("ni con un color que no está", () => pinta(1, 1, 48, 1));
  await comoDueno(`lienzoCupo/${ua.uid}/2`, { k: "12_20", t: Date.now() - 61000 });
  await allowed("con uno de los colores nuevos (el 47)", () => pinta(16, 20, 47, 2));
  await denied("ni con medio color", () => pinta(1, 1, 2.5, 1));
  await denied("ni con la hora inventada", () => update(ref(db), { "lienzo/1_1": { c: 2, t: 1 }, [`lienzoQuien/1_1`]: { u: ua.uid, h: "-Nfalsa0001" }, "lienzoHistoria/-Nfalsa0001": { k: "1_1", c: 2, t: 1, u: ua.uid }, [`lienzoCupo/${ua.uid}/1`]: { k: "1_1", t: serverTimestamp() } }));
  await denied("ni firmado por otro", () => { const e = esc(ua.uid, 1, 1, 2, 1); e["lienzoQuien/1_1"].u = "otro"; return update(ref(db), e); });
  await denied("ni se borra un píxel", () => remove(ref(db, "lienzo/10_20")));
  /* El historial: cada píxel deja su línea, que no se reescribe ni se borra. */
  await comoDueno(`lienzoCupo/${ua.uid}/2`, { k: "12_20", t: Date.now() - 61000 });
  await denied("sin su línea en el historial no se pinta", () => { const e = esc(ua.uid, 50, 50, 4, 2); for (const r of Object.keys(e)) if (r.startsWith("lienzoHistoria/")) delete e[r]; return update(ref(db), e); });
  await denied("ni con la línea de otro color", () => { const e = esc(ua.uid, 50, 50, 4, 2); for (const r of Object.keys(e)) if (r.startsWith("lienzoHistoria/")) e[r].c = 5; return update(ref(db), e); });
  await denied("ni una línea suelta sin píxel", () => set(ref(db, `lienzoHistoria/${hk()}`), { k: "50_50", c: 4, t: serverTimestamp(), u: ua.uid }));
  const hist = await get(query(ref(db, "lienzoHistoria"), orderByChild("t")));
  ok("el historial guarda cada píxel pintado", hist.size >= 6);
  const una = Object.keys(hist.val())[0];
  await denied("una línea no se reescribe", () => set(ref(db, `lienzoHistoria/${una}/c`), 1));
  await denied("ni se borra", () => remove(ref(db, `lienzoHistoria/${una}`)));
  await allowed("A lee lo pintado desde una hora", () => get(query(ref(db, "lienzo"), orderByChild("t"), startAt(Date.now() - 60000))));
  await allowed("y sus tizas", () => get(ref(db, `lienzoCupo/${ua.uid}`)));
  const ub = await loginAs(B);
  ok("B ve quién pintó un píxel", (await get(ref(db, "lienzoQuien/12_20/u"))).val() === ua.uid);
  await denied("pero no las tizas de A", () => get(ref(db, `lienzoCupo/${ua.uid}`)));
  await denied("ni gasta las tizas de A", () => update(ref(db), esc(ua.uid, 40, 40, 1, 2)));
  await denied("ni firma como suyo un píxel de A sin pintarlo", () => set(ref(db, "lienzoQuien/12_20"), { u: ub.uid, h: "-Nfalsa0002" }));
  await comoDueno(`lienzoCupo/${ub.uid}`, null);
  await allowed("B pinta encima de A", () => update(ref(db), esc(ub.uid, 12, 20, 9, 0)));
  ok("y queda como suyo", (await get(ref(db, "lienzoQuien/12_20/u"))).val() === ub.uid);
  await comoDueno(`vetados/${ub.uid}`, { at: Date.now() });
  await denied("un vetado no pinta", () => update(ref(db), esc(ub.uid, 13, 20, 9, 1)));
  await comoDueno(`vetados/${ub.uid}`, null);
  await comoDueno(`admins/${ub.uid}`, true);
  await allowed("un admin borra un dibujo sin tizas (lo pinta de blanco)", () => update(ref(db), esc(ub.uid, 11, 20, 0, null)));
  await comoDueno(`admins/${ub.uid}`, null);
  await signOut(auth);
  await denied("sin sesión no se lee el lienzo", () => get(ref(db, "lienzo/10_20")));
}

console.log("— Administración: revisiones, auditoría, ajustes y suspensiones —");
{
  const { serverTimestamp } = await import("firebase/database");
  const ua = await loginAs(A), ub = await loginAs(B);
  /* Un administrador se pone a mano, como en la consola: con el token de
     dueño del emulador, que se salta las reglas. */
  const comoDueno = (ruta, v) => fetch(`http://127.0.0.1:9000/${ruta}.json?ns=mi-pagina-pro-default-rtdb`,
    { method: v === null ? "DELETE" : "PUT", headers: { Authorization: "Bearer owner" }, body: v === null ? undefined : JSON.stringify(v) });
  await comoDueno(`admins/${ua.uid}`, true);
  // B juega y sube al podio: deja su revisión
  await set(ref(db, `soloPruebas/club-bbtan-rondas/${ub.uid}/partidaB9`), { v: 1, d: "{}", at: serverTimestamp() }).catch(() => {});
  await remove(ref(db, `soloRanks/club-bbtan-rondas/${ub.uid}`)).catch(() => {});
  await allowed("B guarda su récord", () => set(ref(db, `soloRanks/club-bbtan-rondas/${ub.uid}`), { nombre: "B", puntos: 900, tiempo: 1000, partida: "partidaB9" }));
  // Yemas 2: una tabla de rondas por mapa, y ninguna para un mapa que no existe.
  for (const m of ["nidal", "balneario"]) await allowed(`B guarda su ronda de Yemas 2 en ${m}`, () => set(ref(db, `soloRanks/yemas-zombis-${m}/${ub.uid}`), { nombre: "B", puntos: 12, tiempo: 1000, partida: "partidaY2" }));
  await denied("Yemas 2: una tabla de un mapa inventado no existe", () => set(ref(db, `soloRanks/yemas-zombis-lago/${ub.uid}`), { nombre: "B", puntos: 12, tiempo: 1000, partida: "partidaY2" }));
  const rev = (u, x) => set(ref(db, `revisiones/club-bbtan-rondas/${u}`), Object.assign({ p: "partidaB9", pts: 900, t: 1000, l: 1, n: "B", at: serverTimestamp() }, x));
  await denied("una revisión no nombra otra partida", () => rev(ub.uid, { p: "otraPartida" }));
  await denied("ni la escribe otro", () => rev(ua.uid, {}));
  await allowed("B apunta su récord para revisar", () => rev(ub.uid, {}));
  await denied("B no lee la cola", () => get(ref(db, "revisiones")));
  await denied("B no se pone ajustes", () => set(push(ref(db, `ajustesMonedas/${ub.uid}`)), { n: 1000, m: "x", por: ub.uid, at: serverTimestamp() }));
  await denied("B no se suspende ni se levanta nada", () => set(ref(db, `suspensiones/${ua.uid}`), { hasta: Date.now() + 60000, m: "x", por: ub.uid, at: serverTimestamp() }));
  await denied("B no escribe auditados", () => set(ref(db, `auditados/club-bbtan-rondas/${ub.uid}`), { p: "partidaB9", ok: true, at: serverTimestamp() }));
  await denied("B no borra su revisión", () => remove(ref(db, `revisiones/club-bbtan-rondas/${ub.uid}`)));
  await allowed("B lee los ajustes (cuentan en el saldo de todos)", () => get(ref(db, "ajustesMonedas")));
  await loginAs(A);
  await allowed("el admin lee la cola", () => get(ref(db, "revisiones")));
  await allowed("el admin apunta lo auditado", () => set(ref(db, `auditados/club-bbtan-rondas/${ub.uid}`), { p: "partidaB9", ok: true, h: true, m: "revisada a mano", at: serverTimestamp() }));
  await allowed("el admin lee lo auditado", () => get(ref(db, "auditados")));
  const ajuste = x => set(push(ref(db, `ajustesMonedas/${ub.uid}`)), Object.assign({ n: 500, m: "premio", por: ua.uid, at: serverTimestamp() }, x));
  await denied("un ajuste no es decimal", () => ajuste({ n: 1.5 }));
  await denied("ni cero", () => ajuste({ n: 0 }));
  await denied("ni pasa de diez millones", () => ajuste({ n: 10000001 }));
  await denied("ni se firma a nombre de otro", () => ajuste({ por: ub.uid }));
  await denied("ni va sin motivo", () => ajuste({ m: "" }));
  const aj = push(ref(db, `ajustesMonedas/${ub.uid}`));
  await allowed("el admin suma monedas", () => set(aj, { n: 500, m: "premio", por: ua.uid, at: serverTimestamp() }));
  await allowed("y resta", () => ajuste({ n: -200 }));
  await denied("un ajuste no se reescribe", () => set(aj, { n: 5000, m: "premio", por: ua.uid, at: serverTimestamp() }));
  await denied("ni se borra", () => remove(aj));
  const susp = x => set(ref(db, `suspensiones/${ub.uid}`), Object.assign({ hasta: Date.now() + 3600000, m: "récords falsos", por: ua.uid, at: serverTimestamp() }, x));
  await denied("una suspensión no termina en el pasado", () => susp({ hasta: Date.now() - 1000 }));
  await denied("ni dura más de un año", () => susp({ hasta: Date.now() + 400 * 86400000 }));
  await denied("ni se suspende a sí mismo", () => set(ref(db, `suspensiones/${ua.uid}`), { hasta: Date.now() + 3600000, m: "x", por: ua.uid, at: serverTimestamp() }));
  await allowed("el admin suspende a B una hora", () => susp({}));
  await loginAs(B);
  await allowed("B ve su suspensión", () => get(ref(db, `suspensiones/${ub.uid}`)));
  await denied("pero no la de nadie más", () => get(ref(db, "suspensiones")));
  await denied("B suspendido no escribe récords", () => set(ref(db, `soloRanks/club-bbtan-rondas/${ub.uid}`), { nombre: "B", puntos: 950, tiempo: 1000, partida: "partidaB9" }));
  await denied("ni cobra partidas del club", () => set(ref(db, `clubJugadas/${ub.uid}/minas`), { dia: 1, hoy: 1, total: 1, at: serverTimestamp() }));
  await loginAs(A);
  await allowed("el admin levanta la suspensión", () => remove(ref(db, `suspensiones/${ub.uid}`)));
  await allowed("el admin elimina el récord entero de una vez", () => update(ref(db), {
    [`soloRanks/club-bbtan-rondas/${ub.uid}`]: null, [`soloPruebas/club-bbtan-rondas/${ub.uid}/partidaB9`]: null,
    [`revisiones/club-bbtan-rondas/${ub.uid}`]: null, [`auditados/club-bbtan-rondas/${ub.uid}`]: null }));
  // la Serie 01 de PRODROP: la lista la lleva el admin, la leen todos
  const s1 = (u, x) => set(ref(db, `prodropSerie1/${u}`), Object.assign({ at: serverTimestamp(), por: ua.uid }, x));
  await denied("la Serie 01 no se firma a nombre de otro", () => s1(ub.uid, { por: ub.uid }));
  await denied("ni lleva otra hora", () => s1(ub.uid, { at: 5 }));
  await denied("ni campos de más", () => s1(ub.uid, { extra: 1 }));
  await allowed("el admin le muestra la Serie 01 a B", () => s1(ub.uid, {}));
  await allowed("y a sí mismo", () => s1(ua.uid, {}));
  await loginAs(B);
  await allowed("B lee la lista (los intercambios la necesitan)", () => get(ref(db, "prodropSerie1")));
  await denied("B no se quita ni se pone nada", () => remove(ref(db, `prodropSerie1/${ub.uid}`)));
  await denied("ni pone a otro", () => set(ref(db, `prodropSerie1/${ua.uid}x`), { at: serverTimestamp(), por: ub.uid }));
  await loginAs(A);
  await allowed("el admin se la quita a B", () => remove(ref(db, `prodropSerie1/${ub.uid}`)));
  await remove(ref(db, `prodropSerie1/${ua.uid}`));
  // Beta testers: la lista la lleva el admin; cada cuenta lee solo su entrada
  const bt = (u, x) => set(ref(db, `betaTesters/${u}`), Object.assign({ at: serverTimestamp(), por: ua.uid }, x));
  await denied("la beta no se firma a nombre de otro", () => bt(ub.uid, { por: ub.uid }));
  await denied("ni lleva otra hora", () => bt(ub.uid, { at: 5 }));
  await denied("ni campos de más", () => bt(ub.uid, { extra: 1 }));
  await allowed("el admin hace beta tester a B", () => bt(ub.uid, {}));
  await allowed("el admin lee la lista entera", () => get(ref(db, "betaTesters")));
  await loginAs(B);
  await allowed("B lee su propia entrada", () => get(ref(db, `betaTesters/${ub.uid}`)));
  await denied("B no lee la lista entera", () => get(ref(db, "betaTesters")));
  await denied("ni la entrada de otro", () => get(ref(db, `betaTesters/${ua.uid}`)));
  await denied("B no se quita la beta", () => remove(ref(db, `betaTesters/${ub.uid}`)));
  await denied("ni hace beta tester a otro", () => set(ref(db, `betaTesters/${ua.uid}`), { at: serverTimestamp(), por: ub.uid }));
  await loginAs(A);
  await allowed("el admin le quita la beta a B", () => remove(ref(db, `betaTesters/${ub.uid}`)));
  // Batalla de Rock: cajas y rockero, cada uno los suyos (abierto a todos)
  const caja = (u, x) => set(push(ref(db, `rock/c/${u}`)), Object.assign({ at: serverTimestamp(), p: 500, b: "f" }, x));
  await denied("una caja de rock no cuesta menos", () => caja(ua.uid, { p: 50 }));
  await denied("ni es de otro cuerpo", () => caja(ua.uid, { b: "x" }));
  await denied("ni lleva campos de más", () => caja(ua.uid, { extra: 1 }));
  await denied("ni se compra a nombre de otro", () => caja(ub.uid, {}));
  await allowed("se compra una caja de rock", () => caja(ua.uid, {}));
  await allowed("y guarda su rockero", () => set(ref(db, `rockLook/${ua.uid}`), JSON.stringify({ body: "f", name: "Prueba" })));
  await denied("un rockero no pasa de 4000 caracteres", () => set(ref(db, `rockLook/${ua.uid}`), "x".repeat(4001)));
  await allowed("una pieza de rock se pone a la venta", () => set(push(ref(db, "mercado/o")), { u: ua.uid, c: `rk:${ua.uid}~-Ncajarock01`, p: 300, at: serverTimestamp() }));
  await loginAs(B);
  await allowed("sin ser admin también se compran cajas de rock", () => caja(ub.uid, {}));
  await allowed("y se guarda el rockero", () => set(ref(db, `rockLook/${ub.uid}`), "{}"));
  await denied("pero no el de otro", () => set(ref(db, `rockLook/${ua.uid}`), "{}"));
  await denied("ni una caja a nombre de otro", () => caja(ua.uid, {}));
  await allowed("pero se lee el del rival, por clave", () => get(ref(db, `rockLook/${ua.uid}`)));
  await denied("no la colección entera", () => get(ref(db, "rockLook")));
  // el cierre de la economía (juegos/cierre.js): lo escribe un admin, lo viejo va a `archivo/`
  const cierre = x => set(ref(db, "economiaCierre"), Object.assign({ v: 1, T: Date.now() - 86400000, d: "{}", por: ua.uid, at: serverTimestamp() }, x));
  const ronda = push(ref(db, `casino/${ub.uid}`)).key, sobre = "p" + push(ref(db, `cartas/s/${ub.uid}`)).key;
  const unaRonda = { j: "r", p: 10, b: { rojo: 10 } };
  await allowed("B apuesta en el casino", () => set(ref(db, `casino/${ub.uid}/${ronda}`), Object.assign({ at: serverTimestamp() }, unaRonda)));
  await allowed("y compra un sobre", () => set(ref(db, `cartas/s/${ub.uid}/${sobre}`), { at: serverTimestamp(), p: 80 }));
  const oferta = push(ref(db, "mercado/o"));
  await allowed("y pone una carta a la venta", () => set(oferta, { u: ub.uid, c: `${ub.uid}~${sobre}.1`, p: 300, at: serverTimestamp() }));
  await allowed("y la retira", () => set(ref(db, `mercado/o/${oferta.key}/x`), serverTimestamp()));
  await denied("B no escribe el cierre", () => set(ref(db, "economiaCierre"), { v: 1, T: 1, d: "{}", por: ub.uid, at: serverTimestamp() }));
  await denied("ni lee el archivo", () => get(ref(db, "archivo")));
  await denied("ni escribe en él", () => set(ref(db, `archivo/casino/${ub.uid}/${ronda}`), unaRonda));
  await denied("ni borra su ronda", () => remove(ref(db, `casino/${ub.uid}/${ronda}`)));
  await denied("ni su oferta cerrada", () => remove(oferta));
  await loginAs(A);
  await denied("el cierre no se firma a nombre de otro", () => cierre({ por: ub.uid }));
  await denied("ni llega al futuro", () => cierre({ T: Date.now() + 86400000 }));
  await denied("ni lleva campos de más", () => cierre({ extra: 1 }));
  await allowed("el admin escribe el cierre", () => cierre({}));
  await allowed("y archiva la ronda, el sobre y la oferta cerrada", async () => {
    const [vr, vs, vo] = await Promise.all([get(ref(db, `casino/${ub.uid}/${ronda}`)), get(ref(db, `cartas/s/${ub.uid}/${sobre}`)), get(oferta)]);
    await update(ref(db), {
      [`archivo/casino/${ub.uid}/${ronda}`]: vr.val(), [`archivo/cartas/s/${ub.uid}/${sobre}`]: vs.val(), [`archivo/mercado/o/${oferta.key}`]: vo.val() });
    await update(ref(db), { [`casino/${ub.uid}/${ronda}`]: null, [`cartas/s/${ub.uid}/${sobre}`]: null, [`mercado/o/${oferta.key}`]: null });
  });
  await allowed("el admin lee el archivo", () => get(ref(db, "archivo")));
  await loginAs(B);
  await allowed("todos leen el cierre", () => get(ref(db, "economiaCierre")));
  await denied("una ronda archivada no se vuelve a escribir", () => set(ref(db, `casino/${ub.uid}/${ronda}`), Object.assign({ at: serverTimestamp() }, unaRonda)));
  await denied("ni un sobre archivado", () => set(ref(db, `cartas/s/${ub.uid}/${sobre}`), { at: serverTimestamp(), p: 80 }));
  await denied("ni se le ponen marcas a la ronda archivada", () => set(ref(db, `casino/${ub.uid}/${ronda}/c`), serverTimestamp()));
  await allowed("pero una carta de un sobre archivado se gradúa", () => set(ref(db, `cartas/g/${ub.uid}/${sobre}/0`), { at: serverTimestamp(), p: 100 }));
  await denied("y una de un sobre que no existe, no", () => set(ref(db, `cartas/g/${ub.uid}/pNoExiste0001/0`), { at: serverTimestamp(), p: 100 }));
  await allowed("y las rondas nuevas siguen igual", () => set(push(ref(db, `casino/${ub.uid}`)), Object.assign({ at: serverTimestamp() }, unaRonda)));
  // la versión mínima de Juegos: la pone un admin, la leen todos
  await denied("B no exige versión", () => set(ref(db, "juegosVersion/min"), "209912312359"));
  await allowed("B lee la versión mínima", () => get(ref(db, "juegosVersion/min")));
  await loginAs(A);
  await denied("la versión es un sello de doce cifras", () => set(ref(db, "juegosVersion/min"), "nueva"));
  await denied("y no hay otros campos", () => set(ref(db, "juegosVersion/otro"), "202610260001"));
  await allowed("el admin exige una versión", () => set(ref(db, "juegosVersion/min"), "202610260001"));
  await comoDueno(`admins/${ua.uid}`, null);
  await denied("sin ser admin ya no escribe el cierre", () => cierre({}));
  await denied("ni la versión mínima", () => set(ref(db, "juegosVersion/min"), "202610260002"));
  await denied("sin ser admin ya no suma monedas", () => ajuste({}));
  await denied("ni se pone en la Serie 01", () => s1(ua.uid, {}));
}

console.log("— Multicanal: solo lo toca su servidor —");
{
  const ua = await loginAs(A);
  await denied("nadie lee los grupos de canales", () => get(ref(db, "multicanal/grupos")));
  await denied("ni los datos de uno", () => get(ref(db, "multicanal/datos/g1/posts")));
  await denied("ni se agrega a uno", () => set(ref(db, `multicanal/miembros/${ua.uid}`), { j: "{}" }));
  await denied("ni mete un aviso en la agenda", () => set(ref(db, "multicanal/agenda/g1~p1"), { j: "{}", at: 1 }));
}

console.log("— Radar Inmobiliario: estado, pedidos y lo de cada cuenta —");
{
  const { serverTimestamp } = await import("firebase/database");
  const ua = await loginAs(A);
  await allowed("se lee el estado del Radar", () => get(ref(db, "radar/estado")));
  await denied("pero nadie lo escribe desde la web", () => set(ref(db, "radar/estado/version"), "20990101-0000"));
  await denied("ni la raíz del Radar", () => get(ref(db, "radar")));
  await allowed("A pide una actualización", () => set(ref(db, "radar/pedido"), { uid: ua.uid, at: serverTimestamp() }));
  await denied("y no la vuelve a pedir enseguida", () => set(ref(db, "radar/pedido"), { uid: ua.uid, at: serverTimestamp() }));
  await denied("ni la borra", () => remove(ref(db, "radar/pedido")));
  await denied("el pedido lleva la hora del servidor", () => set(ref(db, "radar/pedido"), { uid: ua.uid, at: Date.now() - 3600000 }));
  await allowed("A sigue una propiedad", () => set(ref(db, `radarUsuarios/${ua.uid}/favs/toctoc%3A123`), { id: "toctoc:123", at: serverTimestamp(), desde: "2026-12-19" }));
  await allowed("y le pone una nota", () => set(ref(db, `radarUsuarios/${ua.uid}/favs/toctoc%3A123/nota`), "Llamar el lunes"));
  await denied("la nota no es eterna", () => set(ref(db, `radarUsuarios/${ua.uid}/favs/toctoc%3A123/nota`), "x".repeat(2001)));
  await denied("ni hay nota sin propiedad", () => set(ref(db, `radarUsuarios/${ua.uid}/favs/otra/nota`), "hola"));
  await allowed("marca en qué va con ella", () => update(ref(db, `radarUsuarios/${ua.uid}/favs/toctoc%3A123`), { estado: "visitar", precio: 4200, mon: "UF" }));
  await denied("con un estado inventado, no", () => set(ref(db, `radarUsuarios/${ua.uid}/favs/toctoc%3A123/estado`), "comprada"));
  await denied("ni con otra moneda", () => set(ref(db, `radarUsuarios/${ua.uid}/favs/toctoc%3A123/mon`), "USD"));
  await allowed("anota lo que vio hace poco", () => set(ref(db, `radarUsuarios/${ua.uid}/recientes`), { "toctoc%3A123": Date.now() }));
  await denied("recientes son fechas", () => set(ref(db, `radarUsuarios/${ua.uid}/recientes/x`), "hola"));
  await allowed("y sus filtros siguen a la cuenta", () => set(ref(db, `radarUsuarios/${ua.uid}/filtros`), JSON.stringify({ op: "arriendo" })));
  await denied("filtros enormes, no", () => set(ref(db, `radarUsuarios/${ua.uid}/filtros`), "x".repeat(8001)));
  await allowed("A guarda una alerta", () => set(ref(db, `radarUsuarios/${ua.uid}/alertas/a1`), { nombre: "Ñuñoa", filtros: "{}", desde: "2026-12-19", news: true, drops: true, at: serverTimestamp() }));
  await denied("con campos de más, no", () => set(ref(db, `radarUsuarios/${ua.uid}/alertas/a2`), { nombre: "x", filtros: "{}", raro: 1 }));
  await allowed("y marca novedades como leídas", () => update(ref(db, `radarUsuarios/${ua.uid}`), { "leidos/0%7Crebaja": true, leidoHasta: "2026-12-19" }));
  const ub = await loginAs(B);
  await denied("B no lee lo de A", () => get(ref(db, `radarUsuarios/${ua.uid}`)));
  await denied("ni le escribe", () => set(ref(db, `radarUsuarios/${ua.uid}/favs/x`), { id: "x" }));
  await denied("ni pide a nombre de A", () => set(ref(db, "radar/pedido"), { uid: ua.uid, at: serverTimestamp() }));
  await allowed("B lee lo suyo", () => get(ref(db, `radarUsuarios/${ub.uid}`)));
}

console.log("— Viajes: una boleta suelta —");
{
  const ua = await loginAs(A);
  const boleta = tipo => ({
    meta: { nombre: "Liguria", moneda: "CLP", tipo, creado: Date.now(), creadoPor: ua.uid },
    acceso: { [ua.uid]: { rol: "owner", at: Date.now() } }
  });
  await allowed("A guarda una boleta suelta", () => set(ref(db, "viajes/boleta1"), boleta("boleta")));
  await denied("otro tipo de viaje no existe", () => set(ref(db, "viajes/boleta2"), boleta("fiesta")));
  await allowed("la convierte en viaje", () => remove(ref(db, "viajes/boleta1/meta/tipo")));
  await loginAs(B);
  await denied("un extraño no ve la boleta", () => get(ref(db, "viajes/boleta1")));
}

console.log("— PRO TENIS: el celular como raqueta (mandos) —");
{
  const { serverTimestamp } = await import("firebase/database");
  const { diaChile, registraJugadaClub } = await import("./src/juegos/monedas.js");
  const cod = "AbCdEfGhIjKlMnOpQrSt_-", r = ref(db, `mandos/${cod}`);
  const ua = await loginAs(A);
  await denied("un buzón sin dueño no se abre", () => set(r, { at: serverTimestamp() }));
  await denied("ni a nombre de otra persona", () => set(r, { uid: "otraPersona", at: serverTimestamp() }));
  await denied("ni con un código corto", () => set(ref(db, "mandos/corto"), { uid: ua.uid, at: serverTimestamp() }));
  await allowed("el computador abre su buzón", () => set(r, { uid: ua.uid, at: serverTimestamp() }));
  await allowed("y deja su oferta", () => update(r, { o: { p: "pedido1234", s: "v=0" } }));
  await signOut(auth);   // el celular no inicia sesión: el código es su única llave
  await allowed("el celular, con el código, lee el buzón", () => get(r));
  await denied("pero nadie lista los buzones", () => get(ref(db, "mandos")));
  await allowed("pide conectarse", () => set(ref(db, `mandos/${cod}/p`), "pedido1234"));
  await allowed("contesta", () => set(ref(db, `mandos/${cod}/r`), { p: "pedido1234", s: "v=0" }));
  await allowed("y sin conexión directa manda un golpe por el buzón", () => set(ref(db, `mandos/${cod}/g`), { p: "pedido1234", n: 1, y: "golpe", v: .5, e: 0, l: 0, a: 6 }));
  await denied("un golpe más fuerte que el máximo no", () => set(ref(db, `mandos/${cod}/g`), { p: "pedido1234", n: 2, y: "golpe", v: 9, e: 0, l: 0, a: 6 }));
  await denied("ni con campos de más", () => set(ref(db, `mandos/${cod}/g`), { p: "pedido1234", n: 2, y: "golpe", v: 1, x: 1 }));
  await denied("ni otras cosas en el buzón", () => set(ref(db, `mandos/${cod}/basura`), "x"));
  await denied("no se hace pasar por el computador", () => set(ref(db, `mandos/${cod}/o`), { p: "pedido1234", s: "v=0" }));
  await denied("ni cambia el dueño", () => set(ref(db, `mandos/${cod}/uid`), "otraPersona"));
  await denied("ni borra el buzón", () => remove(r));
  await denied("sin sesión no se abre uno nuevo", () => set(ref(db, "mandos/ZZZZZZZZZZZZZZZZZZZZZZ"), { uid: "x", at: serverTimestamp() }));
  await loginAs(B);
  await denied("B no pisa el buzón de A", () => set(r, { uid: auth.currentUser.uid, at: serverTimestamp() }));
  await denied("ni lo borra", () => remove(r));
  await loginAs(A);
  await allowed("A lo borra al salir", () => remove(r));
  await denied("y ya borrado no se le escribe", () => set(ref(db, `mandos/${cod}/p`), "pedido5678"));
  // la partida del club y su récord
  await remove(ref(db, `clubJugadas/${ua.uid}/tenisclub`)).catch(() => {});
  await allowed("una partida de PRO TENIS cuenta para las monedas", () => set(ref(db, `clubJugadas/${ua.uid}/tenisclub`), { ...registraJugadaClub(null, diaChile(), "tenisclub"), at: serverTimestamp() }));
  await allowed("guarda la prueba de un récord de peloteo", () => set(ref(db, `soloPruebas/club-tenis-peloteo/${ua.uid}/pruebaTenis1`), { v: 1, d: "{}", at: serverTimestamp() }));
  await allowed("y la fila de su récord", () => set(ref(db, `soloRanks/club-tenis-peloteo/${ua.uid}`), { nombre: "A", puntos: 40, tiempo: 1000, partida: "pruebaTenis1" }));
  await denied("un peloteo imposible no entra", () => set(ref(db, `soloRanks/club-tenis-peloteo/${ua.uid}`), { nombre: "A", puntos: 999999, tiempo: 1000, partida: "pruebaTenis1" }));
}

await signOut(auth);
await denied("sin sesión no se lee el informe", () => get(ref(db, "errors")));
await denied("sin sesión no se escribe nada", () => set(ref(db, "feedback/x"), { tipo: "bug", titulo: "x", uid: "x" }));

console.log(`\nRESULTADO: ${pass} correctas, ${fail} fallos`);
process.exit(fail ? 1 : 0);
