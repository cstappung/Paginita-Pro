/* Iniciar sesión con Google, Microsoft, GitHub o correo (src/inicio-sesion*.js):
   los textos, la revisión del formulario y que cada página use el cuadro. */
const {test}=require('node:test'),assert=require('node:assert/strict'),esbuild=require('esbuild');
const fs=require('node:fs'),path=require('node:path');
const carga=f=>{const code=esbuild.buildSync({entryPoints:[f],bundle:true,format:'cjs',platform:'node',write:false,logLevel:'silent'}).outputFiles[0].text;const mod={exports:{}};new Function('module','exports','require',code)(mod,mod.exports,require);return mod.exports;};
const D=carga('src/inicio-sesion-datos.js');
const lee=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');

test('las cuatro formas, en el orden de los botones',()=>{
 assert.deepEqual(D.METODOS.map(m=>m.id),['google','microsoft','github','correo']);
 assert.equal(D.metodoDeProveedor('microsoft.com'),'microsoft');
 assert.equal(D.nombreMetodo('github'),'GitHub');
});

test('cerrar el cuadro o la ventana es cancelar, no un error',()=>{
 assert.ok(D.esCancelado({code:D.CANCELADO}));
 assert.ok(D.esCancelado({code:'auth/cancelled-popup-request'}));
 assert.ok(!D.esCancelado({code:'auth/popup-blocked'}));
 assert.ok(!D.esCancelado(null));
});

test('el formulario de correo',()=>{
 assert.match(D.revisaFormulario({modo:'crear',nombre:'  ',correo:'a@b.cl',clave:'123456'}),/nombre/);
 assert.match(D.revisaFormulario({modo:'entrar',correo:'sin-arroba',clave:'123456'}),/correo/);
 assert.match(D.revisaFormulario({modo:'entrar',correo:'a@b.cl',clave:'123'}),/6/);
 assert.equal(D.revisaFormulario({modo:'olvido',correo:'a@b.cl'}),'','para el enlace basta el correo');
 assert.equal(D.revisaFormulario({modo:'crear',nombre:'Ana',correo:' a@b.cl ',clave:'123456'}),'');
 assert.equal(D.limpiaNombre('  <b>Ana</b>   Pía '),'bAna/b Pía');
 assert.equal(D.limpiaNombre('x'.repeat(80)).length,D.NOMBRE_MAX);
});

test('el mismo correo lleva a la misma cuenta: los textos dicen cómo',()=>{
 // Cuenta de Google y se prueba con contraseña: el camino es «¿Olvidaste…?», que le pone contraseña.
 assert.match(D.textoError({code:'auth/invalid-credential'},'correo'),/Olvidaste/);
 assert.match(D.textoError({code:'auth/wrong-password'},'correo'),/Google/);
 assert.match(D.textoError({code:'auth/email-already-in-use'},'correo'),/Olvidaste/);
 // GitHub/Microsoft con un correo que ya tiene cuenta: entrar como antes y unir.
 const e={code:'auth/account-exists-with-different-credential'};
 assert.match(D.textoError(e,'microsoft'),/unir Microsoft/);
 assert.ok(D.pideUnir(e,'github')&&D.pideUnir(e,'microsoft'));
 assert.ok(!D.pideUnir(e,'google')&&!D.pideUnir({code:'auth/popup-blocked'},'github'));
 // Una forma sin activar en la consola no rompe: lo dice.
 assert.match(D.textoError({code:'auth/operation-not-allowed'},'microsoft'),/Microsoft todavía no está activado/);
 assert.match(D.textoError({code:'auth/raro'},'google'),/auth\/raro/);
});

test('cada página entra por el cuadro, no por loginGoogle',()=>{
 for(const f of ['src/main.js','src/draw-main.js','src/reports-main.js','src/viajes-main.js','src/radar-main.js','src/juegos-main.js','src/juegos/pokelike-nube.js']){
  const s=lee(f);
  assert.match(s,/iniciarSesion\(\)/,f);
  assert.doesNotMatch(s,/loginGoogle/,f+' ya no llama a loginGoogle');
 }
 // La vuelta de la redirección del iPhone se recoge con la versión que conoce las cuatro formas.
 for(const f of ['src/juegos-main.js','src/viajes-main.js','src/radar-main.js'])
  assert.match(lee(f),/resultadoLogin[^\n]*from "\.\/inicio-sesion\.js"|from "\.\/inicio-sesion\.js";/,f);
 // Los botones ya no prometen solo Google.
 for(const f of ['../colabtex.html','../colabdraw.html','../informes.html','../viajes.html','../radar.html'])
  assert.doesNotMatch(lee(f),/(Continuar|Entrar) con Google/,f);
});

test('el cuadro: los proveedores y el nombre antes de que la página lo vea',()=>{
 const s=lee('src/inicio-sesion.js');
 assert.match(s,/new OAuthProvider\("microsoft\.com"\)/);
 assert.match(s,/new GithubAuthProvider\(\)/);
 assert.match(s,/beforeAuthStateChanged\(auth/);
 assert.match(s,/linkWithPopup\(user, proveedor\(metodo\)\)/,'unir con un clic, no con la credencial (Microsoft no lo admite)');
 assert.match(s,/signInWithRedirect\(auth, proveedor\(metodo\)\)/,'la app del iPhone va por redirección');
});
