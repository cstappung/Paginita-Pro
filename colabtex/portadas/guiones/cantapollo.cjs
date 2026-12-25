/* ¡Canta, Pollo!: el teatro de verdad (juegos/cantapollo/js/teatro.js) con dos
   detectives, sin esperar a que la práctica llegue a esa herramienta. La
   tarjeta es el merluzazo; el banner, la micro atravesando la pieza. */
const prepara = async s => {
  await s.p.waitForFunction(() => window.CantaPollo && CantaPollo.T && CantaPollo.E, null, { timeout: 60000 });
  await s.espera(1500); await s.para();
  await s.ev(() => { document.getElementById("app").dataset.vista = "juego"; });
  await s.pasa(500, 4);
  await s.ev(() => {
    const T = CantaPollo.T; T.limpia(); T.elenco([{ uid: "a", color: "#3f8cff", i: 0 }, { uid: "b", color: "#ff5d73", i: 1 }]); T.etapa = "pregunta"; T.turno = "a"; T.ablande = 40;
    window.gag = (g, u) => T.toca({ tipo: "golpe", g, u, n: 1, r: 0, turno: 0 }, "z");
  });
  await s.pasa(1200, 8);
};
const css = "#tapa,#arriba,#sobre,#abajo,#carpeta,#hoja,.i18n-flota{display:none!important}";
module.exports = {
  cantapollo: { url: "juegos/cantapollo/index.html", vista: [640, 480], dpr: 1, dur: 4.8, foto: 4, css, prepara,
    cuadro: (s, t, i) => i === 6 ? s.ev(() => gag("merluza", "a")) : 0 }
};
