import { prepara, directa, rebote, sondas, marcaTubos } from "./luz-calculo.js";
let P = null;
self.onmessage = ({ data: d }) => {
  if (d.que === "mapa") { P = prepara(d.m, d.hoja); marcaTubos(P); self.postMessage({ que: "listo" }); return; }
  const n = d.que === "sondas" ? Math.ceil((d.total - d.de) / d.paso) * 24 : Math.ceil((P.T - d.de) / d.paso) * 4, sal = new Float32Array(n);
  if (d.que === "directa") directa(P, d.de, d.paso, sal);
  else if (d.que === "rebote") rebote(P, d.luz, d.de, d.paso, sal, d.rayos);
  else sondas(P, d.luz, d.de, d.paso, sal);
  self.postMessage({ que: d.que, de: d.de, sal }, [sal.buffer]);
};
