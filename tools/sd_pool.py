"""Slickdeals closes its search feed to readers (robots.txt). Older tools ask for that feed by name; this answers them from items.json, which tools/item_deals.py fills from the open pages. No request leaves for the closed address.
Use:  python3 tools/sd_pool.py update_live_v2     runs that tool with the answer in place (its file stays as it is)."""
import datetime as dt, html, json, os, re, runpy, sys, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__)); NAMES = {'costco.com': 'Costco', 'walmart.com': 'Walmart', 'target.com': 'Target', 'ebay.com': 'eBay'}
def pool():
    L = []
    for f in ('hot.json', 'items.json'):
        try: L += json.load(open(os.path.join(HERE, '..', f), encoding='utf-8'))['L']
        except Exception: pass
    return [x for x in L if 'slickdeals.net/f/' in x['u'] and x.get('p')]
def rss(u):
    W = urllib.parse.parse_qs(urllib.parse.urlsplit(u).query).get('q', [''])[0].lower().split(); out, seen = [], set(); flat = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
    for x in pool():
        h = flat(x['t'] + x['s'])
        if x['u'] in seen or not W or not all(flat(w) in h for w in W): continue
        seen.add(x['u']); d = dt.datetime.fromisoformat(x['d'] + 'T18:00:00+00:00').strftime('%a, %d %b %Y %H:%M:%S +0000'); s = x['s'] if '.' in x['s'] else flat(x['s']) + '.com'
        out.append('<item><title>%s $%s</title><link>%s</link><pubDate>%s</pubDate><description>%s</description><content:encoded><![CDATA[<a data-product-exitWebsite="%s"></a><img src="%s">]]></content:encoded></item>' % (html.escape(x['t']), ('%.2f' % x['p']).replace('.00', ''), x['u'], d, '$%d OFF' % (x['w'] - x['p']) if x.get('w', 0) - x['p'] >= 1 else '', s, x.get('i', '')))
    return '<rss>' + ''.join(out[:60]) + '</rss>'
def fix(mod):   # mod.get(url) answers closed addresses from the pool
    real = mod.get
    mod.get = lambda u, *a, **k: rss(u) if 'slickdeals.net/newsearch.php' in u else real(u, *a, **k); return mod
if __name__ == '__main__':
    sys.path.insert(0, HERE); m = fix(__import__(sys.argv[1])); sys.exit(m.main())
