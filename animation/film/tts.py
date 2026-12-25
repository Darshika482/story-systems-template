"""Narration for the Holmes one-take, synthesised on this machine.

Kokoro (open model, Apache-2.0) runs locally through kokoro-onnx: no text or audio
leaves the container. Each chunk of narration.json is spoken separately so the
pauses are exact, then laid end to end. Writes:

  film/audio/narration.wav   mono, 24 kHz
  film/timeline.json         every chunk's start/end and every caption word's start

Usage: python tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> [episode dir, default: this one]
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

# Text to phonemes with misaki, Kokoro's own G2P: it reads homographs from context ("lives" in
# "Holmes lives here", "read" as past tense) and keeps the American r. kokoro-onnx's built-in
# espeak path gets those wrong ("lives" as in "nine lives"), so it is only the fallback.
#   pip install misaki num2words spacy phonemizer-fork espeakng-loader && python -m spacy download en_core_web_sm
try:
    import espeakng_loader
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    EspeakWrapper.set_library(espeakng_loader.get_library_path())
    EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
    from misaki import en, espeak
    G2P = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))
except ImportError:
    G2P = None
    print("misaki not installed: falling back to espeak phonemes (homographs like 'lives' may be misread)")

HERE = Path(__file__).resolve().parent
SR = 24000
FOREIGN = {}


def phonemes(say, lang):
    # English through misaki; any other language ("es", "fr-fr", ...) through espeak, whoever is speaking
    if lang in (None, "en"):
        return G2P(say)[0]
    if lang not in FOREIGN:
        FOREIGN[lang] = espeak.EspeakG2P(language=lang)
    out = FOREIGN[lang](say)
    return out[0] if isinstance(out, tuple) else out


def trim(x, thr=0.012, pad=0.02):
    env = np.convolve(np.abs(x), np.ones(240) / 240, mode="same")
    idx = np.where(env > thr)[0]
    if not len(idx):
        return x
    a = max(idx[0] - int(pad * SR), 0)
    b = min(idx[-1] + int(pad * SR), len(x))
    return x[a:b]


def syllables(word):
    w = "".join(ch for ch in unicodedata.normalize("NFD", word.lower()) if not unicodedata.combining(ch))
    w = re.sub(r"[^a-z]", "", w)
    n = len(re.findall(r"[aeiouy]+", w))
    if w.endswith("e") and n > 1 and not w.endswith("le"):
        n -= 1
    return max(n, 1)


def word_times(words, start, dur):
    # Weight each word by syllables plus a little for length; commas get a breath.
    wts = [syllables(w) + 0.15 * len(w) + (0.6 if w.endswith(",") else 0) for w in words]
    tot = sum(wts)
    out, acc = [], 0.0
    for w, k in zip(words, wts):
        out.append(round(start + dur * acc / tot, 3))
        acc += k
    return out


def main(model, voices, base=HERE):
    cfg = json.loads((base / "narration.json").read_text())
    tts = Kokoro(model, voices)
    pieces = [np.zeros(int(cfg["lead_in"] * SR), np.float32)]
    t = cfg["lead_in"]
    chunks = []
    # optional cast: {"iris": {"voice": "af_heart", "speed": 1.1, "gain": 1.0, "fx": "sheen"}}; a row's 5th element names
    # its speaker (default: the narrator, cfg["voice"] at cfg["speed"])
    cast = cfg.get("speakers", {})
    for row in cfg["chunks"]:
        key, say, pause = row[0], row[1], row[2]
        show = row[3] if len(row) > 3 and row[3] else say
        who = row[4] if len(row) > 4 else "narrator"
        sp = cast.get(who, {})
        # a row's 6th element is anything this one line does differently, e.g. {"lang": "es"} or {"speed": 0.9, "fx": "water"}
        sp = {**sp, **(row[5] if len(row) > 5 and row[5] else {})}
        vc, spd = sp.get("voice", cfg["voice"]), sp.get("speed", cfg["speed"])
        if G2P:
            audio, sr = tts.create(phonemes(say, sp.get("lang")), voice=vc, speed=spd, lang="en-us", is_phonemes=True)
        else:
            audio, sr = tts.create(say, voice=vc, speed=spd, lang="en-us")
        assert sr == SR, sr
        audio = trim(audio.astype(np.float32))
        if sp.get("double"):
            # two people saying one line at once: a second take at a slightly different speed, summed, so the two drift
            d2 = sp["double"]
            say2 = G2P(say)[0] if G2P else say
            a2, _ = tts.create(say2, voice=d2.get("voice", vc), speed=d2.get("speed", spd), lang="en-us", is_phonemes=bool(G2P))
            a2 = trim(a2.astype(np.float32))
            n = max(len(audio), len(a2))
            audio = 0.62 * np.pad(audio, (0, n - len(audio))) + 0.62 * np.pad(a2, (0, n - len(a2)))
        if sp.get("chorus"):
            # a whole room saying it: more voices on the same words, each a few hundredths of a second late
            takes = [audio]
            for d2 in sp["chorus"]:
                x, _ = tts.create(phonemes(say, sp.get("lang")), voice=d2["voice"], speed=d2.get("speed", spd), lang="en-us", is_phonemes=True)
                takes.append(np.concatenate([np.zeros(int(d2.get("delay", 0) * SR), np.float32), trim(x.astype(np.float32))]) * d2.get("gain", 1.0))
            n = max(len(x) for x in takes)
            mix = sum(np.pad(x / max(np.abs(x).max(), 1e-6), (0, n - len(x))) for x in takes)
            audio = (mix / max(np.abs(mix).max(), 1e-6) * np.abs(audio).max()).astype(np.float32)
        if sp.get("fx") == "muffled":
            # heard through a closed door: only the bottom of the voice gets in
            F = np.fft.rfft(audio); fr = np.fft.rfftfreq(len(audio), 1 / SR)
            pk = np.abs(audio).max()
            audio = np.fft.irfft(F * (0.03 + 1 / (1 + (fr / 620) ** 4)), len(audio)); audio = (audio * pk / max(np.abs(audio).max(), 1e-6)).astype(np.float32)
        if sp.get("fx") == "echo":
            # shouted at a street at night: the houses opposite say it back, twice, a little duller each time
            out = np.pad(audio, (0, int(0.62 * SR)))
            for dl, g, fc in ((0.27, 0.3, 2200), (0.55, 0.13, 1300)):
                F = np.fft.rfft(audio); fr = np.fft.rfftfreq(len(audio), 1 / SR); e = np.fft.irfft(F / (1 + (fr / fc) ** 4), len(audio)); i = int(dl * SR)
                out[i:i + len(e)] += (e * g)[:len(out) - i]
            audio = out.astype(np.float32)
        if sp.get("fx") == "sheen":
            # a machine voice without changing its pitch: a faint 7 ms double (a comb shimmer) and a lighter low end
            d = int(0.007 * SR)
            audio = audio + 0.32 * np.concatenate([np.zeros(d, np.float32), audio[:-d]])
            hp = np.convolve(audio, np.ones(24) / 24, mode="same")
            audio = (audio - 0.35 * hp).astype(np.float32)
        if sp.get("drop"):
            # the mask slipping: the same take played slower, so it is longer and lower (pitch and tempo together)
            f = sp["drop"]
            n = int(len(audio) / f)
            audio = np.interp(np.arange(n) * f, np.arange(len(audio)), audio).astype(np.float32)
        if sp.get("fx") == "shiver":
            # a man who has stood in the snow for three hours: a teeth-chattering tremble
            tt_ = np.arange(len(audio)) / SR
            audio = (audio * (1 + 0.32 * np.sin(2 * np.pi * 11 * tt_) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * tt_)))).astype(np.float32)
        if sp.get("fx") == "blocked":
            # a heavy cold: the top end closed off and a honk around 900 Hz, as if through a blocked nose
            F = np.fft.rfft(audio); fr = np.fft.rfftfreq(len(audio), 1 / SR)
            shape_ = 1 / (1 + (fr / 3400) ** 4) * (1 + 0.9 * np.exp(-((fr - 900) / 260) ** 2) - 0.45 * np.exp(-((fr - 2300) / 500) ** 2))
            pk = np.abs(audio).max()
            audio = np.fft.irfft(F * shape_, len(audio)); audio = (audio * pk / max(np.abs(audio).max(), 1e-6)).astype(np.float32)
        if sp.get("fx") == "parrot":
            # a bird doing an impression: the pitch already raised by "drop"; a fast flutter, a little grit, no low end
            tt_ = np.arange(len(audio)) / SR
            audio = audio * (1 + 0.28 * np.sin(2 * np.pi * 38 * tt_))
            audio = np.tanh(3.0 * audio / max(np.abs(audio).max(), 1e-6)) * np.abs(audio).max()
            lp = np.convolve(audio, np.ones(40) / 40, mode="same")
            audio = (audio - 0.6 * lp).astype(np.float32)
        if sp.get("fx") == "puppet":
            # a wooden head: the pitch already raised by "drop"; pinched through the nose, no low end
            F = np.fft.rfft(audio); fr = np.fft.rfftfreq(len(audio), 1 / SR)
            shape_ = (1 + 1.1 * np.exp(-((fr - 1250) / 330) ** 2) - 0.5 * np.exp(-((fr - 620) / 170) ** 2)) / (1 + (230 / np.maximum(fr, 1)) ** 4)
            pk = np.abs(audio).max()
            audio = np.fft.irfft(F * shape_, len(audio)); audio = (audio * pk / max(np.abs(audio).max(), 1e-6)).astype(np.float32)
        if sp.get("fx") == "water":
            # heard from inside a goldfish bowl: the top closed off, a round boxy hum, and everything a little unsteady
            n = len(audio); tt_ = np.arange(n) / SR
            audio = np.interp(np.arange(n) + 26 * np.sin(2 * np.pi * 5.2 * tt_), np.arange(n), audio)
            F = np.fft.rfft(audio); fr = np.fft.rfftfreq(n, 1 / SR)
            shape_ = 1 / (1 + (fr / 1500) ** 3) * (1 + 0.9 * np.exp(-((fr - 480) / 170) ** 2))
            pk = np.abs(audio).max()
            audio = np.fft.irfft(F * shape_, n); audio = (audio * pk / max(np.abs(audio).max(), 1e-6)).astype(np.float32)
        audio = audio * sp.get("gain", 1.0)
        dur = len(audio) / SR
        words = show.split()
        chunks.append({
            "key": key, "who": who, "text": show, "start": round(t, 3), "end": round(t + dur, 3),
            "words": [{"w": w, "t": s} for w, s in zip(words, word_times(words, t, dur))],
        })
        pieces += [audio, np.zeros(int(pause * SR), np.float32)]
        t += dur + pause
        print(f"{key:11s} {who:8s} {chunks[-1]['start']:7.2f} {dur:5.2f}s  {show}")
    pieces.append(np.zeros(int(cfg["tail"] * SR), np.float32))
    voice = np.concatenate(pieces)
    # a whole number of video frames, so the film loops with the picture and the sound in step
    if cfg.get("align_fps"):
        per = SR // cfg["align_fps"]
        voice = np.concatenate([voice, np.zeros(-len(voice) % per, np.float32)])
    voice *= 0.89 / max(np.abs(voice).max(), 1e-6)
    (base / "audio").mkdir(exist_ok=True)
    sf.write(base / "audio" / "narration.wav", voice, SR)
    # optional voice treatment (an ffmpeg filter chain, e.g. a slightly lower, fuller voice): it must not
    # change the length, so pitch only, never tempo
    if cfg.get("post"):
        import subprocess, tempfile
        with tempfile.TemporaryDirectory() as d:
            src = Path(d) / "raw.wav"
            sf.write(src, voice, SR)
            subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", cfg["post"],
                            "-ar", str(SR), "-ac", "1", str(base / "audio" / "narration.wav")], check=True)
        voice2, _ = sf.read(base / "audio" / "narration.wav", dtype="float32")
        voice2 = np.concatenate([voice2, np.zeros(max(0, len(voice) - len(voice2)), np.float32)])[:len(voice)]
        sf.write(base / "audio" / "narration.wav", voice2 * (0.89 / max(np.abs(voice2).max(), 1e-6)), SR)
    total = len(voice) / SR
    (base / "timeline.json").write_text(json.dumps({"duration": round(total, 3), "chunks": chunks}, indent=1))
    print(f"total {total:.2f}s")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], Path(sys.argv[3]).resolve() if len(sys.argv) > 3 else HERE)
