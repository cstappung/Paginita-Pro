/* ColabTeX ⇄ GitHub, la parte pura: diferencias, mezcla a tres bandas,
   marcas de conflicto y SHA de git. El motor de sincronización se prueba
   aparte contra un GitHub de mentira (más abajo). */
const { test } = require('node:test'), assert = require('node:assert/strict');
const esbuild = require('esbuild');
const crypto = require('crypto');

const carga = entrada => {
  const codigo = esbuild.buildSync({ entryPoints: [entrada], bundle: true, format: 'cjs', platform: 'node', write: false, logLevel: 'silent', external: ['yjs'] }).outputFiles[0].text;
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', codigo)(mod, mod.exports, require);
  return mod.exports;
};
const M = carga('src/github/merge.js');

/* Comprobación independiente: aplicar los pares de Myers da una subsecuencia común. */
function lcsLen(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Int32Array(b.length + 1));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}

test('Myers: pares crecientes, iguales y de longitud máxima', () => {
  let semilla = 7;
  const rnd = n => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return semilla % n; };
  for (let t = 0; t < 300; t++) {
    const a = Array.from({ length: rnd(25) }, () => 'abcd'[rnd(4)]);
    const b = Array.from({ length: rnd(25) }, () => 'abcd'[rnd(4)]);
    const p = M.diffPairs(a, b);
    for (let k = 0; k < p.length; k++) {
      assert.equal(a[p[k][0]], b[p[k][1]]);
      if (k) assert.ok(p[k][0] > p[k - 1][0] && p[k][1] > p[k - 1][1]);
    }
    assert.equal(p.length, lcsLen(a, b), JSON.stringify([a.join(''), b.join('')]));
  }
});

test('editsBetween: aplicadas de la última a la primera reconstruyen el texto', () => {
  const casos = [
    ['', 'hola\n'], ['hola\n', ''], ['a\nb\nc\n', 'a\nB\nc\n'], ['a\nb\nc', 'x\na\nc\ny'],
    ['\\section{Intro}\nTexto uno.\n\nTexto dos.\n', '\\section{Introducción}\nTexto uno.\nNuevo.\n\nTexto dos!\n']
  ];
  for (const [a, b] of casos) {
    let s = a;
    for (const e of M.editsBetween(a, b)) s = s.slice(0, e.from) + e.insert + s.slice(e.to);
    assert.equal(s, b);
  }
  // un cambio pequeño en un archivo grande es una edición pequeña, no el archivo entero
  const grande = Array.from({ length: 500 }, (_, i) => `Línea ${i}\n`).join('');
  const ed = M.editsBetween(grande, grande.replace('Línea 250\n', 'Línea 250 editada\n'));
  assert.equal(ed.length, 1);
  assert.equal(ed[0].insert, ' editada');
  assert.equal(ed[0].to - ed[0].from, 0);
});

test('mergeText: cambios en sitios distintos se mezclan sin conflicto', () => {
  const base = 'uno\ndos\ntres\ncuatro\ncinco\n';
  const r = M.mergeText(base, 'UNO\ndos\ntres\ncuatro\ncinco\n', 'uno\ndos\ntres\ncuatro\nCINCO\n');
  assert.deepEqual(r, { text: 'UNO\ndos\ntres\ncuatro\nCINCO\n', conflicts: 0 });
  // el mismo cambio en los dos lados no es conflicto
  assert.equal(M.mergeText(base, base.replace('dos', 'DOS'), base.replace('dos', 'DOS')).conflicts, 0);
  // un lado borra un archivo entero... no: un lado vacía, el otro no tocó → gana el que cambió
  assert.equal(M.mergeText(base, '', base).text, '');
});

test('mergeText: frases distintas del MISMO párrafo (una línea) se mezclan palabra a palabra', () => {
  const base = 'El experimento midió la resistencia. Los resultados fueron buenos. Se concluye algo.\n';
  const nos = 'El experimento midió la resistencia eléctrica. Los resultados fueron buenos. Se concluye algo.\n';
  const ellos = 'El experimento midió la resistencia. Los resultados fueron excelentes. Se concluye algo.\n';
  const r = M.mergeText(base, nos, ellos);
  assert.equal(r.conflicts, 0);
  assert.equal(r.text, 'El experimento midió la resistencia eléctrica. Los resultados fueron excelentes. Se concluye algo.\n');
});

test('mergeText: la misma palabra cambiada distinto es conflicto, con marcas legibles', () => {
  const base = 'a\nTítulo: Informe\nb\n';
  const r = M.mergeText(base, 'a\nTítulo: Reporte\nb\n', 'a\nTítulo: Memoria\nb\n', { ours: 'ColabTeX', theirs: 'GitHub (abc1234)' });
  assert.equal(r.conflicts, 1);
  assert.equal(r.text, 'a\n<<<<<<< ColabTeX\nTítulo: Reporte\n=======\nTítulo: Memoria\n>>>>>>> GitHub (abc1234)\nb\n');
  const bl = M.conflictBlocks(r.text);
  assert.equal(bl.length, 1);
  assert.equal(bl[0].ours, 'Título: Reporte\n');
  assert.equal(bl[0].theirs, 'Título: Memoria\n');
  assert.equal(M.resolveBlock(r.text, bl[0], 'theirs'), 'a\nTítulo: Memoria\nb\n');
  assert.equal(M.resolveBlock(r.text, bl[0], 'ours'), 'a\nTítulo: Reporte\nb\n');
  assert.equal(M.resolveBlock(r.text, bl[0], 'both'), 'a\nTítulo: Reporte\nTítulo: Memoria\nb\n');
});

test('mergeText: un archivo creado por los dos lados solo marca lo que difiere (zealous)', () => {
  const nos = '\\documentclass{article}\n\\begin{document}\nHola mundo.\n\\end{document}\n';
  const ellos = '\\documentclass{article}\n\\begin{document}\nChao mundo.\n\\end{document}\n';
  const r = M.mergeText('', nos, ellos);
  assert.equal(r.conflicts, 1);
  assert.ok(r.text.startsWith('\\documentclass{article}\n\\begin{document}\n<<<<<<< '), r.text);
  assert.ok(r.text.endsWith('>>>>>>> GitHub\n\\end{document}\n'), r.text);
});

test('mergeText: sin salto final, las marcas siguen en su propia línea', () => {
  const r = M.mergeText('x', 'y', 'z');
  assert.equal(r.text, '<<<<<<< ColabTeX\ny\n=======\nz\n>>>>>>> GitHub\n');
});

test('conflictBlocks: un bloque a medio resolver no cuenta', () => {
  assert.equal(M.conflictBlocks('<<<<<<< a\nx\n=======\ny\n').length, 0);
  assert.equal(M.conflictBlocks('texto con ======= en medio\n').length, 0);
  assert.equal(M.hasConflicts('<<<<<<< a\nx\n=======\ny\n>>>>>>> b'), true);
});

test('gitBlobSha: igual que `git hash-object`', async () => {
  const git = s => crypto.createHash('sha1').update(`blob ${Buffer.byteLength(s)}\0`).update(s).digest('hex');
  for (const s of ['', 'hola\n', 'ñandú — π\n']) assert.equal(await M.gitBlobSha(s), git(s));
  assert.equal(await M.gitBlobSha(''), 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391');
});

test('Texto o binario, rutas y nombres', () => {
  assert.equal(M.decodeText('a.tex', new TextEncoder().encode('hola')), 'hola');
  assert.equal(M.decodeText('a.png', new TextEncoder().encode('hola')), null);
  assert.equal(M.decodeText('README', new Uint8Array([104, 0, 105])), null);
  assert.equal(M.decodeText('x.dat', new Uint8Array([0xff, 0xfe, 0x41])), null);
  assert.equal(M.normDir('/tesis//cap1/ '), 'tesis/cap1');
  assert.equal(M.fromRepoPath('tesis', 'tesis/main.tex'), 'main.tex');
  assert.equal(M.fromRepoPath('tesis', 'otra/main.tex'), null);
  assert.equal(M.fromRepoPath('tesis', 'tesis2/main.tex'), null);
  assert.ok(M.validRepo('cstappung/mi-tesis'));
  assert.ok(!M.validRepo('../etc'));
  assert.ok(M.validBranch('feature/capitulo-2'));
  assert.ok(!M.validBranch('mal..rama'));
  assert.ok(!M.validBranch('con espacio'));
});

/* ============================================================
   El motor (sync.js) contra un GitHub de mentira en memoria: objetos de
   git de verdad (blobs con su SHA, árboles, commits con padres) y una
   ref que solo avanza si es avance rápido, como la API.
   ============================================================ */
const S = carga('src/github/sync.js');
const Y = require('yjs');
const te = new TextEncoder(), td = new TextDecoder();

function gitHubFalso() {
  const blobs = new Map(), trees = new Map(), commits = new Map(), refs = new Map();
  let n = 0;
  const sha1 = s => crypto.createHash('sha1').update(s).digest('hex');
  const blobSha = b => crypto.createHash('sha1').update(`blob ${b.byteLength}\0`).update(Buffer.from(b)).digest('hex');
  const putBlob = b => { const s = blobSha(b); blobs.set(s, b); return s; };
  const putTree = list => { const s = sha1('tree' + n++ + JSON.stringify(list)); trees.set(s, list); return s; };
  const putCommit = (tree, parents, message) => { const s = sha1('commit' + n++); commits.set(s, { tree, parents, message }); return s; };
  const ancestro = (a, b) => { if (!a) return true; const q = [b]; while (q.length) { const x = q.pop(); if (x === a) return true; q.push(...(commits.get(x)?.parents || [])); } return false; };
  const filesOf = commit => { const m = new Map(); for (const e of trees.get(commits.get(commit).tree)) m.set(e.path, td.decode(blobs.get(e.sha))); return m; };
  const gh = {
    hooks: {},
    refs, filesOf,
    llamadas: 0,
    async head(full, br) {
      gh.llamadas++;
      if (!refs.size) return { empty: true };
      if (!refs.has(br)) return { missing: true };
      return { sha: refs.get(br) };
    },
    async commit(full, sha) { if (!commits.has(sha)) throw Object.assign(new Error('No commit found'), { status: 404 }); return { tree: { sha: commits.get(sha).tree } }; },
    olvidar(sha) { commits.delete(sha); },
    async tree(full, sha) { return { tree: trees.get(sha).map(e => Object.assign({ type: 'blob' }, e)), truncated: false }; },
    async blob(full, sha) { if (gh.hooks.blob) gh.hooks.blob(sha); return blobs.get(sha); },
    async createBlob(full, bytes) { if (!refs.size) throw Object.assign(new Error('vacío'), { status: 409 }); return { sha: putBlob(bytes) }; },
    async createTree(full, base, entries) {
      const m = new Map((base ? trees.get(base) : []).map(e => [e.path, e]));
      for (const e of entries) {
        if (e.sha === null) { if (!m.has(e.path)) throw Object.assign(new Error('no existe ' + e.path), { status: 422 }); m.delete(e.path); continue; }
        const sha = e.content != null ? putBlob(te.encode(e.content)) : e.sha;
        m.set(e.path, { path: e.path, mode: e.mode, sha, size: blobs.get(sha).byteLength });
      }
      return { sha: putTree([...m.values()]) };
    },
    async createCommit(full, message, tree, parents) { return { sha: putCommit(tree, parents, message) }; },
    async updateRef(full, br, sha) {
      if (!ancestro(refs.get(br), sha)) throw Object.assign(new Error('Update is not a fast forward'), { status: 422 });
      refs.set(br, sha); return {};
    },
    async createRef(full, br, sha) { refs.set(br, sha); return {}; },
    async putFile(full, path, bytes, message, br) {
      const s = putBlob(bytes);
      const c = putCommit(putTree([{ path, mode: '100644', sha: s, size: bytes.byteLength }]), [], message);
      refs.set(br, c); return { commit: { sha: c } };
    },
    async compare() { return { commits: [], ahead_by: 0 }; },
    /* Otra persona sube desde su PC: cambios {ruta: texto|Uint8Array|null}. */
    otroPush(cambios, br = 'main') {
      const prev = refs.get(br);
      const m = new Map(prev ? trees.get(commits.get(prev).tree).map(e => [e.path, e]) : []);
      for (const [p, v] of Object.entries(cambios)) {
        if (v === null) { m.delete(p); continue; }
        const b = typeof v === 'string' ? te.encode(v) : v;
        m.set(p, { path: p, mode: '100644', sha: putBlob(b), size: b.byteLength });
      }
      refs.set(br, putCommit(putTree([...m.values()]), prev ? [prev] : [], 'otro'));
    }
  };
  return gh;
}

/* Un proyecto de ColabTeX de mentira: Y.Doc + binarios en memoria. */
function proyecto(textos = {}, binarios = {}) {
  const ydoc = new Y.Doc();
  const yFiles = ydoc.getMap('files');
  for (const [p, t] of Object.entries(textos)) { const y = new Y.Text(); y.insert(0, t); yFiles.set(p, y); }
  const bins = new Map(Object.entries(binarios).map(([p, b]) => [p, b]));
  let ver = 0;
  const io = {
    ydoc, yFiles, yFolders: ydoc.getMap('folders'),
    user: () => ({ uid: 'u1', name: 'Ana' }),
    readOnly: () => false,
    assets: () => [...bins].map(([name, b]) => ({ name, key: name + '#' + ver, size: b.byteLength, loc: 'storage' })),
    isLinked: () => false,
    assetBytes: async a => bins.get(a.name),
    uploadAsset: async (p, b) => { bins.set(p, b); ver++; },
    deleteAsset: async a => { bins.delete(a.name); },
    refreshAssets: async () => {},
    lockWaitMs: 5
  };
  const git = S.createGitSync(io);
  const texto = p => yFiles.get(p) && yFiles.get(p).toString();
  const editar = (p, de, a) => { const y = yFiles.get(p); const s = y.toString(); const i = s.indexOf(de); assert.ok(i >= 0, de); y.delete(i, de.length); y.insert(i, a); };
  return { ydoc, yFiles, bins, io, git, texto, editar };
}

const MAIN = '\\documentclass{article}\n\\begin{document}\nIntroducción.\n\nDesarrollo.\n\nConclusión.\n\\end{document}\n';
const png = new Uint8Array([137, 80, 78, 71, 1, 2, 3]);

test('Motor: primer push a un repo vacío, luego sin cambios', async () => {
  const gh = gitHubFalso();
  const P = proyecto({ 'main.tex': MAIN, 'refs.bib': '@book{a,}\n' }, { 'img/logo.png': png });
  P.git.link({ repo: 'yo/tesis', branch: 'main', dir: '' });
  const r = await P.git.push(gh, 'Primer commit');
  assert.equal(r.count, 3);
  const f = gh.filesOf(gh.refs.get('main'));
  assert.deepEqual([...f.keys()].sort(), ['img/logo.png', 'main.tex', 'refs.bib']);
  assert.equal(f.get('main.tex'), MAIN);
  assert.equal(P.git.config().base, gh.refs.get('main'));
  assert.deepEqual((await P.git.localChanges(gh)).changes, []);
  assert.deepEqual(await P.git.push(gh, 'otra vez'), { nothing: true });
});

test('Motor: cambios en sitios distintos de los dos lados se mezclan y se suben', async () => {
  const gh = gitHubFalso();
  gh.otroPush({ 'main.tex': MAIN, 'otro.tex': 'x\n' });
  const P = proyecto();
  P.git.link({ repo: 'yo/tesis', branch: 'main', dir: '' });
  const p1 = await P.git.pull(gh);
  assert.deepEqual(p1.added.sort(), ['main.tex', 'otro.tex']);
  P.editar('main.tex', 'Conclusión.', 'Conclusión final.');
  gh.otroPush({ 'main.tex': MAIN.replace('Introducción.', 'Introducción breve.') });
  await assert.rejects(P.git.push(gh, 'x'), e => e.code === 'NEED_PULL');
  const r = await P.git.sync(gh, 'Mi conclusión');
  assert.deepEqual(r.pull.merged, ['main.tex']);
  assert.ok(r.push.commit);
  const esperado = MAIN.replace('Introducción.', 'Introducción breve.').replace('Conclusión.', 'Conclusión final.');
  assert.equal(P.texto('main.tex'), esperado);
  assert.equal(gh.filesOf(gh.refs.get('main')).get('main.tex'), esperado);
});

test('Motor: conflicto real → marcas, push bloqueado, se resuelve y se sube', async () => {
  const gh = gitHubFalso();
  gh.otroPush({ 'main.tex': MAIN });
  const P = proyecto();
  P.git.link({ repo: 'yo/tesis', branch: 'main', dir: '' });
  await P.git.pull(gh);
  P.editar('main.tex', 'Desarrollo.', 'Desarrollo (versión Ana).');
  gh.otroPush({ 'main.tex': MAIN.replace('Desarrollo.', 'Desarrollo (versión Beto).') });
  const r = await P.git.sync(gh, 'x');
  assert.equal(r.stopped, true);
  assert.deepEqual(r.pull.conflicts, ['main.tex']);
  assert.match(P.texto('main.tex'), /<<<<<<< ColabTeX\nDesarrollo \(versión Ana\)\.\n=======\nDesarrollo \(versión Beto\)\.\n>>>>>>> GitHub \(/);
  await assert.rejects(P.git.push(gh, 'x'), e => e.code === 'CONFLICTS');
  // resolver a mano también vale: sin marcas, el conflicto desaparece solo
  await P.git.resolve(gh, 'main.tex', 'theirs');
  assert.equal(P.texto('main.tex'), MAIN.replace('Desarrollo.', 'Desarrollo (versión Beto).'));
  assert.deepEqual(P.git.conflicts(), []);
  const s = await P.git.push(gh, 'resuelto');
  assert.ok(s.nothing, 'lo resuelto es justo lo de GitHub: nada que subir');
});

test('Motor: borrar sin cambios se propaga; borrar algo editado es conflicto', async () => {
  const gh = gitHubFalso();
  gh.otroPush({ 'main.tex': MAIN, 'a.tex': 'a\n', 'b.tex': 'b\n' });
  const P = proyecto();
  P.git.link({ repo: 'yo/tesis', branch: 'main', dir: '' });
  await P.git.pull(gh);
  P.editar('b.tex', 'b', 'b editado');
  gh.otroPush({ 'a.tex': null, 'b.tex': null });
  const r = await P.git.pull(gh);
  assert.deepEqual(r.deleted, ['a.tex']);
  assert.deepEqual(r.conflicts, ['b.tex']);
  assert.equal(P.texto('b.tex'), 'b editado\n', 'lo editado se conserva');
  await P.git.resolve(gh, 'b.tex', 'keep');
  const s = await P.git.push(gh, 'me quedo con b');
  assert.ok(s.commit);
  assert.equal(gh.filesOf(gh.refs.get('main')).get('b.tex'), 'b editado\n');
});

test('Motor: binarios — traer uno nuevo, subir uno re-subido con el mismo tamaño', async () => {
  const gh = gitHubFalso();
  gh.otroPush({ 'main.tex': MAIN, 'fig/a.png': png });
  const P = proyecto();
  P.git.link({ repo: 'yo/tesis', branch: 'main', dir: '' });
  await P.git.pull(gh);
  assert.deepEqual([...P.bins.keys()], ['fig/a.png']);
  assert.deepEqual((await P.git.localChanges(gh)).changes, []);
  // la misma figura re-subida con otro contenido y el MISMO tamaño
  const otra = new Uint8Array([137, 80, 78, 71, 9, 9, 9]);
  await P.io.uploadAsset('fig/a.png', otra);
  P.git.markDirty('fig/a.png');
  assert.deepEqual((await P.git.localChanges(gh)).changes.map(c => c.path), ['fig/a.png']);
  await P.git.push(gh, 'figura nueva');
  const sha = gh.refs.get('main');
  assert.deepEqual([...(await gh.blob('', (await gh.tree('', (await gh.commit('', sha)).tree.sha)).tree.find(e => e.path === 'fig/a.png').sha))], [...otra]);
});

test('Motor: vincular con archivos en los dos lados mezcla, y solo marca lo que difiere', async () => {
  const gh = gitHubFalso();
  gh.otroPush({ 'main.tex': MAIN.replace('Introducción.', 'Intro de GitHub.'), 'solo-github.tex': 'g\n' });
  const P = proyecto({ 'main.tex': MAIN.replace('Introducción.', 'Intro de ColabTeX.'), 'solo-colab.tex': 'c\n' });
  P.git.link({ repo: 'yo/tesis', branch: 'main', dir: '' });
  const r = await P.git.pull(gh);
  assert.deepEqual(r.added, ['solo-github.tex']);
  assert.deepEqual(r.conflicts, ['main.tex']);
  const t = P.texto('main.tex');
  assert.ok(t.startsWith('\\documentclass{article}\n\\begin{document}\n<<<<<<< ColabTeX\nIntro de ColabTeX.\n=======\nIntro de GitHub.\n>>>>>>> '), t);
  assert.ok(t.endsWith('\nDesarrollo.\n\nConclusión.\n\\end{document}\n'), t);
  await P.git.resolve(gh, 'main.tex', 'ours');
  await P.git.push(gh, 'unir');
  const f = gh.filesOf(gh.refs.get('main'));
  assert.deepEqual([...f.keys()].sort(), ['main.tex', 'solo-colab.tex', 'solo-github.tex']);
});

test('Motor: lo que se escribe DURANTE un pull no se pierde', async () => {
  const gh = gitHubFalso();
  gh.otroPush({ 'main.tex': MAIN });
  const P = proyecto();
  P.git.link({ repo: 'yo/tesis', branch: 'main', dir: '' });
  await P.git.pull(gh);
  gh.otroPush({ 'main.tex': MAIN.replace('Introducción.', 'Introducción de GitHub.') });
  // mientras se descarga lo de GitHub, alguien escribe en el mismo archivo
  gh.hooks.blob = () => { gh.hooks.blob = null; P.editar('main.tex', 'Conclusión.', 'Conclusión tecleada a mitad del pull.'); };
  const r = await P.git.pull(gh);
  assert.deepEqual(r.conflicts, []);
  assert.equal(P.texto('main.tex'), MAIN.replace('Introducción.', 'Introducción de GitHub.').replace('Conclusión.', 'Conclusión tecleada a mitad del pull.'));
});

test('Motor: carpeta dentro del repo y archivos con CRLF', async () => {
  const gh = gitHubFalso();
  gh.otroPush({ 'README.md': 'raíz\n', 'tesis/main.tex': 'uno\r\ndos\r\n' });
  const P = proyecto();
  P.git.link({ repo: 'yo/mono', branch: 'main', dir: 'tesis' });
  await P.git.pull(gh);
  assert.deepEqual([...P.yFiles.keys()], ['main.tex'], 'lo de fuera de la carpeta no entra');
  assert.equal(P.texto('main.tex'), 'uno\ndos\n');
  assert.deepEqual((await P.git.localChanges(gh)).changes, [], 'normalizar el fin de línea no es un cambio');
  P.editar('main.tex', 'dos', 'DOS');
  await P.git.push(gh, 'crlf');
  const f = gh.filesOf(gh.refs.get('main'));
  assert.equal(f.get('tesis/main.tex'), 'uno\r\nDOS\r\n');
  assert.equal(f.get('README.md'), 'raíz\n');
});

test('Motor: un repo vaciado allá no borra nada aquí; el cerrojo de otra persona frena', async () => {
  const gh = gitHubFalso();
  const P = proyecto({ 'main.tex': MAIN });
  P.git.link({ repo: 'yo/tesis', branch: 'main', dir: '' });
  const r = await P.git.pull(gh);
  assert.equal(r.emptyRemote, true);
  assert.equal(P.texto('main.tex'), MAIN);
  P.ydoc.getMap('github').set('lock', { uid: 'otra', name: 'Beto', until: Date.now() + 60000, nonce: 'z' });
  await assert.rejects(P.git.push(gh, 'x'), /Beto está sincronizando/);
});

test('Motor: si la base desaparece (push --force), lo dice claro en vez de mezclar mal', async () => {
  const gh = gitHubFalso();
  gh.otroPush({ 'main.tex': MAIN });
  const P = proyecto();
  P.git.link({ repo: 'yo/tesis', branch: 'main', dir: '' });
  await P.git.pull(gh);
  const base = P.git.config().base;
  gh.olvidar(base);
  gh.refs.delete('main');
  gh.otroPush({ 'main.tex': 'reescrito\n' });
  const P2 = proyecto();      // otra pestaña: sin la caché de árboles de la primera
  P2.ydoc.getMap('github').set('repo', 'yo/tesis');
  P2.ydoc.getMap('github').set('branch', 'main');
  P2.ydoc.getMap('github').set('base', base);
  await assert.rejects(P2.git.pull(gh), e => e.code === 'BASE_GONE');
});

test('Cuenta: si Firebase no puede vincular GitHub, se usa igual el token que trae el error', () => {
  const A = carga('src/github/api.js');
  const conToken = code => ({ code, customData: { _tokenResponse: { providerId: 'github.com', oauthAccessToken: 'gho_tokenRescatado' } } });
  // el correo de esa cuenta de GitHub ya es de OTRA cuenta del sitio (el error que se vio)
  assert.equal(A.tokenDeError(conToken('auth/email-already-in-use')), 'gho_tokenRescatado');
  assert.equal(A.tokenDeError(conToken('auth/credential-already-in-use')), 'gho_tokenRescatado');
  assert.equal(A.tokenDeError(conToken('auth/account-exists-with-different-credential')), 'gho_tokenRescatado');
  // otros errores no se tragan, y sin token tampoco
  assert.equal(A.tokenDeError(conToken('auth/popup-closed-by-user')), null);
  assert.equal(A.tokenDeError({ code: 'auth/email-already-in-use', customData: {} }), null);
  assert.equal(A.tokenDeError(null), null);
});
