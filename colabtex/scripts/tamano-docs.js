#!/usr/bin/env node
// Avisa cuando una nota para Claude pasa su presupuesto de tamaño.
// Cada chat paga lo que carga: un CLAUDE.md de carpeta se carga solo apenas se
// lee un archivo de esa carpeta. Las reglas están en el CLAUDE.md de la raíz
// («Keeping the docs small»). Solo avisa (sale con 0) salvo con --estricto.
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const KB = 1024;
const PRESUPUESTO = {
  raiz: 18 * KB,     // CLAUDE.md de la raíz: se carga en TODOS los chats
  carpeta: 20 * KB,  // CLAUDE.md de una carpeta: se carga solo
  docs: 25 * KB,     // docs/claude/**.md: se leen enteros cuando la tarea los nombra
};
const SALTAR = new Set(['node_modules', '.git', 'terceros', 'extraido', 'vendor']);

function recorre(dir, fuera) {
  let entradas;
  try { entradas = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entradas) {
    if (SALTAR.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) recorre(p, fuera);
    else if (e.isFile() && e.name.endsWith('.md')) fuera.push(p);
  }
}

const archivos = [];
recorre(RAIZ, archivos);
const pasados = [];
for (const p of archivos) {
  const rel = path.relative(RAIZ, p).split(path.sep).join('/');
  const nombre = path.basename(rel);
  if (/-detalle\.md$|^CLAUDE-DETALLE\.md$/i.test(nombre)) continue; // sin presupuesto
  let tope = null;
  if (rel === 'CLAUDE.md') tope = PRESUPUESTO.raiz;
  else if (nombre === 'CLAUDE.md' || nombre === 'CLAUDE.local.md') tope = PRESUPUESTO.carpeta;
  else if (rel.startsWith('docs/claude/')) tope = PRESUPUESTO.docs;
  if (!tope) continue;
  const tam = fs.statSync(p).size;
  if (tam > tope) pasados.push({ rel, tam, tope });
}

if (!pasados.length) {
  if (process.argv.includes('-v')) console.log('tamano-docs: todas las notas para Claude están dentro del presupuesto.');
  process.exit(0);
}
console.warn('\n⚠ Notas para Claude sobre su presupuesto (cada chat las paga en contexto):');
for (const { rel, tam, tope } of pasados.sort((a, b) => b.tam - a.tam)) {
  console.warn(`  ${rel}: ${(tam / KB).toFixed(1)} KB (tope ${tope / KB} KB)`);
}
console.warn('  Mover secciones enteras a su CLAUDE-DETALLE.md / <doc>-detalle.md (ver «Keeping the docs small» en CLAUDE.md).\n');
process.exit(process.argv.includes('--estricto') ? 1 : 0);
