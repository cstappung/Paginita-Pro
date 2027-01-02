"""El público: 32 personas distintas, modeladas aquí y fotografiadas con Cycles, una por celda.

En vez de una foto borrosa de toda la tribuna, el juego pone un cartelito con fondo transparente en cada asiento
(src/tenis/publico.js). Cada persona se fotografía desde 5 ángulos y en 3 posturas (sentada, aplaudiendo, celebrando),
así el mismo señor se ve bien desde cualquier lado de la cancha. Las 32 de una postura salen en una sola foto.

  python publico.py salida/ [muestras=48] [celda=128] [que=todo|prueba]

Cuerpo: varias elipses y cápsulas fundidas con un «remallado» (como plasticina) para que no se noten las uniones."""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix
SAL = sys.argv[1]; MUES = int(sys.argv[2]) if len(sys.argv) > 2 else 48; CEL = int(sys.argv[3]) if len(sys.argv) > 3 else 128; QUE = sys.argv[4] if len(sys.argv) > 4 else "todo"
os.makedirs(SAL, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection
NP, YAWS = 32, [-60, -30, 0, 30, 60]; AW, AH = 1.0, 2.0   # celda: 1 m de ancho por 2 m de alto

def mat(n, col, rug=.8, ruido=0, esc=30, sub=0, raya=None, brillo=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rug
    if "Specular IOR Level" in b.inputs: b.inputs["Specular IOR Level"].default_value = .3 + brillo
    if sub and "Subsurface Weight" in b.inputs: b.inputs["Subsurface Weight"].default_value = sub; b.inputs["Subsurface Scale"].default_value = .012
    if ruido or raya:
        tc = N.new("ShaderNodeTexCoord"); col_ = None
        if raya:
            w = N.new("ShaderNodeTexWave"); w.wave_type = "BANDS"; w.bands_direction = raya[1]; w.inputs["Scale"].default_value = raya[2]; L.new(tc.outputs["Object"], w.inputs["Vector"])
            mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.inputs[6].default_value = (*col, 1); mx.inputs[7].default_value = (*raya[0], 1)
            r = N.new("ShaderNodeMapRange"); r.inputs["From Min"].default_value = .45; r.inputs["From Max"].default_value = .55; L.new(w.outputs["Fac"], r.inputs["Value"]); L.new(r.outputs[0], mx.inputs[0]); col_ = mx.outputs[2]; L.new(col_, b.inputs["Base Color"])
        if ruido:
            t = N.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = esc; t.inputs["Detail"].default_value = 6; L.new(tc.outputs["Object"], t.inputs["Vector"])
            bu = N.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = ruido; bu.inputs["Distance"].default_value = .02; L.new(t.outputs["Fac"], bu.inputs["Height"]); L.new(bu.outputs[0], b.inputs["Normal"])
    return m

def bm_esfera(bm, c, ejes, rot=None):
    M = Matrix.Translation(c) @ (rot or Matrix.Identity(4)) @ Matrix.Diagonal((*ejes, 1))
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=M)
def bm_capsula(bm, a, b, r0, r1):
    a, b = Vector(a), Vector(b); d = b - a; L = d.length
    if L < 1e-4: return bm_esfera(bm, a, (r0, r0, r0))
    q = d.to_track_quat("Z", "Y").to_matrix().to_4x4(); n = 14
    anillos = []
    for k in range(5): t = k / 4 * math.pi / 2; anillos.append((-r0 * math.cos(t), r0 * math.sin(t) + 1e-4))
    for k in range(1, 4): anillos.append((L * k / 4, r0 + (r1 - r0) * k / 4))
    for k in range(5): t = k / 4 * math.pi / 2; anillos.append((L + r1 * math.sin(t), r1 * math.cos(t) + 1e-4))
    V = [[bm.verts.new(a + q @ Vector((r * math.cos(i / n * math.tau), r * math.sin(i / n * math.tau), z))) for i in range(n)] for z, r in anillos]
    for j in range(len(V) - 1):
        for i in range(n): bm.faces.new((V[j][i], V[j][(i + 1) % n], V[j + 1][(i + 1) % n], V[j + 1][i]))
    bm.faces.new(list(reversed(V[0]))); bm.faces.new(V[-1])

class Parte:
    """un grupo de formas que se funden en una sola cosa con el mismo material"""
    def __init__(s, m, vox=.011, liso=2): s.bm = bmesh.new(); s.m, s.vox, s.liso, s.n = m, vox, liso, 0
    def e(s, c, ejes, rot=None): bm_esfera(s.bm, Vector(c), ejes, rot); s.n += 1; return s
    def c(s, a, b, r0, r1=None): bm_capsula(s.bm, a, b, r0, r0 if r1 is None else r1); s.n += 1; return s
    def obj(s, nombre):
        if not s.n: return None
        me = bpy.data.meshes.new(nombre); s.bm.to_mesh(me); s.bm.free(); o = bpy.data.objects.new(nombre, me); C.objects.link(o)
        if s.vox:
            md = o.modifiers.new("r", "REMESH"); md.mode = "VOXEL"; md.voxel_size = s.vox; md.use_smooth_shade = True
        if s.liso:
            sm = o.modifiers.new("s", "SMOOTH"); sm.iterations = s.liso; sm.factor = .6
        dg = bpy.context.evaluated_depsgraph_get(); nuevo = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = nuevo
        nuevo.materials.clear(); nuevo.materials.append(s.m); nuevo.polygons.foreach_set("use_smooth", [True] * len(nuevo.polygons)); return o

# ---------- colores: mucho blanco, azul marino, gris y beige; poco color chillón, como un público de verdad ----------
PIEL = [(.62, .4, .3), (.5, .3, .2), (.36, .2, .12), (.2, .1, .055), (.68, .47, .36), (.56, .35, .24)]
PELO = [(.012, .01, .009)] * 3 + [(.035, .022, .014)] * 3 + [(.09, .055, .03)] * 2 + [(.3, .21, .09), (.26, .26, .27), (.52, .51, .5), (.16, .05, .018)]
def ropa_al_azar(r):
    p = r.random()
    if p < .30: return r.choice([(.66, .66, .65), (.6, .58, .52), (.55, .58, .62)])
    if p < .46: return r.choice([(.012, .028, .085), (.02, .05, .13)])
    if p < .57: return r.choice([(.012, .012, .016), (.035, .036, .04)])
    if p < .68: return r.choice([(.16, .165, .17), (.3, .3, .31)])
    if p < .78: return r.choice([(.36, .29, .19), (.25, .19, .12)])
    if p < .87: return r.choice([(.18, .3, .45), (.09, .17, .3)])
    if p < .93: return r.choice([(.26, .02, .025), (.33, .05, .04)])
    return r.choice([(.5, .34, .04), (.03, .16, .09), (.45, .16, .06), (.3, .1, .18)])
PANTALON = [(.018, .03, .07), (.05, .09, .18), (.012, .012, .015), (.28, .22, .14), (.4, .39, .36), (.1, .11, .13)]
silla_m = mat("silla", (.012, .045, .17), .38, brillo=.2); pata_m = mat("pata", (.12, .13, .15), .45)
ojo_m = mat("ojo", (.012, .009, .008), .3); boca_m = mat("boca", (.2, .055, .05), .6); lente_m = mat("lente", (.006, .007, .009), .08, brillo=.6); zap_m = mat("zap", (.3, .3, .32), .6); zap2 = mat("zap2", (.02, .018, .016), .5)

def silla(nombre):
    sp = Parte(silla_m, .012, 1)
    for i in range(9): y = -.18 + i * .045; sp.c((-.2, y, .42), (.2, y, .42), .032)
    for i in range(12): z = .52 + i * .036; sp.c((-.19 + (.02 if i == 11 else 0), .22 + (z - .5) * .1, z), (.19 - (.02 if i == 11 else 0), .22 + (z - .5) * .1, z), .032)
    a = sp.obj(nombre + "s"); pa = Parte(pata_m, .012, 1)
    for s in (-1, 1): pa.c((s * .2, .12, .05), (s * .2, .16, .45), .018); pa.c((s * .23, -.16, .62), (s * .23, .2, .66), .022); pa.c((s * .23, .16, .4), (s * .23, .18, .66), .016)
    return [a, pa.obj(nombre + "p")]

def persona(k, pose):
    r = random.Random(k * 97 + 11)
    fem = r.random() < .45; ni = r.random() < .07; g = r.uniform(.92, 1.16) * (.88 if fem else 1); alto = r.uniform(.95, 1.05) * (.78 if ni else 1)
    piel = mat(f"piel{k}_{pose}", r.choice(PIEL), .55, .03, 60, sub=.35); pelo = mat(f"pelo{k}_{pose}", r.choice(PELO), .5, .35, 110)
    cr = ropa_al_azar(r); raya = None
    if r.random() < .2: raya = (ropa_al_azar(r), r.choice(["Z", "X"]), r.uniform(9, 16))
    tela = mat(f"tela{k}_{pose}", cr, .86, .22, 22, raya=raya); pant = mat(f"pant{k}_{pose}", r.choice(PANTALON), .8, .16, 40)
    chaqueta = None
    if r.random() < .22: chaqueta = mat(f"cha{k}_{pose}", ropa_al_azar(r), .75, .22, 20)
    torso = Parte(chaqueta or tela, .012, 3); polera = Parte(tela, .01, 2); cad = Parte(pant, .012, 3); cara = Parte(piel, .0065, 2); manos = Parte(piel, .0075, 1); pelop = Parte(pelo, .0085, 2)
    u_pie = r.random(); pie = pose == 2 and u_pie < .6
    zc = .86 if pie else .54                                  # altura de la cadera
    inc = r.uniform(-.03, .05) + (-.04 if pose == 1 else 0)   # cuánto se echa adelante
    ladeo = r.uniform(-.03, .03)
    H = Vector((0, .07 if not pie else -.24, zc))   # al pararse da un paso adelante, fuera de la silla
    cin = H + Vector((ladeo * .4, inc * .4, .14)); pec = H + Vector((ladeo, inc, .32)); hom = H + Vector((ladeo * 1.2, inc * 1.2, .44))
    cue = hom + Vector((0, -.012, .055)); cab = hom + Vector((ladeo * .5 + r.uniform(-.015, .015), -.03 + inc * .4, .168))
    cad.e(H, (.15 * g, .115 * g, .095)); torso.e(H + Vector((0, -.005, .07)), (.142 * g, .108 * g, .09)); torso.e(cin, (.135 * g, .102 * g, .12)); torso.e(pec, (.17 * g, (.112 if fem else .098) * g, .15)); torso.c(hom + Vector((-.135 * g, 0, -.05)), hom + Vector((.135 * g, 0, -.05)), .064 * g)
    torso.c(pec, hom + Vector((0, 0, -.02)), .11 * g, .07 * g)
    if fem: torso.e(pec + Vector((0, -.06, .0)), (.13 * g, .08, .075))
    if chaqueta: polera.e(pec + Vector((0, -.092, .07)), (.036, .03, .085))
    # cabeza
    rot = Matrix.Rotation(r.uniform(-.28, .28), 4, "Z") @ Matrix.Rotation(r.uniform(-.06, .1), 4, "X")
    P = lambda x, y, z: cab + rot.to_3x3() @ (Vector((x, y, z)) * 1.1)
    cara.c(cue + Vector((0, 0, -.03)), P(0, .012, -.04), .045 if not fem else .04, .043 if not fem else .037)
    cara.e(P(0, 0, .012), (.087, .1, .106), rot); cara.e(P(0, -.016, -.038), (.07 if not fem else .062, .074, .057), rot); cara.e(P(0, -.066, -.066), (.026, .02, .018), rot)
    cara.c(P(0, -.09, .012), P(0, -.104, -.022), .009, .0135)
    for s in (-1, 1): cara.e(P(s * .08, .004, -.004), (.012, .018, .028), rot); cara.e(P(s * .044, -.056, -.022), (.026, .03, .024), rot)
    ex = Parte(ojo_m, None, 0); bo = Parte(boca_m, None, 0); cej = Parte(pelo, None, 0)
    for s in (-1, 1): ex.e(P(s * .031, -.0868, .006), (.0095, .006, .0062), rot); cej.c(P(s * .017, -.09, .027), P(s * .05, -.084, .025), .0042)
    u_boca = r.random(); abierta = pose == 2 and u_boca < .7
    bo.e(P(0, -.083, -.047), (.021, .01, .0125 if abierta else .0048), rot)
    estilo = r.choice(["corto", "corto", "medio", "calvo", "raya"] if not fem else ["largo", "largo", "cola", "mono", "medio"])
    gorro = r.choice(["gorra", "visera", "paja"]) if r.random() < .3 else None
    if estilo != "calvo":
        pelop.e(P(0, .014, .032), (.096, .107, .101), rot); pelop.e(P(0, .042, .0), (.091, .081, .092), rot)
        if not gorro: pelop.e(P(0, -.03, .083), (.07, .06, .036), rot)
        for s in (-1, 1): pelop.e(P(s * .066, .02, .02), (.024, .045, .045), rot)
        if estilo == "medio": pelop.e(P(0, .05, -.05), (.09, .06, .07), rot)
        if estilo == "largo":
            for s in (-1, 1): pelop.c(P(s * .072, .025, .02), P(s * .09, .02, -.16), .034, .03)
            pelop.e(P(0, .065, -.09), (.095, .05, .14), rot)
        if estilo == "cola": pelop.c(P(0, .09, .03), P(0, .135, -.12), .036, .018)
        if estilo == "mono": pelop.e(P(0, .085, .075), (.045, .045, .042), rot)
        if estilo == "raya": pelop.e(P(.025, -.01, .095), (.062, .075, .028), rot)
    else:
        for s in (-1, 1): pelop.e(P(s * .066, .035, -.004), (.02, .045, .032), rot)
        pelop.e(P(0, .07, -.012), (.06, .028, .038), rot)
    extras = []
    if gorro:
        cg = mat(f"gorro{k}_{pose}", (.5, .36, .17) if gorro == "paja" else ropa_al_azar(r), .75, .4, 90)
        gp = Parte(cg, .0065, 1)
        if gorro == "gorra": gp.e(P(0, .006, .062), (.092, .104, .066), rot); gp.e(P(0, -.108, .05), (.056, .056, .0095), rot)
        elif gorro == "visera": gp.c(P(-.076, -.03, .052), P(0, -.092, .054), .014); gp.c(P(0, -.092, .054), P(.076, -.03, .052), .014); gp.e(P(0, -.116, .05), (.062, .05, .0085), rot)
        else: gp.e(P(0, .006, .082), (.078, .09, .05), rot); gp.e(P(0, .006, .056), (.148, .156, .0095), rot)
        extras.append(gp.obj("gorro"))
    if r.random() < .28:
        lp = Parte(lente_m, None, 0)
        for s in (-1, 1): lp.e(P(s * .032, -.095, .005), (.025, .007, .016), rot)
        lp.c(P(-.02, -.097, .013), P(.02, -.097, .013), .0028); extras.append(lp.obj("lentes"))
    # lo de las piernas se sortea antes que los brazos: así la persona es la misma en las tres posturas
    corto = r.random() < .3; falda = fem and r.random() < .18; claro = r.random() < .6
    piernas = [(r.uniform(.085, .14), r.uniform(-.03, .06)) for _ in range(2)]
    # brazos
    manga = r.random(); largo = chaqueta is not None or manga < .28; sin = fem and manga > .88
    brazo = Parte(chaqueta or (piel if sin else tela), .009, 2); ante = Parte((chaqueta or tela) if largo else piel, .0085, 2)
    forma = r.choice(["falda", "cruzados", "celular", "rodillas", "falda", "menton"])
    r2 = random.Random(k * 31 + pose)   # lo que sí cambia con la postura
    for s in (-1, 1):
        ho = hom + Vector((s * .17 * g, .0, -.055))
        if pose == 2:
            co = ho + Vector((s * r2.uniform(.1, .2), -.07, r2.uniform(.08, .22))); ma = co + Vector((s * r2.uniform(-.09, .11), -.04, r2.uniform(.21, .27)))
        elif pose == 1:
            co = ho + Vector((s * .065, -.09, -.22)); ma = Vector((s * .026 + pec.x, pec.y - .27, pec.z + .03))
        elif forma == "cruzados": co = ho + Vector((s * .035, -.1, -.235)); ma = Vector((-s * .09, pec.y - .17, pec.z - .09 + s * .016))
        elif forma == "celular": co = ho + Vector((s * .04, -.1, -.22)); ma = Vector((s * .045, pec.y - .27, pec.z - .08))
        elif forma == "menton" and s > 0: co = ho + Vector((-.03, -.17, -.2)); ma = P(.028, -.085, -.09)
        elif forma == "rodillas": co = ho + Vector((s * .05, -.11, -.23)); ma = Vector((s * .11, -.3, zc + .09))
        else: co = ho + Vector((s * .045, -.04, -.25)); ma = Vector((s * .055, -.2, zc + .1))
        brazo.c(ho, co, .051 * g, .039 * g)
        d = (ma - co); mu = co + d * .84
        ante.c(co, mu, .037 * g, .026)
        dn = d.normalized(); manos.e(ma - dn * .012, (.027, .027, .036), d.to_track_quat("Z", "Y").to_matrix().to_4x4()); manos.c(ma - dn * .02, ma + dn * .03, .019, .012); manos.c(mu, ma - dn * .02, .024, .022); manos.c(ma - dn * .02, ma + Vector((-s * .022, -.014, .012)), .01)
    if pose == 0 and forma == "celular": cp = Parte(lente_m, None, 0); cp.e((0, pec.y - .285, pec.z - .055), (.038, .006, .07)); extras.append(cp.obj("cel"))
    # piernas
    muslo = Parte(pant, .012, 2); canilla = Parte(piel if corto or falda else pant, .0095, 2); za = Parte(zap_m if claro else zap2, .009, 1)
    for s in (-1, 1):
        if pie: rod = Vector((s * .095, -.26, .47)); pp = Vector((s * .11, -.25, .08))
        else: ax, ay = piernas[s > 0]; rod = Vector((s * ax, -.34, .545)); pp = Vector((rod.x * 1.05, -.35 - ay, .08))
        muslo.c(H + Vector((s * .08, -.01, -.01)), rod, .083 * g, .054 * g); canilla.c(rod, pp, .049 * g, .033)
        za.c(pp + Vector((0, .02, -.035)), pp + Vector((0, -.11, -.045)), .044, .04)
    obs = [torso.obj("torso"), polera.obj("polera"), cad.obj("cadera"), cara.obj("cara"), manos.obj("manos"), pelop.obj("pelo"), ex.obj("ojos"), bo.obj("boca"), cej.obj("cejas"), brazo.obj("brazo"), ante.obj("ante"), muslo.obj("muslo"), canilla.obj("canilla"), za.obj("zap")]
    return [o for o in obs + extras if o], alto

def grupo(obs, nombre):
    e = bpy.data.objects.new(nombre, None); C.objects.link(e)
    for o in obs: o.parent = e
    return e

# ---------- cámara ortográfica mirando un poco desde arriba, y la luz ----------
EL = math.radians(13); DER = Vector((1, 0, 0)); ARR = Vector((0, math.sin(EL), math.cos(EL))); ADE = Vector((0, math.cos(EL), -math.sin(EL)))
W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; bg = W.node_tree.nodes["Background"]; bg.inputs[0].default_value = (.5, .62, .85, 1); bg.inputs[1].default_value = .62
sd = bpy.data.lights.new("sol", "SUN"); sd.energy = 3.4; sd.angle = .1; sd.color = (1, .94, .85); so = bpy.data.objects.new("sol", sd); so.rotation_euler = Vector((-.45, -.55, .7)).normalized().to_track_quat("Z", "Y").to_euler(); C.objects.link(so)
rl = bpy.data.lights.new("borde", "SUN"); rl.energy = 2.0; rl.color = (.8, .87, 1); ro = bpy.data.objects.new("borde", rl); ro.rotation_euler = Vector((.6, .5, .62)).normalized().to_track_quat("Z", "Y").to_euler(); C.objects.link(ro)
S.render.engine = "CYCLES"; cy = S.cycles; cy.samples = MUES; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.max_bounces = 4; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03
S.render.film_transparent = True; S.view_settings.view_transform = "Standard"; S.render.filter_size = 1.2
cd = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", cd); C.objects.link(cam); S.camera = cam; cd.type = "ORTHO"

def hoja(pose, quienes, yaws, nombre):
    cols, filas = len(quienes), len(yaws); hechos = []
    for ix, k in enumerate(quienes):
        obs, alto = persona(k, pose) if k >= 0 else ([], 1)
        base = silla(f"s{k}")
        for iy, yaw in enumerate(yaws):
            centro = DER * ((ix - (cols - 1) / 2) * AW) + ARR * (((filas - 1) / 2 - iy) * AH)
            origen = centro - ARR * (AH / 2 - .1)
            for lista, esc in ((obs, alto), (base, 1)):
                e = bpy.data.objects.new("g", None); C.objects.link(e); e.location = origen; e.rotation_euler = (0, 0, math.radians(yaw)); e.scale = (esc, esc, esc); hechos.append(e)
                for o in lista:
                    c = o.copy(); c.parent = e; C.objects.link(c); hechos.append(c)
        for o in obs + base: C.objects.unlink(o); hechos.append(o)
        print("armado", k, pose, flush=True)
    W_, H_ = cols * AW, filas * AH; S.render.resolution_x = cols * CEL; S.render.resolution_y = filas * CEL * 2
    cd.ortho_scale = max(W_, H_); cd.sensor_fit = "AUTO"; cam.location = -ADE * 30; cam.rotation_euler = ADE.to_track_quat("-Z", "Y").to_euler()
    f = S.render.image_settings; f.file_format = "PNG"; f.color_mode = "RGBA"; f.color_depth = "8"; S.render.filepath = SAL + "/" + nombre + ".png"; bpy.ops.render.render(write_still=True); print("listo", nombre, flush=True)
    for o in hechos: bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes):
        if not m.users: bpy.data.meshes.remove(m)

if QUE == "prueba":
    hoja(0, [0, 1, 2, 3, 4, 5, 6, 7], [0, 40], "prueba0"); hoja(2, [0, 1, 2, 3], [0], "prueba2")
elif QUE == "pie": hoja(2, list(range(NP)), YAWS, "pub2")
else:
    for p in range(3): hoja(p, list(range(NP)), YAWS, f"pub{p}")
    hoja(0, [-1], YAWS, "vacia")
