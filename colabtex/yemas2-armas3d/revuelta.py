"""La Revuelta: escopeta de bomba. Madera, acero pavonado y un guardacalor que es
un colador de esmalte rojo; los cartuchos son de cáscara con culote de latón."""
from comun import *
YC = .094

def cartucho(a, p, hueso, eje='z', mat='cascara', alto=.058):
    """Cartucho con el culote hacia +eje."""
    a.torno([(-alto / 2, 0), (-alto / 2, .0062, .001), (-alto * .47, .0092, .001), (alto * .24, .0095)], mat, hueso, p, eje, seg=20)
    a.torno([(alto * .22, .0088), (alto * .22, .0098, .0006), (alto * .44, .0098, .0004), (alto * .44, .0106, .0004), (alto / 2, .0106, .0006), (alto / 2, .0030, .0003), (alto * .485, .0028), (alto * .485, 0)], 'laton', hueso, p, eje, seg=20)

def disena():
    a = Arma('revuelta'); a.hueso('bomba'); a.hueso('cerrojo'); a.hueso('cartucho', suelto=True)
    mango(a, 'nogal', med='laton'); guarda(a); gatillo(a)
    # --- cajón de mecanismos ---
    c = a.placa([(-.112, .0500, .003), (-.112, .1055, .005), (-.060, .1085, .02), (.052, .1085, .012), (.084, .1000, .012), (.0920, .0800, .008), (.0880, .0560, .008), (.0500, .0500, .008)], .0310, 'pavon', bisel=.0034, pasos=3)
    a.corta(c, a.caja((.014, .0935, -.0330), (.012, .0190, .0680), 'pavon', bisel=0, r=.004), a.caja((0, .0500, -.0620), (.0215, .0200, .0660), 'pavon', bisel=0, r=.004), bisel=.0008)
    a.cil((.0040, .0935, -.0330), .0090, .0700, 'cromo', 'cerrojo', seg=24, bisel=.0012); a.caja((.0125, .0935, -.0500), (.0030, .0065, .0260), 'acero', 'cerrojo', bisel=.0006, r=.001)
    a.caja((0, .0600, -.0600), (.0190, .0022, .0620), 'acero', bisel=.0008, r=.002)
    for z, y in ((-.0960, .0600), (.0420, .0680), (.0700, .0880)):
        for q in (-1, 1): a.tornillo((q * .0155, y, z), .0036, q, 'acero', ang=z * 5000)
    a.texto('REVUELTA', (.0157, .0660, -.022), .0074, 'laton', lado=1, hondo=.0004)
    if LOD.fino:
        for i in range(7): a.caja((0, .1090, .046 - i * .0135), (.0090, .0012, .0034), 'pavon', bisel=.0004, r=.0005).chica()
    # --- culata ---
    a.loft([dict(c=(0, .0770, .082), a=.0138, b=.0205, n=2.8), dict(c=(0, .0745, .115), a=.0142, b=.0190, n=2.5), dict(c=(0, .0690, .165), a=.0165, b=.0235, n=2.4), dict(c=(0, .0570, .230), a=.0195, b=.0375, n=2.5), dict(c=(0, .0480, .292), a=.0200, b=.0485, n=2.7)], 'nogal', seg=30, tramos=3, tapas=.06)
    a.loft([dict(c=(0, .0478, .2935), a=.0205, b=.0490, n=2.7), dict(c=(0, .0476, .2965), a=.0205, b=.0490, n=2.7)], 'laton', seg=30, tramos=1, tapas=.04); a.loft([dict(c=(0, .0475, .2975), a=.0200, b=.0485, n=2.7), dict(c=(0, .0470, .3100), a=.0188, b=.0470, n=2.7)], 'goma', seg=30, tramos=2, tapas=.25)
    for q in (-1, 1): a.solido(huevo(.236, .0570, .0110, giro_=math.pi / 2 - .2), .0175, .0205, 'laton', bisel=.0008).escala(x=q); a.solido(huevo(.234, .0570, .0050, 1, n=18), .0195, .0214, 'yema', bisel=.0008).escala(x=q)
    # --- cañón, tubo y tapa ---
    a.cano(YC, .0115, .0092, -.105, -.505, 'pavon', seg=30, hondo=.06, bisel=.0010); a.cil((0, .0655, -.284), .0126, .3560, 'pavon', seg=26)
    a.torno([(-.455, .0126), (-.455, .0146, .001), (-.468, .0146, .002), (-.482, .0095, .006), (-.488, 0)], 'laton', c=(0, .0655, 0), seg=26)
    a.barra([(-.0175, .0655, .008), (-.0150, .0520, .010), (0, .0495, .010), (.0150, .0520, .010), (.0175, .0655, .008), (.0145, .0800, .006), (.0150, .1000, .008), (0, .1085, .010), (-.0150, .1000, .008), (-.0145, .0800, .006)], -.440, -.428, 'pavon', bisel=.0016)
    for q in (-1, 1): a.tornillo((q * .0148, .0810, -.434), .0030, q, 'acero')
    # --- el colador ---
    co = a.cano(YC, .0186, .0158, -.128, -.396, 'rojo', seg=44, hondo=.266, bisel=.0006); q = [a.caja((0, YC - .0250, -.262), (.08, .0380, .40), 'rojo', bisel=0)]
    if LOD.fino:
        for j in range(5):
            for i in range(11 if j % 2 == 0 else 10): q.append(a.solido(huevo(0, -.150 - i * .0215 - (j % 2) * .0107, .0043, 1.3, n=12), .008, .03, 'rojo', eje='y', bisel=0).gira('z', (j - 2) * 38, (0, 0, 0)).mueve(0, YC, 0))
    a.corta(co, *q, bisel=.0005, pasos=1)
    for z in (-.131, -.393): r = a.cano(YC, .0194, .0150, z + .0035, z - .0035, 'cromo', seg=44, hondo=.0068, bisel=.0008); a.corta(r, a.caja((0, YC - .0262, z), (.08, .0380, .04), 'cromo', bisel=0), bisel=.0005, pasos=1)
    # --- la corredera de madera ---
    an = []; z0 = -.216
    for i in range(12 if LOD.fino else 1): z = z0 - i * .0102; an += [dict(c=(0, .0640, z), a=.0206, b=.0186, n=2.5), dict(c=(0, .0640, z - .0072), a=.0206, b=.0186, n=2.5), dict(c=(0, .0640, z - .0087), a=.0190, b=.0170, n=2.5)]
    an[0].update(a=.0186, b=.0166); an[-1].update(c=(0, .0640, -.338), a=.0176, b=.0158); a.loft(an, 'nogal', 'bomba', seg=26, tramos=1, tapas=.12)
    for z in (-.2135, -.3400): a.torno([(z + .003, .0130), (z + .003, .0170, .001), (z - .003, .0170, .001), (z - .003, .0130)], 'acero', 'bomba', (0, .0655, 0), seg=26)
    for q in (-1, 1): a.caja((q * .0118, .0745, -.155), (.0024, .0070, .1300), 'acero', 'bomba', bisel=.0005)
    # --- cartuchera al costado ---
    a.placa([(-.074, .0600, .004), (-.074, .0900, .004), (.034, .0900, .004), (.034, .0600, .004)], .0030, 'pavon', x=-.0168, bisel=.0008)
    for i in range(4): cartucho(a, (-.0278, .0780, .0195 - i * .0262), 'raiz', 'y', 'cascara' if i % 2 else 'codorniz')
    if LOD.fino:
        o = [(-.0170, -.0745), (-.0225, -.0720)]
        for i in range(4):
            zc = -.0591 + i * .0262; o += [(-.0278 - .0112 * math.sin(t), zc - .0112 * math.cos(t)) for t in np.linspace(.35, math.pi - .35, 7)]
        o += [(-.0225, .0325), (-.0170, .0345)]; a.barre([(x, .0800, z) for x, z in o], rect(-.0060, -.0007, .0060, .0007), 'cuero', arriba=(1, .01, 0), suave=1)
    # --- miras ---
    a.placa([(-.476, .1040, .002), (-.496, .1040, .002), (-.4915, .1190, .002), (-.4840, .1190, .002)], .0040, 'laton', bisel=.0008); a.bola((0, .1220, -.4860), .0034, 'yema', seg=18)
    a.placa([(.0660, .1040), (.0360, .1060), (.0400, .1130, .004), (.0620, .1130, .004)], .0150, 'pavon', bisel=.0012); a.solido(huevo(0, .1212, .0090, 1.12), .0470, .0510, 'pavon', eje='z', bisel=.0008, huecos=[huevo(0, .1220, .0062, 1.12)])
    cartucho(a, (0, .0655, -.180), 'cartucho')
    a.punto('boca', 0, YC, -.505); a.punto('expulsa', .018, .0940, -.033); a.punto('mira', 0, .1220, .0490); a.punto('guion', 0, .1220, -.4860); a.punto('carga', 0, .0480, -.0600); a.extra['recorrido'] = .084
    return a

if __name__ == '__main__': corre('revuelta', disena)
