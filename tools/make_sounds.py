"""Genera los sonidos de aviso de la app (sonidos/<estilo>/*.wav), en 4 estilos. Son tonos sintetizados, sin derechos de terceros.

Uso:  python tools/make_sounds.py
Los .wav van commiteados; este script solo hace falta si se quiere cambiar algún sonido.
"""
import math
import struct
import wave
from pathlib import Path

RATE = 44100
OUT = Path(__file__).resolve().parent.parent / "sonidos"


WAVE = "bell"   # estilo que se está generando: bell | soft | retro | crystal


def osc(freq, t, bright):
    if WAVE == "retro":                                          # onda cuadrada de 8 bits
        return (1.0 if math.sin(2 * math.pi * freq * t) >= 0 else -1.0) * 0.55
    if WAVE == "soft":                                           # seno puro, sin armónicos
        return math.sin(2 * math.pi * freq * t)
    s = (math.sin(2 * math.pi * freq * t) + bright * math.sin(2 * math.pi * freq * 2 * t)
         + bright * 0.4 * math.sin(2 * math.pi * freq * 3 * t))
    if WAVE == "crystal":                                        # brillo extra y un leve trémolo
        s = (s + 0.5 * math.sin(2 * math.pi * freq * 4.01 * t)) * (1 + 0.15 * math.sin(2 * math.pi * 7 * t))
    return s / (1 + 1.4 * bright)


def note(freq, dur, vol=0.5, decay=6.0, start=0.0, bright=0.35):
    """Campanita: seno + armónicos con caída exponencial. Devuelve (inicio, muestras)."""
    n = int(dur * RATE)
    out = []
    for i in range(n):
        t = i / RATE
        env = math.exp(-decay * t) * min(1.0, t * 400)          # ataque corto sin chasquido
        out.append(vol * env * osc(freq, t, bright))
    return start, out


def mix(parts, tail=0.15):
    total = max(int(st * RATE) + len(s) for st, s in parts) + int(tail * RATE)
    buf = [0.0] * total
    for st, s in parts:
        o = int(st * RATE)
        for i, v in enumerate(s):
            buf[o + i] += v
    peak = max(1e-9, max(abs(v) for v in buf))
    top = 0.7 * (0.6 if WAVE == "retro" else 1.0)    # volumen máximo; la app lo baja con «soundVolume» (la cuadrada suena más fuerte)
    k = top / peak if peak > top else 1.0
    return [v * k for v in buf]


def save(name, samples):
    (OUT / WAVE).mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT / WAVE / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, v)) * 32767)) for v in samples))


C5, E5, G5, A5, C6, D6, E6, G6, C7 = 523.25, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5, 1568.0, 2093.0

# Cada estilo cambia el timbre y la altura: soft una octava abajo y más largo, retro rápido, crystal una octava arriba.
STYLES = {"bell": (1.0, 1.0), "soft": (0.5, 1.6), "retro": (1.0, 0.6), "crystal": (2.0, 1.0)}


def build(pitch, slow):
    def n(freq, dur, vol=0.5, decay=6.0, start=0.0, bright=0.35):
        return note(freq * pitch, dur * slow, vol, decay / slow, start * slow, bright)
    return {
        "update": [n(C6, .5, start=0), n(E6, .5, start=.12), n(G6, .8, start=.24, decay=4)],
        "unlock": [n(C6, .4, .45, start=0), n(E6, .4, .45, start=.07), n(G6, .4, .45, start=.14),
                   n(C7, .9, .5, decay=3.5, start=.21, bright=.5), n(E6 * 2, .7, .18, decay=5, start=.3)],
        "streak": [n(G5, .4, start=0), n(C6, .7, start=.13, decay=4.5)],
        "disconnect": [n(G5, .45, .45, start=0, bright=.2), n(C5, .7, .45, start=.16, decay=5, bright=.2)],
        "connect": [n(C5, .35, .45, start=0, bright=.2), n(G5, .6, .45, start=.12, decay=5, bright=.2)],
        "on": [n(E5, .2, .4, decay=12, start=0), n(A5, .35, .4, decay=9, start=.07)],
        "off": [n(A5, .2, .4, decay=12, start=0), n(E5, .35, .4, decay=9, start=.07)],
    }


if __name__ == "__main__":
    for WAVE, (pitch, slow) in STYLES.items():
        for name, parts in build(pitch, slow).items():
            save(name, mix(parts))
        print("sonidos/" + WAVE + "/ (7 sonidos)")
