"""Record the Immigration page lines in a natural voice (Kokoro, open licence, no key, no cost).
1. Save MANA_IMMIG.lines() as lines.json
2. python tools/immig_voice.py <kokoro.onnx> <voices.bin> lines.json
Writes immig/voice/<key>.mp3 and immig/voice/index.json. Only new or changed lines are recorded."""
import json, os, re, subprocess, sys, tempfile
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'immig', 'voice')
def key(t):  # same as vkey() in addons/immig.js
    a, b = 0x811c9dc5, 0x1000193; u = t.encode('utf-16-le')
    for i in range(0, len(u), 2):
        c = u[i] | u[i + 1] << 8; a = ((a ^ c) * 16777619) & 0xffffffff; b = ((b ^ c) * 2246822519) & 0xffffffff
    return f'{a:08x}{b:08x}'
def spoken(t):
    t = t.replace('\u2019', "'").replace('\u201c', '"').replace('\u201d', '"')
    for a, b in ((r'\bUSCIS\b', 'U.S.C.I.S.'), (r'\bH-1B\b', 'H one B'), (r'\bH-4\b', 'H four'), (r'\bL-1A\b', 'L one A'), (r'\bL-1\b', 'L one'), (r'\bL-2\b', 'L two'), (r'\bF-1\b', 'F one'), (r'\bI-140\b', 'I one forty'),
                 (r'\bCSPA\b', 'C.S.P.A.'), (r'\bEB-1C?\b', 'E B one'), (r'\bUS\b', 'U.S.'), (r'\bL-2 to\b', 'L two to')): t = re.sub(a, b, t)
    return re.sub(r'\s+', ' ', t).strip()
def main():
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    L = json.load(open(sys.argv[3])); k = Kokoro(sys.argv[1], sys.argv[2]); os.makedirs(OUT, exist_ok=True)
    def index():
        have = [key(t) for t in L if os.path.exists(os.path.join(OUT, key(t) + '.mp3'))]
        json.dump({'v': 1, 'k': have}, open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':')); return len(have)
    for i, t in enumerate(L):
        p = os.path.join(OUT, key(t) + '.mp3')
        if os.path.exists(p): continue
        a, sr = k.create(spoken(t), voice='af_heart', speed=0.96, lang='en-us'); a = np.concatenate([a, np.zeros(int(sr * .12), a.dtype)])
        with tempfile.NamedTemporaryFile(suffix='.wav') as w:
            sf.write(w.name, a, sr); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w.name, '-af', 'loudnorm=I=-17:TP=-1.5', '-ar', '24000', '-ac', '1', '-b:a', '40k', p + '.tmp.mp3'], check=True)
        os.replace(p + '.tmp.mp3', p)
        if i % 10 == 0: print(i, index(), flush=True)
    print('lines', len(L), 'ready', index())
if __name__ == '__main__': main()
