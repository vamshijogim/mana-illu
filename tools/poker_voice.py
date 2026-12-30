"""Record the Poker Coach lines in a natural voice (Kokoro, open licence, no key, no cost).
1. Open poker/index.html and save PokerCoach.guide.lines(PokerCoach.PK).concat(PokerCoach.casino.lines(), PokerCoach.slots.lines()) as lines.json
2. python tools/poker_voice.py <kokoro.onnx> <voices.bin> lines.json
Writes poker/voice/<key>.mp3 and poker/voice/index.json. Only new or changed lines are recorded."""
import json, os, re, subprocess, sys, tempfile
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'poker', 'voice')
N = {'A': 'ace', 'K': 'king', 'Q': 'queen', 'J': 'jack', 'T': 'ten', '9': 'nine', '8': 'eight', '7': 'seven', '6': 'six', '5': 'five', '4': 'four', '3': 'three', '2': 'two'}
def key(t):  # same as vkey() in table.js
    a, b = 0x811c9dc5, 0x1000193; u = t.encode('utf-16-le')
    for i in range(0, len(u), 2):
        c = u[i] | u[i + 1] << 8; a = ((a ^ c) * 16777619) & 0xffffffff; b = ((b ^ c) * 2246822519) & 0xffffffff
    return f'{a:08x}{b:08x}'
def spoken(t):
    t = t.replace('‑', '-').replace('’', "'").replace('“', '"').replace('”', '"')
    t = re.sub(r'\$(\d+)/\$(\d+)', r'\1 \2 dollar', t)
    t = re.sub(r'\s*\((BTN|SB|BB|UTG|CO|HJ)\)', '', t)
    t = re.sub(r'\b(?:BTN|SB|BB|UTG|CO|HJ)\b', lambda m: {'BTN': 'button', 'SB': 'small blind', 'BB': 'big blind', 'UTG': 'under the gun', 'CO': 'cutoff', 'HJ': 'hijack'}[m[0]], t)
    t = re.sub(r'\b[AKQJT2-9](?:-[AKQJT2-9])+\b', lambda m: m[0] if not re.search('[AKQJT]', m[0]) else ' '.join(N[c] for c in m[0].split('-')), t)
    t = re.sub(r'\b([AKQJT])([AKQJT2-9])([so])\b', lambda m: N[m[1]] + ' ' + N[m[2]] + (' suited' if m[3] == 's' else ' offsuit'), t)
    t = re.sub(r'\bA(?= and \d)', 'ace', t); t = re.sub(r'\b(\d)-(\d)-(\d)(-\d)?(-\d)?\b', lambda m: m[0].replace('-', ', '), t)
    t = re.sub(r'\b3-bet', 'three bet', t); t = re.sub(r'\b4-bet', 'four bet', t); t = re.sub(r'(\d)\+', r'\1 or more', t)
    for a, b in (('×', ' times '), ('÷', ' divided by '), ('%', ' percent'), (' = ', ' is '), ('&', ' and ')): t = t.replace(a, b)
    t = re.sub(r'\s*\(', ', ', t); t = re.sub(r'\)(?=[.,;:?!])', '', t).replace(')', ',')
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
