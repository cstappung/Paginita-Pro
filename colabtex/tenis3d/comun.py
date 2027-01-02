"""Utilidades de Blender (módulo `bpy` de pip) para los modelos del Tenis."""
import math, os
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix

MUNDOS = bpy.utils.resource_path('LOCAL') + '/datafiles/studiolights/world/'


def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    e = bpy.context.scene
    e.render.engine = 'CYCLES'
    e.cycles.device = 'CPU'
    e.cycles.samples = 32
    e.render.bake.margin = 12
    return e


def a_b(v):                                   # MakeHuman/three (y arriba) → Blender (z arriba)
    v = np.asarray(v, float)
    return np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1)


def malla(nombre, v, caras, uv=None, caras_uv=None, suave=True):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(x) for x in v], [], [list(map(int, c)) for c in caras])
    if uv is not None:
        capa = me.uv_layers.new(name='UVMap')
        plano = np.asarray([uv[i] for c in caras_uv for i in c], np.float32)
        capa.data.foreach_set('uv', plano.ravel())
    if suave: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.update()
    o = bpy.data.objects.new(nombre, me)
    bpy.context.collection.objects.link(o)
    return o


def coords(o, evaluada=False):
    me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data if evaluada else o.data
    a = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', a)
    return a.reshape(-1, 3).astype(float)


def pon_coords(o, v):
    o.data.vertices.foreach_set('co', np.asarray(v, np.float32).ravel()); o.data.update()


def pesos(o, tabla):                          # tabla: {hueso: [(vértice, peso)]}
    for h, l in tabla.items():
        g = o.vertex_groups.get(h) or o.vertex_groups.new(name=h)
        for i, w in l: g.add([int(i)], float(w), 'REPLACE')


def solo(o):
    for x in bpy.context.view_layer.objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o


def aplica(o, tipo, **k):
    m = o.modifiers.new('m', tipo)
    for a, b in k.items(): setattr(m, a, b)
    solo(o); bpy.ops.object.modifier_apply(modifier=m.name)


def copia(o, nombre):
    c = o.copy(); c.data = o.data.copy(); c.name = nombre
    bpy.context.collection.objects.link(c); return c


def atributo(o, nombre, valores, tipo='FLOAT'):
    a = o.data.attributes.get(nombre) or o.data.attributes.new(nombre, tipo, 'POINT')
    v = np.asarray(valores, np.float32)
    a.data.foreach_set({'FLOAT': 'value', 'FLOAT_VECTOR': 'vector', 'FLOAT_COLOR': 'color'}[tipo], v.ravel())


def imagen(nombre, n, color=True, m=None):
    im = bpy.data.images.new(nombre, n, m or n, alpha=False, float_buffer=False)
    im.colorspace_settings.name = 'sRGB' if color else 'Non-Color'
    return im


def hornea(o, im, tipo, desde=None, muestras=16, extrusion=.02, filtro=None, margen=12):
    """Hornea `tipo` en `im` con la UV de `o` (y el detalle de `desde` si hay)."""
    e = bpy.context.scene; e.cycles.samples = muestras; e.render.bake.margin = margen
    mats = [s.material for s in o.material_slots]
    for m in mats:
        n = m.node_tree.nodes.get('HORNO') or m.node_tree.nodes.new('ShaderNodeTexImage')
        n.name = 'HORNO'; n.image = im; n.select = True; m.node_tree.nodes.active = n
    solo(o)
    k = dict(type=tipo, margin=margen, use_clear=True)
    if desde is not None:
        desde.select_set(True); k.update(use_selected_to_active=True, cage_extrusion=extrusion, max_ray_distance=extrusion * 2)
    if filtro: k['pass_filter'] = filtro
    bpy.ops.object.bake(**k)
    for m in mats: m.node_tree.nodes.remove(m.node_tree.nodes['HORNO'])


def pixeles(im):
    a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a)
    return a.reshape(im.size[1], im.size[0], 4)


def guarda(a, ruta, calidad=88):
    """Matriz 0–1 (fila 0 = abajo, como Blender) → archivo, con la fila 0 arriba."""
    from PIL import Image
    x = (np.clip(a[::-1], 0, 1) * 255 + .5).astype(np.uint8)
    Image.fromarray(x).save(ruta, quality=calidad, method=6) if ruta.endswith('.webp') else Image.fromarray(x).save(ruta)


class Nodos:
    """Un material de nodos escrito como fórmulas."""
    def __init__(s, nombre):
        s.m = bpy.data.materials.new(nombre); s.m.use_nodes = True
        s.t = s.m.node_tree; s.t.nodes.clear()
        s.sal = s.t.nodes.new('ShaderNodeOutputMaterial')

    def n(s, tipo, _in=None, **k):
        x = s.t.nodes.new('ShaderNode' + tipo)
        for a, b in k.items(): setattr(x, a, b)
        for a, b in (_in or {}).items(): s.pon(x.inputs[a], b)
        return x

    def pon(s, ent, v):
        if hasattr(v, 'outputs'): v = v.outputs[0]
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, ent)
        elif isinstance(v, (tuple, list)) and len(v) == 3 and ent.type == 'RGBA': ent.default_value = (*v, 1)
        else: ent.default_value = v

    def mat(s, op, a, b=0., c=0.): return s.n('Math', {0: a, 1: b, 2: c}, operation=op).outputs[0]
    def attr(s, nombre): return s.n('Attribute', attribute_name=nombre).outputs['Fac']
    def attrv(s, nombre): return s.n('Attribute', attribute_name=nombre).outputs['Vector']

    def mezcla(s, f, a, b, modo='MIX'):
        x = s.n('Mix', data_type='RGBA', blend_type=modo); x.clamp_factor = True
        s.pon(x.inputs[0], f); s.pon(x.inputs[6], a); s.pon(x.inputs[7], b); return x.outputs[2]

    def ruido(s, vec, escala, detalle=3., rugo=.55, dist=0.):
        return s.n('TexNoise', {'Vector': vec, 'Scale': escala, 'Detail': detalle, 'Roughness': rugo, 'Distortion': dist}).outputs[0]

    def rampa(s, x, a, b, suave=True):
        return s.n('MapRange', {0: x, 1: a, 2: b, 3: 0., 4: 1.}, interpolation_type='SMOOTHSTEP' if suave else 'LINEAR').outputs[0]

    def emite(s, color): s.pon(s.sal.inputs[0], s.n('Emission', {0: color})); return s.m
    def bsdf(s, **k):
        x = s.n('BsdfPrincipled', {a.replace('_', ' '): b for a, b in k.items()}); s.pon(s.sal.inputs[0], x); return x


def mundo(ruta=None, fuerza=1., giro=0.):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    t = w.node_tree; f = t.nodes['Background']; f.inputs[1].default_value = fuerza
    if ruta:
        x = t.nodes.new('ShaderNodeTexEnvironment'); x.image = bpy.data.images.load(ruta)
        m = t.nodes.new('ShaderNodeMapping'); c = t.nodes.new('ShaderNodeTexCoord')
        m.inputs['Rotation'].default_value[2] = giro
        t.links.new(c.outputs['Generated'], m.inputs[0]); t.links.new(m.outputs[0], x.inputs[0]); t.links.new(x.outputs[0], f.inputs[0])
    return w


def camara(pos, mira, mm=50, res=(800, 1000)):
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(c)
    c.data.lens = mm; c.location = pos
    c.rotation_euler = (Vector(mira) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    e = bpy.context.scene; e.camera = c; e.render.resolution_x, e.render.resolution_y = res
    return c


def sol(dir_, fuerza=3., angulo=.01, color=(1, .95, .88)):
    l = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); bpy.context.collection.objects.link(l)
    l.data.energy = fuerza; l.data.angle = angulo; l.data.color = color
    l.rotation_euler = Vector(dir_).to_track_quat('-Z', 'Y').to_euler(); return l


def saca(ruta, muestras=48):
    e = bpy.context.scene; e.cycles.samples = muestras; e.cycles.use_denoising = True
    e.view_settings.view_transform = 'AgX'; e.render.filepath = ruta; bpy.ops.render.render(write_still=True)
