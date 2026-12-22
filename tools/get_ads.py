"""Download this week's (and next week's preview) grocery ads near Plano for deals.json. Usage: python3 -I get_ads.py OUTDIR DEALS.json TODAY [--force]
Prints DUE no and stops when there is nothing to do. Else saves ad pages as pictures and lists each with its store and dates. Reads public pages only."""
import json, os, re, subprocess, sys
from datetime import date, timedelta
out, deals, today = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8')), date.fromisoformat(sys.argv[3])
CH = {'heb': ('heb', 'heb-'), 'tomthumb': ('tom-thumb', 'tom-thumb'), 'kroger': ('kroger', 'kroger-dallas'), 'aldi': ('aldi', 'aldi'), 'bazaar': ('india-bazaar', 'india-bazaar')}
have = {}
for x in deals['deals'] + [o for g in deals['groceries'] for o in g['o']]:
    if x.get('e') and x['st'] in CH: have[x['st']] = max(have.get(x['st'], ''), x['e'])
gone = [s for s in ('heb', 'tomthumb', 'kroger') if have.get(s, '') < today.isoformat()]
if today.weekday() != 2 and not gone and '--force' not in sys.argv: print('DUE no'); sys.exit(0)
print('DUE yes', 'Wednesday' if today.weekday() == 2 else 'no current sale prices for: ' + ', '.join(gone)); os.makedirs(out, exist_ok=True)
def get(u, f): return subprocess.run(['curl', '-sS', '-f', '-m', '25', '-o', f, u], capture_output=True).returncode == 0
for st, (slug, folder) in CH.items():
    f = os.path.join(out, st + '.html')
    if not get('https://www.weeklyad.io/' + slug, f): print(st, 'FAILED page not reachable'); continue
    h = open(f, encoding='utf-8', errors='ignore').read().replace('\\"', '"'); seen, n = set(), 0
    for m in re.finditer(r'"valid_to":"(\d{4}-\d\d-\d\d)[^{}]*?"page_count":(\d+)[^{}]*?"valid_from":"(\d{4}-\d\d-\d\d)[^{}]*?"storage_image_url":"(https://cdn\.weeklyad\.io/([a-z0-9-]+)/[A-Za-z0-9-]+/pages/)page-1\.webp"', h):
        e, pages, b, base, name = m.groups()
        if base in seen or not name.startswith(folder) or e < today.isoformat() or b > (today + timedelta(9)).isoformat(): continue
        seen.add(base); n += 1; got = []
        for i in range(1, min(int(pages), 16) + 1):
            p = os.path.join(out, f'{st}_{b}_{n}_{i:02d}.webp')
            if get(f'{base}page-{i}.webp', p) and open(p, 'rb').read(12)[8:] == b'WEBP': got.append(p)
        print(f'{st} | {name} | listed {b} to {e} | {len(got)} of {pages} pages:'); [print('  ', p) for p in got]
    if not n: print(st, 'no current ad found')
