"""Los efectos del nivel con pistola. Los usa efectos.py: python efectos.py pistola

El disparo es pólvora y calle mojada: golpe seco, pecho, y el eco que vuelve de
las torres. Nada de láser ni de silbidos que bajan.
"""
import numpy as np
from sinte import SR, cae, filtro, ruido, satura, shamisen, taiko


def arma(X):
    suma, FM, ML, modos, chispazo, gotas, chapoteo, az, pronto, PANEL, ACERO, RE, LA, roce_acero = (X[k] for k in 'suma FM ML modos chispazo gotas chapoteo az pronto PANEL ACERO RE LA roce_acero'.split())

    def tiro(k):
        n = int(1.0 * SR)
        t = np.arange(n) / SR
        r = ruido(n)
        # la onda: un frente durísimo que se apaga en milésimas, y el gas detrás
        frente = filtro(r, 2400, .4, 'banda') * np.exp(-t / .009) * 7 + filtro(r, 850, .5, 'banda') * np.exp(-t / .03) * 6
        gas = filtro(ruido(n), 1500 * np.exp(-t / .05) + 260, .7) * np.exp(-t / .07) * 3
        pecho = np.sin(2 * np.pi * np.cumsum(62 + 120 * np.exp(-t / .012)) / SR) * np.exp(-t / .06) * .75
        # las torres lo devuelven: tres rebotes y una cola oscura
        cola = np.zeros(n)
        for d, g in ((.071 + .006 * k, .34), (.133, .24), (.231 - .008 * k, .17), (.37, .1)):
            i = int(d * SR)
            m = n - i
            cola[i:] += filtro(ruido(m), 1100 - 500 * d, .6) * np.exp(-np.arange(m) / SR / .06) * g * 2.4
        cola += filtro(ruido(n), 620, .6) * np.minimum(1, t / .03) * np.exp(-t / .26) * .32
        trueno = pronto(ML('Effects/Weather/Thunder-Close-Strike', 0, 3, tono_=1.7), .001)
        return suma(1.0, (0, satura(frente + gas + pecho, 1.7), .8), (0, pronto(FM('impacts/impact-deep-hard', 0, .5, tono_=1.3 + .08 * k), .001), .3), (0, trueno, .45), (0, cola, 1), (.022, FM('mechanical/mechanical-slider-light', tono_=1.2 + .1 * k), .2))

    def carro():               # la corredera queda atrás: no quedan balas
        return suma(.26, (0, pronto(FM('mechanical/mechanical-latch-heavy', tono_=1.05), .001), .9), (.012, modos(690, .12, PANEL), .3), (.05, FM('mechanical/mechanical-switch-heavy', tono_=.8), .4))

    def cierra():              # la corredera vuelve adelante
        return suma(.28, (0, FM('mechanical/mechanical-slider-heavy', .05, .2, tono_=1.7), .5), (.06, pronto(FM('mechanical/mechanical-latch-heavy', tono_=.95), .001), 1), (.06, modos(430, .15, PANEL), .4))

    def seco():
        return suma(.1, (0, pronto(FM('mechanical/mechanical-switch-heavy', tono_=1.15), .001), .9), (0, modos(980, .06, PANEL), .25))

    def saca_cargador():
        return suma(.24, (0, pronto(FM('mechanical/mechanical-switch-heavy', tono_=.95), .001), .6), (.02, FM('mechanical/mechanical-slider-light', tono_=1.1), .6), (.05, FM('foley/foley-fabric-touch'), .3))

    def mete_cargador():
        return suma(.24, (0, FM('mechanical/mechanical-slider-light', tono_=1.4), .35), (.05, pronto(FM('mechanical/mechanical-lock-heavy', .25, .46), .001), 1), (.05, FM('impacts/impact-medium-firm', tono_=1.1), .5))

    def rebota(k):             # contra hierro: golpe y una astilla de aire que se va
        n = int(.35 * SR)
        t = np.arange(n) / SR
        astilla = filtro(ruido(n), 1500 - 500 * t / .35, 5, 'banda') * 3 * np.exp(-t / .08)
        return suma(.45, (0, pronto(ML('Effects/Impacts/Metal-Hit', 0, .4, tono_=1.1 + .15 * k), .001), .8), (0, modos((392, 466)[k], .4, ACERO), .25), (0, chispazo(.25), .4), (.01, astilla, .3), (0, pronto(FM('impacts/impact-heavy-hard'), .001), .4))

    def choca():               # bala contra bala
        return suma(.4, (0, pronto(FM('impacts/impact-light-hard', tono_=.9), .001), .8), (0, pronto(ML('Effects/Impacts/Metal-Hit', 0, .3, tono_=1.35), .001), .6), (0, chispazo(.35), .7), (0, taiko(120, .2, 1.2, .6), .4))

    def pega(k):               # muro mojado
        piedra = sum(suma(.35, (az(.02, .2), filtro(ruido(300), az(700, 1700), 1.2, 'banda') * cae(300, .002), az(.2, .7))) for _ in range(9))
        return suma(.36, (0, pronto(FM('impacts/impact-medium-hard', tono_=.95 + .1 * k), .001), .8), (0, filtro(ruido(1500), 1300, .7, 'banda') * cae(1500, .008) * 3, .5), (.004, chapoteo(.25, 1, 1900 + 400 * k), .4), (0, piedra, .6))

    def abate(k):              # cae por bala: placa perforada y peso, sin hoja
        return suma(.6, (0, pronto(FM('impacts/impact-heavy-hard', tono_=.85 + .07 * k), .001), .9), (0, taiko((88, 98)[k], .4, 1.1, .5), .35), (0, modos((410, 466)[k], .3, PANEL), .8), (.01, chispazo(.4), .8), (.16, FM('impacts/impact-deep-soft', 0, .4), .5), (.17, modos(150, .25, PANEL), .3))

    def blanco():              # chispazo y un interruptor grande que cae: «listo»
        zap = pronto(ML('Effects/Interior/Spark-Zap-Short', tono_=.75), .001)
        return suma(.75, (0, zap, .5), (0, chispazo(.45), .5), (0, pronto(FM('impacts/impact-medium-hard'), .001), .5), (.09, pronto(FM('mechanical/mechanical-lock-heavy', .25, .46, tono_=.75), .001), 1), (.09, taiko(82, .5, 1, .2), .8), (.09, shamisen(RE / 2, .55, 1, .5), .5), (.11, shamisen(LA / 2, .5, 1, .5), .35))

    def cortina():             # persiana metálica: tablillas que pasan una tras otra
        c = FM('mechanical/mechanical-shutter-heavy')
        y, t = [], 0.0
        while t < 2.3:
            y.append((t, c if len(y) % 3 else pronto(FM('impacts/impact-light-firm', tono_=.9), .001), az(.35, .7)))
            t += .055 + .05 * np.exp(-t / .25)
        return suma(2.5, *y, (0, roce_acero(2.4, 330, 420, .02), .3), (0, filtro(ruido(int(2.4 * SR)), 180, .8), 1.2))

    def cede():                # letrero: se suelta, cruje y se viene abajo
        cruje = roce_acero(1.7, 210, 150, .03) * np.linspace(.4, 1, int(1.7 * SR))
        return suma(2.0, (0, pronto(FM('mechanical/mechanical-lock-heavy', tono_=.6), .001), .8), (0, cruje, .7), (.05, chispazo(.6), .4), (.35, chispazo(.4), .25), (.2, FM('whooshes/whoosh-slow-medium', tono_=.7), .7))

    def suelta():              # contenedor: la cadena se corta y la masa baja
        n = int(1.8 * SR)
        u = np.arange(n) / n
        masa = filtro(ruido(n), 120 + 260 * u, .8) * 4 * u ** 1.3
        return suma(1.9, (0, pronto(ML('Effects/Impacts/Metal-Hit', tono_=.6), .001), .8), (0, FM('mechanical/mechanical-ratchet-heavy', tono_=.7), .6), (0, masa, .9), (.1, FM('whooshes/whoosh-slow-hard', tono_=.6), .6))

    def tope_cortina():
        return suma(.6, (0, pronto(ML('Effects/Doors/Door-Metal-Slam', tono_=1.15), .001), .6), (0, FM('mechanical/mechanical-lock-heavy', .25, .46), .5), (0, modos(170, .4, PANEL), .4))

    def tope_letrero():
        vidrio = filtro(ML('Effects/Impacts/Glass-Break-Bottle', 0, .9, tono_=.6), 2600, .6)
        return suma(1.2, (0, pronto(FM('cinematic-hits/cinematic-metal-big', 0, 1.1, tono_=.85), .001), .8), (0, pronto(ML('Effects/Doors/Door-Metal-Slam', tono_=.85), .001), .6), (.02, vidrio, .3), (.03, chispazo(.8), .5), (.35, roce_acero(.7, 190, 150, .03) * cae(int(.7 * SR), .25), .5), (0, taiko(60, .9, .7), .6))

    def tope_carga():          # un contenedor contra el suelo
        return suma(2.0, (0, pronto(FM('cinematic-hits/cinematic-slam-massive', 0, 2, tono_=.95), .001), .9), (0, pronto(ML('Effects/Doors/Door-Metal-Slam', tono_=.6), .001), .9), (0, taiko(48, 1.5, .9), .9), (0, modos(98, 1.1, ((1, 1, .35), (1.53, .7, .25), (2.17, .5, .2), (3.4, .3, .1))), .5), (.04, chapoteo(.5, 1.3, 1500), .6), (.1, pronto(ML('Effects/Impacts/Rubble-Debris-Crash', 0, 1.8), .001), .35), (.27, pronto(ML('Effects/Doors/Door-Metal-Slam', tono_=.75), .001), .4))

    def explota():
        n = int(2.2 * SR)
        t = np.arange(n) / SR
        fuego = filtro(ruido(n), 1900 * np.exp(-t / .16) + 150, .7) * np.exp(-t / .38) * 3.2
        return suma(2.3, (0, satura(fuego, 1.6), .8), (0, pronto(FM('booms-and-bass/boom-hit-strong', 0, 2.1), .001), 1), (0, pronto(FM('cinematic-hits/cinematic-slam-big', 0, 2), .001), .6), (0, pronto(ML('Effects/Weather/Thunder-Close-Strike', 0, 3, tono_=1.1), .001), .4), (.09, pronto(ML('Effects/Impacts/Rubble-Debris-Crash', 0, 2, tono_=.95), .001), .45), (.25, gotas(1.2, 60, .4), .2))

    def rafaga():              # el poder: se juntan las seis balas
        return suma(.7, (0, FM('booms-and-bass/boom-hit-soft', 0, .7), .8), (0, taiko(60, .7, 1), .9), (0, cierra(), .7), (.0, shamisen(RE / 2, .6, 1, .5), .5), (.02, shamisen(LA / 2, .6, 1, .5), .4))

    P = {f'tiro{i + 1}': (lambda i=i: tiro(i), -11.5) for i in range(4)}
    for i in range(2):
        P[f'rebota{i + 1}'] = (lambda i=i: rebota(i), -16)
        P[f'pega{i + 1}'] = (lambda i=i: pega(i), -19)
        P[f'abate{i + 1}'] = (lambda i=i: abate(i), -13)
    P.update(carro=(carro, -17), cierra=(cierra, -18), seco=(seco, -18), sacaCargador=(saca_cargador, -20), meteCargador=(mete_cargador, -17), choca=(choca, -15), blanco=(blanco, -14),
             cortina=(cortina, -20), cede=(cede, -18), suelta=(suelta, -17), topeCortina=(tope_cortina, -15), topeLetrero=(tope_letrero, -12), topeCarga=(tope_carga, -9), explota=(explota, -9.5), rafaga=(rafaga, -13))
    return P
