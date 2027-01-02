"""El estadio: se arma aquí y se fotografía en 360° desde el centro de la cancha con Cycles.

El navegador no puede trazar rayos en tiempo real, así que la luz se calcula una vez. La foto se proyecta
después sobre una forma simple con las mismas gradas (`GRADAS`, la misma tabla que src/tenis/estadio.js), y por eso
al mover la cámara hay paralaje de verdad.

  python estadio.py salida/ [ancho=6144] [muestras=40] [que=todo|prueba]

Saca: pano0/1/2 (público sentado, otra pose, celebrando), ids (un color por persona: así cada una se anima por su
cuenta) y piso_cielo / piso_sol (cuánta luz llega a la cancha). Ejes: x ancho, y = -z del juego, z alto."""
import bpy, math, random, sys, os
from mathutils import Vector, Matrix
SAL = sys.argv[1]; ANCHO = int(sys.argv[2]) if len(sys.argv) > 2 else 6144; MUES = int(sys.argv[3]) if len(sys.argv) > 3 else 40; QUE = sys.argv[4] if len(sys.argv) > 4 else "todo"
os.makedirs(SAL, exist_ok=True); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = S.collection
SOL = Vector((-.52, -.42, .78)).normalized()      # hacia el sol; en el juego (x, y, z) = (-.52, .78, .42)
MX, MY, RE = 10.4, 20.4, 4.0                       # muro interior y radio de las esquinas
# tribuna baja, pasillo, tribuna alta: (desplazamiento desde el muro, altura)
BAJA = dict(d0=1.1, h0=1.5, filas=9, f=.86, a=.42); ALTA = dict(d0=11.3, h0=7.6, filas=13, f=.84, a=.56)

def mat(n, col, rug=.6, met=0, emi=None, fue=1, ruido=0, esc=8):
    m = bpy.data.materials.new(n); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rug; b.inputs["Metallic"].default_value = met
    if emi: b.inputs["Emission Color"].default_value = (*emi, 1); b.inputs["Emission Strength"].default_value = fue
    if ruido:
        t = N.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = esc; t.inputs["Detail"].default_value = 8; g = N.new("ShaderNodeTexCoord"); L.new(g.outputs["Object"], t.inputs["Vector"])
        r = N.new("ShaderNodeMapRange"); r.inputs["To Min"].default_value = 1 - ruido; r.inputs["To Max"].default_value = 1 + ruido; L.new(t.outputs["Fac"], r.inputs["Value"])
        x = N.new("ShaderNodeVectorMath"); x.operation = "SCALE"; x.inputs[0].default_value = col; L.new(r.outputs[0], x.inputs["Scale"]); L.new(x.outputs[0], b.inputs["Base Color"])
    return m
def malla(n, V, F, m, uv=None, suave=False):
    me = bpy.data.meshes.new(n); me.from_pydata(V, [], F); me.update()
    if uv: l = me.uv_layers.new(); [setattr(l.data[i], "uv", uv[i]) for i in range(len(uv))]
    if suave: me.shade_smooth()
    if m: me.materials.append(m)
    o = bpy.data.objects.new(n, me); C.objects.link(o); return o
def caja(n, c, t, m, rz=0, col=None):
    x, y, z = [q / 2 for q in t]; V = [(a * x, b * y, d * z) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]
    o = malla(n, V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m); o.location = c; o.rotation_euler[2] = rz; return o

def camino(d, paso=.5):
    """puntos del rectángulo de esquinas redondas a `d` metros por fuera del muro: [(x, y, nx, ny)], n hacia afuera"""
    a, b, r = MX + d, MY + d, RE + d; P = []
    for (cx, cy, t0, L, dx, dy) in [(a - r, b - r, 0, 2 * (b - r), 0, 1), (a - r, b - r, 90, 2 * (a - r), 1, 0), (a - r, b - r, 180, 2 * (b - r), 0, 1), (a - r, b - r, 270, 2 * (a - r), 1, 0)]:
        g = math.radians(t0); n = max(1, round(L / paso)); nx, ny = round(math.cos(g)), round(math.sin(g)); sx, sy = -ny, nx
        for i in range(n): u = (i + .5) / n - .5; P.append((nx * a * abs(nx) + sx * u * L, ny * b * abs(ny) + sy * u * L, nx, ny))
        sgx = [1, -1, -1, 1][t0 // 90]; sgy = [1, 1, -1, -1][t0 // 90]; m = max(3, round(r * math.pi / 2 / paso))
        for i in range(m): q = g + (i + .5) / m * math.pi / 2; P.append((sgx * (a - r) + r * math.cos(q), sgy * (b - r) + r * math.sin(q), math.cos(q), math.sin(q)))
    return P
def faja(n, perfil, m, paso=1.2, uvk=None):
    """barre un perfil [(d, z)] alrededor de la cancha"""
    V, F, U = [], [], []; M = len(camino(0, paso)); anillos = []
    base = camino(0, paso)
    for d, z in perfil: anillos.append([(x + nx * d, y + ny * d, z) for x, y, nx, ny in base])
    for A in anillos: V += A
    for k in range(len(perfil) - 1):
        for i in range(M):
            j = (i + 1) % M; F.append((k * M + i, k * M + j, (k + 1) * M + j, (k + 1) * M + i))
            if uvk: u0, u1 = -i / M * uvk, -(i + 1) / M * uvk; U += [(u0, k), (u1, k), (u1, k + 1), (u0, k + 1)]
    return malla(n, V, F, m, U or None)

hormigon = mat("hormigon", (.42, .41, .39), .85, ruido=.14, esc=1.3); acero = mat("acero", (.75, .77, .8), .35, .7); blanco = mat("blanco", (.82, .83, .85), .5, ruido=.05, esc=.6)
azulO = mat("muro", (.012, .05, .14), .55, ruido=.12, esc=2); asiento = mat("asiento", (.02, .09, .27), .42); negro = mat("negro", (.02, .02, .025), .5); vidrio = mat("vidrio", (.6, .75, .8), .05)
vidrio.node_tree.nodes["Principled BSDF"].inputs["Transmission Weight"].default_value = .95

# ---------- letreros del muro: una textura larga que se repite ----------
from PIL import Image, ImageDraw, ImageFont
def fuente(t):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"):
        if os.path.exists(f): return ImageFont.truetype(f, t)
    return ImageFont.load_default(t)
def letreros(txt, W, H, fondo, tinta, arch):
    im = Image.new("RGB", (W, H), fondo); d = ImageDraw.Draw(im); n = len(txt)
    for i, t in enumerate(txt):
        f = fuente(int(H * .46)); b = d.textbbox((0, 0), t, font=f); w = b[2] - b[0]; k = min(1, W / n * .86 / w); f = fuente(int(H * .46 * k)); b = d.textbbox((0, 0), t, font=f)
        d.text(((i + .5) * W / n - (b[2] + b[0]) / 2, H / 2 - (b[3] + b[1]) / 2), t, font=f, fill=tinta)
        d.rectangle([(i * W / n - 2), H * .2, i * W / n + 2, H * .8], fill=tuple(int(a * .6 + b * .4) for a, b in zip(fondo, tinta)))
    im.save(arch); return arch
def conTex(n, arch, rug=.5, emi=0):
    m = mat(n, (1, 1, 1), rug); N, L = m.node_tree.nodes, m.node_tree.links; t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.abspath(arch)); b = N["Principled BSDF"]; L.new(t.outputs[0], b.inputs["Base Color"])
    if emi: L.new(t.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emi
    return m
let = conTex("letras", letreros(["PAGINITA PRO", "PRO HERO", "JUEGOS", "MASCOTAS", "PRO KINGDOMS", "SOLO CLUB", "TETRIS CLUB", "PRODROP"], 8192, 256, (9, 42, 92), (238, 242, 248), SAL + "/_let.png"))
led = conTex("led", letreros(["PAGINITA PRO OPEN", "★  TENIS  ★", "PAGINITA PRO OPEN", "JUEGO · SET · PARTIDO"], 8192, 128, (6, 16, 40), (255, 205, 70), SAL + "/_led.png"), .3, 1.6)

# ---------- obra ----------
faja("muro", [(0, 0), (0, 1.12), (.12, 1.15), (.12, 1.0)], let, .6, 3); faja("muroB", [(.12, 1.15), (1.0, 1.15), (1.0, 1.5)], hormigon)
def tribuna(T):
    p = []
    for i in range(T["filas"]): d = T["d0"] + i * T["f"]; z = T["h0"] + i * T["a"]; p += [(d, z), (d + T["f"], z)]
    d = T["d0"] + T["filas"] * T["f"]; z = T["h0"] + T["filas"] * T["a"]; return p + [(d, z), (d, z + 1.1)]
faja("baja", tribuna(BAJA), hormigon); fb = BAJA["d0"] + BAJA["filas"] * BAJA["f"]; zb = BAJA["h0"] + BAJA["filas"] * BAJA["a"]
faja("pasillo", [(fb, zb + .05), (fb + 2.6, zb + .05), (fb + 2.6, ALTA["h0"] - 1.15)], hormigon)
faja("palcos", [(fb + 1.7, zb + 1.2), (fb + 1.7, ALTA["h0"] - 1.25)], vidrio); faja("led", [(ALTA["d0"] - .55, ALTA["h0"] - 1.15), (ALTA["d0"] - .55, ALTA["h0"] - .2)], led, .6, 4)
faja("antepecho", [(ALTA["d0"] - .55, ALTA["h0"] - 1.15), (fb + 2.6, ALTA["h0"] - 1.15)], hormigon); faja("antepecho2", [(ALTA["d0"] - .55, ALTA["h0"] - .2), (ALTA["d0"] - .2, ALTA["h0"] - .2), (ALTA["d0"] - .2, ALTA["h0"]), (ALTA["d0"], ALTA["h0"])], blanco)
faja("alta", tribuna(ALTA), hormigon); fa = ALTA["d0"] + ALTA["filas"] * ALTA["f"]; za = ALTA["h0"] + ALTA["filas"] * ALTA["a"]
# techo: una visera delgada apoyada en cerchas
TZ = za + 5.2
faja("techo", [(fa + 2.5, TZ - 1.0), (fa - 7.5, TZ + .9), (fa - 7.6, TZ + 1.25), (fa + 2.5, TZ - .4), (fa + 2.5, TZ - 1.0)], blanco); faja("fondo", [(fa + .6, za + 1.0), (fa + .6, za + 2.1)], azulO)
def barra(a, b, r, m, lados=8):
    a, b = Vector(a), Vector(b); d = b - a; q = d.to_track_quat("Z", "Y").to_matrix(); V = []; F = []
    for z in (0, d.length):
        for i in range(lados): t = i / lados * math.tau; V.append(a + q @ Vector((math.cos(t) * r, math.sin(t) * r, z)))
    for i in range(lados): j = (i + 1) % lados; F.append((i, j, lados + j, lados + i))
    return malla("barra", V, F, m, suave=True)
for x, y, nx, ny in camino(0, 5.4):
    P = lambda d, z: (x + nx * d, y + ny * d, z)
    barra(P(fa + 1.6, za - 3), P(fa + 1.6, TZ - .6), .17, blanco); barra(P(fa + 1.6, TZ - 2.6), P(fa - 7.2, TZ + .55), .09, blanco)
    for k in range(7): a = k / 7; b = (k + .5) / 7; e = (k + 1) / 7; f0 = lambda t: P(fa + 1.6 - 8.8 * t, TZ - 2.6 + 3.15 * t); f1 = lambda t: P(fa + 1.6 - 8.8 * t, TZ - .75 + 1.6 * t); barra(f0(a), f1(b), .045, blanco, 5); barra(f1(b), f0(e), .045, blanco, 5)
foco = mat("foco", (1, 1, 1), .3, 0, (1, .96, .9), 9)
for x, y, nx, ny in camino(0, 2.7): d = fa - 7.3; o = caja("foco", (x + nx * d, y + ny * d, TZ + .42), (.75, .28, .16), foco, math.atan2(ny, nx) + math.pi / 2)
# barandas
for d, z in ((.55, 1.15), (ALTA["d0"] - .2, ALTA["h0"])):
    faja("bar", [(d, z + .95), (d + .05, z + .95), (d + .05, z + .9), (d, z + .9), (d, z + .95)], acero)
    for x, y, nx, ny in camino(0, 1.9): barra((x + nx * d, y + ny * d, z), (x + nx * d, y + ny * d, z + .93), .02, acero, 6)
# pantalla gigante al fondo (y > 0) y su gemela
im = Image.new("RGB", (1536, 640), (8, 18, 44)); dr = ImageDraw.Draw(im)
for y in range(640): dr.line([(0, y), (1536, y)], fill=(8 + y // 40, 22 + y // 14, 60 + y // 7))
for t, y, z in (("PAGINITA PRO", 130, 150), ("OPEN DE TENIS", 320, 110), ("EN VIVO", 500, 70)): f = fuente(z); b = dr.textbbox((0, 0), t, font=f); dr.text((768 - b[2] / 2, y), t, font=f, fill=(255, 255, 255) if z != 110 else (255, 208, 70))
im.save(SAL + "/_pant.png"); pant = conTex("pant", SAL + "/_pant.png", .3, 1.9)
for s in (1, -1):
    y = s * (MY + fa + .1); z = za + 2.6; w, h = 6.2, 2.58
    caja("marco", (0, y + s * .3, z), (2 * w + .5, .5, 2 * h * .99 + .4), negro); V = [(-w * s, y, z - h), (w * s, y, z - h), (w * s, y, z + h), (-w * s, y, z + h)]; malla("pantalla", V, [(0, 1, 2, 3)], pant, [(0, 0), (1, 0), (1, 1), (0, 1)])

# ---------- asientos y público ----------
def une(partes, n):
    """partes: [(malla verts/caras, matriz, material)] → un objeto"""
    V, F, mi, mats = [], [], [], []
    for (v, f), M, m in partes:
        b = len(V); V += [M @ Vector(p) for p in v]; F += [tuple(b + i for i in q) for q in f]; mats.append(m) if m not in mats else 0; mi += [mats.index(m)] * len(f)
    me = bpy.data.meshes.new(n); me.from_pydata(V, [], F); [me.materials.append(m) for m in mats]; me.polygons.foreach_set("material_index", mi); me.shade_smooth(); me.update(); return me
def esfera(n=12, m=8):
    V = [(math.sin(j / m * math.pi) * math.cos(i / n * math.tau), math.sin(j / m * math.pi) * math.sin(i / n * math.tau), math.cos(j / m * math.pi)) for j in range(m + 1) for i in range(n)]
    return V, [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(m) for i in range(n)]
def capsula(a, b, r0, r1, n=10):
    a, b = Vector(a), Vector(b); d = b - a; L = d.length; q = d.to_track_quat("Z", "Y").to_matrix(); R = []
    for k in range(4): t = k / 3 * math.pi / 2; R.append((-r0 * math.cos(t), r0 * math.sin(t)))
    for k in range(4): t = k / 3 * math.pi / 2; R.append((L + r1 * math.sin(t), r1 * math.cos(t)))
    V = [a + q @ Vector((r * math.cos(i / n * math.tau), r * math.sin(i / n * math.tau), z)) for z, r in R for i in range(n)]
    return [tuple(v) for v in V], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(7) for i in range(n)]
ID = Matrix.Identity(4); cub = ([(a, b, c) for a in (-.5, .5) for b in (-.5, .5) for c in (-.5, .5)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
T = lambda x, y, z, a=1, b=1, c=1, rx=0: Matrix.Translation((x, y, z)) @ Matrix.Rotation(rx, 4, "X") @ Matrix.Diagonal((a, b, c, 1))
# el asiento mira a -y (hacia la cancha, que queda en -n)
sillaM = une([(cub, T(0, 0, .43, .46, .42, .035), asiento), (cub, T(0, .2, .68, .46, .035, .44, -.12), asiento), (cub, T(-.24, .05, .3, .03, .3, .5), acero), (cub, T(.24, .05, .3, .03, .3, .5), acero)], "silla")
PIEL = [(.72, .46, .33), (.6, .36, .24), (.42, .24, .15), (.25, .13, .08), (.78, .54, .42)]; PELO = [(.02, .015, .012), (.06, .03, .015), (.16, .08, .03), (.42, .28, .1), (.3, .3, .3), (.25, .06, .02)]
ROPA = [(.72, .72, .73), (.68, .66, .62), (.6, .6, .62), (.74, .73, .7), (.3, .03, .04), (.03, .07, .22), (.02, .02, .03), (.5, .38, .08), (.05, .16, .1), (.12, .26, .42), (.4, .17, .08), (.3, .13, .2), (.22, .24, .27), (.1, .1, .12), (.28, .36, .48), (.5, .42, .36), (.72, .72, .73), (.05, .1, .3)]; ABAJO = [(.05, .07, .14), (.03, .03, .035), (.3, .26, .18), (.5, .5, .48), (.12, .18, .32)]
mp = [mat(f"pi{i}", c, .5) for i, c in enumerate(PIEL)]; mh = [mat(f"pe{i}", c, .6) for i, c in enumerate(PELO)]; mr = [mat(f"ro{i}", c, .8) for i, c in enumerate(ROPA)]; mb = [mat(f"ab{i}", c, .8) for i, c in enumerate(ABAJO)]; mz = mat("zap", (.5, .5, .5), .6); lentes = mat("lentes", (.01, .01, .012), .15)
E = esfera()
def persona(k, pose):
    r = random.Random(k * 31 + 5); pi, pe, ro, ab = r.choice(mp), r.choice(mh), r.choice(mr), r.choice(mb); g = r.uniform(.9, 1.15); P = []; ad = lambda q, m, M=ID: P.append((q, M, m)); fem = r.random() < .5
    pie = pose == 2 and r.random() < .55; inc = (r.uniform(-.06, .1) if pose < 2 else -.05) + (.1 if pose == 1 else 0); gi = r.uniform(-.06, .06) + (.1 if pose == 1 else 0) * r.choice((-1, 1)); zc = .9 if pie else .5
    cad = Vector((0, .05, zc)); hom = cad + Vector((gi * .5, -inc * .5, .48)); cab = hom + Vector((gi * .35, -.03 - inc * .2, .25))
    V, F = E; ad((V, F), ro, T(hom.x * .45, (cad.y + hom.y) / 2, cad.z + .25, .185 * g, .125 * g, .31)); ad((V, F), ro, T(hom.x, hom.y, hom.z - .05, .215 * g, .11 * g, .11)); ad((V, F), ab, T(0, .04, zc + .02, .185 * g, .15 * g, .12))
    ad(capsula(hom, cab, .055, .055), pi); ad((V, F), pi, T(cab.x, cab.y, cab.z, .083, .1, .118)); ad((V, F), pi, T(cab.x, cab.y - .1, cab.z - .01, .014, .02, .02))
    ad((V, F), pe, T(cab.x, cab.y + .022, cab.z + .028, .094, .102, .115))
    if fem: ad((V, F), pe, T(cab.x, cab.y + .06, cab.z - .07, .088, .06, .15))
    if r.random() < .3: c = r.choice(mr); ad((V, F), c, T(cab.x, cab.y + .005, cab.z + .06, .1, .11, .07)); ad((V, F), c, T(cab.x, cab.y - .11, cab.z + .05, .075, .07, .012))
    if r.random() < .35: ad((V, F), lentes, T(cab.x, cab.y - .088, cab.z + .012, .07, .02, .02))
    for s in (-1, 1):
        ho = hom + Vector((s * .2 * g, 0, -.03))
        if pie: ro_ = Vector((s * .1, 0, .48)); ad(capsula((s * .1, .04, .9), ro_, .085, .06), ab); ad(capsula(ro_, (s * .1, .02, .08), .058, .042), ab); ad((V, F), mz, T(s * .1, -.04, .05, .05, .12, .05))
        else: ro_ = Vector((s * r.uniform(.09, .15), -.42, .53)); ad(capsula((s * .1, .02, .5), ro_, .088, .062), ab); ad(capsula(ro_, (ro_.x, -.4, .1), .055, .04), ab if r.random() < .7 else pi); ad((V, F), mz, T(ro_.x, -.46, .05, .05, .12, .05))
        if pose == 2: co = ho + Vector((s * r.uniform(.08, .2), -.08, r.uniform(.12, .24))); ma = co + Vector((s * r.uniform(-.12, .1), -.06, .25))
        elif pose == 1: co = ho + Vector((s * .05, -.12, -.25)); ma = Vector((s * .035 + hom.x, hom.y - .3, hom.z - .12))   # aplaudiendo
        else: co = ho + Vector((s * .06, -.05, -.27)); ma = Vector((s * .1, -.3, zc + .11))
        corta = r.random() < .6; ad(capsula(ho, co, .055, .042), ro); ad(capsula(co, ma, .04, .03), pi if corta else ro); ad((V, F), pi, T(ma.x, ma.y, ma.z, .04, .04, .05))
    return une(P, f"pers{k}_{pose}")
NP = 36; gente = [[persona(k, p) for p in range(3)] for k in range(NP)]
puestos = []; col = bpy.data.collections.new("gente"); C.children.link(col); sil = bpy.data.collections.new("sillas"); C.children.link(sil)
for Tr in (BAJA, ALTA):
    for i in range(Tr["filas"]):
        d = Tr["d0"] + i * Tr["f"] + .5; z = Tr["h0"] + i * Tr["a"]; base = camino(d, .55)
        for q, (x, y, nx, ny) in enumerate(base):
            ang = math.atan2(ny, nx); recto = abs(nx) > .999 or abs(ny) > .999; l = y if abs(nx) > .999 else x
            if recto and abs(((l + 5.0) % 10.0) - 5.0) < .62: continue            # escaleras
            if Tr is ALTA and i >= Tr["filas"] - 3 and abs(x) < 0: continue
            o = bpy.data.objects.new("s", sillaM); o.location = (x, y, z); o.rotation_euler[2] = ang - math.pi / 2; sil.objects.link(o)
            if random.random() < (.93 if Tr is BAJA else .86):
                k = random.randrange(NP); o = bpy.data.objects.new("p", gente[k][0]); o.location = (x - nx * .02, y - ny * .02, z); o.rotation_euler[2] = ang - math.pi / 2 + random.uniform(-.2, .2); e = random.uniform(.93, 1.05); o.scale = (e, e, e); col.objects.link(o); puestos.append((o, k))
for Tr in (BAJA, ALTA):   # peldaños de las escaleras
    for i in range(Tr["filas"]):
        d = Tr["d0"] + i * Tr["f"]; z = Tr["h0"] + i * Tr["a"]
        for l in (-20, -10, 0, 10, 20):
            for s in (1, -1):
                if abs(l) < MY - RE + 1: caja("pel", (s * (MX + d + .2), l, z - .1 + .01), (.42, 1.05, Tr["a"] * .5), blanco)
                if abs(l) < MX - RE + 5: caja("pel", (l, s * (MY + d + .2), z - .1 + .01), (1.05, .42, Tr["a"] * .5), blanco)
print("personas", len(puestos))

# ---------- piso, para el rebote de la luz ----------
azul = mat("piso", (.035, .13, .36), .75); verde = mat("afuera", (.05, .2, .17), .8); malla("afuera", [(-MX - .2, -MY - .2, 0), (MX + .2, -MY - .2, 0), (MX + .2, MY + .2, 0), (-MX - .2, MY + .2, 0)], [(0, 1, 2, 3)], verde); pisoC = malla("cancha", [(-5.5, -11.9, .004), (5.5, -11.9, .004), (5.5, 11.9, .004), (-5.5, 11.9, .004)], [(0, 1, 2, 3)], azul)
malla("suelo", [(-200, -200, -1), (200, -200, -1), (200, 200, -1), (-200, 200, -1)], [(0, 1, 2, 3)], hormigon)

# ---------- luz ----------
W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; N, L = W.node_tree.nodes, W.node_tree.links; sk = N.new("ShaderNodeTexSky")
for t in ("MULTIPLE_SCATTERING", "NISHITA", "HOSEK_WILKIE"):
    try: sk.sky_type = t; break
    except TypeError: pass
if hasattr(sk, "sun_disc"): sk.sun_disc = False
if hasattr(sk, "sun_elevation"): sk.sun_elevation = math.asin(SOL.z); sk.sun_rotation = math.atan2(SOL.x, SOL.y)
L.new(sk.outputs[0], N["Background"].inputs[0]); N["Background"].inputs[1].default_value = .17
sd = bpy.data.lights.new("sol", "SUN"); sd.energy = 4.2; sd.angle = .012; sd.color = (1, .93, .83); so = bpy.data.objects.new("sol", sd); so.rotation_euler = SOL.to_track_quat("Z", "Y").to_euler(); C.objects.link(so)

S.render.engine = "CYCLES"; cy = S.cycles; cy.samples = MUES; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.max_bounces = 5; cy.diffuse_bounces = 3; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 4
S.render.film_transparent = True; S.view_settings.view_transform = "Standard"; S.render.threads_mode = "AUTO"; S.render.use_persistent_data = True
cd = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", cd); C.objects.link(cam); S.camera = cam
def foto(n, exr=False):
    f = S.render.image_settings; f.file_format = "OPEN_EXR" if exr else "PNG"; f.color_mode = "RGBA"; f.color_depth = "16"; S.render.filepath = SAL + "/" + n + (".exr" if exr else ".png"); bpy.ops.render.render(write_still=True); print("listo", n, flush=True)
def pano():
    cd.type = "PANO"; cd.panorama_type = "EQUIRECTANGULAR"; cam.location = (0, 0, 4); cam.rotation_euler = (math.pi / 2, 0, 0)
    cd.longitude_min, cd.longitude_max = -math.pi, math.pi; cd.latitude_min, cd.latitude_max = math.radians(-26), math.radians(40); S.render.resolution_x = ANCHO; S.render.resolution_y = round(ANCHO * 66 / 360)
if QUE == "prueba":
    cd.type = "PERSP"; cd.lens = 26; cam.location = (0, -20, 5); cam.rotation_euler = (math.radians(84), 0, 0); S.render.resolution_x = ANCHO; S.render.resolution_y = ANCHO * 9 // 16; foto("prueba"); sys.exit()
pano(); partes = QUE.split(",")
for p in range(3):
    for o, k in puestos: o.data = gente[k][p]
    if QUE == "todo" or f"pano{p}" in partes: foto(f"pano{p}", True)
if QUE == "todo" or "ids" in partes:   # identificador por persona: emisión pura, sin luz ni suavizado. Con los brazos arriba, para que la máscara los cubra
    im = bpy.data.materials.new("id"); im.use_nodes = True; N, L = im.node_tree.nodes, im.node_tree.links; N.clear(); oi = N.new("ShaderNodeObjectInfo"); em = N.new("ShaderNodeEmission"); ou = N.new("ShaderNodeOutputMaterial"); L.new(oi.outputs["Color"], em.inputs[0]); L.new(em.outputs[0], ou.inputs[0])
    for o, k in puestos: o.color = (random.uniform(.12, 1), random.random(), random.random(), 1)
    for o in S.objects:
        if o.name.startswith("p") and o.data in [m for g in gente for m in g]: continue
        if o.type == "MESH": o.color = (0, 0, 0, 1)
    S.view_layers[0].material_override = im; cy.samples = 1; cy.use_denoising = False; S.render.filter_size = .01; so.hide_render = True; S.view_settings.view_transform = "Raw"; foto("ids"); S.view_layers[0].material_override = None; S.view_settings.view_transform = "Standard"; S.render.filter_size = 1.5; so.hide_render = False; cy.use_denoising = True
if QUE == "todo" or "piso" in partes:
    bl = mat("bl", (1, 1, 1), 1); bl.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0
    for o in S.objects:
        if o.name in ("afuera", "cancha"): o.data.materials.clear(); o.data.materials.append(bl)
    cd.type = "ORTHO"; cd.ortho_scale = 2 * MY; cam.location = (0, 0, 1.0); cam.rotation_euler = (0, 0, 0); S.render.resolution_x = 512; S.render.resolution_y = round(512 * MY / MX); cy.samples = 200; cy.max_bounces = 3
    so.hide_render = True; foto("piso_cielo", True); so.hide_render = False; W.node_tree.nodes["Background"].inputs[1].default_value = 0; cy.diffuse_bounces = 0; foto("piso_sol", True)
