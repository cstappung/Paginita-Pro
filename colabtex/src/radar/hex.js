// Grilla hexagonal (pointy-top) en metros, proyección equirectangular centrada en Santiago.
const LAT0 = -33.45, LNG0 = -70.65;
const KX = Math.cos((LAT0 * Math.PI) / 180) * 111320;
const KY = 110540;
const SQ3 = Math.sqrt(3);

export const toXY = (lat, lng) => [(lng - LNG0) * KX, (lat - LAT0) * KY];
export const toLL = (x, y) => [y / KY + LAT0, x / KX + LNG0];

/** width = distancia entre lados opuestos (m). Devuelve la clave "q,r" del hexágono. */
export function hexKey(lat, lng, width) {
  const s = width / SQ3; // radio (centro a vértice)
  const [x, y] = toXY(lat, lng);
  const qf = ((SQ3 / 3) * x - (1 / 3) * y) / s;
  const rf = ((2 / 3) * y) / s;
  // redondeo cúbico
  let xq = qf, zq = rf, yq = -xq - zq;
  let rx = Math.round(xq), ry = Math.round(yq), rz = Math.round(zq);
  const dx = Math.abs(rx - xq), dy = Math.abs(ry - yq), dz = Math.abs(rz - zq);
  if (dx > dy && dx > dz) rx = -ry - rz;
  else if (dy > dz) ry = -rx - rz;
  else rz = -rx - ry;
  return `${rx},${rz}`;
}

export function hexPolygon(key, width) {
  const s = width / SQ3;
  const [q, r] = key.split(",").map(Number);
  const cx = s * SQ3 * (q + r / 2);
  const cy = s * 1.5 * r;
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 30);
    pts.push(toLL(cx + s * Math.cos(a), cy + s * Math.sin(a)));
  }
  return pts;
}
