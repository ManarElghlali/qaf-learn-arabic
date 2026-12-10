"""Render original, quiet quiz chimes without speech or paid generation.

Usage: python3 scripts/audio-feedback/render.py /tmp/quiz-feedback
Outputs are temporary WAVs; encode to MP3 and upload before installing.
"""
import sys
import wave
from pathlib import Path
import numpy as np

RATE = 44100
DURATION = 3.2


def render(notes, destination):
    output = np.zeros(round(RATE * DURATION))
    for start, frequency, strength in notes:
        offset = round(start * RATE)
        t = np.arange(len(output) - offset) / RATE
        # Rounded attacks and warm, plucked harmonics; no piercing high bells.
        envelope = (1 - np.exp(-t / 0.018)) * np.exp(-t / 0.65)
        tone = (np.sin(2 * np.pi * frequency * t)
                + 0.16 * np.sin(2 * np.pi * frequency * 2 * t)
                + 0.04 * np.sin(2 * np.pi * frequency * 3 * t))
        output[offset:] += strength * envelope * tone
    output *= np.minimum(1, (DURATION - np.arange(len(output)) / RATE) / 0.3)
    output *= 0.24 / np.max(np.abs(output))
    with wave.open(str(destination), "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes((output * 32767).astype('<i2').tobytes())


if __name__ == '__main__':
    directory = Path(sys.argv[1])
    directory.mkdir(parents=True, exist_ok=True)
    render([(0, 523.25, 0.8), (0.18, 659.25, 0.8), (0.36, 783.99, 0.9),
            (0.62, 1046.5, 0.35)], directory / 'quiz-correct.wav')
    # A mellow downward pair, resolving gently instead of a harsh error alarm.
    render([(0, 440, 0.75), (0.23, 392, 0.65), (0.5, 440, 0.28)],
           directory / 'quiz-try-again.wav')