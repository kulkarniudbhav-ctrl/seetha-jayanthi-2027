#!/usr/bin/env python3
"""
Synthesizes a 24-second original, royalty-free Indian devotional instrumental track:
- Warm tanpura drone (Sa-Pa-Sa in D, ~146.83 Hz / 220 Hz / 293.66 Hz)
- Gentle bansuri flute melody (Bhupali / Mohanam pentatonic scale: Sa Re Ga Pa Dha Sa)
- Soft temple bell chimes at scene transitions (0s, 4s, 9s, 16s)
- Smooth fade-in (1.5s) and fade-out (2.5s)

Replaceable at any time by replacing public/assets/devotional-theme.mp3 (or .m4a).
"""
import math
import os
import struct
import subprocess
import wave

SAMPLE_RATE = 44100
DURATION_SEC = 24.0
NUM_SAMPLES = int(SAMPLE_RATE * DURATION_SEC)

OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "assets")
os.makedirs(OUT_DIR, exist_ok=True)
WAV_PATH = os.path.join(OUT_DIR, "devotional-theme.wav")
MP3_PATH = os.path.join(OUT_DIR, "devotional-theme.mp3")

# D4 = 293.66 Hz (Sa), E4 = 329.63 (Re), F#4 = 369.99 (Ga), A4 = 440.00 (Pa), B4 = 493.88 (Dha), D5 = 587.33 (Sa')
SA_LOW = 146.83
PA_LOW = 220.00
SA = 293.66
RE = 329.63
GA = 369.99
PA = 440.00
DHA = 493.88
SA_HIGH = 587.33

# Melody notes: (start_sec, duration_sec, freq_hz, amplitude)
MELODY = [
    (0.8, 2.8, SA, 0.22),
    (3.6, 1.8, RE, 0.20),
    (5.4, 2.6, GA, 0.24),
    (8.0, 2.4, PA, 0.25),
    (10.6, 2.0, DHA, 0.23),
    (12.6, 2.6, PA, 0.22),
    (15.2, 2.2, GA, 0.24),
    (17.4, 1.8, RE, 0.21),
    (19.2, 3.6, SA, 0.23),
]

BELL_TIMES = [0.4, 4.0, 9.0, 16.0]


def envelope(t_local: float, dur: float, attack: float = 0.25, release: float = 0.45) -> float:
    if t_local < 0 or t_local > dur:
        return 0.0
    if t_local < attack:
        return 0.5 * (1 - math.cos(math.pi * t_local / attack))
    if t_local > dur - release:
        rem = (dur - t_local) / release
        return 0.5 * (1 - math.cos(math.pi * max(0.0, rem)))
    return 1.0


def main():
    samples = []
    for i in range(NUM_SAMPLES):
        t = i / SAMPLE_RATE

        # Master fade-in (1.5s) and fade-out (2.5s)
        master_env = 1.0
        if t < 1.5:
            master_env = t / 1.5
        elif t > DURATION_SEC - 2.5:
            master_env = max(0.0, (DURATION_SEC - t) / 2.5)

        # 1. Tanpura drone (warm harmonics + gentle jawari shimmer)
        shimmer = 0.85 + 0.15 * math.sin(2 * math.pi * 0.22 * t)
        drone = (
            0.12 * math.sin(2 * math.pi * SA_LOW * t)
            + 0.05 * math.sin(2 * math.pi * SA_LOW * 2 * t)
            + 0.07 * math.sin(2 * math.pi * PA_LOW * t)
            + 0.04 * math.sin(2 * math.pi * SA * t)
        ) * shimmer

        # 2. Bansuri flute melody (breath-like sine + soft 2nd harmonic + gentle vibrato)
        flute = 0.0
        for start, dur, freq, amp in MELODY:
            if start <= t <= start + dur:
                tl = t - start
                env = envelope(tl, dur, attack=0.35, release=0.55)
                vib = 1.0 + 0.0045 * math.sin(2 * math.pi * 4.8 * tl)
                f = freq * vib
                flute += amp * env * (
                    0.82 * math.sin(2 * math.pi * f * t)
                    + 0.14 * math.sin(2 * math.pi * f * 2 * t)
                    + 0.04 * math.sin(2 * math.pi * f * 3 * t)
                )

        # 3. Subtle temple bell chimes at scene transitions
        bell = 0.0
        for bt in BELL_TIMES:
            if bt <= t <= bt + 3.2:
                tb = t - bt
                decay = math.exp(-2.4 * tb)
                bell += 0.08 * decay * (
                    math.sin(2 * math.pi * 1174.66 * tb)
                    + 0.4 * math.sin(2 * math.pi * 2349.32 * tb)
                )

        val = (drone + flute + bell) * master_env
        val = max(-0.92, min(0.92, val))
        samples.append(int(val * 32767))

    with wave.open(WAV_PATH, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(struct.pack("<" + "h" * len(samples), *samples))

    # Convert to MP3 (128k AAC/MP3 compatible) and remove temp WAV
    subprocess.run(
        ["ffmpeg", "-y", "-i", WAV_PATH, "-codec:a", "libmp3lame", "-b:a", "128k", MP3_PATH],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    os.remove(WAV_PATH)
    print(f"Generated {MP3_PATH} ({os.path.getsize(MP3_PATH)} bytes)")


if __name__ == "__main__":
    main()
