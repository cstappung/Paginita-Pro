/* Los pórticos que vienen de frente sobre el tren (est.moviles). Qué hacer se
   lee de lejos por la forma y el color: viga ámbar = deslizarse, cable celeste
   = saltar, brazo magenta = correrse. Un nivel sin `moviles` no crea nada. */
import * as THREE from 'three';

const LUZ = { viga: 0xffab2e, cable: 0x35d6ff, brazo: 0xff2f7e };
const ANCHO = 5.3, ALTO = 5.6, GRUESO = 0.32;   // el marco, por fuera del tren

export function crea({ escena, trazado }) {
  const M = trazado.moviles; if (!M) return {};
  const tope = M.tipos.length * (Math.ceil((M.hasta - M.desde) / M.cada) + 1);
  const cubo = new THREE.BoxGeometry(1, 1, 1);
  const metal = new THREE.MeshStandardMaterial({ color: 0x4a5260, roughness: 0.55, metalness: 0.7 });
  const hechos = [cubo, metal], grupos = {};
  const tanda = (material, n) => {
    const t = new THREE.InstancedMesh(cubo, material, n); t.frustumCulled = false; t.count = 0;
    t.instanceMatrix.setUsage(THREE.DynamicDrawUsage); escena.add(t); hechos.push(t); return t;
  };
  const marco = tanda(metal, tope * 4);
  for (const q of M.tipos) if (!grupos[q.tipo]) {
    const m = new THREE.MeshBasicMaterial({ color: LUZ[q.tipo] }); hechos.push(m);
    grupos[q.tipo] = tanda(m, tope * 3);
  }
  const mat = new THREE.Matrix4();
  const pon = (t, x0, y0, z0, x1, y1, z1) => {
    mat.makeScale(x1 - x0, y1 - y0, z1 - z0).setPosition((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    t.setMatrixAt(t.count++, mat);
  };

  return {
    cuadro(est, dt, a) {
      marco.count = 0; for (const k in grupos) grupos[k].count = 0;
      const atras = (est.movilD || 0) * (1 - a);
      for (const c of est.moviles) {
        const g = grupos[c[6]], z0 = c[2] - atras, z1 = c[5] - atras;
        pon(marco, -ANCHO - GRUESO, -6, z0, -ANCHO, ALTO, z1); pon(marco, ANCHO, -6, z0, ANCHO + GRUESO, ALTO, z1);
        pon(marco, -ANCHO, ALTO - 0.45, z0, ANCHO, ALTO, z1);
        // lo que hiere: cuerpo oscuro con filos de luz arriba y abajo; el cable es pura luz
        if (c[6] === 'cable') pon(g, -ANCHO, c[1] + 0.08, z0, ANCHO, c[4] - 0.08, z1);
        else {
          pon(marco, c[6] === 'brazo' ? -ANCHO : c[0] - 1.1, c[1] + 0.07, z0, c[6] === 'brazo' ? c[3] : c[3] + 1.1, c[4] - 0.07, z1);
          pon(g, c[0], c[1], z0 - 0.02, c[3], c[1] + 0.17, z1 + 0.02); pon(g, c[0], c[4] - 0.17, z0 - 0.02, c[3], c[4], z1 + 0.02);
          if (c[6] === 'brazo') pon(g, c[3] - 0.17, c[1], z0 - 0.02, c[3], c[4], z1 + 0.02);
        }
      }
      marco.instanceMatrix.needsUpdate = true; for (const k in grupos) grupos[k].instanceMatrix.needsUpdate = true;
    },
    suelta() { for (const h of hechos) { if (h.isInstancedMesh) escena.remove(h); h.dispose(); } },
  };
}
