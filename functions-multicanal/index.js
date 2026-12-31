import { defineSecret } from 'firebase-functions/params';
import { onRequest } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onTaskDispatched } from 'firebase-functions/v2/tasks';
import { setGlobalOptions } from 'firebase-functions/v2';
import { useCloud } from './src/cloud.js';
import { firebaseCloud } from './src/firebase.js';
import { createApp } from './src/app.js';
import { work } from './src/publisher.js';
import { tick } from './src/clock.js';

/* Servidor de Multicanal (multicanal.html). Notas: docs/claude/multicanal.md. Lo publica .github/workflows/multicanal-firebase.yml,
   aparte del de Pro Kingdoms (functions/), con su propio firebase-multicanal.json. */

// Los servidores de la nube usan hora universal: sin esto, los días de las estadísticas se cortarían a las 21:00 de Chile.
process.env.TZ = 'America/Santiago';

const region = 'us-central1';
const key = defineSecret('MULTICANAL_LLAVE');
const SITE = 'https://paginita-pro.cl';
const LOCAL = process.env.FUNCTIONS_EMULATOR === 'true';
const ORIGINS = [SITE, 'https://www.paginita-pro.cl', 'https://cstappung.github.io', ...(LOCAL ? ['http://localhost:8123', 'http://127.0.0.1:8123'] : [])];

useCloud(firebaseCloud({ region, worker: 'multicanaltrabajo', databaseURL: 'https://mi-pagina-pro-default-rtdb.firebaseio.com', storageBucket: 'mi-pagina-pro.firebasestorage.app' }));
setGlobalOptions({ region, secrets: [key] }); // cada función limita sus copias para que un error no dispare el gasto

const app = createApp({ origins: ORIGINS, returnUrl: `${LOCAL ? 'http://localhost:8123' : SITE}/multicanal/conectar.html` });

/** Atiende las pantallas. Público: la protección es la sesión de Firebase y estar en el grupo. */
export const multicanal = onRequest({ memory: '512MiB', timeoutSeconds: 60, maxInstances: 3, concurrency: 40, invoker: 'public' }, app);

/** Sube los videos y prepara el sonido. No se repite solo: repetir podría publicar dos veces. Solo lo llama el propio proyecto. */
export const multicanaltrabajo = onTaskDispatched({
  memory: '4GiB', cpu: 1, timeoutSeconds: 1800, concurrency: 1, maxInstances: 3, retryConfig: { maxAttempts: 1 }, rateLimits: { maxConcurrentDispatches: 3 },
  invoker: '947244697252-compute@developer.gserviceaccount.com',
}, async ({ data }) => { await work(data); });

/** Publica lo programado y actualiza las estadísticas. */
export const multicanalreloj = onSchedule({ schedule: 'every 1 minutes', memory: '512MiB', timeoutSeconds: 540, maxInstances: 1, retryCount: 0 }, () => tick());
