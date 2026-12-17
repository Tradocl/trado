"""Música navideña propia para los reels de Navidad (sin canciones conocidas ni material de terceros).

  public/sfx/musica_navidad.wav   melodía original con campanitas, cascabeles, bajo y acordes (32 s, 120 BPM)

Se corre con: python scripts/recursos/navidad.py  (también la incluye npm run sfx)
"""
import os
import wave

import numpy as np

SR = 44100
AQUI = os.path.dirname(os.path.abspath(__file__))
BPM = 120
NEGRA = 60 / BPM
DUR = 32.0
N = int(SR * DUR)


def hz(nota):
    """nota MIDI → Hz"""
    return 440.0 * 2 ** ((nota - 69) / 12)


def campanita(f, d=1.2):
    """Celesta / campana: parciales inarmónicos que se apagan rápido"""
    t = np.arange(int(SR * d)) / SR
    env = np.exp(-t * 4.5)
    s = (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 6)
         + 0.25 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 9) + 0.12 * np.sin(2 * np.pi * f * 4.2 * t) * np.exp(-t * 12))
    return s * env


def cascabel(d=0.12, seed=0):
    """Cascabeles: ruido agudo filtrado con ataque corto"""
    rng = np.random.default_rng(seed)
    n = int(SR * d)
    r = rng.standard_normal(n)
    r = np.diff(np.concatenate([[0], r]))  # pasa-altos simple
    t = np.arange(n) / SR
    return r * np.exp(-t * 38) * 0.5


def bajo(f, d):
    t = np.arange(int(SR * d)) / SR
    env = np.minimum(1, t * 60) * np.exp(-t * 2.2)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * env


def pad(fs, d):
    t = np.arange(int(SR * d)) / SR
    env = np.minimum(1, t * 3) * np.minimum(1, (d - t) * 3)
    return sum(np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * f * 2 * t) for f in fs) / len(fs) * env


mix = np.zeros(N + SR * 2)


def pon(sig, seg, g=1.0):
    i = int(seg * SR)
    j = min(len(mix), i + len(sig))
    mix[i:j] += sig[: j - i] * g


# Progresión (en Do mayor): C - Am - F - G, un compás (4 negras) cada acorde
ACORDES = [(60, [60, 64, 67]), (57, [57, 60, 64]), (53, [53, 57, 60]), (55, [55, 59, 62])]
# Melodía original, 4 compases que se repiten (nota MIDI, duración en negras)
MELODIA = [
    (76, 1), (79, 1), (77, 0.5), (76, 0.5), (74, 1),
    (72, 1), (76, 1), (74, 2),
    (77, 1), (76, 0.5), (74, 0.5), (72, 1), (74, 1),
    (79, 1.5), (77, 0.5), (76, 2),
]
compas = 4 * NEGRA
t = 0.0
k = 0
while t < DUR:
    raiz, notas = ACORDES[k % 4]
    pon(pad([hz(n) for n in notas], compas), t, 0.10)
    for b in range(4):
        pon(bajo(hz(raiz - 12), NEGRA * 0.95), t + b * NEGRA, 0.22 if b % 2 == 0 else 0.14)
    k += 1
    t += compas

# Cascabeles en corcheas (más fuertes en los tiempos 2 y 4), desde el segundo compás
c = compas
i = 0
while c < DUR:
    pon(cascabel(seed=i), c, 0.55 if i % 4 in (2, 3) else 0.3)
    c += NEGRA / 2
    i += 1

# Melodía con campanitas, desde el compás 3 (deja el gancho con menos cosas)
t = 2 * compas
while t < DUR:
    for nota, dur in MELODIA:
        if t >= DUR:
            break
        pon(campanita(hz(nota)), t, 0.32)
        t += dur * NEGRA

mix = mix[:N]
# Fundido de salida corto para que el loop no golpee
mix[-int(SR * 0.4):] *= np.linspace(1, 0, int(SR * 0.4))
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.8
dato = (mix * 32767).astype(np.int16)
estereo = np.column_stack([dato, dato]).ravel()
ruta = os.path.join(AQUI, "..", "..", "public", "sfx", "musica_navidad.wav")
with wave.open(ruta, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(estereo.tobytes())
print("musica_navidad.wav")
