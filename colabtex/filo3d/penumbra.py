"""La Penumbra: el barrio sin luz de «Sin fin» (15.000 a 20.000 m). Usa las mismas
fachadas y azoteas de viste.py y después corta la corriente: letreros muertos,
ventanas negras (en una que otra hay una vela), luna al fondo y faroles colgantes.

- Los bordes por donde se pisa y se salta quedan con pintura que brilla sola
  (`FOSFO`): a oscuras siempre se tiene que ver el piso y su orilla.
- `faroles` del tramo: los fijos entran a la luz calculada; los de `fila` se
  calculan aparte (`<id>-<k>f.webp`) y el juego los enciende con el tablero.
- El ámbar es solo de los faroles: en esta zona quiere decir «aquí te ven»."""
import math, random
from malla import uni

FOSFO = (.20, 1., .66); FAROL = (1., .60, .24)
MUNDO = dict(fuerza=2.3, luna=(-.36, .62, -.70), luna_fuerza=1.6, luna_color=(.52, .66, 1.),
             cielo=[(0, (.020, .026, .040)), (.46, (.050, .070, .115)), (.60, (.034, .050, .100)), (1, (.018, .026, .062))])

def viste_penumbra(T):
    from viste import viste_tramos, LET
    V = viste_tramos(T); bl = LET['blanco']; neon = lambda uv: bl[0] <= uv[0] <= bl[2] and bl[1] <= uv[1] <= bl[3]
    V['halos'] = []; V['faroles'] = []; V['ranf'] = []
    for k, (M, t) in enumerate(zip(V['mallas'], T['tramos'])):
        dat = t.get('datos') or {}
        R = random.Random('penumbra'+t['id']); dx = k*T['aparte']; G = M.g['luz']; piso = [c for c in t['cajas'] if c[6].get('papel') == 'piso']
        orilla = lambda p: any(abs(p[1]-c[4]) < .12 and c[0]-.3 < p[0]-dx < c[3]+.3 and c[2]-.3 < p[2] < c[5]+.3 for c in piso)
        # --- letreros, pantallas y tubos: sin corriente
        for q in range(len(G['p'])//4):
            i = q*4; c = G['c'][i]; uv = G['uv'][i]; P = G['p'][i]
            if G['k'][i] in (1, 2): n = tuple(v*.34 for v in FOSFO)                      # flechas de «por aquí se corre»
            elif neon(uv): m = max(c); n = tuple(v*(.62 if orilla(P) else .40) for v in FOSFO) if m > 1.6 else (.01, .01, .012)
            else: n = tuple((.0125 if v > .3*max(c) else 0.) for v in c)     # apagado: apenas se adivina con la luna
            for j in range(4): G['c'][i+j] = n
        # --- ventanas: negras, salvo una vela
        C = M.g['cuarto']; memo = {}
        for q in range(len(C['p'])//4):
            i = q*4; p = C['p'][i]; vela = R.random() < .085; a = (R.uniform(.10, .26) if vela else R.uniform(.004, .012), .30, C['c'][i][2])
            for j in range(4): C['c'][i+j] = a
        # --- luces que quedan: velas, pintura y faroles
        velas = [l for l in M.luces if l['pot'] < 3.5 and l['w'] < .5]; M.luces = [dict(l, c=list(FAROL), pot=l['pot']*1.2) for l in velas]; V['halos'] += [[*l['p'], *(v*.8 for v in FAROL), .30] for l in velas]
        M.fila = []
        for f in dat.get('farol') or []:
            x, y, z, r = f['x']+dx, f['y'], f['z'], f['r']; H = 3.95; muro = [c for c in t['cajas'] if c[6].get('papel') in ('fachada', 'pantalla') and c[2]-.5 < z < c[5]+.5 and c[4] > y+H+.3]
            iz = max((c[3] for c in muro if c[3] < f['x']), default=None); de = min((c[0] for c in muro if c[0] > f['x']), default=None)
            A, B = ((iz if iz is not None else f['x']-6.5)+dx, y+H+R.uniform(.7, 1.), z+R.uniform(-.4, .4)), ((de if de is not None else f['x']+6.5)+dx, y+H+R.uniform(.7, 1.), z+R.uniform(-.4, .4)); pt = (x, y+H+.42, z)
            for a, l in ((A, iz), (B, de)):
                if l is None: M.tubo((a[0], y-3, a[2]), (a[0], a[1]+.3, a[2]), .07, 'hormigon', 8, 1.)   # poste si no hay muro
                M.cable(a, pt, .10, .014, 5)
            M.tubo((x, y+H+.20, z), pt, .012, 'acero', 6, .4)
            M.torno((x, y+H, z), [(.36, -.02), (.37, .0), (.30, .07), (.12, .17), (.05, .22), (.05, .27), (.02, .30)], 'chapa', 22, (.20, .42, .40) if not f.get('fila') else (.42, .20, .15)); M.torno((x, y+H-.012, z), [(.05, .18), (.13, .12), (.30, .035), (.355, -.004)], 'plancha', 22, (1.6, 1.5, 1.3), tapa=False)
            M.tubo((x, y+H-.055, z), (x, y+H+.07, z), .050, (bl[0]+.01, bl[1]+.01), 10, grupo='luz', tinte=tuple(v*3.6 for v in FAROL) if not f.get('fila') else (.05, .045, .04), tapas=False)
            # la luz sale apretada para que el borde de la mancha se lea en el piso
            L = dict(p=[x, y+H-.08, z], w=.30, d=.30, n=[0, -1, 0], pot=26*(r/3.8)**2, c=list(FAROL), foco=2*math.atan(r*1.06/(H-.1)))
            (M.fila if f.get('fila') else M.luces).append(L); V['faroles'].append([x, y, z, r, 1 if f.get('fila') else 0, y+H-.05])
            if not f.get('fila'): V['halos'].append([x, y+H-.06, z, *FAROL, 1.1])
        V['ranf'].append(len(V['faroles']))
        # --- lo que hay suelto en la calle
        for c in t['cajas']:
            q = c[6].get('papel'); x, z = (c[0]+c[3])/2+dx, (c[2]+c[5])/2; w, h, d = c[3]-c[0], c[4]-c[1], c[5]-c[2]; y = c[1]
            if q == 'biombo':      # muro de propaganda: marco de acero, chapas de colores y afiches a medio arrancar
                for sx in (-1, 1):
                    for sz in (-1, 1): M.caja(x+sx*(w/2-.02), y, z+sz*(d/2-.02), .13, h+.10, .13, 'acero', dens=.6)
                M.caja(x, y+h-.02, z, w+.10, .10, d+.10, 'chapa', dens=.6, tinte=(.45, .47, .50)); M.caja(x, y+.02, z, w+.06, .14, d+.06, 'chapa', dens=.6, tinte=(.45, .47, .50))
                for sz in (-1, 1):
                    n = 4
                    for i in range(n): T_ = R.choice([(.72, .22, .16), (.26, .60, .62), (.85, .64, .20), (.58, .60, .66), (.24, .38, .66)]); M.caja(x-w/2+.10+(i+.5)*(w-.2)/n, y+.18, z+sz*(d/2+.015), (w-.24)/n, h-.30, .05, 'chapa', dens=.6, tinte=T_, giro=R.uniform(-.01, .01))
                    for i in range(3): a = R.uniform(.5, .72); M.caja(x-w/2+.50+i*(w-1.)/2, y+R.uniform(.55, .85), z+sz*(d/2+.045), a, a*1.38, .012, 'revoque', dens=.7, tinte=R.choice([(1.1, 1.05, .92), (.95, .30, .20), (1.1, .85, .25), (.36, .66, .74)]), giro=0)
                    M.tubo((x-w/2, y+h*.55, z+sz*(d/2+.05)), (x+w/2, y+h*.55, z+sz*(d/2+.05)), .028, 'acero', 6, .5)
            elif q == 'grada':     # graderías de tabla sobre fierro
                n = 3
                for i in range(n): zz = z-d/2+(i+.5)*d/n; M.caja(x, y+h, zz, w+.06, .055, d/n-.10, 'madera', dens=.7, tinte=(.62, .40, .26)); M.caja(x, y+.12+i*.22, z+(d/2+.03), w+.02, .13, .05, 'madera', dens=.7, tinte=(.52, .34, .22))
                for i in range(6): xx = x-w/2+.05+i*(w-.10)/5; M.tubo((xx, y, z+d/2+.07), (xx, y+h+.02, z+d/2+.07), .032, 'acero', 7, .6); M.tubo((xx, y+h, z-d/2-.03), (xx, y+h+.95, z-d/2-.03), .026, 'acero', 6, .5)
                for e in (.50, .95): M.tubo((x-w/2, y+h+e, z-d/2-.03), (x+w/2, y+h+e, z-d/2-.03), .024, 'acero', 6, .5)
            elif q == 'pilar':     # columnas de la galería: zócalo de azulejo, zunchos y cables
                M.caja(x, y, z, w+.12, .95, d+.12, 'mosaico', dens=.8, tinte=(.20, .50, .50)); M.caja(x, y+.95, z, w+.16, .07, d+.16, 'hormigon', dens=.6); M.caja(x, y+h-.32, z, w+.20, .30, d+.20, 'hormigon', dens=.6)
                for hh in (1.7, 2.5, 3.3): M.caja(x, y+hh, z, w+.05, .06, d+.05, 'acero', dens=.5)
                sx = -1 if x-dx > 0 else 1; M.tubo((x+sx*(w/2+.04), y+.95, z+.18), (x+sx*(w/2+.04), y+h, z+.18), .026, 'chapa', 6, .5); M.caja(x+sx*(w/2+.05), y+1.35, z+.18, .10, .26, .18, 'chapa', dens=.6, tinte=(.45, .46, .48))
        # --- tablero: la caja donde se golpea
        for b in dat.get('tablero') or []:
            s = -1 if b['x'] > 0 else 1; x = b['x']+dx; y = b['y']-1.35; z = b['z']
            for zz in (-.62, .62): M.tubo((x+s*-.05, y, z+zz), (x-s*.05, y+5.2, z+zz), .035, 'chapa', 8, .6, (.5, .5, .5))
            M.caja(x, y+.62, z, .16, .06, 1.35, 'acero', dens=.5); M.caja(x-s*.02, y+2.28, z, .30, .05, 1.45, 'chapa', tinte=(.35, .35, .37), dens=.5)
    # torres: sin letreros propios; el juego les apaga las ventanas
    return V
