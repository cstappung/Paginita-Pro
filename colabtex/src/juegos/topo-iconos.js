/* ============================================================
   El Topo — los íconos del HUD (equipo Jugabilidad).

   Dibujados en SVG, no emojis: un emoji cambia de cara en cada teléfono
   y no se tiñe con la paleta. Cada ícono es un trazo de 24×24 en
   `currentColor`, así el botón decide el color (rojo para atacar,
   lámpara para la tarea…). `ico(nombre)` devuelve el `<svg>` listo para
   meter en un botón; un nombre desconocido da la mano.
   ============================================================ */
const P = {
  mano: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5M14 10.5V5.5a1.5 1.5 0 0 1 3 0V12M17 11.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1.5a6 6 0 0 1-5-2.7L3.6 15.2a1.6 1.6 0 0 1 2.6-1.8L8 15.5"/>',
  llave: '<path d="M14.7 6.3a4 4 0 0 0 5 5L22 13.6l-3 3-2.3-2.3a4 4 0 0 0-5-5L4.5 16.5a2.1 2.1 0 0 0 3 3l7.2-7.2"/><circle cx="6" cy="18" r=".6" fill="currentColor"/>',
  finge: '<path d="M14.7 6.3a4 4 0 0 0 5 5L22 13.6l-3 3-2.3-2.3a4 4 0 0 0-5-5L4.5 16.5a2.1 2.1 0 0 0 3 3l7.2-7.2"/><path d="M3 3l18 18" stroke-dasharray="2 2.4"/>',
  sirena: '<path d="M6 18v-5a6 6 0 0 1 12 0v5"/><path d="M4 18h16v3H4zM12 3v2M4.2 6.2l1.4 1.4M19.8 6.2l-1.4 1.4M12 11v4"/>',
  reporta: '<path d="M4 5h16v11H9l-5 4z"/><path d="M12 8v4M12 14.2v.3"/>',
  pico: '<path d="M4 8c4-4.5 11-5.5 16-3-3.5-.4-6.5.7-8.7 2.6"/><path d="M11.3 7.6 20.5 20.5"/><path d="M9.6 9.3l2.4 2.4"/>',
  sabotaje: '<circle cx="10" cy="14" r="7"/><path d="M14.5 9.5 17 7M17 3v2M20 7h-2M19.5 4.5 18 6"/><path d="M7 13a3 3 0 0 1 3-3"/>',
  mapa: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  hoyo: '<ellipse cx="12" cy="16" rx="9" ry="4"/><path d="M5 15c1-3 3.5-5 7-5s6 2 7 5"/><path d="M12 3v5M9.5 5.5 12 8l2.5-2.5"/>',
  sube: '<ellipse cx="12" cy="19" rx="8" ry="3"/><path d="M12 15V3M8 7l4-4 4 4"/>',
  izq: '<path d="M15 5l-7 7 7 7"/>',
  der: '<path d="M9 5l7 7-7 7"/>',
  rayo: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  foco: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  flecha: '<path d="M4 12h14M13 6l6 6-6 6"/>',
  ojo: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  oculto: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.2 6.3C3.6 8 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 4.4-1"/>',
  casco: '<path d="M4 16a8 8 0 0 1 16 0"/><path d="M2.5 16h19v2.5h-19zM12 8V5M9 9l-1-3M15 9l1-3"/>',
  fantasma: '<path d="M5 21V11a7 7 0 0 1 14 0v10l-2.4-2-2.3 2-2.3-2-2.3 2-2.3-2z"/><circle cx="9.5" cy="11" r=".9" fill="currentColor"/><circle cx="14.5" cy="11" r=".9" fill="currentColor"/>',
  ok: '<path d="M4 12.5l5 5L20 6.5"/>',
  radio: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M7 9 17 3"/><circle cx="15" cy="15" r="3"/><path d="M6 13h3M6 16h3"/>',
  derrumbe: '<path d="M3 21h18"/><path d="M5 21l2-5 4-1 2 3 3-2 3 5"/><circle cx="9" cy="9" r="2"/><circle cx="15" cy="7" r="1.5"/><path d="M12 3v2M18 11l1 1"/>',
  gestos: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1.2 2.4 6.8 2.4 8 0z"/><circle cx="9" cy="9.6" r=".9" fill="currentColor"/><circle cx="15" cy="9.6" r=".9" fill="currentColor"/>',
  saluda: '<path d="M8 13V6.5a1.4 1.4 0 0 1 2.8 0V11M10.800 10.500V5a1.400 1.400 0 0 1 2.800 0v5.500M13.600 11V6.500a1.400 1.400 0 0 1 2.800 0V15a6 6 0 0 1-6 6c-3 0-4.400-1.400-6-5l-1-2.400a1.400 1.400 0 0 1 2.500-1.100L8 15"/><path d="M19 4.500a6 6 0 0 1 2 4M4 3.500a6 6 0 0 0-2 4"/>',
  baila: '<circle cx="7" cy="18" r="2.600"/><circle cx="17" cy="16" r="2.600"/><path d="M9.600 18V6.500l10-2V16"/>',
  acusa: '<path d="M2 11.500h11.500a1.600 1.600 0 0 0 0-3.200H9"/><path d="M13.500 8.300h7a1.400 1.400 0 0 1 0 3h-7M13.500 11.500h2.300M9 8.300 6 5.500H2M2 17h8.500a2 2 0 0 0 2-2v-3.500"/>',
  llora: '<circle cx="12" cy="11" r="8.500"/><path d="M8.500 15c1.200-1.800 5.800-1.800 7 0M8 9h2.500M13.500 9H16"/><path d="M8.300 12v7M15.700 12v7"/>',
  camara: '<path d="M3 8h12v9H3z"/><path d="M15 11l6-3v9l-6-3"/><circle cx="6.5" cy="11" r="1" fill="currentColor"/>'
};
export const TP_ICONOS = Object.keys(P);
export const ico = (n, clase = "") =>
  `<svg class="jg-tp2-ico ${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.mano}</svg>`;
