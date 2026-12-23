/* La foto del banner de FILO sale de una partida de verdad, no de una escena
   (pedido de la dueña del sitio, dic. 2026). El robot corre el nivel 1 hasta el
   primer choque de espadas con el ronin y ahí se saca. Si cambian la ciudad, la
   espada o los enemigos, se rehace:

     npm run build:filo && npm start        (en otra terminal)
     node portadas3d/foto-filo.cjs [segundo] [salida.png]
     npm run portadas -- --datos

   La mira cae al 72 % del ancho: a la izquierda va el texto del banner. */
const { chromium } = require("playwright"), path = require("path"), otra = process.argv[3];
const J = "../../juegos/club/filo/", M = require(J + "motor.js"), ROBOT = require(J + "robot.js"), N1 = require(J + "niveles/indice.js").find(n => n.id === "techos1");
/* El segundo sale de correr el motor: si cambia el nivel, la foto lo sigue. */
function choque() {
  const e = M.crea(N1, {}), r = ROBOT.crea(N1);
  for (let i = 1; i < 120 * 90; i++) { M.paso(e, r.lee(e)); if (e.ev.some(v => v[0] === "cruza" && e.malos[v[1]].tipo === "ronin")) return i / 120 + .14; }
  throw new Error("el robot no chocó espadas en techos1");
}
const T = +process.argv[2] || choque(), W = 1440, H = 504, ALTO = 1.6, X = .72, Y = .5;
const SALIDA = path.join(__dirname, "../../juegos/portadas/3d/filo-banner.webp");
(async () => {
  console.log("foto en el segundo", T.toFixed(3));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.goto("http://localhost:8123/juegos/club/filo/index.html?nivel=techos1&c=alta&dpr=2");
  await p.waitForFunction(() => window.__filo && __filo.estado === "portada", null, { timeout: 120000 });
  await p.addScriptTag({ url: "/juegos/club/filo/robot.js" });
  const [webp, png] = await p.evaluate(async ([T, W, H, ALTO, X, Y]) => {
    __filo.para = true; __filo.accion("juega");
    const r = FiloRobot.crea(__filo.ctx.trazado), lee = e => r.lee(e), n = Math.round(T * 120), alto = H * ALTO;
    __filo.ctx.camara.setViewOffset(W, alto, W / 2 - W * X, (alto - H) * Y, W, H);
    // El último medio segundo de a dos pasos: así nacen y vuelan las chispas,
    // la estela y el barrido, como en pantalla.
    __filo.avanza(n - 60, lee); for (let i = 0; i < 30; i++) __filo.avanza(2, lee);
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(__filo.ctx.lienzo, 0, 0, W, H);
    return [c.toDataURL("image/webp", .86), c.toDataURL("image/png")];
  }, [T, W, H, ALTO, X, Y]);
  const deja = (f, u) => require("fs").writeFileSync(f, Buffer.from(u.split(",")[1], "base64"));
  if (otra) deja(otra, png); else deja(SALIDA, webp);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
