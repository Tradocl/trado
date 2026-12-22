"""Pistas propias de música + golpes para AbrelaPrimero2 y CansadoDelMetro2, calzadas con los cortes (30 fps, 120 BPM).

  public/sfx/pista_trato.wav   latidos que se apuran → silencio → golpe → ritmo
  public/sfx/pista_metro.wav   ritmo desde el primer cuadro → reloj → frenazo → ritmo

Se corre con: python scripts/recursos/impacto.py   Los tiempos tienen que coincidir con Directos.tsx (TA, TB).
"""
import os
import wave

import numpy as np

SR = 44100
SFX = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "sfx")
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(SR * d)) / SR
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
alto = lambda r: np.diff(np.concatenate([[0], r]))


def bajo_fft(x, fc):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (fr / fc) ** 4), len(x))


def kick(g=1.0):
    t = T(.32); return g * np.sin(2 * np.pi * (48 * t + 110 / 28 * (1 - np.exp(-28 * t)))) * np.exp(-t * 11)


def clap():
    t = T(.2); e = sum(np.exp(-np.maximum(0, t - d) * 45) * (t >= d) for d in (0, .011, .023)); return alto(rng.standard_normal(len(t))) * e * .3


def hat(d=.05):
    t = T(d); return alto(alto(rng.standard_normal(len(t)))) * np.exp(-t * 80) * .16


def boom(d=2.0):
    t = T(d); sub = np.sin(2 * np.pi * (34 * t + 90 / 9 * (1 - np.exp(-9 * t)))) * np.exp(-t * 2.2)
    r = bajo_fft(rng.standard_normal(len(t)), 900) * np.exp(-t * 5) * 1.6
    return np.tanh(1.8 * sub + r)


def bronce(n, d=1.3):
    """Golpe de metales tipo tráiler"""
    t = T(d); s = sum(np.sin(2 * np.pi * hz(n) * m * k * t) / k for m in (.997, 1, 1.004, .5) for k in range(1, 9))
    return np.tanh(s * .5) * np.minimum(1, t * 90) * np.exp(-t * 2.6) * .55


def latido():
    a = np.zeros(int(SR * .5)); t = T(.18); k = np.sin(2 * np.pi * (46 * t + 1.2 * (1 - np.exp(-30 * t)))) * np.exp(-t * 17)
    a[:len(k)] += k; i = int(.15 * SR); a[i:i + len(k)] += .7 * k; return np.tanh(2 * a)


def subida(d, a=200, b=1500):
    t = T(d); x = t / d; f = a * (b / a) ** x
    tono = np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(f * 1.012) / SR)
    return (tono * .22 + alto(rng.standard_normal(len(t))) * .3) * x ** 2.2


def tren(d=2.2):
    t = T(d); r = bajo_fft(rng.standard_normal(len(t)), 700); e = np.exp(-((t - .55) / .45) ** 2)
    return r * e * (1 + .5 * np.sin(2 * np.pi * 11 * t)) * 1.5


def tic(g=1.0):
    t = T(.03); return g * np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 190) * .5


def pluck(n, d=.4):
    t = T(d); f = hz(n); return (np.sin(2 * np.pi * f * t) + .4 * np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t * 14)) * np.exp(-t * 8) * .3


def b808(n, d=.45):
    t = T(d); return np.tanh(2.2 * np.sin(2 * np.pi * hz(n) * t)) * np.exp(-t * 3.5) * np.minimum(1, t * 200) * np.minimum(1, (d - t) * 60) * .5


class Pista:
    def __init__(s, dur): s.n = int(dur * SR); s.m = np.zeros(s.n + SR * 4)
    def pon(s, x, seg, g=1.0): i = int(seg * SR); s.m[i:i + len(x)] += g * x
    def corta(s, seg, hasta): a, b = int(seg * SR), int(hasta * SR); s.m[a - 300:a] *= np.linspace(1, 0, 300); s.m[a:b] = 0
    def ritmo(s, a, b, oscuro=False):
        """Compases de 2 s: Am F C G (oscuro: siempre Am)"""
        ac = [(45, (69, 72, 76))] if oscuro else [(45, (69, 72, 76)), (41, (69, 72, 77)), (48, (67, 72, 76)), (43, (67, 71, 74))]
        q = 0
        while a + q * .25 < b - .01:
            t = a + q * .25; p = q % 8; r, ch = ac[(q // 8) % len(ac)]
            if p in (0, 3, 4): s.pon(kick(), t, .85)
            if p in (2, 6): s.pon(clap(), t, .9)
            s.pon(hat(), t, .9); s.pon(hat(), t + .125, .45)
            if p in (0, 3, 6): s.pon(b808(r), t, .8)
            if not oscuro: s.pon(pluck(ch[q % 3] + (12 if p == 5 else 0)), t, .7)
            elif p in (0, 3, 6): s.pon(pluck(57 + (0, 0, 0, 3, 0, 0, 1, 0)[p]), t, .8)
            q += 1
    def guarda(s, nombre):
        x = s.m[:s.n]; f = int(.9 * SR); x[-f:] *= np.linspace(1, 0, f); x = np.tanh(x * 1.05); x = x / np.abs(x).max() * .89
        with wave.open(os.path.join(SFX, nombre), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())


F = 1 / 30
# ---- trato: cortes en 0, 33, 69 · ráfaga 100-124 · botón 124-168 · congelado 168 · texto 178 y 190 · ritmo 228
a = Pista(741 * F)
for q, n in ((0, 33), (33, 34), (69, 36)):
    a.pon(boom(1.2), q * F, .8); a.pon(bronce(n), q * F, .8)
t = .45
while t < 168 * F:
    a.pon(latido(), t, .6 + .5 * t / 5.6); t += np.interp(t, [0, 3, 5.6], [.62, .5, .3])
for q in range(100, 124, 6): a.pon(kick(), q * F, .8); a.pon(clap(), q * F, .5)
a.pon(subida(68 * F), 100 * F, 1.1)
for q in np.arange(124, 168, 5.5): a.pon(tic(), q * F, .9)
a.corta(168 * F, 178 * F)
a.pon(boom(2.2), 178 * F, 1.15); a.pon(bronce(33, 1.6), 178 * F, 1); a.pon(boom(1.2), 190 * F, .7)
a.pon(subida(.5, 300, 1200), 213 * F, .6)
a.pon(boom(1), 228 * F, .6); a.ritmo(228 * F, 741 * F)
a.guarda("pista_trato.wav")
# ---- metro: gancho 0-90 · molestias 90 y 135 · espera 180 · frenazo 252 · golpe grave 278 · ritmo 330
b = Pista(714 * F)
b.pon(boom(1.4), 0, .9); b.pon(tren(), 0, .9); b.ritmo(0, 180 * F, oscuro=True)
for q in (15, 45, 90, 135): b.pon(boom(.8), q * F, .55); b.pon(bronce(33 if q != 135 else 34, .7), q * F, .55)
for q in np.arange(180, 252, 7.5): b.pon(tic(1 + .2 * (int(q) % 2)), q * F, 1)
for q in np.arange(180, 252, 15): b.pon(kick(.7), q * F, .8)
b.pon(subida(72 * F, 160, 900), 180 * F, .8)
b.corta(252 * F, 330 * F)
x = T(.45); b.pon(np.tanh(2 * np.sin(2 * np.pi * np.cumsum(260 * (1 - x / .46) ** 1.5) / SR)) * .4 * (1 - x / .45), 252 * F, 1)
b.pon(boom(1.4), 278 * F, .8); b.pon(bronce(33, 1.2), 278 * F, .8)
for t in (290, 304): b.pon(latido(), t * F, .8)
b.pon(subida(.5, 300, 1500), 315 * F, .8)
b.pon(boom(1.4), 330 * F, .9); b.ritmo(330 * F, 714 * F)
b.guarda("pista_metro.wav")
# ---- metro 3: gancho 0-120 (golpes 0, 20, 60) · miedos 120, 180, 240 · silencio 276 · ritmo 300 · pasos 375, 480, 585 · final 690 · cierre 795
c = Pista(900 * F)
c.pon(boom(1.4), 0, .9); c.pon(tren(), 0, .9); c.ritmo(0, 240 * F, oscuro=True)
for q in (20, 60, 120, 180): c.pon(boom(.8), q * F, .55); c.pon(bronce(34 if q == 180 else 33, .7), q * F, .55)
c.corta(240 * F, 244 * F); c.pon(boom(1.2), 244 * F, .8); c.pon(bronce(33, 1), 244 * F, .8)
c.pon(latido(), 262 * F, .7); c.corta(276 * F, 284 * F)
c.pon(subida(16 * F, 300, 1500), 284 * F, .8)
c.pon(boom(1.4), 300 * F, .9); c.ritmo(300 * F, 900 * F)
c.guarda("pista_metro3.wav")
