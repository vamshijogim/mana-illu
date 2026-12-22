"""Safety check for deals.json (the price list Mana Illu Deals and the VamFit shopping table read).
Usage: python3 -I check_deals.py OLD.json NEW.json TODAY(YYYY-MM-DD)   exit 0 = safe to publish. Reads only."""
import json, re, sys
from datetime import date
from urllib.parse import urlparse
STORES = {'costco', 'heb', 'patel', 'bazaar', 'mandi', 'kroger', 'tomthumb', 'aldi', 'bestbuy', 'amazon'}
SHOP = {'costco': 'costco.com', 'heb': 'heb.com', 'patel': 'patelbros.com', 'bazaar': ('indiabazaar.us', 'indiabazaardfw.com'), 'mandi': ('desimandi.com', 'desimandi.us'),
        'kroger': 'kroger.com', 'tomthumb': 'tomthumb.com', 'aldi': ('aldi.us', 'aldi.com'), 'bestbuy': 'bestbuy.com', 'amazon': 'amazon.com'}
def day(s):
    try: return date.fromisoformat(s) if re.fullmatch(r'\d{4}-\d\d-\d\d', s or '') else None
    except ValueError: return None
def on(host, doms):
    return any(host == d or host.endswith('.' + d) for d in ((doms,) if isinstance(doms, str) else doms))
def run(old, new, today):
    bad = []; T = day(today)
    def text(s, where, n):
        if not isinstance(s, str) or len(s) > n or re.search(r'[<>]|https?:|\d{7,}|@', s): bad.append(where + ': text not allowed')
    def when(x, where):
        b, e, c = day(x.get('b')), day(x.get('e')), day(x.get('c'))
        for k in 'bec':
            if k in x and not day(x[k]): bad.append(f'{where}: bad date {k}')
        if c and c > T: bad.append(where + ': read date is in the future')
        if e and (e - T).days > 60: bad.append(where + ': end date too far away')
        if b and (not e or b > e or (b - T).days > 14): bad.append(where + ': bad start date')
    def link(u, where, doms=None):
        p = urlparse(u if isinstance(u, str) else '')
        if p.scheme != 'https' or not p.hostname or '@' in p.netloc: bad.append(where + ': link must be https'); return
        if doms and not on(p.hostname, doms): bad.append(f'{where}: link goes to {p.hostname}, not the store')
    if set(new) != {'updated', 'deals', 'stores', 'groceries'}: bad.append('top-level keys changed')
    if new.get('updated') != today: bad.append('updated is not today')
    if new.get('stores') != old.get('stores'): bad.append('stores changed')
    D, G = new.get('deals') or [], new.get('groceries') or []
    if not 5 <= len(D) <= 80: bad.append(f'{len(D)} deals (5 to 80 expected)')
    seen = set()
    for x in D:
        w = 'deal ' + str(x.get('t'))[:40]
        if set(x) - {'cat', 't', 'st', 'p', 'was', 'off', 'u', 's', 'b', 'e', 'c', 'n', 'k'}: bad.append(w + ': unknown field')
        if x.get('cat') not in ('list', 'food', 'home', 'tech') or x.get('st') not in STORES: bad.append(w + ': category or store'); continue
        text(x.get('t'), w, 90); text(x.get('n', ''), w, 140); text(x.get('k', ''), w, 200); when(x, w)
        if not day(x.get('c')): bad.append(w + ': no read date')
        p, was, off = x.get('p', 0), x.get('was', 0), x.get('off', 0)
        if not all(isinstance(v, (int, float)) and not isinstance(v, bool) and 0 <= v <= 5000 for v in (p, was, off)) or not (p or off) or (was and was <= p): bad.append(w + ': price')
        link(x.get('u'), w, SHOP[x['st']]); link(x.get('s'), w)
        k = (x.get('t'), x['st'], x.get('b')); seen.add(k) if k not in seen else bad.append(w + ': twice')
    if [g.get('g') for g in G] != [g.get('g') for g in old['groceries']]: bad.append('grocery names or their order changed')
    was = {(g['g'], o['st'], o.get('u')): o['p'] for g in old['groceries'] for o in g['o'] if not o.get('e')}
    for g in G:
        if set(g) - {'g', 'x', 'o'} or not isinstance(g.get('o'), list) or len(g['o']) > 10: bad.append(str(g.get('g')) + ': shape'); continue
        for o in g['o']:
            w = f"{g['g']} at {o.get('st')}"
            if set(o) - {'st', 'p', 'u', 'b', 'e', 'c', 'n'} or o.get('st') not in new['stores']: bad.append(w + ': field or store'); continue
            text(o.get('u'), w, 40); text(o.get('n', ''), w, 60); when(o, w)
            p = o.get('p')
            if not isinstance(p, (int, float)) or isinstance(p, bool) or not 0.1 <= p <= 120: bad.append(w + ': price'); continue
            if not o.get('u'): bad.append(w + ': no size')
            if not day(o.get('c')): bad.append(w + ': no read date')
            q = was.get((g['g'], o['st'], o.get('u')))
            if q and not o.get('e') and not 0.5 <= p / q <= 2: bad.append(f'{w}: usual price jumped {q} to {p}; read it again')
    return bad
if __name__ == '__main__':
    try: B = run(json.load(open(sys.argv[1], encoding='utf-8')), json.load(open(sys.argv[2], encoding='utf-8')), sys.argv[3])
    except Exception as x: B = [f'cannot read: {x!r}']
    print('DEALS OK' if not B else 'DEALS FAIL\n- ' + '\n- '.join(B)); sys.exit(1 if B else 0)
