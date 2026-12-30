#!/usr/bin/env python3
"""Records the voices of the English course in Gunateja's app (gvoice/talk.json, zero.json) and lists those of the maths tutor (math.json, human voices only) once each, free, no key: .github/workflows/gvoice.yml, when the text changes and weekly for anything missing.
Her own lines are recorded twice: at a natural pace, and really spoken slowly (never a stretched recording, which sounds like a robot). The people she talks with each have their own voice.
File name = key(voice letter + ':' + sentence), the same as vkey() in learn-hub/speak/speak.js. The recordings live here because the Study Notes repo is at its size limit."""
import asyncio, glob, json, os, shutil, sys, urllib.error, urllib.request
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, 'voice')
V = {'en': ('en-US-AvaMultilingualNeural', '-6%'), 'slow': ('en-US-AvaMultilingualNeural', '-38%'), 'A': ('en-US-AndrewMultilingualNeural', '-4%'), 'E': ('en-US-EmmaMultilingualNeural', '-4%'), 'B': ('en-US-BrianMultilingualNeural', '-4%'), 'F': ('en-US-EmmaMultilingualNeural', '-12%'), 'te': ('te-IN-ShrutiNeural', '-6%')}
def key(t):
    a, b = 0x811c9dc5, 0x1000193; u = t.encode('utf-16-le')
    for i in range(0, len(u), 2):
        c = u[i] | u[i + 1] << 8; a = (a ^ c) * 16777619 & 0xffffffff; b = (b ^ c) * 2246822519 & 0xffffffff
    return f'{a:08x}{b:08x}'
LATER = set() # the long talks: only human voices, never recorded twice
def wanted():
    J = json.load(open(os.path.join(H, 'talk.json'), encoding='utf-8')); W = {}
    def add(t, *vs):
        for v in vs: W[key(v + ':' + t)] = (v, t)
    for s in J['scenes']:
        for x in s['turns'] + s['sur']: add(x['a'], s['v']); add(x['me'], 'en', 'slow'); add(x['mt'], 'te')
        for x in s['words']: add(x['en'].replace('…', ''), 'en', 'slow')
        for x in s['slips']: add(x['yes'], 'en')
    for b in J['book']: add(b['en'], 'en', 'slow')
    for g in J['guide']:
        add(g['rt'], 'te')
        for x in g['ex']: add(x['en'], 'en', 'slow')
    Z = json.load(open(os.path.join(H, 'zero.json'), encoding='utf-8')) # the voice only course from zero
    for t in Z['S'].values(): add(t, 'te')
    for l in Z['L']:
        add(l['say'], 'te')
        for x in l['i'] + l['b']:
            add(x['en'], 'en', 'slow'); add(x['te'], 'te')
            if x.get('tip'): add(x['tip'], 'te')
        for x in l['d']: add(x['a'], 'A'); add(x['me'], 'en', 'slow'); add(x['mt'], 'te'); add(x['at'], 'te')
    for t in [t for L in Z.get('R', {}).values() for t in L]: add(t, 'F') # the friend in the long talks
    for t in Z.get('C', {}).values(): add(t, 'te')
    for s in talks()['L']:
        for x in s['q']:
            for v, t in (('F', x['a']), ('te', x['at']), ('in', x['me']), ('te', x['mt'])):
                if key(v + ':' + t) not in W: LATER.add(key(v + ':' + t))
                add(t, v)
    for v, t in list(W.values()): # the lines she copies, in Indian English too: the app plays these first
        if v in ('en', 'slow'): add(t, 'in' if v == 'en' else 'is')
    for t in json.load(open(os.path.join(H, 'math.json'), encoding='utf-8'))['N'] + classes(): LATER.add(key('N:' + t)); add(t, 'N') # the maths tutor and class questions of the teen apps: only human voices
    return W
def classes():
    """class questions and reasons: written ones, and those tools/cases.py adds"""
    d, o = os.environ.get('TEEN'), []
    get = lambda f: open(os.path.join(d, f), encoding='utf-8').read() if d else urllib.request.urlopen('https://raw.githubusercontent.com/' + os.environ.get('GITHUB_REPOSITORY_OWNER', 'vamshijogim') + '/learn-hub/main/' + (f[3:] if f[:3] == '../' else 'teen/' + f), timeout=40).read().decode('utf-8')
    for l in get('bank.txt').split('\n'):
        if l.strip() and l[0] not in '#@': q = l.split('|'); o += [q[0].strip(), q[3].strip()]
    o += [t for x in json.loads(get('more.json'))['L'] for t in (x['q'], x['w'])]
    for i in 'geo alg1 eng1 bio hug hea com eng4 gov econ stat apes art phy'.split(): # 12/28 the School tab: the three steps and the example of every topic (Spanish waits for a voice that speaks both)
        o += [l[1:].strip() for l in get('../school/' + i + '.txt').split('\n') if l[:1] in ('-', '!')]
    o += [l.strip() for l in get('../school/voice.txt').split('\n') if l.strip()] # 12/29 maths openings, practice questions and reasons, drawn lessons, the feel page (tools/voice_lines.py)
    return o
def talks():
    """the subjects of the long talks, written daily in the Study Notes repo; no answer stops the run, so that nothing is thrown away"""
    f = os.environ.get('TALKS')
    if f: return json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {'L': []}
    try: return json.loads(urllib.request.urlopen('https://raw.githubusercontent.com/' + os.environ.get('GITHUB_REPOSITORY_OWNER', 'vamshijogim') + '/learn-hub/main/gunateja/talks.json', timeout=40).read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        if e.code == 404: return {'L': []}
        raise
async def one(k, v, t, sem):
    import edge_tts
    f = os.path.join(OUT, k + '.mp3')
    async with sem:
        for n in range(6):
            try:
                await edge_tts.Communicate(t, V[v][0], rate=V[v][1]).save(f + '.part')
                if os.path.getsize(f + '.part') > 2500: os.replace(f + '.part', f); return True
            except Exception as e: print('again', v, type(e).__name__, str(e)[:80])
            await asyncio.sleep(2 + n * 3)
    print('NOT RECORDED', v, t); return False
async def main():
    os.makedirs(OUT, exist_ok=True); W = wanted(); sem = asyncio.Semaphore(5); todo = [k for k in W if W[k][0] in V and k not in LATER and not os.path.exists(os.path.join(OUT, k + '.mp3'))]; print(len(W), 'wanted,', len(todo), 'to record')
    await asyncio.gather(*[one(k, *W[k], sem) for k in todo])
    for f in glob.glob(os.path.join(OUT, '*.part')): os.remove(f)
    have = sorted(k for k in W if os.path.exists(os.path.join(OUT, k + '.mp3')))
    if len(have) > len([1 for k, (v, _) in W.items() if v in V and k not in LATER]) * .9:
        for f in glob.glob(os.path.join(OUT, '*.mp3')):
            if os.path.basename(f)[:-4] not in W: os.remove(f)
    human = 0 # 12/27: Google's live voices, recorded by learn-hub/tools/gvoice_live.py on its branch 'gvoice', replace the plain ones
    if len(sys.argv) > 1 and os.path.isdir(sys.argv[1]):
        for k in W:
            f = os.path.join(sys.argv[1], k + '.mp3')
            if os.path.exists(f) and os.path.getsize(f) > 1500: shutil.copyfile(f, os.path.join(OUT, k + '.mp3')); human += 1
        have = sorted(k for k in W if os.path.exists(os.path.join(OUT, k + '.mp3')))
    print('human voices:', human)
    json.dump({'k': have, 'human': human}, open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':')); print(len(have), 'of', len(W), 'recorded')
if __name__ == '__main__':
    if sys.argv[1:] == ['--count']: print(len(wanted()))
    else: asyncio.run(main())
