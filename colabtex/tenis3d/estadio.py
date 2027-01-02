"""El estadio: se arma aquí y se fotografía en 360° desde el centro de la cancha con Cycles.

El navegador no puede trazar rayos en tiempo real, así que la luz se calcula una vez. La foto se proyecta
después sobre una forma simple con las mismas gradas (`GRADAS`, la misma tabla que src/tenis/estadio.js), y por eso
al mover la cámara hay paralaje de verdad.

  python estadio.py salida/ [ancho=6144] [muestras=40] [que=todo|prueba]

Saca: pano0 (la obra vacía: el público lo pone el juego aparte, ver publico.py) y piso_cielo / piso_sol (cuánta luz
llega a la cancha). Ejes: x ancho, y = -z del juego, z alto."""
import bpy, math, sys, os
from mathutils import Vector, Matrix
SAL = sys.argv[1]; ANCHO = int(sys.argv[2]) if len(sys.argv) > 2 else 6144; MUES = int(sys.argv[3]) if len(sys.argv) > 3 else 40; QUE = sys.argv[4] if len(sys.argv) > 4 else "todo"
os.makedirs(SAL, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = S.collection
SOL = Vector((-.6, -.42, .68)).normalized()       # hacia el sol; en el juego (x, y, z) = (-.6, .68, .42)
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

hormigon = mat("hormigon", (.16, .16, .155), .85, ruido=.14, esc=1.3); acero = mat("acero", (.75, .77, .8), .35, .7); blanco = mat("blanco", (.82, .83, .85), .5, ruido=.05, esc=.6)
escalon = mat("escalon", (.3, .3, .29), .8, ruido=.1, esc=3)
azulO = mat("muro", (.012, .05, .14), .55, ruido=.12, esc=2); negro = mat("negro", (.02, .02, .025), .5); vidrio = mat("vidrio", (.6, .75, .8), .05)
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

# ---------- escaleras (las butacas y la gente las pone el juego: src/tenis/publico.js) ----------
for Tr in (BAJA, ALTA):   # peldaños de las escaleras
    for i in range(Tr["filas"]):
        d = Tr["d0"] + i * Tr["f"]; z = Tr["h0"] + i * Tr["a"]
        for l in (-20, -10, 0, 10, 20):
            for s in (1, -1):
                if abs(l) < MY - RE + 1: caja("pel", (s * (MX + d + .2), l, z - .1 + .01), (.42, 1.05, Tr["a"] * .5), escalon)
                if abs(l) < MX - RE + 5: caja("pel", (l, s * (MY + d + .2), z - .1 + .01), (1.05, .42, Tr["a"] * .5), escalon)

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
if QUE == "todo" or "pano0" in partes: foto("pano0", True)
if QUE == "todo" or "piso" in partes:
    bl = mat("bl", (1, 1, 1), 1); bl.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0
    for o in S.objects:
        if o.name in ("afuera", "cancha"): o.data.materials.clear(); o.data.materials.append(bl)
    cd.type = "ORTHO"; cd.ortho_scale = 2 * MY; cam.location = (0, 0, 1.0); cam.rotation_euler = (0, 0, 0); S.render.resolution_x = 512; S.render.resolution_y = round(512 * MY / MX); cy.samples = 200; cy.max_bounces = 3
    so.hide_render = True; foto("piso_cielo", True); so.hide_render = False; W.node_tree.nodes["Background"].inputs[1].default_value = 0; cy.diffuse_bounces = 0; foto("piso_sol", True)
