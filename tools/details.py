"""What each sale really holds, for the Deals page -> detail.json. Runs on GitHub every day: no AI, no key, no cost.
local: photos and the seller's own words for every estate, moving and garage sale (never the street address or a phone number).
sale: single items with a price for every store in Sale dates that has a sale on now. A price is kept only when the post names it."""
import concurrent.futures as cf, datetime as dt, html, json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import update_live_v2 as U
import sd_pool; sd_pool.fix(U)   # Slickdeals' closed search feed is never opened
R = U.HERE; OUT = os.path.join(R, 'detail.json')
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36'
def page(u):
    r = subprocess.run(['curl', '-sSL', '--compressed', '-m', '20', '-A', UA, u], capture_output=True); return r.stdout.decode('utf-8', 'replace')
def clean(s):
    s = U.txt(html.unescape(s or '')); keep = []
    for x in re.split(r'(?<=[.!?])\s+|\s*[•\n]\s*', s):
        if re.search(r'\d{3}\W{0,2}\d{3}\W?\d{4}|\d{2,6} [\w. ]{2,30}\b(st|street|dr|drive|rd|road|ln|lane|ave|avenue|ct|court|way|trl|trail|blvd|pkwy|cir|pl)\b|@\w|https?:|www\.|reference code|this listing|sign ?up|sign-in|not responsible|parking|venmo|zelle|cash app|surveillance|armed|police|valuables|pre-? ?sales?\b|visa\b|mastercard|carry-?out|security|alarm|please read|liab|cash only|credit card|sales tax|street numbers?|line up|final|first come|sign-up|place holder|front door|as always|numbers will|reserve the right', x, re.I): continue
        x = x.strip(' /*-–|'); 
        if len(x) > 2: keep.append(x)
    s = ' '.join(keep); return s if len(s) < 420 else s[:420].rsplit(' ', 1)[0] + '…'
def local(x):
    s, u = page(x['u']), x['u']; o = {'d': '', 'p': []}
    if 'estatesales.net' in u:
        for raw in re.findall(r'<script[^>]*ld\+json[^>]*>(.*?)</script>', s, re.S):
            try: j = json.loads(raw)
            except Exception: continue
            if j.get('@type') == 'SaleEvent':
                o['d'] = clean(j.get('description')); o['p'] = j.get('image') or []; o['_a'] = (j.get('location', {}).get('address') or {}).get('streetAddress', ''); o['by'] = (j.get('organizer') or {}).get('name', '')[:60]
        m = re.search(r'id="sale-description"[^>]*>(.*?)</(?:section|app-)', s, re.S) or re.search(r'class="[^"]*sale-description[^"]*"[^>]*>(.*?)</div>', s, re.S)
        if m and len(clean(m[1])) > len(o['d']): o['d'] = clean(m[1])
        o['n'] = len(set(re.findall(r'picturescdn\.estatesales\.net/\d+/1-1/[\w-]+\.jpg', s)))
        o['p'] = o['p'] or sorted(set(re.findall(r'https://picturescdn\.estatesales\.net/\d+/1-1/[\w-]+\.jpg', s)))
    else:
        t = re.search(r'<meta property="og:title" content="([^"]*)"', s); b = U.txt(re.sub(r'<(script|style)\b.*?</\1>', ' ', s, flags=re.S)); m = re.search(r'Description: (.*?)(?:Sale Source:|Comments Sign in)', b)
        o['t'] = html.unescape(t[1])[:90] if t else ''; o['d'] = clean(m[1]) if m else ''; a = re.search(r'Address: (.{5,80}?), \w', b); o['_a'] = a[1] if a else ''
        o['p'] = list(dict.fromkeys(re.findall(r'https://[^"\\ ]+?-t\.webp', s))); n = re.search(r'\((\d+) photos\)', b); o['n'] = int(n[1]) if n else len(o['p'])
        if re.search(r'\d{2,6} \w+|\d{3}\W?\d{4}', o['t']): o['t'] = ''
    o['p'] = [p for p in o['p'] if p.startswith('https://')][:6]; return u, o
ALIAS = {'Sams-Club': "Sam's Club", 'Dell-Technologies': 'Dell', 'Bath-Body-Works': 'Bath & Body Works', 'Harbor-Freight-Tools': 'Harbor Freight'}
flat = lambda s: re.sub(r'\W', '', s.lower().replace('&', ''))
def sale(n, path):
    L = []
    if path:
        try:
            L += U.dn_items(path, 5, n)
            for b in re.split(r'<div id="auto-id-\d+" class="content-media', U.get('https://www.dealnews.com/%s/' % path, 1))[1:]:
                i = re.search(r'data-id="(\d+)" data-type="OFFER"', b); g = re.search(r'(https://[^"\' ]+?\.(?:jpg|jpeg|png|webp)[^"\' ,]*)', b)
                if i and g: IMG['https://www.dealnews.com/lw/click.html?20,2,' + i[1]] = html.unescape(g[1])
        except Exception as e: print('dealnews', n, repr(e)[:80])
    q = re.sub(r'[^a-z0-9]+', '+', n.lower().replace("'", '').replace('&', '')).strip('+'); U.SHOPQ[n] = (q, None, re.sub(r"'", "'?", re.escape(n).replace(r"\ ", r'\W*').replace(r'\&', '(and|&)')))
    try:
        L += U.sd_items(n)
        for it in re.findall(r'<item>(.*?)</item>', U.get('https://slickdeals.net/newsearch.php?q=%s&rss=1' % q, 1), re.S):
            u = re.search(r'<link>(.*?)</link>', it); g = re.search(r'<img[^>]+src=["\'](https://[^"\']+)', html.unescape(it))
            if u and g: IMG[html.unescape(u[1]).replace('<![CDATA[', '').replace(']]>', '').strip().split('?')[0]] = html.unescape(g[1])
    except Exception as e: print('slickdeals', n, repr(e)[:80])
    return n, L
IMG = {}
def main():
    D = json.load(open(os.path.join(R, 'live.json'), encoding='utf-8')); old = {}
    try: old = json.load(open(OUT, encoding='utf-8'))
    except Exception: pass
    loc = {}
    with cf.ThreadPoolExecutor(4) as ex:
        for f in [ex.submit(local, x) for x in D.get('local', {}).get('L', [])]:
            try: u, o = f.result(); loc[u] = o
            except Exception as e: print('local', repr(e)[:80])
    seen, same = {}, []   # one sale listed on two sites is shown once
    for u in sorted(loc, key=lambda u: 'garagesalefinder' in u):
        a = re.match(r'\d+ \w+', loc[u].pop('_a', '') or ''); k = a and a[0].lower()
        if k and k in seen: same.append(u)
        elif k: seen[k] = u
    now = U.D; soon = (U.TODAY + dt.timedelta(days=2)).isoformat()
    names = list(dict.fromkeys(x['n'] for x in D['cal']['L'] if x['b'] <= soon and (x.get('e') or '9') >= now)); paths = {}
    names += [n for n in dict.fromkeys(x.get('st') for x in D.get('hot', {}).get('L', []) if not x.get('p')) if n and n not in names and n != 'Amazon']   # a store-wide sale in the other tabs shows its items too
    try:
        for p in set(re.findall(r'/(s\d+/[^/"]+)/', U.get('https://www.dealnews.com/online-stores/', 1))): paths[flat(ALIAS.get(p.split('/')[1], p.split('/')[1].replace('-', ' ')))] = p
    except Exception as e: print('store list', repr(e)[:80])
    items = {}
    with cf.ThreadPoolExecutor(3) as ex:
        for n, L in ex.map(lambda n: sale(n, paths.get(flat(n))), names):
            out, k0 = [], set()
            for x in sorted(L, key=lambda x: x['v'] != 'DealNews'):
                k = re.sub(r'\W', '', x['t'].lower())[:28]
                if k in k0 or len(out) >= 12 or re.search(r'% ?off|\$\d+ off|gift card|cashback', x['t'], re.I): continue
                k0.add(k); y = {a: x[a] for a in ('t', 'p', 'was', 'u', 'd', 'v', 'code', 'e') if a in x}
                if IMG.get(x['u']): y['i'] = IMG[x['u']]
                out.append(y)
            if out: items[n] = out
    if len(items) < 5 and old.get('sale'): items = old['sale']; print('few items read, old kept')
    if not loc and old.get('local'): loc = old['local']; same = old.get('same', [])
    json.dump({'at': U.D, 'local': loc, 'same': same, 'sale': items, 'asked': names}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('details: local', len(loc), 'with photos', sum(bool(o['p']) for o in loc.values()), '| stores', len(items), 'of', len(names), '| items', sum(map(len, items.values())), 'with photo', sum('i' in x for L in items.values() for x in L))
if __name__ == '__main__': main()
