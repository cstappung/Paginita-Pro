"""Las 16 piezas que se ven detrás de las ventanas de Nimbo, fotografiadas con Cycles.
    python cuartos.py ../../juegos/club/filo/tex [muestras]
La cámara está a un fondo de pieza por delante del vidrio: así la pared del fondo
sale a la mitad de tamaño y materiales.js puede devolverle la profundidad
(uv = p.xy/(1+z)). Atlas 4×4 en raíz cuadrada, la fila 0 arriba."""
import bpy, os, sys, math, random, tempfile, numpy as np, cv2
TEX = os.path.abspath(sys.argv[1]); SPP = int(sys.argv[2]) if len(sys.argv) > 2 else 64; W, H, D = 3.2, 2.5, 3.1; R = random.Random(11)
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 5
    S.render.resolution_x, S.render.resolution_y = 576, 450; S.render.image_settings.file_format = 'OPEN_EXR'; S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; S.world.node_tree.nodes['Background'].inputs[0].default_value = (.01, .01, .02, 1)
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); S.collection.objects.link(o); o.location = (0, -D, H/2); o.rotation_euler = (math.pi/2, 0, 0); c.sensor_width = 36; c.lens = 36*D/W; c.clip_start = D+.004; S.camera = o; global MM; MM = {}; return S
def mat(c, r=.6, m=0., e=0., tex=None, esc=1.):
    k = (c, r, m, e, tex, esc)
    if k in MM: return MM[k]
    q = bpy.data.materials.new('m'); q.use_nodes = True; b = q.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    if e: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = e
    if tex:  # la foto da el dibujo; el color lo pone c
        N, L = q.node_tree.nodes, q.node_tree.links; t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{TEX}/{tex}_c.webp', check_existing=True); t.projection = 'BOX'; t.projection_blend = .1; g = N.new('ShaderNodeTexCoord'); p = N.new('ShaderNodeMapping'); p.inputs['Scale'].default_value = (esc,)*3
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*[v*2.2 for v in c], 1); L.new(g.outputs['Object'], p.inputs[0]); L.new(p.outputs[0], t.inputs[0]); L.new(t.outputs[0], x.inputs[6]); L.new(x.outputs[2], b.inputs['Base Color'])
    MM[k] = q; return q
def pon(o, m, bisel=0.):
    o.data.materials.append(m)
    if bisel: b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = 2
    return o
def caja(x, y, z, w, d, h, m, b=.008, g=0.):  # centro en x,y; base en z
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z+h/2), rotation=(0, 0, g)); o = bpy.context.object; o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False); return pon(o, m, min(b, w/3, d/3, h/3))
def cil(x, y, z, r, h, m, eje=(0, 0, 0), r2=None, v=24):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=(x, y, z+h/2), rotation=eje); bpy.ops.object.shade_smooth_by_angle() if hasattr(bpy.ops.object, 'shade_smooth_by_angle') else bpy.ops.object.shade_smooth(); return pon(bpy.context.object, m)
def bola(x, y, z, r, m, e=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=r, location=(x, y, z)); o = bpy.context.object; o.scale = e; bpy.ops.object.shade_smooth(); return pon(o, m)
def foco(x, y, z, c, p, t=.4, baja=True):
    l = bpy.data.lights.new('l', 'AREA' if baja else 'POINT'); l.energy = p; l.color = c
    if baja: l.size = t
    else: l.shadow_soft_size = t
    o = bpy.data.objects.new('l', l); bpy.context.scene.collection.objects.link(o); o.location = (x, y, z)
CA, NE, FR, VE, RO = (1, .66, .36), (1, .86, .70), (.72, .88, 1), (.6, 1, .75), (1, .28, .42)
def persona(x, y, ropa, piel=(.42, .24, .16), g=0., brazo=.2, sentado=False, pelo=(.02, .015, .012)):
    """figura con volúmenes fundidos: de lejos y a contraluz se lee como alguien"""
    b = bpy.data.metaballs.new('p'); o = bpy.data.objects.new('p', b); bpy.context.scene.collection.objects.link(o); b.resolution = .035; b.render_resolution = .022; b.threshold = .5; z0 = -.42 if sentado else 0
    def e(a, c, r): 
        n = max(2, int(math.dist(a, c)/(r*.45)))
        for i in range(n+1): q = b.elements.new(); t = i/n; q.co = [a[j]+(c[j]-a[j])*t for j in range(3)]; q.radius = r*1.5
    e((0, 0, 1.02+z0), (0, 0, 1.36+z0), .135); e((-.12, 0, 1.38+z0), (.12, 0, 1.38+z0), .085)
    for s in (-1, 1):
        if sentado: e((s*.09, 0, .56), (s*.10, -.42, .56), .075); e((s*.10, -.42, .54), (s*.10, -.42, .1), .06)
        else: e((s*.085, 0, .95), (s*.10, .02, .08), .075)
        bz = brazo if s > 0 else .08; e((s*.21, 0, 1.36+z0), (s*(.25+bz*.2), -bz*.5, 1.10+z0), .05); e((s*(.25+bz*.2), -bz*.5, 1.10+z0), (s*.17, -bz*1.5, 1.02+z0+bz*.6), .042)
    o.data.materials.append(mat(ropa, .85)); o.location = (x, y, 0); o.rotation_euler = (0, 0, g); bola(x, y, 1.60+z0, .10, mat(piel, .5), (.86, .95, 1.15)); bola(x, y+.02*math.cos(g), 1.64+z0, .108, mat(pelo, .5), (.92, .98, 1.02)); cil(x, y, 1.44+z0, .045, .1, mat(piel, .5))
def casco(pared, piso='madera', cp=(.30, .20, .13), techo=(.5, .48, .45), tp=None):
    m = mat(pared, .8, tex=tp, esc=.5) if tp else mat(pared, .8); g = .1
    caja(0, D+g/2, 0, W+.4, g, H, m, 0); caja(-W/2-g/2, D/2, 0, g, D, H, m, 0); caja(W/2+g/2, D/2, 0, g, D, H, m, 0); caja(0, D/2, H, W+.4, D, g, mat(techo, .9), 0); caja(0, D/2, -g, W+.4, D, g, mat(cp, .35, tex=piso, esc=.6), 0)
    for x, y, w, d in ((0, D-.01, W, .02), (-W/2+.01, D/2, .02, D), (W/2-.01, D/2, .02, D)): caja(x, y, 0, w, d, .09, mat((.55, .5, .44), .5), .004)
def lamp(x=0, y=1.6, c=CA, p=60, tipo='colg'):
    if tipo == 'colg': cil(x, y, H-.5, .004, .5, mat((.02, .02, .02))); cil(x, y, H-.68, .20, .18, mat((.12, .10, .09), .4), r2=.05); bola(x, y, H-.67, .055, mat(c, e=14)); foco(x, y, H-.74, c, p, .25)
    else: caja(x, y, H-.07, 1.25, .16, .06, mat((.8, .8, .8))); caja(x, y, H-.085, 1.2, .05, .02, mat(c, e=16), 0); foco(x, y, H-.11, c, p, .9)
def cuadro(x, z, w, h, c): caja(x, D-.02, z, w, .03, h, mat((.06, .045, .035), .4)); caja(x, D-.035, z+.03, w-.06, .02, h-.06, mat(c, .6), 0); caja(x-w*.12, D-.047, z+h*.25, w*.35, .008, h*.35, mat(tuple(min(1, v*2.4+.1) for v in c), .6), 0)
def estante(x, y, w, h, n, d=.28, g=0., libros=True):
    m = mat((.22, .13, .08), .5, tex='madera'); cg, sg = math.cos(g), math.sin(g); P = lambda a, b: (x+a*cg-b*sg, y+a*sg+b*cg)
    for a in (-w/2, w/2): caja(*P(a, 0), 0, .03, d, h, m, g=g)
    for i in range(n+1):
        z = h*i/n; caja(*P(0, 0), z, w, d, .025, m, g=g); a = -w/2+.05
        while i < n and a < w/2-.08:
            if libros and R.random() < .75: t = R.uniform(.02, .05); hh = R.uniform(.16, h/n-.06); caja(*P(a+t/2, -.03), z+.026, t, .17, hh, mat(R.choice([(.5, .08, .06), (.05, .16, .3), (.6, .5, .3), (.07, .25, .16), (.7, .66, .58), (.6, .3, .05)]), .6), .003, g); a += t+.003
            else:
                r = R.uniform(.035, .07); R.random() < .8 and cil(*P(a+r, -.02), z+.026, r, R.uniform(.08, h/n-.07), mat(R.choice([(.7, .7, .66), (.6, .12, .08), (.1, .4, .45), (.75, .5, .1), (.1, .3, .12)]), .3)); a += 2*r+.03
def sofa(x, y, c, w=1.7, g=0.): 
    m = mat(c, .9, tex='lona', esc=3); caja(x, y, .12, w, .8, .3, m, .06, g); caja(x, y+.33, .3, w, .2, .5, m, .07, g); [caja(x+s*(w/2-.09), y, .12, .2, .8, .48, m, .06, g) for s in (-1, 1)]; [caja(x+s*w*.2, y-.05, .42, w*.38, .6, .12, m, .05, g) for s in (-1, 1)]; caja(x-w*.25, y+.14, .52, .36, .14, .32, mat((.7, .4, .1), .9), .06, g+.2)
def mesa(x, y, w, d, h=.74, c=(.32, .2, .12)): caja(x, y, h-.04, w, d, .04, mat(c, .35, tex='madera')); [caja(x+a*(w/2-.05), y+b*(d/2-.05), 0, .045, .045, h-.04, mat(c, .5)) for a in (-1, 1) for b in (-1, 1)]
def silla(x, y, c=(.4, .1, .07), g=0.): 
    m = mat(c, .5); caja(x, y, .43, .4, .4, .04, m, .015, g); caja(x-math.sin(g)*.18, y+math.cos(g)*.18, .46, .38, .035, .46, m, .015, g); [cil(x+a*.16, y+b*.16, 0, .014, .43, mat((.3, .3, .3), .3, 1)) for a in (-1, 1) for b in (-1, 1)]
def planta(x, y, e=1., z=0.):
    cil(x, y, z, .11*e, .22*e, mat((.45, .2, .12), .8), r2=.15*e)
    for i in range(26):
        a = R.uniform(0, 6.28); r = R.uniform(.1, .34)*e; hh = z+R.uniform(.35, .95)*e; bpy.ops.mesh.primitive_circle_add(vertices=7, fill_type='NGON', radius=.13*e, location=(x+math.cos(a)*r, y+math.sin(a)*r, hh), rotation=(R.uniform(-.9, .9), R.uniform(-.9, .9), a)); o = bpy.context.object; o.scale = (1, .38, 1); pon(o, mat((.03, R.uniform(.12, .22), .05), .4))
        i % 4 or cil(x, y, z+.15*e, .008, hh-z-.15*e, mat((.05, .12, .04)))
def tele(x, y, z, w, c, g=0.): caja(x, y, z, w, .05, w*.58, mat((.01, .01, .01), .2), g=g); o = caja(x+math.sin(g)*.03, y-math.cos(g)*.03, z+.02, w-.05, .01, w*.58-.04, mat(c, e=5), 0, g); foco(x+math.sin(g)*.3, y-math.cos(g)*.3, z+w*.3, c, 9, .1, False)
def cocina(c=(.62, .60, .52)):
    m = mat(c, .4); caja(0, D-.3, 0, W-.1, .58, .86, m); caja(0, D-.31, .86, W-.06, .62, .04, mat((.12, .12, .13), .2)); caja(0, D-.17, 1.5, W-.1, .34, .62, m); caja(0, D-.012, .9, W, .02, .6, mat((.75, .78, .74), .15, tex='mosaico', esc=1.2), 0)
    for i in range(5): a = -W/2+.36+i*.62; caja(a, D-.60, .05, .56, .02, .76, mat(tuple(v*.92 for v in c), .4)); caja(a+.2, D-.615, .62, .015, .02, .14, mat((.6, .6, .6), .2, 1)); caja(a, D-.35, 1.53, .56, .02, .56, mat(tuple(v*.92 for v in c), .4))
    caja(-.75, D-.3, .90, .6, .5, .02, mat((.03, .03, .03), .2)); [cil(-.75+a*.14, D-.3+b*.12, .92, .07, .015, mat((.1, .1, .1), .4)) for a in (-1, 1) for b in (-1, 1)]; cil(-.89, D-.3, .935, .13, .17, mat((.7, .7, .7), .2, 1)); cil(-.6, D-.4, .935, .10, .09, mat((.6, .1, .05), .3)); [cil(.3+i*.12, D-.15, .90, .035, R.uniform(.14, .28), mat(R.choice([(.1, .3, .1), (.6, .4, .1), (.7, .7, .7)]), .2)) for i in range(5)]
E_ = []
def p0(): casco((.52, .36, .24)); lamp(.2, 1.7); sofa(-.3, 2.3, (.10, .22, .24)); mesa(.1, 1.35, .9, .5, .4); cuadro(-.5, 1.35, .8, .6, (.3, .08, .06)); cuadro(.35, 1.45, .45, .5, (.06, .12, .2)); planta(1.25, 2.6, 1.3); persona(-.55, 2.12, (.5, .12, .08), sentado=True)
def p1(): casco((.60, .62, .55), 'mosaico', (.4, .42, .4)); cocina(); lamp(0, 1.5, NE, 75); persona(.35, 2.05, (.65, .62, .56), g=math.pi, brazo=.3); mesa(-.9, 1.0, .8, .6); silla(-.9, .65, g=math.pi)
def p2(): casco((.20, .26, .36)); tele(.9, 2.2, .75, 1.0, (.35, .65, 1), -.9); caja(1.15, 2.2, 0, .5, 1.2, .6, mat((.08, .06, .05), .4)); sofa(-.9, 1.7, (.3, .12, .10), 1.5, math.pi/2+math.pi); persona(-.75, 1.7, (.12, .13, .16), g=math.pi/2, sentado=True); foco(-1.2, 2.8, 1.5, CA, 7, .1, False); cil(-1.25, 2.8, 0, .02, 1.4, mat((.05, .05, .05))); cil(-1.25, 2.8, 1.35, .17, .24, mat((1, .6, .3), e=2.2), r2=.11); cuadro(0, 1.3, .9, .6, (.2, .1, .22))
def p3(): casco((.46, .42, .34)); lamp(0, 1.7, CA, 60); estante(-.75, D-.17, 1.4, 2.1, 6); estante(.75, D-.17, 1.4, 2.1, 6); mesa(.4, 1.5, 1.3, .6); caja(.45, 1.6, .74, .5, .03, .32, mat((.02, .02, .02))); caja(.45, 1.58, .76, .46, .01, .28, mat((.7, .85, 1), e=3), 0); silla(.4, 2.05); persona(.4, 2.0, (.1, .2, .16), sentado=True)
def p4():
    casco((.62, .60, .56), 'loseta', (.45, .45, .46), tp='hormigon'); lamp(0, .9, FR, 55, 'tubo'); lamp(0, 2.2, FR, 55, 'tubo')
    for i in range(3): mesa(-1.0+i*1.0, 2.2, .9, .6, c=(.5, .5, .5)); caja(-1.0+i*1.0, 2.35, .74, .5, .04, .34, mat((.02, .02, .02))); caja(-1.+i*1.0, 2.325, .77, .46, .01, .28, mat((.5, .75, 1), e=2.5), 0); caja(-1.0+i*1.0, 2.62, .7, .96, .03, .6, mat((.16, .24, .3), .9))
    silla(-1., 1.75, (.05, .05, .06), math.pi); silla(1., 1.75, (.05, .05, .06), math.pi); persona(0, 1.75, (.7, .7, .7), g=math.pi, sentado=True)
def p5(): casco((.55, .20, .22)); lamp(.5, 1.6, CA, 45); caja(-.5, 2.2, .1, 1.5, 1.7, .32, mat((.55, .5, .46), .9), .08); caja(-.5, 2.0, .4, 1.54, 1.3, .1, mat((.16, .24, .42), .95, tex='lona', esc=2), .05); [caja(-.85+i*.7, 2.85, .42, .56, .3, .16, mat((.8, .78, .72), .9), .07) for i in (0, 1)]; caja(-.5, D-.05, .1, 1.6, .06, 1.0, mat((.2, .1, .06), .4, tex='madera')); estante(1.2, 2.7, .6, .7, 2); cil(1.2, 2.7, .72, .05, .22, mat((.6, .5, .3))); cil(1.2, 2.7, .92, .13, .18, mat((1, .55, .25), e=3), r2=.08); cuadro(.5, 1.3, .5, .7, (.05, .2, .2)); persona(.75, 1.7, (.75, .7, .6), g=-.8)
def p6():
    casco((.64, .60, .50), 'mosaico', (.35, .12, .10), tp='mosaico'); lamp(-.7, 1.5, RO, 40); lamp(.7, 1.5, CA, 45); caja(0, 1.55, 0, W-.5, .45, 1.0, mat((.30, .10, .06), .4, tex='madera')); caja(0, 1.5, 1.0, W-.4, .6, .05, mat((.42, .28, .16), .25, tex='madera'))
    for i in range(4): cil(-1.0+i*.65, 1.0, 0, .02, .6, mat((.5, .5, .5), .2, 1)); cil(-1.0+i*.65, 1.0, .6, .16, .06, mat((.6, .07, .05), .4)); cil(-1.0+i*.65, 1.45, 1.05, .09, .07, mat((.8, .78, .72), .2), r2=.11)
    estante(0, D-.17, 2.8, 1.9, 5); persona(.2, 2.2, (.8, .8, .78)); persona(-.98, .98, (.1, .1, .12), g=math.pi)
def p7():
    casco((.60, .66, .66), 'mosaico', (.5, .5, .5)); lamp(0, 1.4, FR, 90, 'tubo')
    for i in range(4):
        x = -1.2+i*.8; caja(x, D-.36, 0, .74, .66, .95, mat((.75, .76, .76), .3), .02); caja(x, D-.36, .98, .74, .66, .95, mat((.75, .76, .76), .3), .02)
        for z in (.45, 1.43): cil(x, D-.70, z-.02, .24, .04, mat((.5, .5, .52), .2, 1), (math.pi/2, 0, 0)); cil(x, D-.73, z-.02, .19, .03, mat((.03, .05, .08), .08), (math.pi/2, 0, 0)); caja(x+.2, D-.70, z+.33, .2, .02, .08, mat((.1, .6, 1), e=1.5), 0)
    caja(-.6, 1.3, .0, 1.2, .4, .45, mat((.1, .3, .4), .4)); persona(.7, 2.0, (.6, .35, .08), g=math.pi, brazo=.35); caja(1.2, 1.4, .0, .45, .35, .4, mat((.2, .35, .6), .8), .05)
def p8(): casco((.34, .36, .30), 'loseta', (.3, .3, .3), tp='hormigon'); lamp(0, 1.6, CA, 38); [caja(R.uniform(-1.2, 1.2), R.uniform(2.0, 2.8), 0, R.uniform(.4, .7), .5, R.uniform(.35, .6), mat((.42, .30, .18), .9), .01, R.uniform(-.2, .2)) for _ in range(7)]; [caja(-1.1+i*.75, 2.75, .55, .55, .45, .4, mat((.42, .30, .18), .9), .01, .1) for i in range(3)]; caja(.9, 2.95, 0, .9, .04, 2.0, mat((.4, .4, .4), .5, tex='chapa')); cil(-1.35, 1.5, 0, .05, H, mat((.4, .2, .12), .5, 1))
def p9(): casco((.32, .44, .30)); lamp(-.3, 1.7, NE, 65); [planta(x, y, e) for x, y, e in ((-1.2, 2.6, 1.7), (1.2, 2.5, 1.5), (.55, 2.8, 1.0), (-.6, 2.85, 1.2))]; [planta(-1.2+i*.6, .5, .55, .75) for i in range(5)]; caja(0, .5, .7, W-.2, .35, .04, mat((.3, .2, .12), .5, tex='madera')); mesa(.2, 1.8, .9, .7); silla(.2, 2.3); persona(-.4, 1.9, (.5, .1, .3), g=-.5, brazo=.4)
def p10():
    casco((.12, .10, .18)); foco(0, 1.8, 2.3, (.7, .2, 1), 22, .4); 
    for i, c in enumerate(((1, .1, .4), (.1, .7, 1), (1, .6, .1), (.2, 1, .4))): x = -1.15+i*.76; caja(x, 2.6, 0, .62, .7, 1.75, mat((.03, .03, .05), .3), .03); caja(x, 2.235, 1.0, .5, .02, .4, mat(c, e=4), 0); caja(x, 2.1, .85, .6, .3, .06, mat((.05, .05, .06), .3), .02); caja(x, 2.23, 1.55, .58, .03, .16, mat(c, e=6), 0); foco(x, 1.95, 1.2, c, 5, .1, False)
    persona(-.38, 1.75, (.06, .06, .07), g=math.pi, brazo=.3); persona(.42, 1.7, (.2, .05, .06), g=math.pi, brazo=.3)
def p11(): casco((.66, .64, .60), 'loseta', (.42, .42, .44), tp='hormigon'); lamp(0, 1.5, FR, 70, 'tubo'); [caja(-.2, .9+i*.27, i*.19, 1.5, .27, .19, mat((.4, .4, .4), .7, tex='hormigon'), .006) for i in range(8)]; [cil(.6, .9+i*.54, i*.38+.19, .012, .9, mat((.1, .3, .25), .4)) for i in range(4)]; caja(1.15, D-.04, 0, .8, .06, 2.0, mat((.12, .30, .32), .4)); caja(1.15, D-.08, 2.1, .4, .04, .15, mat((.1, 1, .4), e=5), 0)
def p12():
    casco((.70, .68, .60), 'mosaico', (.6, .6, .56)); lamp(-.6, 1.5, FR, 60, 'tubo'); lamp(.9, 1.5, FR, 40, 'tubo')
    estante(-1.35, 1.9, 2.0, 1.7, 5, .4, math.pi/2, False); estante(1.35, 1.9, 2.0, 1.7, 5, .4, -math.pi/2, False); caja(0, D-.36, 0, 1.7, .7, 2.0, mat((.75, .75, .75), .3)); caja(0, D-.72, .15, 1.5, .02, 1.75, mat((.75, .92, 1), e=1.3), 0)
    for i in range(4):
        for j in range(12): cil(-.68+j*.124, D-.78, .2+i*.43, .04, .24, mat(R.choice([(.6, .05, .04), (.1, .4, .1), (.8, .5, .05), (.05, .2, .5), (.8, .8, .8)]), .2))
    persona(.35, 1.7, (.12, .2, .32), g=math.pi-.5)
def p13(): casco((.40, .44, .48), 'loseta', (.25, .25, .27), tp='chapa'); [(caja(-1.1+i*.73, 2.6, 0, .66, .8, 2.1, mat((.03, .03, .035), .35), .01), [caja(-1.1+i*.73, 2.19, .15+j*.17, .56, .02, .11, mat((.06, .06, .07), .3)) for j in range(11)], [caja(-1.1+i*.73+R.uniform(-.22, .22), 2.175, .19+j*.17, .02, .01, .02, mat(R.choice([(.1, 1, .4), (.1, .6, 1), (1, .5, .1)]), e=12), 0) for j in range(11) for _ in range(3)]) for i in range(4)]; lamp(0, 1.3, FR, 32, 'tubo')
def p14(): casco((.58, .46, .30)); lamp(0, 1.8, CA, 60); mesa(0, 1.8, 1.5, .9); [silla(x, y, (.2, .3, .3), g) for x, y, g in ((-.4, 1.2, math.pi), (.4, 1.2, math.pi), (-.4, 2.45, 0), (.4, 2.45, 0))]; persona(-.4, 2.4, (.5, .4, .1), sentado=True); persona(.4, 2.4, (.35, .06, .12), sentado=True); [cil(x, y, .74, .10, .02, mat((.85, .84, .8), .2)) for x, y in ((-.4, 2.05), (.4, 2.05), (-.4, 1.55), (.4, 1.55))]; cil(0, 1.8, .74, .14, .12, mat((.5, .5, .5), .2, 1)); cuadro(-.8, 1.3, .5, .7, (.08, .1, .2)); cuadro(.8, 1.3, .6, .45, (.25, .2, .05)); caja(0, D-.2, 0, 1.0, .36, .8, mat((.2, .11, .07), .4, tex='madera'))
def p15(): casco((.44, .30, .34), 'loseta', (.3, .28, .3)); tele(0, D-.1, 1.0, 1.5, (1, .35, .55)); lamp(-.9, 1.4, (.5, .4, 1), 25); [caja(-.9+i*.6, 1.9, .0, .5, .5, .42, mat((.08, .3, .3), .9), .05) for i in range(4)]; persona(-.35, 1.9, (.05, .05, .06), g=math.pi, sentado=True); persona(.3, 1.6, (.6, .55, .5), g=math.pi, brazo=.45); planta(1.3, 2.7, 1.3)
def lee(f):   # el OpenCV de pip no abre EXR: se lee con Blender. BGR y de arriba abajo
    i = bpy.data.images.load(f); w, h = i.size; a = np.empty(w*h*4, np.float32); i.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1, :, 2::-1].copy()
L = 512; A = np.zeros((L*4, L*4, 3), np.float32); SOLO = [int(q) for q in sys.argv[3].split(',')] if len(sys.argv) > 3 else range(16)
for i in SOLO:
    S = limpia(); globals()[f'p{i}'](); f = f'{tempfile.gettempdir()}/cuarto{i}.exr'; S.render.filepath = f; bpy.ops.render.render(write_still=True); a = cv2.resize(lee(f), (L, L), interpolation=cv2.INTER_AREA)
    l = a.mean(2); a *= .19/max(l.mean(), .02) if i not in (2, 10, 13) else .11/max(l.mean(), .02); a = a/(1+np.maximum(a.max(2, keepdims=True)-.6, 0)*.5); y, x = (i//4)*L, (i % 4)*L; A[y:y+L, x:x+L] = a; print('cuarto', i, flush=True)
cv2.imwrite(f'{TEX}/cuartos.webp', (np.sqrt(np.clip(A, 0, 1))*255+.5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82]); print(os.path.getsize(f'{TEX}/cuartos.webp')/1e3, 'KB')
