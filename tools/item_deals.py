"""Every deal worth seeing, for the Deals page. Runs on GitHub every 4 hours: no AI, no key, no cost.
Reads only pages the sites leave open to readers (robots.txt): the front page and category pages of Slickdeals, and DealNews' own feeds. Never Slickdeals' search feed: their rules close it.
Writes items.json (everything with a price, 14 days, for the search box) and hot.json (what most shoppers like right now, with photos, for "Hot now")."""
import datetime as dt, html, json, os, re, sys, time, urllib.request
from zoneinfo import ZoneInfo
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = os.path.join(HERE, 'items.json'); HOT = os.path.join(HERE, 'hot.json')
SD = ['apparel', 'apple', 'auto', 'bags', 'beauty', 'books-magazines', 'children', 'desktop', 'education', 'flowers-gifts', 'golf', 'grocery', 'home', 'luggage-bags', 'movie', 'office', 'oled', 'other', 'phone', 'restaurant', 'shoes', 'tools', 'tech', 'watches', 'pets', 'pc-game']
DN = ['c142/Electronics', 'c39/Computers', 'c196/Home-Garden', 'c202/Clothing-Accessories', 'c211/Sports-Fitness', 'c756/Health-Beauty', 'c182/Office-School-Supplies', 'c186/Gaming-Toys', 'c238/Automotive', 'c206/Travel-Entertainment', 'c40/Store-Events', 'c636/Special-Occasion', 'c178/Movies-Music-Books']
Q = """ketoconazole shampoo|minoxidil|psyllium husk|tea tree shampoo|adapalene gel|benzoyl peroxide wash|urea foot cream|moisturizing cream|saline nasal rinse|allergy medicine|artificial tears|vitamin b12|vitamin d3|tongue scraper|kitchen scale|wedge pillow|sleep mask|honey|heating pad|back massager|massage gun|foam roller|ice pack|knee brace|back brace|posture corrector|blood pressure monitor|thermometer|humidifier|air purifier|vitamins|protein powder|electrolytes|sunscreen|lotion|shampoo|electric toothbrush|water flosser|razor|hair dryer|hair clipper|blue light glasses|yoga mat|dumbbells|kettlebell|resistance bands|pull up bar|exercise bike|treadmill|running shoes|walking shoes|slippers|boots|socks|jacket|hoodie|jeans|backpack|luggage|wallet|watch|garmin|apple watch|airpods|headphones|earbuds|bluetooth speaker|laptop|tablet|ipad|monitor|keyboard|mouse|printer|router|ssd|usb c charger|power bank|phone case|phone stand|tv|soundbar|security camera|doorbell|smart plug|light bulbs|lamp|desk|office chair|bookshelf|mattress|pillow|bed sheets|comforter|blanket|heated blanket|towels|curtains|rug|vacuum|robot vacuum|steam mop|cordless drill|tool set|flashlight|batteries|extension cord|space heater|fan|air fryer|instant pot|rice cooker|blender|coffee maker|toaster|microwave|cookware|knife set kitchen|food storage containers|water bottle|tumbler|lunch box|trash bags|paper towels|toilet paper|laundry detergent|dish soap|car seat cover|dash cam|tire inflator|motor oil|car vacuum|jump starter|calculator|notebook|backpack school|desk lamp|umbrella|grill|garden hose|storage bins|ladder|neck pillow|lumbar support|seat cushion|compression socks|insoles|pain relief|scale|pill organizer|first aid kit|shaver|toothpaste|deodorant|perfume|makeup|moisturizer|hair straightener|curling iron|sweater|coat|pants|shorts|t-shirt|dress|sandals|sneakers|sunglasses|gloves|beanie|belt|purse|leggings|sports bra|swim|jump rope|weight bench|exercise ball|golf|tennis racket|basketball|soccer ball|bicycle|helmet|tent|sleeping bag|camping chair|cooler|fishing|hiking|smart watch|fitness tracker|kids tablet|chromebook|gaming laptop|desktop computer|graphics card|external hard drive|flash drive|memory card|webcam|microphone|usb hub|hdmi cable|iphone|android phone|screen protector|wireless charger|charging cable|projector|streaming stick|camera|drone|tripod|smart lock|thermostat|smart bulb|garage opener|wifi mesh|sofa|dining table|coffee table|tv stand|dresser|nightstand|shoe rack|bed frame|mattress topper|weighted blanket|mirror|picture frame|candle|diffuser|christmas tree|christmas lights|wrapping paper|clock|iron|sewing machine|hangers|hamper|carpet cleaner|broom|mop|pressure washer|leaf blower|lawn mower|chainsaw|saw|sander|socket set|screwdriver|work light|tool box|paint sprayer|shelf|safe|smoke detector|generator|solar panel|electric kettle|espresso machine|juicer|food processor|stand mixer|slow cooker|griddle|waffle maker|bread maker|ice maker|mini fridge|freezer|vacuum sealer|dutch oven|frying pan|baking sheet|knife sharpener|cutting board|dinnerware|glasses set|silverware|thermos|coffee beans|tea|snacks|nuts|olive oil|rice|protein bars|tissues|hand soap|sponges|air freshener|cleaning wipes|diapers|car battery|wiper blades|tires|car wash|phone mount|floor mats|trunk organizer|roof rack|pens|binder|backpack kids|desk organizer|whiteboard|textbook|board game|puzzle|books|telescope|guitar|piano keyboard|dog food|cat litter|pet bed|plant|planter|fire pit|patio furniture|pool|bird feeder|pest control|water filter|shower head|faucet|toilet seat|bathroom scale|bath mat|shower curtain|makeup mirror|jewelry|necklace|suit|dress shirt|dress shoes|tie|pajamas|robe|underwear|bra|rain jacket|snow boots|work boots|duffel bag|packing cubes|travel pillow|laptop bag|passport holder|printer ink|toner|dishwasher pods|hot water bottle|neck massager|foot massager|massage chair|macbook|oled tv|ear plugs|lego""".split('|')
NOT = re.compile(r"rifle|(?<!massage )(?<!glue )(?<!heat )(?<!caulk )(?<!nail )\bguns?\b|ammo|holster|vape|\bbeer|\bwine|whiskey|lingerie|gift ?card|sweepstake|\bsex|\bcbd\b|expired|\bymmv\b|% off$|bullion|pocket knife|hunting|dead ?deal", re.I)
ALSO = {'laptop': r'\b(notebook|chromebook|macbook|thinkpad|ideapad|omnibook|vivobook|zenbook|inspiron|galaxy book|aspire|pavilion|legion|loq)\b(?!.*\b(case|sleeve|charger|bag))', 'gaming laptop': r'\b(legion|loq|rog|tuf|nitro|victus|omen)\b.*(rtx|ryzen|core)', 'tv': r'\b(oled|qled|mini.led|4k uhd|smart tv)\b', 'headphones': r'\b(airpods max|quietcomfort|wh-1000)', 'tablet': r'\b(ipad|galaxy tab)\b'}   # real ones that leave the word out of the title
TZ = ZoneInfo('America/Chicago'); NOW = dt.datetime.now(TZ); TODAY = NOW.date()
SITE = {'Amazon': 'amazon.com', 'Walmart': 'walmart.com', 'Best Buy': 'bestbuy.com', 'Woot': 'woot.com', 'Woot!': 'woot.com', 'Costco': 'costco.com', 'Costco Wholesale': 'costco.com', 'eBay': 'ebay.com', "Lowe's": 'lowes.com', 'Home Depot': 'homedepot.com', "Dick's Sporting Goods": 'dickssportinggoods.com', 'Walgreens': 'walgreens.com', "Macy's": 'macys.com', 'Target': 'target.com', "Kohl's": 'kohls.com', "Sam's Club": 'samsclub.com', 'Newegg': 'newegg.com', 'Staples': 'staples.com', 'CVS': 'cvs.com', 'Ace Hardware': 'acehardware.com', 'AliExpress': 'aliexpress.com'}
def txt(s): return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', html.unescape(s or ''))).strip()
def get(u):
    r = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (compatible; family deal reader)'}); s = urllib.request.urlopen(r, timeout=40).read().decode('utf-8', 'replace'); time.sleep(2); return s   # both sites: two seconds between pages
def money(s): m = re.search(r'\$ ?(\d[\d,]*(?:\.\d\d?)?)', s or ''); return float(m[1].replace(',', '')) if m else 0
def name(t):   # the item, without price and shipping words
    t = txt(t); t = re.sub(r'(?i)^\W*\$[\d,.]+\*?\W+(?:(?:fs|wm|walmart|amz|amazon|bb|target|costco|ac|ymmv|shipped|and up|for|at)\b\W*)*', '', t); t = re.sub(r'(?i)\W*~? ?\$[\d.]+ ?@ ?\w[\w .]*$', '', t); t = re.sub(r'(?i)\W*\+? ?(?:with |w/ ?)?free (?:s&h|shipping|store pick ?up|pickup)\b.*$', '', t); t = re.sub(r"(?i)[:,\s-]*(?:\b(?:for|from|only|just|at|now)\b ?)?\$\d[\d,.]*\d(?: ?\+.*| ?w/ ?s&s.*| or less.*)?$", '', t) if len(t) > 26 else t
    t = re.sub(r'(?i) (?:at|from|via) (?:walmart|target|costco|amazon|ebay|best buy|woot!?)$', '', t); t = re.sub(r'(?i)\W+(?:for|only|just|now|at|from|as low as|starting at)$', '', t.strip()); return t.strip(' -\u2013|:,*+@(=')[:110]
def tags(n):
    low = n.lower(); return [q for q in Q if (q in ALSO and re.search(ALSO[q], low)) or all(re.search(r'\b' + re.escape(re.sub(r'(?<!s)s$', '', x)) + r'(s|es)?\b', low) for x in q.split() if x not in ('kitchen', 'school', 'kids', 'set'))]
def day_of(s):   # "Today 11:47 PM", "4h ago", "Yesterday", "12-24-2026"
    s = s.lower(); m = re.search(r'(\d+) ?(m|h|d|w)\w* ago', s)
    if m: return (NOW - dt.timedelta(**{{'m': 'minutes', 'h': 'hours', 'd': 'days', 'w': 'weeks'}[m[2]]: int(m[1])})).date()
    if 'yesterday' in s: return TODAY - dt.timedelta(days=1)
    m = re.search(r'(\d\d?)[-/](\d\d?)[-/](20\d\d)', s)
    try: return dt.date(int(m[3]), int(m[1]), int(m[2])) if m else TODAY
    except ValueError: return TODAY
def row(t, p, was, shop, u, day, img='', votes=None, offer='', code='', end='', hot=0, via='Slickdeals', cat=''):
    n = name(t); shop = re.sub(r'(?i)!? an amazon company', '', txt(shop)).strip(' !')
    if len(n) < 6 or not shop or NOT.search(txt(t)) or NOT.search(shop) or (TODAY - day).days > 14 or (votes is not None and votes < -2): return None
    x = {'t': n, 'p': round(p, 2) if p >= .5 else 0, 's': SITE.get(shop) or shop.lower() if '.' in shop or shop in SITE else shop, 'u': u, 'd': day.isoformat(), 'q': '|'.join(tags(n)), 'via': via}
    if p and p < was < p * 8: x['w'] = round(was, 2)
    if votes: x['v'] = votes
    if offer and not x['p']: x['o'] = txt(offer)[:60]
    if code: x['c'] = code
    if end: x['e'] = end
    if hot: x['h'] = hot
    if img: x['i'] = img
    if cat: x['k'] = cat
    return x
def sd_front(s):
    out = []
    for b in re.split(r'<li class="frontpageGrid__feedItem"', s)[1:]:
        b = b[:14000]; g = lambda k: (re.search(r'data-qa="%s"[^>]*>(.*?)</' % k, b, re.S) or [0, ''])[1]; u = re.search(r'href="(/f/\d+[^"?#]*)', b); t = g('deal-card-title')
        if not u or not t or 'data-item-type="deal"' not in b[:200] or re.search(r'(?i)dealCardBadge--expired|>\s*expired\s*<', b): continue
        i = re.search(r'https://static\.slickdealscdn\.com/attachment/[\w/]+?/300x300/\d+\.thumb', b); v = re.search(r'data-qa="deal-card-vot\w*-count"[^>]*>\s*(\d+)|dealCardVoting__count[^>]*>\s*(\d+)', b); pr = txt(g('deal-card-price'))
        out.append(row(t, money(pr), money(g('deal-card-original-price')), g('deal-card-store'), 'https://slickdeals.net' + u[1], day_of(txt(g('deal-card-timestamp'))), i[0] if i else '', int(v[1] or v[2]) if v else None, pr, hot=len(out) + 1))
    return [x for x in out if x]
def sd_cat(s, cat):
    out = []
    for b in re.split(r'<li id="[\w-]+-DealCard"', s)[1:]:
        u = re.search(r'href="(/f/\d+[^"?#]*)', b); t = re.search(r'bp-c-card_title[^>]*>(.*?)</a>', b, re.S); h = b[:1200]
        if not u or not t or 'data-label-expired="1"' in h or 'data-label-promoted="1"' in h: continue
        P = re.search(r'bp-p-dealCard_price">(.*?)<', b, re.S); O = re.search(r'bp-p-dealCard_originalPrice">(.*?)<', b, re.S); S = re.search(r'bp-c-card_subtitle">(.*?)<', b, re.S); v = re.search(r'data-votingThumbsPopup-voteCount="(-?\d+)"', b); at = re.search(r'data-posted-at="(\d+)"', h); i = re.search(r'data-lazy-src="(/attachment/[\w/]+?)/200x200/(\d+)\.thumb"', b)
        pr = txt(P[1]) if P else ''
        out.append(row(t[1], money(pr) or (money(txt(t[1])) if not re.search(r'(?i)\$[\d,.]+ off', t[1]) and not pr else 0), money(O[1]) if O else 0, S[1] if S else '', 'https://slickdeals.net' + u[1], dt.datetime.fromtimestamp(int(at[1]), TZ).date() if at else TODAY, 'https://static.slickdealscdn.com%s/300x300/%s.thumb' % (i[1], i[2]) if i else '', int(v[1]) if v else None, pr, cat=cat))
    return [x for x in out if x]
def dn(s, cat, hot):
    out = []
    for b in re.findall(r'<item>(.*?)</item>', s, re.S):
        g = lambda k: html.unescape((re.search(r'<%s[^>]*>(.*?)</%s>' % (k, k), b, re.S) or [0, ''])[1].replace('<![CDATA[', '').replace(']]>', '')).strip(); i = re.search(r'dealnews\.com/(\d{6,9})\.html', g('guid'))
        try: d = dt.datetime.strptime(g('pubDate'), '%a, %d %b %Y %H:%M:%S %z').astimezone(TZ).date()
        except ValueError: continue
        if not i or not g('dealnews:retailer'): continue
        t, D, e = txt(g('title')), txt(g('description')), g('dealnews:expires')[:10]; p = float(g('dealnews:price') or 0); live = (TODAY - d).days <= 14
        if (e and e < TODAY.isoformat()) or not live: continue
        sv = re.search(r"(?i)(?:that.s|it.s|you.d pay|savings of|save|a) (?:a )?\$([\d,]+(?:\.\d\d)?) (?:savings|off|less|low|under|drop)", D); w = re.search(r'(?i)(?:list price|regular(?:ly)?(?: price)?|was) (?:of )?\$([\d,]+(?:\.\d\d)?)', D); c = re.search(r'(?:code|coupon) (?:")?([A-Z0-9]{5,14})\b', D)
        was = float(w[1].replace(',', '')) if w else p + float(sv[1].replace(',', '')) if sv and p else 0; off = re.search(r'(?i)(up to )?(extra )?\d+% off|free .{3,40}|\$\d+ off', t); im = re.search(r"<img src='([^']+)'", g('description'))
        out.append(row(re.sub(r'(?i) (?:\+|w/) (?:free|\$).*$', '', t), p, was, g('dealnews:retailer'), 'https://www.dealnews.com/lw/click.html?20,2,' + i[1], d, im[1] if im else '', None, off[0] if off else '', c[1] if c and re.search(r'\d', c[1]) else '', e if e and (dt.date.fromisoformat(e) - TODAY).days < 30 else '', len(out) + 1 if hot else 0, 'DealNews', cat))
    return [x for x in out if x]
CAT = {'apparel': 'clothes', 'bags': 'clothes', 'shoes': 'clothes', 'watches': 'clothes', 'luggage-bags': 'clothes', 'apple': 'tech', 'desktop': 'tech', 'oled': 'tech', 'phone': 'tech', 'tech': 'tech', 'grocery': 'food', 'restaurant': 'food', 'home': 'home', 'tools': 'home', 'golf': 'sport', 'Electronics': 'tech', 'Computers': 'tech', 'Home-Garden': 'home', 'Clothing-Accessories': 'clothes', 'Sports-Fitness': 'sport', 'Travel-Entertainment': 'fun', 'movie': 'fun', 'auto': 'auto', 'Automotive': 'auto', 'beauty': 'health', 'Health-Beauty': 'health', 'Gaming-Toys': 'play', 'pc-game': 'play', 'children': 'play'}
def main():
    try: j = json.load(open(OUT, encoding='utf-8')); old = j['L']; last = j.get('all', '')
    except Exception: old, last = [], ''
    full = '--all' in sys.argv or not last or (NOW - dt.datetime.fromisoformat(last)).total_seconds() > 10 * 3600; got, bad, pages = [], [], 0
    jobs = [('https://slickdeals.net/', sd_front), ('https://www.dealnews.com/?rss=1', lambda s: dn(s, '', 1))] + [('https://www.dealnews.com/%s/?rss=1' % c, lambda s, c=c: dn(s, CAT.get(c.split('/')[1], ''), 0)) for c in DN]
    if full: jobs += [('https://slickdeals.net/deals/%s/' % c, lambda s, c=c: sd_cat(s, CAT.get(c, ''))) for c in SD]
    for u, f in jobs:
        try: L = f(get(u)); got += L; pages += 1; print('%4d %s' % (len(L), u))
        except Exception as e: bad.append(u); print('not read', u, repr(e)[:80])
    if len(got) < 60: print('items: sources not readable, lists kept'); return
    seen, L = {}, []
    for x in got + [o for o in old if (TODAY - dt.date.fromisoformat(o['d'])).days <= 14 and (o.get('e') or '9') >= TODAY.isoformat()]:
        k = x['u'].split('?20,2,')[-1] if 'dealnews' in x['u'] else re.search(r'/f/(\d+)', x['u'])[1]
        if k in seen:
            y = seen[k]
            for a in ('k', 'w', 'i', 'h', 'c', 'r', 'n', 'a', 'v'):
                if a in x and a not in y: y[a] = x[a]
            continue
        x.pop('new', 0); seen[k] = x; L.append(x)
    fresh = {id(x) for x in got}; H, one = [], set()
    for x in sorted((x for x in L if id(x) in fresh and x.get('i') and (TODAY - dt.date.fromisoformat(x['d'])).days <= 3 and (x['p'] or x.get('o')) and (x.get('h') or x.get('v', 0) >= 15) and not re.search(r'(?i)\b(bras?|panties|underwear|boxers?|briefs)\b', x['t'])), key=lambda x: (x.get('h') or 60) - min(x.get('v', 0), 60) / 3):
        k = re.sub(r'\W', '', x['t'].lower())[:26]
        if k in one: continue
        one.add(k); H.append({a: b for a, b in x.items() if a not in ('q', 'h')})
    if len(H) >= 30: json.dump({'at': NOW.isoformat(timespec='minutes'), 'L': H[:160]}, open(HOT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    L = [{a: b for a, b in x.items() if a not in ('i', 'h')} for x in L if x['p']]; L.sort(key=lambda x: x['d'], reverse=True)
    json.dump({'d': TODAY.isoformat(), 'at': NOW.isoformat(timespec='minutes'), 'all': NOW.isoformat(timespec='minutes') if full and len(bad) < 15 else last, 'L': L}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('items:', len(L), 'new', sum(id(x) in fresh for x in seen.values()), '| hot:', len(H), '| pages', pages, 'unread', len(bad))
if __name__ == '__main__': main()
