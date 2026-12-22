"""Letreros y calcos de Nimbo. Uso: python letreros.py <carpeta de fuentes .ttf> <tex/>
Deja letrero.webp (lo encendido), calco.webp (pintura, papel y mugre, con
transparencia) y celdas.json (dónde quedó cada uno: [u0,v0,u1,v1]).
Fuentes: Bungee, Bebas Neue, Monoton, Pacifico, Tilt Neon (OFL) y Permanent Marker
(Apache), desde los paquetes @fontsource de npm."""
import sys, json, math, random, os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FU, SAL = sys.argv[1], sys.argv[2]; R = random.Random(4); rng = np.random.default_rng(4)
F = lambda n, t: ImageFont.truetype(f'{FU}/{n}.ttf', int(t))
def cabe(n, txt, w, h):
    t = h
    while True:
        f = F(n, t); b = f.getbbox(txt)
        if (b[2]-b[0] <= w and b[3]-b[1] <= h) or t < 12: return f
        t *= .95
ar = lambda im: np.asarray(im, np.float32)
def grano(w, h, k, s=1.):  # ruido suave
    a = rng.standard_normal((max(2, h//k), max(2, w//k))).astype(np.float32); return cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC)*s
AW, AH = 2048, 2560; A = Image.new('RGB', (AW, AH)); cel = {}
def pon(n, im, x, y): A.paste(im, (x, y)); cel[n] = [round((x+1)/AW, 5), round(1-(y+im.height-1)/AH, 5), round((x+im.width-1)/AW, 5), round(1-(y+1)/AH, 5)]
def tubos(dibujo, w, h, col, fondo=(11, 9, 13)):
    """tubo de neón: alma casi blanca, borde de color y halo sobre la plancha de atrás"""
    m = Image.new('L', (w, h)); dibujo(ImageDraw.Draw(m)); a = ar(m)/255; c = np.array(col, np.float32)/255
    d = cv2.distanceTransform((a > .5).astype(np.uint8), cv2.DIST_L2, 5); q = max(2., d.max()*.8); alma = np.clip(d/q, 0, 1)**1.3
    b1, b2 = cv2.GaussianBlur(a, (0, 0), 7), cv2.GaussianBlur(a, (0, 0), 24)
    f = np.array(fondo, np.float32)/255*(1+.5*grano(w, h, 60))[..., None]*(1+.12*grano(w, h, 3))[..., None]
    o = f+(b1*.40+b2*.75)[..., None]*c*.85; t = c*.85+(1-c)*(alma[..., None]**1.5)*.8; o = o*(1-a[..., None])+t*a[..., None]
    return Image.fromarray((np.clip(o, 0, 1)*255).astype(np.uint8))
def neonv(txt, col, fu='bungee', doble=False):
    w, h = 180, 780
    def d(D):
        D.rounded_rectangle([13, 13, w-14, h-14], 16, outline=255, width=6); n = len(txt); p = (h-64)/n; f = min((cabe(fu, c, w-66, p*.80) for c in txt), key=lambda q: q.size)
        for i, c in enumerate(txt):
            if doble: D.text((w/2, 32+p*(i+.5)), c, font=f, fill=0, stroke_width=5, stroke_fill=255, anchor='mm')
            else: D.text((w/2, 32+p*(i+.5)), c, font=f, fill=255, anchor='mm')
    return tubos(d, w, h, col)
def neonh(txt, col, fu='pacifico', borde=True, w=850, h=200, doble=False):
    def d(D):
        if borde: D.rounded_rectangle([12, 12, w-13, h-13], 22, outline=255, width=6)
        f = cabe(fu, txt, w-100, h-70); kw = dict(stroke_width=5, stroke_fill=255) if doble else {}; D.text((w/2, h/2), txt, font=f, fill=0 if doble else 255, anchor='mm', **kw)
    return tubos(d, w, h, col)
def cajon(txt, fondo, letra, w=850, h=200, fu='bungee', sub=None, vert=False):
    """letrero de acrílico con tubos fluorescentes detrás: se notan las franjas y las esquinas quemadas"""
    im = Image.new('RGB', (w, h), fondo); D = ImageDraw.Draw(im)
    if vert:
        n = len(txt); p = (h-50)/n; f = min((cabe(fu, c, w-40, p*.84) for c in txt), key=lambda q: q.size)
        for i, c in enumerate(txt): D.text((w/2, 25+p*(i+.5)), c, font=f, fill=letra, anchor='mm')
    else:
        k = .62 if sub else .72; D.text((w/2, h*(.40 if sub else .5)), txt, font=cabe(fu, txt, w-60, h*k*.8), fill=letra, anchor='mm')
        if sub: D.text((w/2, h*.82), sub, font=cabe('bebas-neue', sub, w-80, h*.18), fill=letra, anchor='mm')
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); s = x if vert else y; T = w if vert else h
    luz = .80+.22*np.cos((s/T*2-1)*2*math.pi)*.6; borde = np.minimum(np.minimum(x, w-x), np.minimum(y, h-y)); luz *= .55+.45*np.clip(borde/26, 0, 1); luz *= 1+.05*grano(w, h, 40)
    mug = np.clip(grano(w, h, 30)*.5+(y/h)*.5-.2, 0, 1)*.25; o = ar(im)/255*(luz*(1-mug))[..., None]; o[borde < 7] = .02
    return Image.fromarray((np.clip(o*.88, 0, 1)*255).astype(np.uint8))
# --- pantallas gigantes
def pantA(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); t = (y/h)[..., None]; a = (np.array([1, .08, .40])*(1-t)+np.array([.20, .03, .55])*t)*.60
    for cx in (175, 1105):
        d = np.hypot(x-cx, y-h*.60); sol = (d < 150)*(((y//9) % 2 == 0) | (y < h*.55)); a = np.where(sol[..., None], np.array([1, .60, .10])*np.clip(1.25-t*.7, 0, 1), a)
    for i in range(16):
        yo = h*(.60+.026*i)+np.sin(x/w*2*np.pi*(4+i % 5)+i*1.7)*(26-i)+np.sin(x/w*2*np.pi*11+i)*6; a = a+np.exp(-((y-yo)/2.3)**2)[..., None]*np.array([.15, .85, 1])*(.25+.045*i)
    im = Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8)); D = ImageDraw.Draw(im)
    for cx, s in ((w*.29, 'NUNCA'), (w*.76, 'PARES')): D.text((cx, h*.40), s, font=cabe('bungee', s, 700, 230), fill=(255, 250, 240), anchor='mm')
    return im
def pantB(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); t = (y/h)[..., None]; a = np.array([.02, .42, .62])*(1-t)+np.array([0, .12, .36])*t
    for _ in range(70):
        cx, cy, r = R.uniform(0, w), R.uniform(0, h), R.uniform(5, 58); d = np.hypot(x-cx, y-cy); a = a+(np.exp(-((d-r)/2.4)**2)*.7+(d < r)*.10+np.exp(-(np.hypot(x-cx+r*.4, y-cy+r*.4)/(r*.16+2))**2)*.8)[..., None]*np.array([.6, 1, 1])
    im = Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8)); D = ImageDraw.Draw(im); D.text((w/2, h*.42), 'AGUA PURA', font=cabe('bungee', 'AGUA PURA', w-120, 170), fill=(240, 255, 255), anchor='mm'); D.text((w/2, h*.76), 'LA ÚNICA QUE NO CAE DEL CIELO', font=cabe('bebas-neue', 'LA ÚNICA QUE NO CAE DEL CIELO', w-200, 56), fill=(220, 255, 255), anchor='mm', stroke_width=4, stroke_fill=(0, 50, 100)); return im
def pantC(w, h):  # La Corona S.A.: aro sobre nubes
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); a = np.array([.10, .05, .30])+np.array([.35, .12, .50])*(y/h)[..., None]; n = sum(np.abs(grano(w, h, k, k/90)) for k in (90, 45, 22, 11)); a = a+np.clip(n*(y/h)*.8-.25, 0, 1)[..., None]*np.array([.42, .34, .62])
    d = np.hypot(x-h*.55, (y-h*.46)*1.02); a = a+(np.exp(-((d-h*.33)/5)**2)+np.exp(-((d-h*.33)/30)**2)*.5+np.exp(-((d-h*.27)/2.5)**2)*.8)[..., None]*np.array([.9, .95, 1])
    im = Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8)); D = ImageDraw.Draw(im); D.text((h*1.05, h*.40), 'LA CORONA', font=cabe('bungee', 'LA CORONA', w-h*1.1-30, 110), fill=(255, 255, 255), anchor='lm'); D.text((h*1.06, h*.66), 'FABRICAMOS TU CIELO', font=cabe('bebas-neue', 'FABRICAMOS TU CIELO', w-h*1.1-40, 62), fill=(255, 250, 255), anchor='lm', stroke_width=3, stroke_fill=(40, 16, 80)); return im
def pantD(w, h):  # fideos
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); ang = np.arctan2(y-h*.5, x-w*.25); ray = (np.sin(ang*24) > 0).astype(np.float32); a = np.array([.95, .16, .05])*(.72+.28*ray)[..., None]
    im = Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8)); D = ImageDraw.Draw(im); cx, cy = w*.24, h*.56
    for i in range(9): D.arc([cx-120+i*9, cy-86+i*5, cx+120-i*9, cy+40-i*4], 180, 360, fill=(255, 224, 130), width=5)
    D.pieslice([cx-150, cy-130, cx+150, cy+150], 0, 180, fill=(250, 244, 230)); D.rectangle([cx-160, cy-8, cx+160, cy+12], fill=(30, 20, 26)); D.line([(cx+20, cy-20), (cx+150, cy-190)], fill=(80, 34, 20), width=11); D.line([(cx+50, cy-20), (cx+184, cy-180)], fill=(80, 34, 20), width=11)
    D.text((w*.70, h*.36), 'FIDEOS', font=cabe('bungee', 'FIDEOS', w*.50, 130), fill=(255, 236, 190), anchor='mm'); D.text((w*.70, h*.70), 'ABIERTO HASTA QUE PARE', font=cabe('bebas-neue', 'ABIERTO HASTA QUE PARE', w*.50, 54), fill=(255, 236, 190), anchor='mm'); return im
pon('A', pantA(2048, 400), 0, 0); pon('B', pantB(1184, 400), 0, 402); pon('C', pantC(862, 400), 1186, 402)
MA, CI, AM, VE, RO, BL, VI = (255, 30, 140), (20, 220, 255), (255, 160, 24), (50, 255, 130), (255, 44, 30), (228, 236, 255), (150, 70, 255)
V = [('FIDEOS', RO, 'R', 'bungee', 0), ('HOTEL', MA, 'M', 'bungee', 1), ('FARMACIA', VE, 'V', 'tilt-neon', 0), ('KARAOKE', CI, 'C', 'bungee', 1), ('PARAGUAS', AM, 'A', 'bungee', 0), ('BAÑOS', CI, 'C', 'tilt-neon', 0), ('BILLAR', VE, 'V', 'bungee', 1), ('NIMBO', MA, 'M', 'monoton', 0)]
for i, (t, c, k, fu, db) in enumerate(V): pon(f'v{i}{k}', neonv(t, c, fu, db), i*182, 804)
for i, (t, fo, le, k) in enumerate([('DENTISTA', (225, 235, 240), (20, 90, 160), 'B'), ('PARRILLA', (225, 40, 20), (255, 236, 200), 'R'), ('MOTEL', (255, 190, 40), (120, 10, 40), 'A')]): pon(f'v{8+i}{k}', cajon(t, fo, le, 180, 780, vert=True), (8+i)*182, 804)
H = [neonh('Empanadas', AM), cajon('LAVANDERÍA', (30, 120, 220), (240, 250, 255), sub='24 HORAS · SECADO DE LLUVIA'), neonh('Se arrienda pieza', MA, 'pacifico', False), cajon('CAFÉ · TÉ · SOPA', (250, 226, 170), (150, 30, 20)), neonh('BAR EL ALERO', CI, 'monoton', False), cajon('REPUESTOS', (240, 180, 20), (20, 20, 24), sub='DRONES · PARAGUAS · FILOS'), neonh('ABIERTO', RO, 'bungee', True, doble=True), cajon('FERRETERÍA', (40, 150, 90), (245, 250, 240))]
for i, (im, k) in enumerate(zip(H, 'ACMACARV')): pon(f'h{i}{k}', im, (i % 2)*852, 1586+(i//2)*202)
# flecha de «corre por aquí», aro de la meta y blanco liso para los tubos
def flecha(D):
    for i in range(3): D.line([(60+i*110, 40), (140+i*110, 100), (60+i*110, 160)], fill=255, width=20, joint='curve')
pon('flecha', tubos(flecha, 440, 200, AM), 0, 2394-0); an = Image.new('L', (330, 330)); D = ImageDraw.Draw(an); D.ellipse([14, 14, 316, 316], outline=255, width=20); D.polygon([(165, 72), (248, 232), (165, 196), (82, 232)], fill=255)
pon('aro', Image.merge('RGB', [an]*3).filter(ImageFilter.GaussianBlur(1.2)), 1708, 1586); pon('blanco', Image.new('RGB', (64, 64), (255, 255, 255)), 1712, 1930)
def panelito(txt, c, w=330, h=200):  # avisos chicos de matriz de puntos
    m = Image.new('L', (w//5, h//5)); D = ImageDraw.Draw(m); L = txt.split('|')
    for i, t in enumerate(L): D.text((w/10, h/5*(i+.5)/len(L)), t, font=cabe('bebas-neue', t, w//5-4, h/5/len(L)*.8), fill=255, anchor='mm')
    a = cv2.resize(ar(m), (w, h), interpolation=cv2.INTER_NEAREST)/255; y, x = np.mgrid[0:h, 0:w]; pt = np.clip(1.3-np.hypot(x % 5-2, y % 5-2)*.55, 0, 1); o = (a*pt)[..., None]*np.array(c)+pt[..., None]*7; return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8))
pon('p0', panelito('LLUVIA|100 %', CI), 1712, 2000); pon('p1', panelito('NO MIRE|ABAJO', AM), 1712, 2202); pon('p2', panelito('PISO 74', RO, 330, 100), 1712, 2404)
def asfalto_flecha(D): D.polygon([(20, 60), (230, 60), (230, 20), (330, 92), (230, 164), (230, 124), (20, 124)], fill=255)
A.save(f'{SAL}/letrero.webp', quality=84, method=6)
# --- calcos: color + transparencia
CW, CH = 2048, 1536; K = np.zeros((CH, CW, 4), np.uint8); cal = {}
def ponc(n, rgb, a, x, y):
    h, w = a.shape; K[y:y+h, x:x+w, :3] = np.clip(rgb, 0, 255); K[y:y+h, x:x+w, 3] = (np.clip(a, 0, 1)*255); cal[n] = [round((x+1)/CW, 5), round(1-(y+h-1)/CH, 5), round((x+w-1)/CW, 5), round(1-(y+1)/CH, 5)]
def gasta(a, k=.5):  # pintura comida por la lluvia
    h, w = a.shape; g = grano(w, h, 26)*.5+grano(w, h, 7)*.35+grano(w, h, 2)*.25; return a*np.clip((g+1.35-k)*2.2, 0, 1)
def esten(txt, w, h, fu='bebas-neue', gira=0):
    m = Image.new('L', (w, h)); D = ImageDraw.Draw(m); D.text((w/2, h/2), txt, font=cabe(fu, txt, w-30, h-30), fill=255, anchor='mm'); return ar(m)/255
def grafiti(txt, w, h, c1, c2):
    m = Image.new('L', (w, h)); o = Image.new('L', (w, h)); f = cabe('permanent-marker', txt, w-70, h-70); ImageDraw.Draw(o).text((w/2, h/2), txt, font=f, fill=255, stroke_width=13, stroke_fill=255, anchor='mm'); ImageDraw.Draw(m).text((w/2, h/2), txt, font=f, fill=255, stroke_width=2, stroke_fill=255, anchor='mm')
    a, b = ar(o)/255, ar(m)/255; y = np.linspace(0, 1, h)[:, None]; c = (np.array(c1)[None, None]*(1-y[..., None])+np.array(c2)[None, None]*y[..., None]); rgb = np.full((h, w, 3), 14.)*(1-b[..., None])+c*b[..., None]
    for _ in range(9):  # chorreones
        x = R.randrange(30, w-30); ys = np.nonzero(a[:, x] > .5)[0]
        if len(ys): L = R.randrange(15, 60); y1 = min(h, ys[-1]+L); a[ys[-1]:y1, x-1:x+2] = 1
    return rgb, gasta(cv2.GaussianBlur(a, (0, 0), .8), .25)*.95
for i, (t, c1, c2) in enumerate([('NUNCA PARES', (255, 60, 150), (120, 40, 220)), ('¿quién apagó el sol?', (240, 240, 235), (200, 210, 230)), ('CENTELLA', (30, 220, 240), (30, 90, 220)), ('Ojo con el aro', (255, 190, 40), (240, 80, 30))]): rgb, a = grafiti(t, 1000, 256, c1, c2); ponc(f'g{i}', rgb, a, (i % 2)*1002, (i//2)*258)
bl = lambda a, c=(215, 215, 205): np.ones(a.shape+(3,))*np.array(c)
for i, (t, w) in enumerate([('AZOTEA 7', 500), ('NO PASAR', 500), ('SALTE AQUÍ', 500), ('74', 250), ('ALTA TENSIÓN', 500-2)][:4]): a = gasta(esten(t, w-2, 160), .5); ponc(f'e{i}', bl(a, (230, 190, 60) if i in (1,) else (215, 215, 205)), a, i*500, 518)
m = Image.new('L', (346, 184)); asfalto_flecha(ImageDraw.Draw(m)); a = gasta(ar(m)/255, .45); ponc('flecha', bl(a), a, 0, 680)
y, x = np.mgrid[0:120, 0:1000]; fr = ((x+y)//60 % 2).astype(np.float32); a = gasta(np.ones((120, 1000), np.float32), .35); ponc('franja', np.where(fr[..., None] > 0, np.array([232, 170, 24]), np.array([18, 18, 20])).astype(float), a, 350, 680)
# afiches pegados y rotos
def afiche(i):
    w, h = 230, 320; fo = R.choice([(214, 60, 40), (30, 80, 150), (236, 214, 160), (24, 24, 30), (240, 170, 40), (60, 140, 110)]); cl = sum(fo) > 420; ti = (24, 20, 26) if cl else (244, 236, 220); im = Image.new('RGB', (w, h), fo); D = ImageDraw.Draw(im); T, S = [('SE BUSCA SOL', 'RECOMPENSA'), ('BAILE EN LA AZOTEA', 'TODOS LOS JUEVES'), ('CLASES DE SABLE', 'PISO 31, TIMBRE 4'), ('LA COLMENA', 'EN CONCIERTO'), ('SOPA GRATIS', 'SI LLEGAS PRIMERO'), ('PERDÍ UN DRON', 'RESPONDE A LUCAS'), ('NUNCA PARES', 'CORRE LA NOCHE')][i]
    cy = 105; [lambda: D.ellipse([55, 45, 175, 165], fill=ti), lambda: [D.rectangle([30+22*k, 160-R.randrange(20, 110), 46+22*k, 165], fill=ti) for k in range(8)], lambda: D.line([(40, 165), (190, 45)], fill=ti, width=12), lambda: [D.regular_polygon((60+55*(k % 3), 70+48*(k//3), 28), 6, fill=ti) for k in range(6)]][i % 4]()
    L = T.split(' '); mid = ' '.join(L[:len(L)//2]) if len(L) > 1 else T; res = ' '.join(L[len(L)//2:]) if len(L) > 1 else ''
    for k, t in enumerate(q for q in (mid, res) if q): D.text((w/2, 205+44*k), t, font=cabe('bungee', t, w-24, 36), fill=ti, anchor='mm')
    D.text((w/2, 292), S, font=cabe('bebas-neue', S, w-30, 24), fill=ti, anchor='mm'); o = ar(im)*(.78+.10*grano(w, h, 40))[..., None]*(1+.05*grano(w, h, 2))[..., None]
    b = np.minimum(np.minimum(np.arange(w)[None], w-1-np.arange(w)[None]), np.minimum(np.arange(h)[:, None], h-1-np.arange(h)[:, None])); rot = np.clip((b/14+grano(w, h, 22)*1.1+grano(w, h, 6)*.4+.6)*4, 0, 1); o = np.where((rot < .95)[..., None], 205., o); return o, rot
for i in range(7): o, a = afiche(i); ponc(f'a{i}', o, a, i*232, 866)
# chorreadura de óxido, mancha de agua, tapa de alcantarilla, grietas
def chorro(w, h, c, n):
    a = np.zeros((h, w), np.float32)
    for _ in range(n): x = int(np.clip(rng.normal(w/2, w*.16), 4, w-5)); L = int(h*rng.uniform(.3, .98)); q = rng.uniform(.2, .8); a[:L, x-1:x+2] = np.maximum(a[:L, x-1:x+2], (q*(1-np.arange(L)/L)**.8)[:, None])
    a = cv2.GaussianBlur(a, (0, 0), sigmaX=2.2, sigmaY=9)*1.5; return bl(a, c), np.clip(a*(1+.25*grano(w, h, 5)), 0, 1)
ponc('oxido', *chorro(200, 400, (74, 34, 16), 34), 1626, 866); ponc('hollin', *chorro(218, 400, (10, 10, 11), 60), 1828, 866)
yy, xx = np.mgrid[0:260, 0:260].astype(np.float32); d = np.hypot(xx-130, yy-130)/130; tr = ((xx//14+yy//14) % 2)*30; ponc('tapa', (58+tr-60*(np.abs(d-.9) < .025))[..., None]*np.array([1, 1, 1.05]), np.clip((1-d)*60, 0, 1), 0, 1190)
yy, xx = np.mgrid[0:260, 0:600].astype(np.float32); n = grano(600, 260, 60)*.6+grano(600, 260, 20)*.3; e = np.hypot((xx-300)/290, (yy-130)/125); ponc('mancha', bl(e, (6, 6, 8)), np.clip((1-e+n*.25)*1.4, 0, 1)*.75, 262, 1190)
# rejilla de desagüe y codo de cables
y, x = np.mgrid[0:120, 0:800]; bar = ((x % 26) < 12) | (y < 9) | (y > 110); ponc('rejilla', np.where(bar[..., None], np.array([70, 72, 76]), np.array([3, 3, 4])).astype(float), np.ones((120, 800), np.float32), 864, 1190)
def grieta():
    m = Image.new('L', (600, 220)); D = ImageDraw.Draw(m)
    def rama(x, y, a, L, w):
        for _ in range(L): nx, ny = x+math.cos(a)*9, y+math.sin(a)*9; D.line([(x, y), (nx, ny)], fill=255, width=max(1, int(w))); x, y = nx, ny; a += R.uniform(-.5, .5); w *= .97; (R.random() < .07 and w > 1.4) and rama(x, y, a+R.choice((-.9, .9)), L//2, w*.7)
    rama(6, 110, 0, 62, 4); return ar(m)/255
a = grieta(); ponc('grieta', bl(a, (4, 4, 5)), a*.9, 864, 1312)
cv2.imwrite(f'{SAL}/calco.webp', np.dstack([K[:, :, 2], K[:, :, 1], K[:, :, 0], K[:, :, 3]]), [cv2.IMWRITE_WEBP_QUALITY, 78])
json.dump(dict(letrero=cel, calco=cal), open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'celdas.json'), 'w'), ensure_ascii=False, indent=0)
print(os.path.getsize(f'{SAL}/letrero.webp')/1e3, os.path.getsize(f'{SAL}/calco.webp')/1e3)
prev = Image.new('RGB', (CW, CH), (110, 110, 112)); prev.paste(Image.fromarray(K[:, :, :3]), (0, 0), Image.fromarray(K[:, :, 3])); prev.resize((1024, 768)).save('/tmp/npmx/calco.jpg'); A.resize((1024, 1280)).save('/tmp/npmx/let.jpg')
