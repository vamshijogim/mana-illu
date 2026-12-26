"""Opens every link the Deals page shows and writes links.json, so the page can hide the ones that do not work. Runs daily on GitHub: no AI, no key, no cost.
dead = the site or page is gone (tried twice). ended = the deal's own page says it is over. unsure = the site refuses robots, so nothing is claimed about it."""
import collections, concurrent.futures as cf, datetime as dt, html, json, os, re, subprocess, threading, time
from urllib.parse import urlparse
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = os.path.join(R, 'links.json')
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36'
SOFT = re.compile(r"page not found|404 not found|page can.?t be found|no longer available|domain (is )?for sale|account suspended|site not found", re.I)
T0 = time.time(); BUDGET = 330
BIG = re.compile(r"(^|\.)(amazon|bestbuy|walmart|target|costco|kohls|macys|nike|ebay|kroger|tomthumb|homedepot|lowes|google|youtube|facebook|tiktok|cinemark|premiumoutlets|yelp|aldi|heb|craigslist)\.(com|us|org)$")   # these are up; when they drop a robot's call, that is not a dead link
LOCK = collections.defaultdict(lambda: threading.Semaphore(4))   # at most 4 pages at a time from one site
def urls(o):
    if isinstance(o, str):
        if o.startswith('https://'): yield o
    elif isinstance(o, (dict, list)):
        for v in (o.values() if isinstance(o, dict) else o): yield from urls(v)
def get(u):
    with LOCK[urlparse(u).netloc]:
        r = subprocess.run(['curl', '-sSL', '--compressed', '--proto', '=https,http', '--proto-redir', '=https,http', '--max-redirs', '8', '--max-filesize', '6000000', '-m', '15', '-A', UA, '-H', 'Accept: text/html,application/xhtml+xml,*/*', '-H', 'Accept-Language: en-US,en;q=0.9', '-w', '\n@@%{http_code} %{url_effective}', '--', u], capture_output=True)
    b, _, m = r.stdout.decode('utf-8', 'replace').rpartition('\n@@'); return r.returncode, int((m.split(' ')[0] or '0')[:3]), b
def look(u, hop=0):
    rc, code, b = get(u)
    if rc and not code:
        return 'dead' if rc in (6, 7, 35, 52, 56, 60) and not BIG.search(urlparse(u).hostname or '') else 'unsure'   # no such site, refused, closed, bad certificate; a slow answer proves nothing
    if code in (404, 410): return 'dead'
    if code != 200: return 'unsure'
    j = re.search(r"location\.replace\('(https://[^']+)'\)", b) if len(b) < 3000 else None
    if j and hop < 2: return look(j[1], hop + 1)   # a deal link that passes on to the shop: the shop's page is what counts
    if 'slickdeals.net/f/' in u and re.search(r'isExpiredDeal":"Yes"', b): return 'ended'
    t = re.search(r'<title[^>]*>(.*?)</title>', b, re.S | re.I)
    return 'dead' if t and SOFT.search(t[1]) else 'ok'
def shop(k):
    """Rating, hours and the price of each day of a returns shop, from its public page on binfever.com."""
    rc, code, b = get('https://www.binfever.com/store/' + k)
    if code != 200: return None
    r = re.search(r'"ratingValue": ?"?([\d.]+)', b); n = re.search(r'"reviewCount": ?"?(\d+)', b); t = re.search(r'<title[^>]*>([^<]*)', b)
    o = {'shut': bool(t and 'Permanently Closed' in t[1])}
    if r and n and 1 <= float(r[1]) <= 5: o.update(r=round(float(r[1]), 1), k=int(n[1]))
    x = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style)\b.*?</\1>', ' ', b, flags=re.S)))); W = []
    for d in ('Sunday Sun', 'Monday Mon', 'Tuesday Tue', 'Wednesday Wed', 'Thursday Thu', 'Friday Fri', 'Saturday Sat'):
        m = re.search(d + r'(?: Today| Restock)* (?:(\d+):(\d\d) ([AP]M) \S (\d+):(\d\d) ([AP]M) \$([\d.]+)|(Closed))', x)
        if not m: return o
        h = lambda i: m[i] + ('' if m[i + 1] == '00' else ':' + m[i + 1]) + ' ' + m[i + 2]
        W.append(0 if m[8] else [h(1), h(4), float(m[7])])
    o['w'] = W; return o
def one(u):
    if time.time() - T0 > BUDGET: return u, 'skipped'
    s = look(u)
    if s == 'dead': time.sleep(4); s = look(u)
    return u, s
def main():
    S = {}
    page = open(os.path.join(R, 'addons', 'deals-links.js'), encoding='utf-8').read()
    for u in re.findall(r"'(https://[^'\\ ]+)'", page):
        if not u.endswith(('=', '/dp/', '/product/', '+')) and 'vamshijogim.github.io' not in u: S[u] = 1
    for f in ('live.json', 'deals.json'):
        for u in urls(json.load(open(os.path.join(R, f), encoding='utf-8'))): S[u] = 1
    # Sale dates: every store has its sale page and its front page in shops.json
    SH = json.load(open(os.path.join(R, 'shops.json'), encoding='utf-8'))
    for a, b in SH.values(): S[a] = S[b] = 1
    # Immigration: every lawyer's site, booking page and rating page
    LAW = sorted(set(re.findall(r"https://[^'\"\\ ]+", open(os.path.join(R, 'addons', 'immig-data.js'), encoding='utf-8').read())))
    for u in LAW: S[u] = 1
    # the search list is long: a quarter of it each day, after the links people see first
    I = sorted({x['u'] for x in json.load(open(os.path.join(R, 'items.json'), encoding='utf-8'))['L']} - set(S)); day = dt.date.today().toordinal() % 4; shown = len(S)
    for u in I[day::4]: S[u] = 1
    with cf.ThreadPoolExecutor(24) as ex: got = dict(ex.map(one, S))
    n = collections.Counter(got.values()); print('links:', dict(n))
    for u, s in got.items():
        if s in ('dead', 'ended'): print(' ', s, u[:150])
    print('  unsure:', dict(collections.Counter(urlparse(u).netloc for u, s in got.items() if s == 'unsure')))
    if n['ok'] < 100 or sum(got[u] == 'dead' for u in list(S)[:shown]) > shown / 4: print('links: too many failures to be believed, old list kept'); return
    try: old = json.load(open(OUT, encoding='utf-8'))
    except Exception: old = {}
    for k in ('dead', 'ended'):   # what was found on the other days stays off the page while the item is still in the list
        for u in old.get(k, []):
            if u in I and u not in got: got[u] = k
    # which page each store opens: the sale page only when it was really seen to open, else the store's front page; 'no' = neither
    # a store that refuses robots: its sale page counts when a web search listed that very page (sale_seen.json), for two years
    try: SEEN = {u for u, d in json.load(open(os.path.join(R, 'sale_seen.json'), encoding='utf-8'))['seen'].items() if (dt.date.today() - dt.date.fromisoformat(d)).days < 730}
    except Exception: SEEN = set()
    said = {k: ('sale' if a != b and (got.get(a) == 'ok' or got.get(a) == 'unsure' and a in SEEN) else 'no' if got.get(b) == 'dead' else 'front') for k, (a, b) in SH.items()}
    sites = {k: [got.get(a), got.get(b)] for k, (a, b) in SH.items()}
    # a sale with no store in shops.json would show without a link: say so loudly
    cal = {x['n'] for x in json.load(open(os.path.join(R, 'live.json'), encoding='utf-8'))['cal']['L']}
    nolink = sorted(cal - set(SH))
    if nolink: print('NO LINK FOR:', ', '.join(nolink))
    shops = {}
    for k in re.findall(r"bf: '([a-z0-9-]+)'", page):
        try: shops[k] = shop(k)
        except Exception as e: print('  shop not read:', k, type(e).__name__)
    shops = {**old.get('shops', {}), **{k: v for k, v in shops.items() if v}}
    json.dump({'at': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), 'n': n['ok'], 'dead': sorted(u for u, s in got.items() if s == 'dead'), 'ended': sorted(u for u, s in got.items() if s == 'ended'), 'unsure': sorted({urlparse(u).netloc for u, s in got.items() if s == 'unsure'}), 'shops': shops, 'sale': said, 'sites': sites, 'nolink': nolink, 'law': {u: got.get(u) for u in LAW}}, open(OUT, 'w', encoding='utf-8'), indent=0)
if __name__ == '__main__': main()
