"""La Batidora: subfusil con cuerpo de batidora de mano. Asa de baquelita con la
perilla de velocidades, cargador al costado y un batidor de alambre que gira al
disparar."""
from comun import *
YC = .0862

def disena():
    a = Arma('batidora'); a.hueso('cerrojo'); a.hueso('engrane', (-.021, .0905, .046)); a.hueso('batidor', (0, YC, -.24)); a.hueso('perilla', (0, .1545, .036)); a.hueso('cargador', suelto=True); a.hueso('bala', padre='cargador', suelto=True)
    mango(a, 'baquelita', med='cromo', dibujo='rayas'); guarda(a); gatillo(a, 'cromo')
    # --- el bajo, de acero ---
    a.placa([(-.118, .0500, .004), (-.118, .0720, .002), (.075, .0720, .002), (.0800, .0640, .006), (.0520, .0530, .010), (.0300, .0490, .006), (-.020, .0470, .004), (-.060, .0480, .004), (-.100, .0470, .005)], .0262, 'pavon', bisel=.0016)
    for z in (-.108, -.084, .060):
        for q in (-1, 1): a.tornillo((q * .0131, .0590, z), .0030, q, 'acero', ang=z * 4000)
    # --- cuerpo esmaltado ---
    sec = [(.090, .0830, .0140, .0140), (.080, .0850, .0205, .0240), (.052, .0875, .0246, .0300), (.010, .0880, .0262, .0322), (-.040, .0880, .0266, .0326), (-.085, .0872, .0248, .0300), (-.112, .0864, .0212, .0242), (-.126, .0862, .0186, .0194)]
    cu = a.loft([dict(c=(0, y, z), a=x, b=b, n=2.9) for z, y, x, b in sec], 'menta', seg=36, tramos=3, tapas=.35)
    por = a.caja((.024, .0935, -.0230), (.030, .0200, .0480), 'pavon', bisel=0, r=.004); ran = a.solido(ranura(.012, .1020, .066, .1020, .0032), -.040, -.0145, 'pavon', bisel=0); ojo = a.cil((-.0245, .0905, .046), .0148, .014, 'pavon', eje='x', bisel=0, seg=30) if LOD.fino else None
    cor = [por] + ([ran.escala(z=-1, c=(0, 0, .012)).mueve(0, 0, -.028), ojo] if LOD.fino else [])
    if not LOD.fino: a.piezas.remove(ran)
    else:
        for i in range(6): cor.append(a.solido(ranura(.0745 - i * .0002, .0730 + i * .0052, .0665, .0730 + i * .0052, .0012), .008, .04, 'pavon', bisel=0))
    a.corta(cu, *cor, bisel=.0007, pasos=1)
    # aros de cromo que abrazan el cuerpo
    for z, x, b, y in ((-.0955, .0243, .0290, .0869), (.0665, .0234, .0282, .0863)): a.loft([dict(c=(0, y, z + w), a=x + .0010, b=b + .0010, n=2.9) for w in (.0032, 0, -.0032)], 'cromo', seg=36, tramos=1, tapas=.05)
    for q in (-1, 1): a.caja((q * .0262, .0745, -.014), (.0022, .0036, .128), 'cromo', bisel=.0009, r=.001)
    a.texto('BATIDORA', (.0266, .0800, .036), .0076, 'cromo', lado=1, hondo=.0004)
    # el ojo de buey con su engranaje
    a.torno([(0, .0160, .001), (.0030, .0160, .001), (.0030, .0132, .0008), (0, .0132, .0004)], 'cromo', c=(-.0236, .0905, .046), eje='x', seg=36, cerrado=True).gira('y', 180, (-.0246, .0905, .046))
    a.solido(dientes(.046, .0905, .0122, 14), -.0236, -.0206, 'laton', 'engrane', bisel=.0004, huecos=[huevo(.046 + .0062 * math.cos(t), .0905 + .0062 * math.sin(t), .0020, giro_=t - math.pi / 2, n=12) for t in np.linspace(0, 2 * math.pi, 5, endpoint=False)]); a.cil((-.0240, .0905, .046), .0026, .0036, 'acero', 'engrane', 'x', seg=14)
    a.solido(dientes(.0345, .1012, .0062, 9), -.0205, -.0185, 'acero', 'engrane', bisel=.0003).en('raiz')
    # --- el asa, como la de la batidora, con las miras arriba ---
    ov = [(.0088 * math.cos(t) * (abs(math.cos(t)) + 1e-9) ** -.25, .0066 * math.sin(t) * (abs(math.sin(t)) + 1e-9) ** -.25) for t in np.linspace(0, 2 * math.pi, 22 if LOD.fino else 8, endpoint=False)]
    a.barre([(0, .108, .0700), (0, .1300, .0690), (0, .1440, .0560), (0, .1478, .0350), (0, .1478, -.0100), (0, .1470, -.0450), (0, .1380, -.0660), (0, .1230, -.0790), (0, .108, -.0840)], ov, 'baquelita', arriba=(1, 0, 0), suave=4)
    for z in (.0693, -.0815): a.loft([dict(c=(0, .1195, z), a=.0125, b=.0110, x=(1, 0, 0), y=(0, 0, 1), n=2.4), dict(c=(0, .1240, z * .995), a=.0112, b=.0090, x=(1, 0, 0), y=(0, 0, 1), n=2.4)], 'cromo', tramos=2, tapas=.2)
    # perilla de velocidades, al alcance del pulgar
    a.torno([(.1535, 0), (.1535, .0098, .0006), (.1562, .0098, .0010), (.1562, 0)], 'cromo', 'raiz', eje='y', c=(0, 0, .036)); a.torno([(.1560, 0), (.1560, .0084, .0006), (.1606, .0076, .0014), (.1606, 0)], 'baquelita', 'perilla', eje='y', c=(0, 0, .036)); a.caja((0, .1612, .0318), (.0016, .0012, .0070), 'yema', 'perilla', bisel=.0004)
    for i in range(5 if LOD.fino else 0): t = rad(-70 + 35 * i); a.bola((.0088 * math.sin(t), .1566, .036 - .0088 * math.cos(t)), .0006, 'negro', seg=8).chica()
    # miras: aro de huevo atrás, poste de yema adelante
    a.placa([(.0050, .150), (.0210, .150), (.0170, .1590, .001), (.0090, .1590, .001)], .0120, 'pavon', bisel=.0008)
    a.solido(huevo(0, .1660, .0086, 1.18), .0108, .0142, 'pavon', eje='z', bisel=.0008, huecos=[huevo(0, .1660, .0062, 1.18)])
    a.placa([(-.0560, .1440), (-.0360, .1465), (-.0415, .1570, .002), (-.0500, .1570, .002)], .0110, 'pavon', bisel=.0008); a.placa([(-.0482, .155), (-.0440, .155), (-.0448, .1655, .0008), (-.0474, .1655, .0008)], .0024, 'acero', bisel=.0004); a.bola((0, .1660, -.0461), .0016, 'yema', seg=14)
    for q in (-1, 1): a.placa([(-.0500, .150), (-.0420, .150), (-.0430, .1690, .002), (-.0490, .1690, .002)], .0018, 'pavon', x=q * .0072, bisel=.0005)
    # --- cerrojo ---
    a.cil((0, .0935, -.0060), .0150, .1050, 'acero', 'cerrojo', seg=26, bisel=.001); a.caja((-.0250, .1020, -.0480), (.0140, .0052, .0060), 'acero', 'cerrojo', bisel=.0010, r=.001); a.torno([(0, 0), (0, .0040, .001), (.0060, .0046, .002), (.0150, .0066, .003), (.0185, .0050, .002), (.0195, 0)], 'baquelita', 'cerrojo', (-.0300, .1020, -.0480), 'x', 22).gira('y', 180, (-.0300, .1020, -.0480))
    # --- cañón con camisa de huevos calados ---
    cam = a.cano(YC, .0172, .0128, -.120, -.232, 'pavon', seg=32, hondo=.108, bisel=.0010); co = []
    if LOD.fino:
        for k in range(4):
            for z in (-.146, -.170, -.194, -.216): h = a.solido(huevo(z - (k % 2) * .012 + .004, 0, .0044, 1.35, giro_=math.pi / 2, n=12), -.03, .03, 'pavon', eje='x', bisel=0); h.gira('z', 45 * k).mueve(0, YC, 0); co.append(h)
        a.corta(cam, *co, bisel=.0005, pasos=1)
    a.cano(YC, .0078, .0046, -.110, -.300, 'acero', bisel=.0012); a.torno([(-.228, .0100), (-.228, .0196, .0015), (-.2400, .0196, .003), (-.2470, .0120, .002), (-.2470, .0076)], 'cromo', c=(0, YC, 0))
    a.torno([(-.119, .0100), (-.119, .0205, .0012), (-.1290, .0205, .0012), (-.1290, .0170)], 'cromo', c=(0, YC, 0), seg=40)
    # --- el batidor ---
    a.torno([(-.246, .0078), (-.246, .0128, .001), (-.2560, .0118, .0015), (-.2560, .0078)], 'cromo', 'batidor', (0, YC, 0), seg=30)
    n = 8 if LOD.fino else 6
    for i in range(n):
        t = 2 * math.pi * i / n; per = [(-.252, .0100), (-.264, .0150), (-.280, .0230), (-.298, .0282), (-.316, .0268), (-.331, .0190), (-.3385, .0098)]
        a.tubo([(r * math.cos(t), YC + r * math.sin(t), z) for z, r in per], .00115, 'cromo', 'batidor', seg=6, suave=4)
    a.torno([(-.3372 + .0014 * math.cos(t), .0098 + .0014 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 10, endpoint=False)], 'cromo', 'batidor', (0, YC, 0), seg=30, cerrado=True)
    # --- cargador al costado izquierdo, algo inclinado hacia adelante ---
    a.caja((-.0325, .0880, -.0620), (.0200, .0360, .0420), 'pavon', bisel=.0022, r=.004); a.caja((-.0425, .0880, -.0620), (.0040, .0395, .0455), 'pavon', bisel=.0014, r=.004)
    a.caja((-.0360, .1085, -.0620), (.0130, .0060, .0120), 'acero', bisel=.0012, r=.0015); a.cil((-.0360, .1125, -.0620), .0044, .0040, 'cromo', eje='y', seg=18, bisel=.001)
    a.caja((-.1000, .0880, -.0620), (.1360, .0290, .0325), 'acero', 'cargador', bisel=.0022, r=.003)
    for q in (-1, 1):
        for z in (-.0705, -.0535): a.caja((-.1080, .0880 + q * .0147, z), (.1020, .0014, .0042), 'acero', 'cargador', bisel=.0006, r=.001)
    for i in range(5 if LOD.fino else 0):
        for q in (-1, 1): a.solido(huevo(-.066 - i * .019, .0880, .0030, 1.4, n=14), 0, .0005, 'interior', 'cargador', 'z', bisel=.0001).mueve(z=-.0620 + (.0163 if q > 0 else -.0168)).chica()
    a.caja((-.1700, .0880, -.0620), (.0065, .0335, .0370), 'menta', 'cargador', bisel=.0018, r=.004); a.caja((-.1660, .0880, -.0620), (.0030, .0345, .0380), 'cromo', 'cargador', bisel=.0008, r=.004)
    b = a.torno([(-.0140, 0), (-.0140, .0048, .0005), (.0020, .0048, .0003), (.0040, .0045), (.0100, .0032, .004), (.0125, 0)], 'laton', 'bala', seg=18); b.gira('y', 180).mueve(-.0290, .0880, -.0600)
    # --- culata de varilla ---
    for q in (-1, 1): a.cil((q * .0165, .0800, .0860), .0062, .0140, 'pavon', seg=16, bisel=.0014)
    a.tubo([(-.0165, .0800, .088), (-.0165, .0800, .150), (-.0165, .0760, .196), (-.0165, .0640, .2120), (-.0160, .0300, .2160), (-.0100, .0120, .2170), (0, .0085, .2170), (.0100, .0120, .2170), (.0160, .0300, .2160), (.0165, .0640, .2120), (.0165, .0760, .196), (.0165, .0800, .150), (.0165, .0800, .088)], .0042, 'acero', seg=12, suave=5)
    a.barre([(0, .0690, .2150), (0, .0400, .2175), (0, .0130, .2180)], rect(-.0215, -.0050, .0215, .0050), 'goma', suave=4, arriba=(0, 0, 1))
    a.punto('boca', 0, YC, -.340); a.punto('expulsa', .026, .0935, -.023); a.punto('mira', 0, .1660, .0125); a.punto('guion', 0, .1660, -.046); a.extra['recorrido'] = .054
    return a

if __name__ == '__main__': corre('batidora', disena)
