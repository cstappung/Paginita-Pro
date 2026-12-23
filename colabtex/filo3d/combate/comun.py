"""FILO, modelos del combate: piezas, materiales, horneado y exportación.

Todo se modela en las coordenadas del juego (x derecha, y arriba, el frente es
−z, metros) y en pose de descanso. Cada pieza lleva su hueso y su material. Al
final se juntan en una sola malla con una textura horneada: color, relieve y
sombra/aspereza/metal. Así un rival completo es un solo dibujo en pantalla.

Necesita `pip install bpy numpy opencv-python-headless scikit-image`.
"""
import bpy, bmesh, gzip, json, math, os
import numpy as np
import cv2
from mathutils import Matrix, Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
SALE = os.path.normpath(os.path.join(AQUI, '../../../juegos/club/filo/combate'))
TMP = os.environ.get('FILO_TMP', '/tmp/filo-combate')
os.makedirs(TMP, exist_ok=True)

V = lambda *a: np.array(a, float)
def unit(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) or 1)


def aligera(ob, cuanto):
    """Quita triángulos. Al fundir vértices Blender promedia los números de
    hueso (el 4 y el 8 dan 6), así que después se copian del vértice original
    más cercano de la misma pieza."""
    from scipy.spatial import cKDTree
    def lee(k, t='f', z=1): a = np.empty(len(ob.data.vertices) * z, t); (ob.data.vertices if k == 'co' else ob.data.attributes[k].data).foreach_get('co' if k == 'co' else 'value', a); return a
    pos = lambda: np.c_[lee('co', 'f', 3).reshape(-1, 3), lee('pieza', 'i') * 10.0]
    antes = pos(); at = [(k, t, lee(k, t)) for k, t in (('hueso', 'i'), ('hueso2', 'i'), ('peso', 'f'))]
    bpy.context.view_layer.objects.active = ob; q = ob.modifiers.new('d', 'DECIMATE'); q.ratio = cuanto; q.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
    ix = cKDTree(antes).query(pos())[1]
    for k, t, x in at: ob.data.attributes[k].data.foreach_set('value', x[ix])

class Modelo:
    """Junta piezas. `m.piezas` es una lista de objetos de Blender."""

    def __init__(self, nombre):
        self.nombre = nombre; self.piezas = []; self.huesos = []; self.espejo = None
        bpy.ops.wm.read_factory_settings(use_empty=True)

    def hueso(self, nombre, pos, padre=-1):
        self.huesos.append(dict(n=nombre, p=[round(float(x), 5) for x in pos], padre=padre)); return len(self.huesos) - 1

    # ---- piezas ----
    def malla(self, v, f, hueso, clase, brillo=0, densidad=1.0, liso=38, peso=None, sub=0):
        me = bpy.data.meshes.new('p'); me.from_pydata([tuple(map(float, q)) for q in v], [], [tuple(map(int, q)) for q in f]); me.validate()
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        for q in bm.faces: q.smooth = True
        for e in bm.edges:
            if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(liso): e.smooth = False
        bm.to_mesh(me); bm.free()
        return self._pone(me, hueso, clase, brillo, densidad, peso)

    def _pone(self, me, hueso, clase, brillo, densidad, peso=None):
        n = len(me.vertices)
        for k, x in (('hueso', hueso), ('brillo', brillo), ('pieza', len(self.piezas))): me.attributes.new(k, 'INT', 'POINT').data.foreach_set('value', np.full(n, x, 'i'))
        me.attributes.new('densidad', 'FLOAT', 'POINT').data.foreach_set('value', np.full(n, densidad, 'f'))
        h2 = np.full(n, hueso, 'i'); w = np.ones(n, 'f')
        if peso is not None:
            co = np.empty(n * 3, 'f'); me.vertices.foreach_get('co', co); h1, h2, w = peso(co.reshape(-1, 3)); me.attributes['hueso'].data.foreach_set('value', h1.astype('i'))
        me.attributes.new('hueso2', 'INT', 'POINT').data.foreach_set('value', h2.astype('i'))
        me.attributes.new('claro', 'FLOAT', 'POINT'); me.attributes.new('peso', 'FLOAT', 'POINT').data.foreach_set('value', w.astype('f'))
        o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o); me.materials.append(material(clase)); self.piezas.append(o); return o

    def tramo(self, sec, hueso, clase, seg=20, arriba=(0, 0, 1), tapas=True, **k):
        """Cuerpo que une secciones [(centro, rx, ry, n)]: superelipses de
        exponente n (2 = óvalo, 4 = casi caja), a lo largo de sus centros."""
        c = [V(*s[0]) for s in sec]; v = []; f = []; a = np.linspace(0, 2 * math.pi, seg, endpoint=False) + math.pi / seg
        for i, s in enumerate(sec):
            t = unit(c[min(i + 1, len(c) - 1)] - c[max(i - 1, 0)]); y = V(*arriba); y = unit(y - t * y.dot(t)); x = np.cross(y, t)
            n = s[3] if len(s) > 3 else 2; g = s[4] if len(s) > 4 else 0
            for q in a:
                co, si = math.cos(q), math.sin(q); p = abs(co) ** (2 / n) * math.copysign(1, co) * s[1], abs(si) ** (2 / n) * math.copysign(1, si) * s[2]
                cg, sg = math.cos(g), math.sin(g); v.append(c[i] + x * (p[0] * cg - p[1] * sg) + y * (p[0] * sg + p[1] * cg))
        for i in range(len(sec) - 1):
            for j in range(seg): b = (j + 1) % seg; f.append((i * seg + j, i * seg + b, (i + 1) * seg + b, (i + 1) * seg + j))
        if tapas: f.append(tuple(range(seg))[::-1]); f.append(tuple((len(sec) - 1) * seg + j for j in range(seg)))
        return self.malla(v, f, hueso, clase, **k)

    def caja(self, w, h, d, pos, hueso, clase, rot=(0, 0, 0), bisel=.006, seg=2, afina=None, **k):
        """Caja con biseles. `afina` = (escala x, escala z) de la cara de arriba."""
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for q in bm.verts:
            q.co.x *= w; q.co.y *= h; q.co.z *= d
            if afina and q.co.y > 0: q.co.x *= afina[0]; q.co.z *= afina[1]
        if bisel: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bisel, .45 * min(w, h, d)), segments=seg, profile=.5, affect='EDGES')
        M = Matrix.Translation(pos) @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X') @ Matrix.Rotation(rot[2], 4, 'Z')
        v = [tuple(M @ q.co) for q in bm.verts]; bm.verts.index_update(); f = [[q.index for q in c.verts] for c in bm.faces]; bm.free()
        return self.malla(v, f, hueso, clase, **k)

    def torno(self, perfil, pos, eje, hueso, clase, seg=28, cierra=False, arco=None, **k):
        """Gira [(radio, avance)] alrededor de un eje. `cierra`: perfil cerrado (aros)."""
        t = unit(eje); r = V(0, 1, 0) if abs(t[1]) < .9 else V(1, 0, 0); x = unit(np.cross(r, t)); y = np.cross(t, x); v = []; f = []; m = len(perfil); P = V(*pos)
        ini, fin = arco or (0, 2 * math.pi); vuelta = arco is None; na = seg if vuelta else seg + 1
        for i in range(na):
            q = ini + (fin - ini) * i / seg; e = x * math.cos(q) + y * math.sin(q)
            for rr, a in perfil: v.append(P + e * rr + t * a)
        for i in range(seg):
            b = (i + 1) % na
            for j in range(m if cierra else m - 1): c = (j + 1) % m; f.append((i * m + j, b * m + j, b * m + c, i * m + c))
        if vuelta and not cierra:
            for j, s in ((0, 1), (m - 1, -1)):
                if perfil[j][0] > 1e-6: f.append(tuple(i * m + j for i in range(seg))[::s])
        if not vuelta: f.append(tuple(range(m))); f.append(tuple((na - 1) * m + j for j in range(m))[::-1])
        return self.malla(v, f, hueso, clase, **k)

    def cil(self, r, l, pos, eje, hueso, clase, seg=20, b=.004, r2=None, **k):
        r2 = r if r2 is None else r2; h = l / 2; b = min(b, r * .4, l * .3)
        return self.torno([(0, -h), (r - b, -h), (r, -h + b), (r2, h - b), (r2 - b, h), (0, h)], pos, eje, hueso, clase, seg, **k)

    def bola(self, r, pos, hueso, clase, seg=20, **k):
        return self.torno([(r * math.sin(a), -r * math.cos(a)) for a in np.linspace(0, math.pi, seg // 2 + 1)], pos, (0, 1, 0), hueso, clase, seg, **k)

    def aro(self, R, r, pos, eje, hueso, clase, seg=48, m=12, aplana=1, **k):
        return self.torno([(R + r * math.cos(a), r * aplana * math.sin(a)) for a in np.linspace(0, 2 * math.pi, m, endpoint=False)], pos, eje, hueso, clase, seg, cierra=True, **k)

    def tubo(self, pts, r, hueso, clase, n=16, seg=10, **k):
        """Cable por varios puntos (curva suave)."""
        P = [V(*p) for p in pts]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; s = []
        for i in range(1, len(P) - 2):
            for u in np.linspace(0, 1, n, endpoint=i == len(P) - 3):
                a, b, c, d = P[i - 1:i + 3]; s.append((.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3), r, r, 2))
        t = unit(s[-1][0] - s[0][0]); up = (0, 1, 0) if abs(t[1]) < .8 else (1, 0, 0)
        return self.tramo(s, hueso, clase, seg, arriba=up, **k)

    def tornillo(self, pos, eje, hueso, r=.007):
        self.torno([(0, .002), (r * .55, .002), (r * .55, .004), (r * .85, .004), (r, .002), (r, -.004)], pos, eje, hueso, 'acero', 12)

    # ---- de piezas a un archivo ----
    def cierra(self, lado=1024, muestras=16, cerca=.62, lejos=.2, hornea=True):
        ob = self._junta(); self._aligera(ob, cerca); self._uv(ob)
        if hornea: self._hornea(ob, lado, muestras)
        d = dict(huesos=self.huesos); b = self._exporta(ob, d, '')
        if lejos: self._aligera(ob, lejos / cerca); b += self._exporta(ob, d, 'l')
        open(f'{SALE}/{self.nombre}.bin', 'wb').write(gzip.compress(b, 9, mtime=0)); json.dump(d, open(f'{SALE}/{self.nombre}.json', 'w'), separators=(',', ':'))
        print(self.nombre, {k: v for k, v in d.items() if k[0] == 'n'}, os.path.getsize(f'{SALE}/{self.nombre}.bin') // 1024, 'KB')

    def _aligera(self, ob, cuanto):
        if cuanto >= 1: return
        aligera(ob, cuanto)

    def _junta(self):
        bpy.ops.object.select_all(action='DESELECT')
        for o in self.piezas: o.select_set(True)
        bpy.context.view_layer.objects.active = self.piezas[0]; bpy.ops.object.join(); ob = bpy.context.object
        ob.modifiers.new('t', 'TRIANGULATE').keep_custom_normals = True; bpy.ops.object.modifier_apply(modifier='t')
        print(self.nombre, 'triángulos', len(ob.data.polygons), 'vértices', len(ob.data.vertices)); return ob

    def _uv(self, ob):
        me = ob.data; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(58), island_margin=0, area_weight=.2); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
        n = len(me.loops); uv = np.empty(n * 2, 'f'); me.uv_layers[0].data.foreach_get('uv', uv); vi = np.empty(n, 'i'); me.loops.foreach_get('vertex_index', vi)
        d = np.empty(len(me.vertices), 'f'); me.attributes['densidad'].data.foreach_get('value', d); uv = uv.reshape(-1, 2) * d[vi][:, None]; me.uv_layers[0].data.foreach_set('uv', uv.ravel())
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.0022, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')

    def _hornea(self, ob, lado, muestras):
        S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.use_denoising = False; S.render.bake.margin = 6; S.render.bake.use_selected_to_active = False
        G = lado * 2; os.makedirs(SALE, exist_ok=True)
        for que in ('color', 'orm', 'relieve'):
            im = bpy.data.images.new(que, G, G, float_buffer=True, is_data=True)
            for m in ob.data.materials:
                salida(m, que); t = m.node_tree.nodes.get('horno') or m.node_tree.nodes.new('ShaderNodeTexImage'); t.name = 'horno'; t.image = im; m.node_tree.nodes.active = t
            S.cycles.samples = muestras * (2 if que == 'orm' else 1)
            if que == 'relieve': bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT')
            else: bpy.ops.object.bake(type='EMIT')
            a = np.empty(G * G * 4, 'f'); im.pixels.foreach_get(a); a = a.reshape(G, G, 4)[::-1, :, :3]
            if que == 'color': a = np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055)
            a = cv2.resize((np.clip(a, 0, 1) * 255 + .5).astype('uint8'), (lado, lado), interpolation=cv2.INTER_AREA)
            if que == 'relieve':
                q = a.astype('f') / 127.5 - 1; q /= np.maximum(np.linalg.norm(q, axis=2, keepdims=True), .1); a = ((q * .5 + .5) * 255 + .5).astype('uint8')
            cv2.imwrite(f'{SALE}/{self.nombre}_{que}.webp', a[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, {'color': 82, 'orm': 78, 'relieve': 84}[que]]); print(' horneado', que, flush=True)

    def _exporta(self, ob, d, s):
        me = ob.data; n = len(me.loops); L = lambda c, k, a, t='f': (lambda b: (c.foreach_get(a, b), b)[1])(np.empty(n * k if c in (me.loops,) or k == 2 else len(me.vertices) * k, t))
        vi = np.empty(n, 'i'); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)[vi]
        no = np.empty(n * 3, 'f'); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3); uv = np.empty(n * 2, 'f'); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
        A = lambda k, t: (lambda b: (me.attributes[k].data.foreach_get('value', b), b[vi])[1])(np.empty(len(me.vertices), t))
        h = np.stack([A('hueso', 'i'), A('hueso2', 'i'), np.round(A('peso', 'f') * 255).astype('i'), A('brillo', 'i')], 1).astype('u1')
        lo, hi = co.min(0), co.max(0); qp = np.round((co - lo) / (hi - lo) * 65535).astype('u2'); qn = np.round(no * 127).astype('i1'); qu = np.round(np.clip(uv, 0, 1) * 65535).astype('u2')
        z = np.zeros((n, 1)); todo = np.concatenate([qp, z.astype('u2'), qu], 1).astype('<u2').tobytes(); fila = np.frombuffer(todo, 'u1').reshape(n, -1); fila = np.concatenate([fila, qn.view('u1'), np.zeros((n, 1), 'u1'), h], 1)
        u, idx = np.unique(fila, axis=0, return_inverse=True); idx = idx.ravel(); cambia = np.full(len(u), -1); orden = []; # orden de aparición: mejor para la tarjeta
        for q in idx:
            if cambia[q] < 0: cambia[q] = len(orden); orden.append(q)
        u = u[orden]; idx = cambia[idx].astype('<u2'); assert len(u) < 65536
        # pos u16×3 + hueco, uv u16×2, normal i8×3 + hueco, hueso, hueso2, peso, brillo: 20 bytes por vértice
        d.update({'nv' + s: len(u), 'ni' + s: len(idx), 'lo' + s: [round(float(x), 5) for x in lo], 'hi' + s: [round(float(x), 5) for x in hi]}); return u.tobytes() + idx.tobytes() + b'\0\0' * (len(idx) % 2)


# ---------- azulejo de detalle: líneas de panel, tornillos, rejillas ----------
def detalle():
    p = f'{TMP}/detalle.png'
    if os.path.exists(p): return p
    N = 2048; r = np.random.RandomState(7); alto = np.full((N, N), 128, 'u1'); tono = np.full((N, N), 128, 'u1'); tinta = np.zeros((N, N), 'u1')
    # paneles: se parte un rectángulo hasta que queda chico
    def parte(x, y, w, h, n):
        if n and max(w, h) > 330 and (n > 3 or r.rand() < .8):
            if w > h: q = int(w * r.uniform(.3, .7)); parte(x, y, q, h, n - 1); parte(x + q, y, w - q, h, n - 1)
            else: q = int(h * r.uniform(.3, .7)); parte(x, y, w, q, n - 1); parte(x, y + q, w, h - q, n - 1)
            return
        c = r.randint(14, 40); P = np.array([[x + c, y], [x + w, y], [x + w, y + h - c], [x + w - c, y + h], [x, y + h], [x, y + c]])
        cv2.fillPoly(tono, [P], int(r.randint(112, 144))); cv2.polylines(alto, [P], True, 30, 3, cv2.LINE_AA)
        t = r.rand()
        if t < .45:
            for a, b in ((x + 26, y + h - 26), (x + w - 26, y + 26)): cv2.circle(alto, (a, b), 11, 50, 2, cv2.LINE_AA); cv2.circle(alto, (a, b), 7, 170, -1, cv2.LINE_AA); cv2.circle(alto, (a, b), 3, 60, -1, cv2.LINE_AA)
        if .3 < t < .5 and w > 150 and h > 120:
            for k in range(5): cv2.line(alto, (x + w // 2 - 45, y + h // 2 - 40 + k * 18), (x + w // 2 + 45, y + h // 2 - 40 + k * 18), 10, 7, cv2.LINE_AA)
        elif .5 < t < .62: cv2.rectangle(alto, (x + 40, y + 40), (x + w - 40, y + h - 40), 175, 3, cv2.LINE_AA)
        elif .62 < t < .7 and w > 140: 
            for k in range(6): cv2.fillPoly(tinta, [np.array([[x + 30 + k * 16, y + h - 24], [x + 38 + k * 16, y + h - 24], [x + 46 + k * 16, y + h - 44], [x + 38 + k * 16, y + h - 44]])], 255, cv2.LINE_AA)
        elif .7 < t < .76: 
            for k in range(22): cv2.rectangle(tinta, (x + 36 + k * 4, y + 34), (x + 36 + k * 4 + int(r.randint(0, 3)), y + 60), 255, -1)
    parte(0, 0, N, N, 9); cv2.imwrite(p, np.dstack([tinta, tono, alto])); return p


# ---------- materiales ----------
# color, metal, aspereza, desgaste de bordes, suciedad, detalle de panel, fuerza de grano
MAT = dict(
    esmalte=((.64, .645, .63), 0, .21, .9, .75, 1, .12), grafito=((.045, .048, .055), .25, .38, .9, .5, 1, .2), rojo=((.42, .025, .015), 0, .32, 1, .7, .5, .1),
    metal=((.085, .09, .10), .92, .40, .6, .5, .6, .3), acero=((.55, .56, .58), 1, .2, 0, .25, 0, .1), goma=((.014, .014, .016), 0, .62, 0, .35, 0, .5),
    luz=((.8, .8, .8), 0, .3, 0, 0, 0, 0), cristal=((.012, .014, .018), 0, .05, 0, .1, 0, 0),
    tela=((.020, .024, .034), 0, .72, 0, .15, 0, 0), cuero=((.022, .020, .021), 0, .5, .12, .2, 0, 0), ambar=((.75, .27, .02), 0, .34, .1, .35, 0, 0),
    compuesto=((.026, .029, .036), .15, .22, .38, .25, .15, .1), laton=((.50, .31, .12), 1, .27, .3, .5, 0, .2), hilo=((.018, .020, .028), 0, .75, 0, .2, 0, 0), raya=((.34, .31, .25), 0, .55, 0, .5, 0, 0),
    punto=((.052, .060, .076), 0, .66, 0, .22, 0, 0), manga=((.017, .021, .033), 0, .56, 0, .2, 0, 0), placa=((.013, .015, .020), .15, .27, .34, .2, 0, .1),
)
_mat = {}
def material(c):
    if c in _mat and _mat[c].name in bpy.data.materials: return _mat[c]
    col, met, asp, desg, suc, pan, gra = MAT[c]; m = bpy.data.materials.new(c); _mat[c] = m; m.use_nodes = True; T = m.node_tree; T.nodes.clear(); N, K = T.nodes, T.links
    def nodo(t, **k):
        q = N.new('ShaderNode' + t)
        for a, b in k.items():
            if a.startswith('i_'): q.inputs[a[2:].replace('_', ' ')].default_value = b
            else: setattr(q, a, b)
        return q
    def op(o, a, b=0., c_=0., lim=False):
        q = nodo('Math', operation=o, use_clamp=lim)
        for i, x in enumerate((a, b, c_)):
            if hasattr(x, 'links'): K.new(x, q.inputs[i])
            else: q.inputs[i].default_value = x
        return q.outputs[0]
    def rampa(x, a, b): q = nodo('MapRange', clamp=True, interpolation_type='SMOOTHSTEP'); K.new(x, q.inputs[0]); q.inputs[1].default_value = a; q.inputs[2].default_value = b; return q.outputs[0]
    def mezcla(f, a, b):
        q = nodo('Mix', data_type='RGBA'); 
        for i, x in ((0, f), (6, a), (7, b)):
            if hasattr(x, 'links'): K.new(x, q.inputs[i])
            else: q.inputs[i].default_value = x if i == 0 else (*x, 1)
        return q.outputs[2]
    pos = nodo('TexCoord').outputs['Object']
    def ruido(e, det=5, asp_=.6, estira=None):
        v = pos
        if estira: q = nodo('Mapping'); K.new(pos, q.inputs[0]); q.inputs['Scale'].default_value = estira; v = q.outputs[0]
        q = nodo('TexNoise', i_Scale=e, i_Detail=det, i_Roughness=asp_); K.new(v, q.inputs['Vector']); return q.outputs[0]
    def oclu(d, dentro=False, n=8): q = nodo('AmbientOcclusion', samples=n, inside=dentro, i_Distance=d); return q.outputs['AO']
    ao = oclu(.28, n=16); hueco = op('SUBTRACT', 1, oclu(.035)); borde = op('SUBTRACT', 1, oclu(.010, True))
    n1, n2, n3 = ruido(9), ruido(42, 6, .7), ruido(230, 4)
    chor = ruido(26, 4, .55, (1, .10, 1))                       # chorreado del agua, hacia abajo
    base = nodo('RGB').outputs[0]; base.default_value = (*col, 1); alt = None
    color = mezcla(rampa(n1, .3, .7), [x * .86 for x in col], [min(1, x * 1.08) for x in col]); rug = op('ADD', asp, op('MULTIPLY', op('SUBTRACT', n2, .5), .22)); metal = met
    if pan:
        im = bpy.data.images.load(detalle(), check_existing=True); im.colorspace_settings.name = 'Non-Color'
        mp = nodo('Mapping'); K.new(pos, mp.inputs[0]); mp.inputs['Scale'].default_value = (1.05, 1.05, 1.05); mp.inputs['Location'].default_value = (.31, .17, .43)
        ti = nodo('TexImage', projection='BOX', projection_blend=.02, image=im); K.new(mp.outputs[0], ti.inputs[0]); s = nodo('SeparateColor'); K.new(ti.outputs[0], s.inputs[0]); alt, tono, tinta = s.outputs
        color = mezcla(op('MULTIPLY', op('SUBTRACT', tono, .5), 2.2 * pan, lim=True), color, [min(1, x * 1.22) for x in col]); color = mezcla(op('MULTIPLY', op('SUBTRACT', .5, tono), 2.6 * pan, lim=True), color, [x * .72 for x in col])
        ranura = op('MULTIPLY', rampa(alt, .44, .2), .7 * pan); color = mezcla(ranura, color, (.012, .012, .013)); rug = op('ADD', rug, op('MULTIPLY', ranura, .3))
        if c == 'esmalte': color = mezcla(op('MULTIPLY', tinta, .85), color, (.30, .02, .012))
    if c == 'raya':                                            # piel de raya bajo la trenza
        q = nodo('TexVoronoi', i_Scale=520); K.new(pos, q.inputs[0]); alt = op('SUBTRACT', 1, q.outputs[0]); color = mezcla(rampa(q.outputs[0], .2, .6), color, [x * .35 for x in col])
    if c in ('tela', 'hilo', 'ambar', 'punto', 'manga'):
        w = [nodo('TexWave', wave_type='BANDS', bands_direction=d, i_Scale=e, i_Distortion=.6) for d, e in ((('DIAGONAL', 240), ('Z', 330)) if c != 'hilo' else (('DIAGONAL', 330), ('X', 330)))]
        for q in w: K.new(pos, q.inputs[0])
        alt = op('MULTIPLY', w[0].outputs[1], w[1].outputs[1]); color = mezcla(op('MULTIPLY', alt, .8), [x * .6 for x in col], [min(1, x * 1.35) for x in col])
    if c == 'cuero':
        q = nodo('TexVoronoi', feature='DISTANCE_TO_EDGE', i_Scale=620); K.new(pos, q.inputs[0]); alt = rampa(q.outputs[0], 0, .12); color = mezcla(alt, [x * .5 for x in col], [x * 1.25 for x in col]); rug = op('ADD', rug, op('MULTIPLY', rampa(n2, .45, .7), -.14))
    if c == 'punto':                                           # guante de dos telas: gamuza donde el atributo `claro` pasa de la mitad, con su costura
        q = nodo('Attribute', attribute_name='claro').outputs[2]; g = nodo('TexVoronoi', feature='DISTANCE_TO_EDGE', i_Scale=560); K.new(pos, g.inputs[0]); poro = rampa(g.outputs[0], 0, .16); si = rampa(q, .49, .51); cos = op('MULTIPLY', rampa(q, .40, .48), rampa(q, .60, .52))
        color = mezcla(si, color, mezcla(poro, (.17, .105, .052), (.30, .195, .105))); color = mezcla(op('MULTIPLY', cos, .85), color, (.012, .013, .016)); alt = op('SUBTRACT', op('ADD', op('MULTIPLY', alt, op('SUBTRACT', 1, si)), op('MULTIPLY', op('MULTIPLY', poro, si), .5)), op('MULTIPLY', cos, 1.6))
    if suc:
        mugre = op('MULTIPLY', op('ADD', rampa(op('ADD', op('MULTIPLY', hueco, 1.3), op('MULTIPLY', op('SUBTRACT', n2, .5), .9)), .12, .75), op('MULTIPLY', rampa(chor, .54, .72), .42)), suc, lim=True)
        color = mezcla(op('MULTIPLY', mugre, .8), color, (.030, .022, .016) if max(col) > .1 else [x * .45 for x in col]); rug = op('ADD', rug, op('MULTIPLY', mugre, .30))
    if desg:
        gasta = op('MULTIPLY', rampa(op('ADD', op('MULTIPLY', borde, 1.0), op('MULTIPLY', op('SUBTRACT', n2, .5), 1.5)), .46, .60), desg, lim=True)
        rasp = op('MULTIPLY', op('MULTIPLY', rampa(ruido(60, 3, .5, (1, .06, .5)), .69, .72), rampa(n1, .5, .62)), .8 * desg)
        gasta = op('MAXIMUM', gasta, rasp); vis = (.23, .235, .24) if met < .5 else (.42, .43, .45)
        color = mezcla(gasta, color, vis); metal = op('ADD', op('MULTIPLY', op('SUBTRACT', 1, gasta), met), op('MULTIPLY', gasta, .95)); rug = op('ADD', op('MULTIPLY', op('SUBTRACT', 1, gasta), rug), op('MULTIPLY', gasta, .33))
    # relieve
    bv = nodo('Bevel', samples=8, i_Radius=.0035 if c not in ('tela', 'cuero', 'hilo', 'punto', 'manga') else .0008).outputs[0]
    fuerza = {'tela': .0004, 'manga': .0003, 'punto': .00045, 'hilo': .0005, 'cuero': .00028, 'ambar': .0003, 'raya': .0012}.get(c, .0022 * max(pan, .01)); bajo = op('MULTIPLY', n3, .0004 * gra)
    if alt is not None: bajo = op('ADD', bajo, op('MULTIPLY', alt, fuerza))
    if desg: bajo = op('SUBTRACT', bajo, op('MULTIPLY', gasta, .0005))
    if c in ('esmalte', 'grafito', 'rojo', 'compuesto', 'metal'): bajo = op('ADD', bajo, op('MULTIPLY', n1, .0009))     # la chapa nunca es perfecta
    b = nodo('Bump', i_Strength=1., i_Distance=1.); K.new(bajo, b.inputs['Height']); K.new(bv, b.inputs['Normal'])
    dif = nodo('BsdfDiffuse'); K.new(b.outputs[0], dif.inputs['Normal'])
    e1 = nodo('Emission'); K.new(color, e1.inputs[0]); cb = nodo('CombineColor'); K.new(rampa(ao, 0, 1.0), cb.inputs[0])
    for x, i in ((rug, 1), (metal, 2)):
        if hasattr(x, 'links'): K.new(op('ADD', x, 0, lim=True), cb.inputs[i])
        else: cb.inputs[i].default_value = x
    e2 = nodo('Emission'); K.new(cb.outputs[0], e2.inputs[0]); nodo('OutputMaterial').name = 'sale'; e1.name, e2.name, dif.name = 'color', 'orm', 'relieve'; return m

def salida(m, que): m.node_tree.links.new(m.node_tree.nodes[que].outputs[0], m.node_tree.nodes['sale'].inputs[0])
