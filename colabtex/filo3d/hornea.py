"""Calcula la luz de un nivel con Cycles y lo empaqueta para el juego.

    python hornea.py traza.json <carpeta niveles/> [lado=2048] [muestras=48] [sectores=0,1,2…]

Por sector deja <id>-<k>.webp (luz, (L/8)^(1/3)) y <id>-<k>d.webp (de dónde viene
la luz, para que el relieve y el mojado respondan a cada letrero). Al terminar
escribe <id>.bin (la malla en columnas, comprimida) y <id>.json. Con muestras=0
no calcula nada: solo vuelve a empaquetar la malla (sirve si no cambió la forma)."""
import sys, json, math, os, time, zlib, warnings, numpy as np, cv2
from malla import GRUPOS, empaca
from viste import viste, viste_tramos, COL
from texturas import CAPAS
warnings.filterwarnings('ignore')
T0 = json.load(open(sys.argv[1])); SAL = sys.argv[2]; LADO = int(sys.argv[3]) if len(sys.argv) > 3 else 2048; SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 48
os.makedirs(SAL, exist_ok=True)
import importlib
T0.setdefault('aparte', 1000); PEN = T0['id'] == 'apagon'                      # el barrio sin luz (penumbra.py)
if PEN: import penumbra
V = (penumbra.viste_penumbra if PEN else importlib.import_module(T0['tema']).viste_tramos if T0.get('tema') else viste_tramos if 'tramos' in T0 else viste)(T0); MS = V['mallas']; ID = T0['id']; CUALES = [int(q) for q in sys.argv[5].split(',')] if len(sys.argv) > 5 else range(len(MS))
B = lambda p: (p[0], -p[2], p[1])
ALB = dict(techo=.10, loseta=.15, hormigon=.13, tabla=.12, revoque=.36, ladrillo=(.13, .04, .03), pintado=.38, mosaico=.2, chapa=.25, plancha=.2, acero=.06, rombo=.12, madera=(.15, .12, .09), lona=.35)
print('empaque'); EMP = [empaca(M, LADO) for M in MS]; print('texel', [round(e[1], 3) for e in EMP])

def suaviza(a, pos):
    """quita el grano del cálculo cara por cara: así la luz de una no se mezcla con la vecina del mapa"""
    g = np.log(np.maximum(a, 1e-3)); e = LADO/2048
    for x, y, w, h, _ in pos:
        if min(w, h) < 4: continue
        t = g[y:y+h, x:x+w].copy(); m = min(w, h); t = cv2.medianBlur(t, 5 if m > 20 else 3)
        if m > 8: t = cv2.bilateralFilter(t, 0, 1.1, max(1.2, 2.6*e), borderType=cv2.BORDER_REPLICATE); t = cv2.GaussianBlur(t, (0, 0), max(.7, 1.3*e), borderType=cv2.BORDER_REPLICATE)
        g[y:y+h, x:x+w] = t
    return np.exp(g)

def hornea(k):
    import bpy, mathutils
    from mathutils.bvhtree import BVHTree
    M = MS[k]; lu, tx, pos = EMP[k]; t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.samples = SPP; S.cycles.max_bounces = 5; S.cycles.diffuse_bounces = 4; S.cycles.use_denoising = False
    img = bpy.data.images.new('luz', LADO, LADO, float_buffer=True, alpha=False)
    def mate(nombre, emite=None, dest=False):
        m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = .8
        a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'col'; nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
        if emite: nt.links.new(a.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emite; b.inputs['Base Color'].default_value = (0, 0, 0, 1)
        if dest: t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; nt.nodes.active = t
        return m
    def objeto(nombre, G, mat, uv=None):
        n = len(G['p'])//4
        if not n: return None
        me = bpy.data.meshes.new(nombre); me.vertices.add(n*4); me.vertices.foreach_set('co', np.array([B(p) for p in G['p']], np.float32).ravel()); me.loops.add(n*4); me.loops.foreach_set('vertex_index', np.arange(n*4, dtype=np.int32)); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n*4, 4, dtype=np.int32)); me.update(calc_edges=True)
        if uv is not None: me.uv_layers.new(name='luz').data.foreach_set('uv', np.array(uv, np.float32).ravel())
        if nombre[0] == 'c': c = np.array([(1*q[0], .60*q[0], .30*q[0], 1) for q in G['c']], np.float32)
        else: c = np.array([(*[a*t for a, t in zip(ALB[CAPAS[kk]] if isinstance(ALB[CAPAS[kk]], tuple) else (ALB[CAPAS[kk]],)*3, q)], 1) for kk, q in zip(G['k'], G['c'])], np.float32)
        me.color_attributes.new('col', 'FLOAT_COLOR', 'CORNER').data.foreach_set('color', c.ravel()); me.materials.append(mat); o = bpy.data.objects.new(nombre, me); S.collection.objects.link(o); return o
    pared, dest, cuarto = mate('pared'), mate('dest', dest=True), mate('cuarto', 1.6)
    J = dict(p=M.g['pbr']['p']+M.g['fino']['p'], c=M.g['pbr']['c']+M.g['fino']['c'], k=M.g['pbr']['k']+M.g['fino']['k'])
    ob = objeto('este', J, dest, lu['pbr']+lu['fino']); objeto('cuartos', M.g['cuarto'], cuarto)
    # la vía del tren pasa de largo: no se alumbran ella y los vagones; ella sí con sus propias repeticiones
    cerca = [] if M.via or 'tramos' in T0 else [j for j in (k-1, k+1) if 0 <= j < len(MS) and not MS[j].via]
    for j in cerca:
        objeto('vecino', MS[j].g['pbr'], pared)
        objeto('cvecino', MS[j].g['cuarto'], cuarto)
    # torres de alrededor: tapan cielo y devuelven un resto de luz de ventanas
    P = np.array(J['p']); lo, hi = P.min(0)-40, P.max(0)+40; tv, tf = [], []
    for x, up, z, w, h, d, *_ in V['torres']:
        if lo[0] < x < hi[0] and lo[2] < z < hi[2]:
            i = len(tv); tv += [B((x+a*w/2, y, z+e*d/2)) for y in (up-h, up) for a, e in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; tf += [(i, i+1, i+5, i+4), (i+1, i+2, i+6, i+5), (i+2, i+3, i+7, i+6), (i+3, i, i+4, i+7), (i+4, i+5, i+6, i+7)]
    if tv:
        me = bpy.data.meshes.new('t'); me.from_pydata(tv, [], tf); m = bpy.data.materials.new('torre'); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (.07, .07, .08, 1); b.inputs['Emission Color'].default_value = (.5, .30, .28, 1); b.inputs['Emission Strength'].default_value = .07; me.materials.append(m); S.collection.objects.link(bpy.data.objects.new('t', me))
    LU = [q for j in cerca+[k] for q in MS[j].luces]
    if M.via: LU += [dict(q, p=[q['p'][0], q['p'][1], q['p'][2]+d]) for q in M.luces if min(q['c']) > .5 for d in (-M.via, M.via)]   # del tramo vecino solo la luz blanca: la de los letreros cambia de color de un tramo a otro
    LU = [q for q in LU if lo[0]+20 < q['p'][0] < hi[0]-20 and lo[2]+20 < q['p'][2] < hi[2]-20]
    if PEN: LU = LU+[dict(q, fila=1) for q in M.fila]
    for q in LU:
        d = bpy.data.lights.new('fila' if q.get('fila') else 'l', 'AREA'); d.shape = 'RECTANGLE'; n = q['n']; d.energy = 11*q['pot']; d.color = q['c']; eje = q.get('eje')
        N_ = mathutils.Vector(B(n)); X_ = mathutils.Vector(B([1 if i == eje else 0 for i in range(3)])) if eje is not None else mathutils.Vector(B((n[2], 0, -n[0]) if abs(n[1]) < .5 else (1, 0, 0))); X_.normalize(); Z_ = -N_
        if abs(X_.dot(Z_)) > .5: X_ = mathutils.Vector((0, 0, 1))
        Y_ = Z_.cross(X_); d.size = max(.02, q['w']); d.size_y = max(.02, q['d']); o = bpy.data.objects.new(d.name, d); o.hide_render = bool(q.get('fila')); d.spread = min(math.pi, q.get('foco', math.pi)); o.matrix_world = mathutils.Matrix((X_, Y_, Z_)).transposed().to_4x4(); o.location = B(q['p']); S.collection.objects.link(o)
    # noche nublada: resplandor violeta en el horizonte y calor que sube desde la calle
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = next(x for x in nt.nodes if x.type == 'BACKGROUND'); tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sp.inputs[0]); mr = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(sp.outputs['Z'], mr.inputs[0]); mr.inputs[1].default_value = -1; r = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(mr.outputs[0], r.inputs[0])
    e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.26, .13, .10, 1); e[1].position = 1; e[1].color = (.050, .060, .115, 1)
    for p, c in ((.5, (.20, .10, .20)), (.62, (.10, .085, .185))): x = e.new(p); x.color = (*c, 1)
    if PEN:   # noche despejada: cielo azul muy bajo y la luna al fondo, que recorta las siluetas
        for x in list(e)[1:-1]: e.remove(x)
        for j, (p, c) in enumerate(penumbra.MUNDO['cielo']): x = e[0] if j == 0 else e[-1] if j == len(penumbra.MUNDO['cielo'])-1 else e.new(p); x.position = p; x.color = (*c, 1)
        d = bpy.data.lights.new('luna', 'SUN'); d.energy = penumbra.MUNDO['luna_fuerza']; d.color = penumbra.MUNDO['luna_color']; d.angle = .03; o = bpy.data.objects.new('luna', d); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = mathutils.Vector(B(penumbra.MUNDO['luna'])).to_track_quat('Z', 'Y'); S.collection.objects.link(o)
    bg.inputs['Strength'].default_value = penumbra.MUNDO['fuerza'] if PEN else 1.35*V.get('cielo', 1); nt.links.new(r.outputs[0], bg.inputs[0])
    bpy.context.view_layer.objects.active = ob; ob.select_set(True); b = S.render.bake; b.use_pass_direct = True; b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 3
    bpy.ops.object.bake(type='DIFFUSE'); a = np.empty(LADO*LADO*4, np.float32); img.pixels.foreach_get(a); a = a.reshape(LADO, LADO, 4)[:, :, :3].copy(); print(k, 'luz', round(time.time()-t0), 's  media', a.mean(), flush=True)
    a = suaviza(a, pos)
    cv2.imwrite(f'{SAL}/{ID}-{k}.webp', (np.flipud(np.clip(a[:, :, ::-1]/8, 0, 1)**(1/3))*255+.5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 78 if PEN else 64 if ID == 'canales' else 82])
    if PEN and M.fila:   # la misma cuadra con solo los faroles del tablero, a la mitad del tamaño: el juego la suma al encenderlos
        t0 = time.time()
        for o in S.objects:
            if o.type == 'LIGHT': o.hide_render = not o.name.startswith('fila')
            if o.name.startswith('cuartos'): o.hide_render = True
        bg.inputs['Strength'].default_value = 0; H = LADO//2; im2 = bpy.data.images.new('fila', H, H, float_buffer=True, alpha=False)
        for x in dest.node_tree.nodes:
            if x.type == 'TEX_IMAGE': x.image = im2
        bpy.ops.object.bake(type='DIFFUSE'); a = np.empty(H*H*4, np.float32); im2.pixels.foreach_get(a); a = suaviza(a.reshape(H, H, 4)[:, :, :3].copy(), [(x//2, y//2, max(1, w//2), max(1, h//2), 0) for x, y, w, h, _ in pos])
        cv2.imwrite(f'{SAL}/{ID}-{k}f.webp', (np.flipud(np.clip(a[:, :, ::-1]/8, 0, 1)**(1/3))*255+.5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 78]); print(k, 'fila', round(time.time()-t0), 's', flush=True)
    # ---- dirección de la luz: suma de los letreros que cada punto alcanza a ver
    t0 = time.time(); Q = LADO//2; D = np.zeros((Q, Q, 3), np.float32)+.5; vs = [p for p in J['p']]; bv = BVHTree.FromPolygons([mathutils.Vector(p) for p in M.g['pbr']['p']], [(i, i+1, i+2, i+3) for i in range(0, len(M.g['pbr']['p']), 4)])
    lp = np.array([q['p'] for q in LU]); ln = np.array([q['n'] for q in LU]); lw = np.array([q['pot']*max(q['c'][0]*.3+q['c'][1]*.6+q['c'][2]*.1, .2) for q in LU]); la = np.array([q['w']*q['d'] for q in LU]); nb = 0
    G = M.g['pbr']; L = lu['pbr']
    for i in range(0, len(G['p']), 4):
        u = np.array(L[i:i+4])*Q; x0, y0 = np.floor(u.min(0)).astype(int); x1, y1 = np.ceil(u.max(0)).astype(int)
        if (x1-x0)*(y1-y0) < 12: continue
        p0, p1, p3 = (np.array(G['p'][i+j]) for j in (0, 1, 3)); n = np.array(G['n'][i]); du, dv = u[1]-u[0], u[3]-u[0]; det = du[0]*dv[1]-du[1]*dv[0]
        if abs(det) < 1e-6: continue
        yy, xx = np.mgrid[y0:min(Q, y1), x0:min(Q, x1)]; ex, ey = xx.ravel()+.5-u[0][0], yy.ravel()+.5-u[0][1]; s_, t_ = np.clip((ex*dv[1]-ey*dv[0])/det, .01, .99), np.clip((ey*du[0]-ex*du[1])/det, .01, .99); X = p0+s_[:, None]*(p1-p0)+t_[:, None]*(p3-p0)
        c = X.mean(0); r = np.linalg.norm(X-c, axis=1).max(); cer = np.nonzero(np.linalg.norm(lp-c, axis=1) < r+13)[0]
        if not len(cer): continue
        W = lp[cer][None]-X[:, None]; dd = np.linalg.norm(W, axis=2); W /= dd[..., None]; e = lw[cer]*np.clip(W@n, 0, 1)*np.clip(-(W*ln[cer][None]).sum(2)+.05, 0, 1)/(dd*dd+la[cer]*.5+.05)
        for j in np.argwhere(e > np.maximum(e.max(1, keepdims=True)*.12, .02)):
            q, l = j; o = X[q]+n*.03; nb += 1; h = bv.ray_cast(o, W[q, l], dd[q, l]-.25)
            if h[0] is not None: e[q, l] = 0
        v = (e[..., None]*W).sum(1); tot = e.sum(1)+.10; v /= tot[:, None]; D[yy.ravel(), xx.ravel()] = v*.5+.5
    D = cv2.GaussianBlur(D, (3, 3), 0); cv2.imwrite(f'{SAL}/{ID}-{k}d.webp', (np.flipud(D[:, :, ::-1])*255+.5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 80]); print(k, 'dirección', round(time.time()-t0), 's', nb, 'rayos', flush=True)
if SPP:
    for k in CUALES: hornea(k)

# ---- malla en columnas: cada cuadro guarda su primera esquina y diferencias, casi todo ceros
def columnas(k):
    M = MS[k]; lu = EMP[k][0]; todo = [p for G in M.g.values() for p in G['p']]; P = np.array(todo); o = P.min(0); e = (P.max(0)-o).max()/65535; info = dict(o=[round(float(v), 4) for v in o], e=float(e), caja=[[round(float(v), 2) for v in P.min(0)], [round(float(v), 2) for v in P.max(0)]], n={}); out = []
    def esq(a, dt):   # (nq,4,c) → p0, p1−p0, p3−p0, p2−p1−p3+p0
        a = a.astype(np.int64); r = np.concatenate([a[:, 0], a[:, 1]-a[:, 0], a[:, 3]-a[:, 0], a[:, 2]-a[:, 1]-a[:, 3]+a[:, 0]], 1); r[1:, :a.shape[2]] = r[1:, :a.shape[2]]-r[:-1, :a.shape[2]]; r = (r & 0xffff).astype(np.uint16).T; out.append((r & 255).astype(np.uint8).tobytes()); out.append((r >> 8).astype(np.uint8).tobytes())
    for g in GRUPOS:
        G = M.g[g]; n = len(G['p'])//4; info['n'][g] = n
        if not n: continue
        esq(np.rint((np.array(G['p'])-o)/e).reshape(n, 4, 3), 0); uv = np.array(G['uv']).reshape(n, 4, 2)
        if g in ('pbr', 'fino'): uv = uv-np.floor(uv.min(1, keepdims=True)); esq(np.rint(uv*1024), 0)
        else: esq(np.rint(uv*16384), 0)
        N = np.rint(np.array(G['n']).reshape(n, 4, 3)*127).astype(np.int8); out.append(np.concatenate([N[:, 0], N[:, 1]-N[:, 0]], 1).T.astype(np.int8).tobytes())
        if g in ('pbr', 'fino', 'calco'): esq(np.rint(np.array(lu[g]).reshape(n, 4, 2)*65535), 0)
        t = np.array(G['c'])[::4]; out.append(np.clip(np.rint(t*(85 if g == 'cuarto' else 40 if g == 'luz' else 127)), 0, 255).astype(np.uint8).T.tobytes()); out.append(np.array(G['k'][::4], np.uint8).tobytes())
    return info, b''.join(out)
S, D = [], b''
for k in range(len(MS)): i, b = columnas(k); i['b'] = [len(D), len(b)]; i['via'] = MS[k].via; D += b; S.append(i)
z = zlib.compress(D, 9); open(f'{SAL}/{ID}.bin', 'wb').write(z)
r3 = lambda q: [round(float(v), 3) for v in q]
json.dump(dict(id=ID, sectores=S, torres=[[round(float(v), 2) for v in t] for t in V['torres']], halos=[r3(h) for h in V['halos']], vapor=[r3(h) for h in V['vapor']], **{k: [r3(h) for h in V[k]] for k in ('fans', 'ropa', 'chorros', 'palomas')}, corona=V['corona'], **({'nave': V['nave']} if V.get('nave') else {}), vuelta=V['vuelta'], **({'faroles': [r3(h) for h in V['faroles']], 'ranf': V['ranf']} if PEN else {}), tren=T0.get('tren'), **({'rangos': V['rangos'], 'aparte': T0['aparte']} if 'tramos' in T0 else {}), ruta=[r3(q) for q in V['ruta']], luces=[q for M in MS for q in M.luces]), open(f'{SAL}/{ID}.json', 'w'), separators=(',', ':'))
print('cuadros', [sum(i['n'].values()) for i in S], 'malla', round(len(D)/1e6, 2), '→', round(len(z)/1e6, 2), 'MB;  json', round(os.path.getsize(f'{SAL}/{ID}.json')/1e3), 'KB')
