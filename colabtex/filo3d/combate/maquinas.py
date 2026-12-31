"""Las tres máquinas de La Fundición (FILO, «Sin fin», 10.000 a 15.000 m).

    python maquinas.py fogonero|yunque|laminadora [rapido]

No son personas con otra ropa: son hornos y prensas. Lo encendido (`brillo` 3 a 6)
sube por capas con el compás: lo enciende `uCarga` en src/filo/zonas/rivales-fundicion.js."""
import sys
from comun import *
import comun
# color, metal, aspereza, desgaste de bordes, suciedad, detalle de panel, grano
comun.MAT.update(
    amarillo=((.62, .33, .035), 0, .42, 1, 1, .35, .3), fierro=((.060, .054, .052), .75, .62, .7, .8, 0, .9),
    cobre=((.44, .19, .085), 1, .36, .4, .8, 0, .3), refrac=((.20, .105, .065), 0, .85, .4, .9, 0, 1.2), crema=((.44, .42, .36), 0, .45, 1, 1, .8, .2))

def huesos(m):
    H = {}
    def h(n, x, y, z, p=None): H[n] = m.hueso(n, (x, y, z), H[p] if p else -1)
    return H, h
def remaches(m, R, y, n, h, z0=0, r=.013, salta=None):
    for i in range(n):
        a = 2 * math.pi * i / n + .1
        if salta and salta(a): continue
        m.bola(r, (R * math.sin(a), y, z0 - R * math.cos(a)), h, 'acero', 8)

# ---------- Fogonero: una caldera que camina ----------
def fogonero(m):
    H, h = huesos(m)
    h('cuerpo', 0, 1.05, 0); h('puertaD', .335, 1.13, -.50, 'cuerpo'); h('puertaI', -.335, 1.13, -.50, 'cuerpo'); h('ceja', 0, 1.72, -.20, 'cuerpo'); h('tiro', 0, 1.80, .16, 'cuerpo')
    for s, l in ((1, 'D'), (-1, 'I')):
        h('muslo' + l, s * .30, .78, .02, 'cuerpo'); h('pierna' + l, s * .34, .42, -.02, 'muslo' + l); h('pie' + l, s * .34, .10, .02, 'pierna' + l)
        h('brazo' + l, s * .60, 1.42, 0, 'cuerpo'); h('ante' + l, s * .72, 1.02, .02, 'brazo' + l)
    C = H['cuerpo']; boca = lambda a: abs((a + math.pi) % (2 * math.pi) - math.pi) < .78
    # la olla: hierro negro con anillos remachados y la boca abierta adelante
    vano = (.72, 2 * math.pi - .72)             # `torno` parte en x: se gira para que el vano quede hacia −z
    def olla(perf, clase, seg=44):
        P = []; F = []; na = seg + 1
        for i in range(na):
            a = vano[0] + (vano[1] - vano[0]) * i / seg
            for r, y in perf: P.append((r * math.sin(a), y, -r * math.cos(a)))
        k = len(perf)
        for i in range(seg):
            for j in range(k): c = (j + 1) % k; F.append((i * k + j, i * k + c, (i + 1) * k + c, (i + 1) * k + j))
        F.append(tuple(range(k))[::-1]); F.append(tuple((na - 1) * k + j for j in range(k))); m.malla(P, F, C, clase)
    olla([(.40, .80), (.53, .80), (.555, .86), (.565, 1.13), (.555, 1.40), (.53, 1.46), (.40, 1.46)], 'fierro')
    m.torno([(0, .60), (.30, .60), (.44, .68), (.545, .80), (.40, .82), (0, .82)], (0, 0, 0), (0, 1, 0), C, 'fierro', 40)
    m.torno([(0, 1.44), (.545, 1.46), (.545, 1.50), (.50, 1.60), (.40, 1.70), (.24, 1.75), (0, 1.75)], (0, 0, 0), (0, 1, 0), C, 'fierro', 44)
    for i in range(9): a = (i - 4) * .52 + math.pi; m.tramo([((.548 * math.sin(a), 1.49, -.548 * math.cos(a)), .028, .022, 3), ((.47 * math.sin(a), 1.645, -.47 * math.cos(a)), .028, .022, 3), ((.24 * math.sin(a), 1.765, -.24 * math.cos(a)), .022, .018, 3)], C, 'metal', seg=10, arriba=(0, 1, 0))     # nervios de la tapa
    for y, R in ((.80, .560), (1.46, .560)): m.aro(R, .034, (0, y, 0), (0, 1, 0), C, 'amarillo' if y > 1 else 'metal', 56, 10, aplana=1.5); remaches(m, R + .024, y, 26, C)
    for y in (1.02, 1.25): remaches(m, .562, y, 20, C, salta=boca)
    # marco de la boca
    for s in (1, -1): m.caja(.075, .70, .10, (s * .375, 1.13, -.435), C, 'metal', rot=(0, s * -.55, 0), bisel=.014)
    for y in (.80, 1.46): m.caja(.80, .085, .10, (0, y, -.475), C, 'metal', bisel=.014)
    # adentro: ladrillo y brasas por capas (se encienden de abajo hacia arriba)
    m.torno([(.0, .86), (.39, .86), (.41, 1.40), (0, 1.40)][::-1], (0, 0, .02), (0, 1, 0), C, 'refrac', 28)
    for k in range(4):
        for i in range(7 - k):
            a = i * 2.4 + k; r = .30 - .05 * k; m.bola(.115 - .012 * k, (r * math.sin(a) * .9, .90 + k * .105, -.16 - .20 * abs(math.cos(a * 1.3))), C, 'luz', 10, brillo=3 + k)
    for x in (-.24, -.08, .08, .24): m.cil(.016, .60, (x, 1.13, -.425), (0, 1, 0), C, 'fierro', 10)
    m.cil(.016, .62, (0, 1.02, -.43), (1, 0, 0), C, 'fierro', 10)
    # las dos hojas de la puerta: se abren hacia afuera
    for s, l in ((1, 'D'), (-1, 'I')):
        P = H['puerta' + l]; cx = s * .168
        m.caja(.325, .60, .055, (cx, 1.13, -.535), P, 'amarillo', bisel=.012); m.caja(.27, .52, .02, (cx, 1.13, -.568), P, 'fierro', bisel=.006)
        for y in (.97, 1.13, 1.29): m.caja(.20, .028, .018, (cx, y, -.582), P, 'luz', bisel=.005, brillo=4)
        for y in (.90, 1.36): m.cil(.034, .10, (s * .335, y, -.53), (0, 1, 0), P, 'acero', 16); m.caja(.24, .05, .02, (cx + s * .02, y, -.567), P, 'metal', bisel=.006)
        m.tubo([(s * .05, 1.05, -.575), (s * .05, 1.05, -.635), (s * .05, 1.21, -.635), (s * .05, 1.21, -.575)], .013, P, 'acero', 6, 8)
    # la ceja: dos ranuras rojas bajo una visera
    J = H['ceja']; m.caja(.46, .11, .20, (0, 1.70, -.335), J, 'metal', rot=(.42, 0, 0), bisel=.02)
    for s in (1, -1): m.caja(.135, .030, .03, (s * .105, 1.665, -.445), J, 'luz', rot=(.3, s * .10, s * -.12), bisel=.006, brillo=2)
    m.caja(.54, .035, .24, (0, 1.765, -.36), J, 'amarillo', rot=(.30, 0, 0), bisel=.012)
    # chimeneas, válvula y manómetro
    T = H['tiro']
    for s, a in ((1, .52), (-1, .40)):
        m.torno([(.075, 0), (.075, a), (.10, a + .02), (.10, a + .09), (.066, a + .09), (.062, .1), (.0, .1)], (s * .19, 1.62, .24), (0, 1, .10), T, 'fierro', 24); m.aro(.080, .013, (s * .19, 1.62 + a * .55, .24 + a * .055), (0, 1, .1), T, 'cobre', 24, 8)
        m.cil(.052, .012, (s * .19, 1.62 + a + .055, .24 + a * .1), (0, 1, .1), T, 'luz', 18, brillo=5)
    m.cil(.075, .05, (.30, 1.62, -.10), (.6, .5, -.4), C, 'cobre', 24); m.cil(.062, .012, (.318, 1.635, -.112), (.6, .5, -.4), C, 'luz', 24, brillo=1)
    m.aro(.075, .012, (-.33, 1.70, 0), (-.5, .8, 0), C, 'rojo', 24, 8); m.cil(.012, .12, (-.31, 1.66, 0), (-.5, .8, 0), C, 'acero', 10)
    for s in (1, -1):
        m.tubo([(s * .30, 1.60, .30), (s * .52, 1.50, .34), (s * .56, 1.15, .30), (s * .44, .86, .32)], .030, C, 'cobre', 10, 12); m.tubo([(s * .20, 1.64, .30), (s * .34, 1.40, .50), (s * .30, 1.02, .52), (s * .18, .76, .42)], .022, C, 'goma', 10, 10)
    m.torno([(0, -.10), (.19, -.10), (.21, -.06), (.21, .30), (.17, .36), (0, .36)], (0, .98, .56), (0, 1, 0), C, 'crema', 26); m.aro(.212, .012, (0, 1.05, .56), (0, 1, 0), C, 'metal', 28, 8); m.aro(.212, .012, (0, 1.22, .56), (0, 1, 0), C, 'metal', 28, 8)
    # patas de grúa y brazos con palas que cubren los costados
    for s, l in ((1, 'D'), (-1, 'I')):
        A, B, D = H['muslo' + l], H['pierna' + l], H['pie' + l]; x = s * .32
        m.cil(.115, .16, (s * .31, .78, .02), (1, 0, 0), A, 'metal', 26); m.cil(.062, .20, (s * .31, .78, .02), (1, 0, 0), A, 'acero', 20)
        m.tramo([((s * .31, .74, .02), .115, .13, 3), ((s * .335, .58, .0), .135, .16, 3.4), ((s * .34, .46, -.02), .07, .085, 3)], A, 'amarillo', seg=20); m.cil(.022, .30, (s * .335, .60, .13), (0, 1, .16), A, 'acero', 12)
        m.cil(.085, .17, (s * .34, .42, -.02), (1, 0, 0), B, 'metal', 24); m.cil(.045, .20, (s * .34, .42, -.02), (1, 0, 0), B, 'acero', 18)
        m.tramo([((s * .34, .38, -.02), .095, .11, 3), ((s * .34, .26, 0), .130, .15, 3.4), ((s * .34, .14, .02), .105, .12, 3)], B, 'fierro', seg=20)
        m.caja(.25, .09, .44, (s * .34, .055, -.03), D, 'metal', bisel=.02, afina=(.82, .85)); m.caja(.27, .03, .47, (s * .34, .016, -.03), D, 'goma', bisel=.008)
        for k in (-1, 0, 1): m.caja(.06, .05, .09, (s * .34 + k * .085, .04, -.275), D, 'acero', bisel=.012, afina=(.8, .5))
        A, B = H['brazo' + l], H['ante' + l]
        m.bola(.125, (s * .60, 1.42, 0), A, 'metal', 24); m.torno([(.0, .09), (.09, .085), (.15, .03), (.165, -.04), (.13, -.04), (0, .05)], (s * .66, 1.45, 0), (s * .8, .6, 0), A, 'amarillo', 30)
        m.tramo([((s * .62, 1.36, 0), .075, .08, 3), ((s * .70, 1.18, .02), .095, .10, 3), ((s * .72, 1.06, .02), .05, .055, 3)], A, 'fierro', seg=16); m.cil(.075, .12, (s * .72, 1.02, .02), (1, 0, 0), B, 'metal', 22)
        m.tramo([((s * .72, 1.0, .02), .08, .085, 3), ((s * .73, .82, -.06), .115, .12, 3.2), ((s * .72, .70, -.12), .06, .06, 3)], B, 'fierro', seg=16)
        for k in (-1, 0, 1): m.tramo([((s * .72 + k * .055, .70, -.12), .022, .026, 3), ((s * .725 + k * .075, .58, -.20), .020, .024, 3), ((s * .72 + k * .06, .48, -.17), .006, .010, 3)], B, 'acero', seg=10)

# ---------- Yunque: la prensa que salta ----------
def yunque(m):
    H, h = huesos(m)
    h('cuerpo', 0, .75, 0); h('masa', 0, .40, 0, 'cuerpo'); h('nucleo', 0, 1.34, 0, 'cuerpo'); h('ojo', 0, .92, -.52, 'cuerpo')
    for sx, l in ((1, 'D'), (-1, 'I')):
        for sz, k in ((-1, 'a'), (1, 'b')): h('pata' + l + k, sx * .52, .86, sz * .40, 'cuerpo'); h('cana' + l + k, sx * .86, .70, sz * .64, 'pata' + l + k)
    C, M, N = H['cuerpo'], H['masa'], H['nucleo']
    # la masa: un bloque de acero con la cara golpeada
    m.caja(1.02, .36, .92, (0, .235, 0), M, 'metal', bisel=.05, seg=3, afina=(.90, .90)); m.caja(1.12, .11, 1.02, (0, .062, 0), M, 'acero', bisel=.03, seg=3)
    for s in (1, -1):
        m.caja(.06, .20, .60, (s * .485, .25, 0), M, 'amarillo', bisel=.012)
        for z in (-.30, -.10, .10, .30): m.caja(.012, .15, .055, (s * .519, .25, z), M, 'goma', rot=(.6, 0, 0), bisel=.003)
        for z in (-.26, .26): m.cil(.085, .62, (s * .30, .62, z), (0, 1, 0), M, 'acero', 24)
    m.caja(.70, .035, .012, (0, .27, -.448), M, 'luz', rot=(.10, 0, 0), bisel=.004, brillo=3); m.caja(.70, .035, .012, (0, .27, .448), M, 'luz', rot=(-.10, 0, 0), bisel=.004, brillo=3)
    # el puente: caja gruesa, con los cuatro fuelles por donde bajan las columnas
    m.caja(1.06, .40, .94, (0, .90, 0), C, 'amarillo', bisel=.055, seg=3, afina=(.86, .84)); m.caja(1.12, .10, 1.00, (0, .72, 0), C, 'fierro', bisel=.025)
    for s in (1, -1):
        for z in (-.26, .26):
            w = []
            for k in range(4): y = .52 + k * .042; w += [(.100, y), (.120, y + .02), (.100, y + .04)]
            m.torno([(.09, w[0][1])] + w + [(.09, w[-1][1])], (s * .30, 0, z), (0, 1, 0), C, 'goma', 24)
        m.caja(.05, .22, .50, (s * .50, .90, 0), C, 'metal', rot=(0, 0, s * .17), bisel=.012)
        for k in range(5): m.caja(.02, .16, .028, (s * .527, .90, -.19 + k * .095), C, 'fierro', rot=(0, 0, s * .17), bisel=.004)
        for x in (.36, -.36): m.bola(.022, (x, 1.03, s * .43), C, 'acero', 10); m.bola(.022, (x, .80, s * .475), C, 'acero', 10)
    # ojo único, ancho, en una ranura
    E = H['ojo']; m.caja(.62, .13, .08, (0, .93, -.470), E, 'metal', rot=(.17, 0, 0), bisel=.02); m.caja(.50, .042, .03, (0, .93, -.512), E, 'luz', rot=(.17, 0, 0), bisel=.008, brillo=2)
    # cráter de arriba con el núcleo a la vista: lo único blando
    m.torno([(.44, 1.08), (.46, 1.12), (.44, 1.20), (.40, 1.23), (.34, 1.22), (.30, 1.14), (.30, 1.08)], (0, 0, 0), (0, 1, 0), C, 'fierro', 44, cierra=True); m.aro(.40, .012, (0, 1.232, 0), (0, 1, 0), C, 'luz', 48, 8, brillo=1)
    remaches(m, .452, 1.155, 18, C, r=.017)
    m.torno([(0, 1.10), (.29, 1.10), (.285, 1.16), (.26, 1.25), (.19, 1.34), (.10, 1.385), (0, 1.395)], (0, 0, 0), (0, 1, 0), N, 'luz', 36, brillo=4)
    for i in range(6):
        a = i * math.pi / 3 + .2; s_, c_ = math.sin(a), math.cos(a); m.tubo([(.315 * s_, 1.14, .315 * c_), (.285 * s_, 1.27, .285 * c_), (.17 * s_, 1.375, .17 * c_), (.05 * s_, 1.415, .05 * c_)], .018, N, 'fierro', 6, 8)
    m.cil(.065, .035, (0, 1.415, 0), (0, 1, 0), N, 'cobre', 20)
    # cuatro patas de resorte
    for sx, l in ((1, 'D'), (-1, 'I')):
        for sz, k in ((-1, 'a'), (1, 'b')):
            A, B = H['pata' + l + k], H['cana' + l + k]; p, q, f = V(sx * .52, .86, sz * .40), V(sx * .86, .70, sz * .64), V(sx * .94, .05, sz * .74); u = unit(q - p)
            m.bola(.10, p, A, 'metal', 20); m.tramo([(p + u * .05, .070, .085, 3), (p + u * .22, .085, .10, 3.4), (q - u * .03, .06, .07, 3)], A, 'amarillo', seg=18, arriba=(0, 1, 0)); m.bola(.082, q, B, 'metal', 20)
            d = unit(f - q); m.cil(.038, .52, q + d * .30, d, B, 'acero', 18); m.cil(.062, .26, q + d * .18, d, B, 'fierro', 20)
            t = []; x = unit(np.cross(d, (0, 0, 1))); y = np.cross(d, x)
            for i in range(37): a = i * math.pi / 4; t.append(tuple(q + d * (.30 + .0082 * i) + (x * math.cos(a) + y * math.sin(a)) * .068))
            m.tubo(t, .011, B, 'rojo', 2, 7)
            m.torno([(0, .05), (.07, .05), (.135, .012), (.14, -.03), (.12, -.045), (0, -.045)], f, (0, 1, 0), B, 'metal', 24); m.cil(.125, .02, f - V(0, .042, 0), (0, 1, 0), B, 'goma', 24)

# ---------- Laminadora: escupe barras al rojo ----------
def laminadora(m):
    H, h = huesos(m)
    h('marco', 0, .10, .10); h('boca', 0, .42, -.30, 'marco'); h('rodA', 0, .56, -.34, 'boca'); h('rodB', 0, .28, -.34, 'boca'); h('ojo', 0, 2.02, -.30, 'marco'); h('volante', .98, 1.10, .20, 'marco')
    F, B = H['marco'], H['boca']
    m.caja(2.30, .16, 1.30, (0, .08, .10), F, 'fierro', bisel=.03); m.caja(2.36, .05, 1.36, (0, .025, .10), F, 'metal', bisel=.012)
    for s in (1, -1):   # dos castillos con sus guías
        x = s * .92
        m.caja(.30, 1.86, .26, (x, 1.06, -.24), F, 'amarillo', bisel=.035, seg=3); m.caja(.30, 1.86, .30, (x, 1.06, .42), F, 'amarillo', bisel=.035, seg=3); m.caja(.34, .24, 1.06, (x, 2.02, .10), F, 'amarillo', bisel=.05, seg=3, afina=(.9, .86)); m.caja(.34, .20, 1.06, (x, .26, .10), F, 'metal', bisel=.03)
        m.cil(.045, 1.72, (s * .70, 1.08, -.30), (0, 1, 0), F, 'acero', 20); m.cil(.045, 1.72, (s * .70, 1.08, -.02), (0, 1, 0), F, 'acero', 20)
        for y in (.44, .80, 1.16, 1.52, 1.84):
            m.bola(.026, (x + s * .10, y, -.375), F, 'acero', 10); m.bola(.026, (x - s * .10, y, -.375), F, 'acero', 10)
        for k in range(7): m.caja(.26, .05, .012, (x, .52 + k * .20, -.374), F, 'goma', rot=(0, 0, .62), bisel=.003)
        m.torno([(0, -.10), (.13, -.10), (.15, -.06), (.15, .14), (.11, .20), (0, .20)], (x, 2.16, .10), (0, 1, 0), F, 'cobre', 24); m.tubo([(x, 2.36, .10), (x * .8, 2.44, .30), (x * .4, 2.30, .50), (0, 2.26, .46)], .030, F, 'cobre', 10, 10)
    m.caja(1.70, .26, .50, (0, 2.06, .16), F, 'fierro', bisel=.04); m.caja(1.56, 1.50, .10, (0, 1.14, .52), F, 'refrac', bisel=.02)
    for k in range(6): m.caja(1.50, .05, .03, (0, .50 + k * .26, .462), F, 'luz', bisel=.008, brillo=3 + min(3, k // 2))
    # el carro que sube y baja: dos rodillos y la boca encendida entre ellos
    m.caja(1.52, .10, .46, (0, .76, -.18), B, 'metal', bisel=.02); m.caja(1.52, .10, .46, (0, .09, -.18), B, 'metal', bisel=.02)
    for s in (1, -1):
        m.caja(.12, .74, .44, (s * .72, .425, -.18), B, 'crema', bisel=.025)
        for r, y in (('rodA', .56), ('rodB', .28)): m.cil(.105, .06, (s * .80, y, -.34), (1, 0, 0), H[r], 'cobre', 22)
    for r, y in (('rodA', .575), ('rodB', .265)):
        m.torno([(0, -.66), (.07, -.66), (.07, -.62), (.135, -.61), (.135, -.40), (.125, -.39), (.125, .39), (.135, .40), (.135, .61), (.07, .62), (.07, .66), (0, .66)], (0, y, -.34), (1, 0, 0), H[r], 'acero', 32)
        for i in range(8): a = i * math.pi / 4; m.caja(1.20, .018, .018, (0, y + .137 * math.sin(a), -.34 + .137 * math.cos(a)), H[r], 'metal', rot=(-a, 0, 0), bisel=.004)
    m.caja(1.22, .055, .10, (0, .42, -.26), B, 'luz', bisel=.012, brillo=4); m.caja(1.24, .16, .06, (0, .42, -.06), B, 'refrac', bisel=.01)
    for s in (1, -1): m.tramo([((s * .30, .86, -.42), .05, .02, 3), ((s * .30, .82, -.50), .012, .008, 3)], B, 'rojo', seg=10)
    # ojos y volante de inercia
    E = H['ojo']; m.caja(.70, .17, .12, (0, 2.05, -.12), E, 'metal', rot=(.12, 0, 0), bisel=.03)
    for s in (1, -1): m.cil(.052, .03, (s * .20, 2.05, -.188), (0, -.12, -1), E, 'luz', 24, brillo=2); m.aro(.062, .013, (s * .20, 2.05, -.186), (0, -.12, -1), E, 'acero', 28, 8)
    G = H['volante']
    for s in (1, -1): m.aro(.42, .045, (s * 1.16, 1.10, .20), (1, 0, 0), G, 'fierro', 44, 10); m.cil(.09, .14, (s * 1.14, 1.10, .20), (1, 0, 0), G, 'metal', 22); [m.caja(.035, .80, .06, (s * 1.16, 1.10, .20), G, 'fierro', rot=(a, 0, 0), bisel=.01) for a in (0, 1.047, 2.094)]

HACE = dict(fogonero=fogonero, yunque=yunque, laminadora=laminadora)
if __name__ == '__main__':
    q = sys.argv[1]; m = Modelo(q); HACE[q](m); m.cierra(1024, 2 if 'rapido' in sys.argv else 16, cerca=.6, lejos=.2)
