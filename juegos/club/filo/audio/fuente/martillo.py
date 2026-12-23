"""Los efectos de la maza y del modo «Sin fin». Los usa efectos.py: python efectos.py martillo

La maza no corta el aire, lo empuja: todo entra tarde y pesa. Un mazazo es fierro
macizo contra una armadura; contra el piso, losa que se parte y calle que retumba.
"""
import numpy as np
from sinte import SR, cae, filtro, ruido, satura, shamisen, taiko


def arma(X):
    suma, FM, ML, modos, chispazo, chapoteo, az, pronto, PANEL, ACERO, RE, LA, roce_acero, rasga = (X[k] for k in 'suma FM ML modos chispazo chapoteo az pronto PANEL ACERO RE LA roce_acero rasga'.split())
    GRUESO = ((1, 1, .5), (1.47, .6, .35), (2.09, .45, .22), (2.9, .2, .12))      # fierro macizo: casi no canta

    def losas(largo, cuantas, f=(160, 900), junto=.5):
        """Pedazos de hormigón que saltan y caen."""
        return sum(suma(largo, (az(.01, largo * junto) ** 1.0, filtro(ruido(int(az(.012, .05) * SR)), az(*f), 1.4, 'banda') * 3, az(.15, .7))) for _ in range(cuantas))

    def vaiven(k):             # sale lento, pasa enorme por delante y se va
        n = int(.62 * SR)
        u = np.arange(n) / n
        bulto = np.exp(-((u - .42) / .15) ** 2)
        aire = filtro(ruido(n), 130 + (520 + 60 * k) * bulto, 1.0, 'banda') * 5 * bulto
        return suma(.66, (0, aire, 1), (.05, FM('whooshes/whoosh-slow-hard', .05, tono_=.62 + .05 * k), .8), (.12, FM('whooshes/whoosh-fast-hard', tono_=.45), .4), (0, FM('foley/foley-fabric-slide', tono_=.8), .25), (.02, roce_acero(.2, 150, 120, .01), .06))

    def mazazo(k):             # fierro contra armadura, y el cuerpo que sale
        placas = sum(suma(.7, (az(.01, .2), modos(az(140, 420), .25, PANEL), az(.12, .4))) for _ in range(8))
        n = int(.35 * SR)
        golpe = np.sin(2 * np.pi * np.cumsum(46 + 90 * np.exp(-np.arange(n) / SR / .018)) / SR) * cae(n, .10)
        return suma(1.05, (0, pronto(FM('cinematic-hits/cinematic-slam-big', 0, .9, tono_=1.05 - .06 * k), .001), .8), (0, pronto(FM('impacts/impact-deep-hard', 0, .7, tono_=.8 + .05 * k), .001), 1), (0, satura(golpe, 1.6), .8),
                    (0, taiko((58, 64, 54)[k], .7, 1.2, .4), .6), (0, pronto(ML('Effects/Impacts/Metal-Hit', tono_=.48 + .05 * k), .001), .6), (0, modos((131, 147, 118)[k], .5, GRUESO), .4), (.004, placas, 1.1), (.02, chispazo(.45), .3), (.12, FM('whooshes/whoosh-fast-medium', tono_=.6), .35))

    def martillazo(k):         # la calle entera
        n = int(1.5 * SR)
        t = np.arange(n) / SR
        tierra = filtro(ruido(n), 95, .9) * 7 * np.exp(-t / .38)
        return suma(1.75, (0, pronto(FM('cinematic-hits/cinematic-slam-massive', 0, 1.7, tono_=.95 + .08 * k), .001), 1), (0, pronto(FM('impacts/impact-deep-hard', tono_=.62), .001), .9), (0, taiko(41 + 3 * k, 1.2, 1.2), .9), (0, pronto(ML('Effects/Impacts/Metal-Hit', tono_=.42), .001), .45), (0, tierra, .8),
                    (.01, pronto(ML('Effects/Impacts/Rubble-Debris-Crash', 0, 1.6, tono_=.95 + .1 * k), .001), .8), (.02, chapoteo(.5, 1.2, 1300), .5), (.05, losas(1.4, 30), .6))

    def grieta():              # la calle se abre y se aleja
        n = int(1.9 * SR)
        u = np.arange(n) / n
        corre = filtro(ruido(n), 420 - 280 * u, .9) * 4 * (1 - u) ** 1.2 * np.minimum(1, u * 14)
        tir = np.interp(np.arange(n), np.arange(0, n, 900), np.abs(np.random.default_rng(5).normal(0, 1, len(range(0, n, 900)))))
        return suma(2.1, (0, martillazo(1), .8), (.04, corre * tir, 1), (.05, pronto(ML('Effects/Impacts/Rubble-Debris-Crash', .1, 2, tono_=.72), .001), .8), (.05, ML('Effects/Weather/Thunder-Mid-Crack-Rumble', 0, 2, tono_=.8), .5), (.2, losas(1.7, 44, (120, 700), .8), .7))

    def picada():              # cae con todo: el aire se aprieta
        n = int(.6 * SR)
        u = np.arange(n) / n
        return suma(.62, (0, filtro(ruido(n), 180 + 700 * u ** 2, 1.2, 'banda') * 3.4 * (.2 + .8 * u), 1), (0, FM('whooshes/whoosh-slow-hard', tono_=.75), .5), (0, FM('foley/foley-fabric-slide'), .2))

    def empuna():              # las dos manos la levantan
        return suma(.75, (0, FM('foley/foley-fabric-touch', tono_=.8), .5), (.03, pronto(FM('mechanical/mechanical-latch-heavy', tono_=.55), .001), .7), (.03, modos(118, .5, GRUESO), .5), (.10, FM('foley/foley-fabric-slide', tono_=.7), .4), (.16, FM('whooshes/whoosh-slow-medium', tono_=.55), .6), (.40, FM('impacts/impact-medium-soft', tono_=.6), .5))

    def arco():                # cruzar el letrero: vidrio y corriente, corto
        zap = pronto(ML('Effects/Interior/Spark-Zap-Short', tono_=.55), .001)
        return suma(.7, (0, zap, .5), (0, chispazo(.35), .3), (0, taiko(74, .5, 1, .3), .8), (.0, FM('whooshes/whoosh-fast-medium', tono_=.6), .6))

    def brasa():               # prende: una bocanada y una cuerda grave
        n = int(.5 * SR)
        t = np.arange(n) / SR
        fuego = filtro(ruido(n), 260 + 500 * np.exp(-t / .06), .8) * 3 * np.minimum(1, t / .03) * np.exp(-t / .13)
        return suma(.95, (0, fuego, .8), (0, FM('foley/foley-fabric-slide', tono_=.55), .3), (.05, shamisen(RE, .8, .9, .4), .7), (.05, taiko(RE / 2, .5, .7, .2), .5))

    def vida():                # vuelve una vida: tambores y cuerdas, hondo
        return suma(1.7, (0, taiko(RE / 4, 1.2, 1.1), .9), (.0, brasa(), .6), (.16, taiko(RE / 2, .8, 1, .2), .7), (.32, taiko(RE / 2, .9, 1.2, .2), .9), (.32, rasga(RE / 2, LA / 2, RE, LA, largo=1.3), .8))

    def apaga(k):              # una cuadra se queda sin luz: el interruptor grande y el zumbido que muere
        n = int(.5 * SR)
        t = np.arange(n) / SR
        zumbido = filtro(np.sign(np.sin(2 * np.pi * np.cumsum(50 * np.exp(-t / .5)) / SR)), 260, .8) * np.exp(-t / .11)
        return suma(1.0, (0, pronto(FM('mechanical/mechanical-lock-heavy', .25, .5, tono_=.55 + .06 * k), .001), 1), (0, pronto(ML('Effects/Doors/Door-Metal-Slam', tono_=.55 + .05 * k), .001), .5), (0, taiko(46, .7, 1, .1), .6), (.01, zumbido, .5))

    M = dict(picada=(picada, -19), empuna=(empuna, -18), arco=(arco, -17), brasa=(brasa, -16), vida=(vida, -12), grieta=(grieta, -9))
    for i in range(3):
        M[f'vaiven{i + 1}'] = (lambda i=i: vaiven(i), -15)
        M[f'mazazo{i + 1}'] = (lambda i=i: mazazo(i), -10)
    for i in range(2):
        M[f'martillazo{i + 1}'] = (lambda i=i: martillazo(i), -9)
        M[f'apaga{i + 1}'] = (lambda i=i: apaga(i), -15)
    return M
