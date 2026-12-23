"""Everyday items with a real price, for the search box on the Deals page. Runs daily on GitHub: no AI, no key, no cost.
Source: Slickdeals' own public search feeds, posts of the last 14 days. Writes items.json. A price is kept only when the post names it."""
import concurrent.futures as cf, datetime as dt, html, json, os, re, urllib.request
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'items.json')
Q = """ketoconazole shampoo|minoxidil|psyllium husk|tea tree shampoo|adapalene gel|benzoyl peroxide wash|urea foot cream|moisturizing cream|saline nasal rinse|allergy medicine|artificial tears|vitamin b12|vitamin d3|tongue scraper|kitchen scale|wedge pillow|sleep mask|honey|heating pad|back massager|massage gun|foam roller|ice pack|knee brace|back brace|posture corrector|blood pressure monitor|thermometer|humidifier|air purifier|vitamins|protein powder|electrolytes|sunscreen|lotion|shampoo|electric toothbrush|water flosser|razor|hair dryer|hair clipper|blue light glasses|yoga mat|dumbbells|kettlebell|resistance bands|pull up bar|exercise bike|treadmill|running shoes|walking shoes|slippers|boots|socks|jacket|hoodie|jeans|backpack|luggage|wallet|watch|garmin|apple watch|airpods|headphones|earbuds|bluetooth speaker|laptop|tablet|ipad|monitor|keyboard|mouse|printer|router|ssd|usb c charger|power bank|phone case|phone stand|tv|soundbar|security camera|doorbell|smart plug|light bulbs|lamp|desk|office chair|bookshelf|mattress|pillow|bed sheets|comforter|blanket|heated blanket|towels|curtains|rug|vacuum|robot vacuum|steam mop|cordless drill|tool set|flashlight|batteries|extension cord|space heater|fan|air fryer|instant pot|rice cooker|blender|coffee maker|toaster|microwave|cookware|knife set kitchen|food storage containers|water bottle|tumbler|lunch box|trash bags|paper towels|toilet paper|laundry detergent|dish soap|car seat cover|dash cam|tire inflator|motor oil|car vacuum|jump starter|calculator|notebook|backpack school|desk lamp|umbrella|grill|garden hose|storage bins|ladder|neck pillow|lumbar support|seat cushion|compression socks|insoles|pain relief|scale|pill organizer|first aid kit|shaver|toothpaste|deodorant|perfume|makeup|moisturizer|hair straightener|curling iron|sweater|coat|pants|shorts|t-shirt|dress|sandals|sneakers|sunglasses|gloves|beanie|belt|purse|leggings|sports bra|swim|jump rope|weight bench|exercise ball|golf|tennis racket|basketball|soccer ball|bicycle|helmet|tent|sleeping bag|camping chair|cooler|fishing|hiking|smart watch|fitness tracker|kids tablet|chromebook|gaming laptop|desktop computer|graphics card|external hard drive|flash drive|memory card|webcam|microphone|usb hub|hdmi cable|iphone|android phone|screen protector|wireless charger|charging cable|projector|streaming stick|camera|drone|tripod|smart lock|thermostat|smart bulb|garage opener|wifi mesh|sofa|dining table|coffee table|tv stand|dresser|nightstand|shoe rack|bed frame|mattress topper|weighted blanket|mirror|picture frame|candle|diffuser|christmas tree|christmas lights|wrapping paper|clock|iron|sewing machine|hangers|hamper|carpet cleaner|broom|mop|pressure washer|leaf blower|lawn mower|chainsaw|saw|sander|socket set|screwdriver|work light|tool box|paint sprayer|shelf|safe|smoke detector|generator|solar panel|electric kettle|espresso machine|juicer|food processor|stand mixer|slow cooker|griddle|waffle maker|bread maker|ice maker|mini fridge|freezer|vacuum sealer|dutch oven|frying pan|baking sheet|knife sharpener|cutting board|dinnerware|glasses set|silverware|thermos|coffee beans|tea|snacks|nuts|olive oil|rice|protein bars|tissues|hand soap|sponges|air freshener|cleaning wipes|diapers|car battery|wiper blades|tires|car wash|phone mount|floor mats|trunk organizer|roof rack|pens|binder|backpack kids|desk organizer|whiteboard|textbook|board game|puzzle|books|telescope|guitar|piano keyboard|dog food|cat litter|pet bed|plant|planter|fire pit|patio furniture|pool|bird feeder|pest control|water filter|shower head|faucet|toilet seat|bathroom scale|bath mat|shower curtain|makeup mirror|jewelry|necklace|suit|dress shirt|dress shoes|tie|pajamas|robe|underwear|bra|rain jacket|snow boots|work boots|duffel bag|packing cubes|travel pillow|laptop bag|passport holder|printer ink|toner|dishwasher pods|hot water bottle|neck massager|foot massager|massage chair|macbook|oled tv|ear plugs|lego""".split('|')
NOT = re.compile(r"rifle|(?<!massage )(?<!glue )(?<!heat )(?<!caulk )(?<!nail )\bguns?\b|ammo|holster|vape|\bbeer|\bwine|whiskey|lingerie|gift ?card|sweepstake|\bsex|\bcbd\b|expired|\bymmv\b|% off$|bullion|pocket knife|hunting|dead ?deal", re.I)
ALSO = {'laptop': r'\b(notebook|chromebook|macbook|thinkpad|ideapad|omnibook|vivobook|zenbook|inspiron|galaxy book|aspire|pavilion|legion|loq)\b(?!.*\b(case|sleeve|charger|bag))', 'gaming laptop': r'\b(legion|loq|rog|tuf|nitro|victus|omen)\b.*(rtx|ryzen|core)', 'tv': r'\b(oled|qled|mini.led|4k uhd|smart tv)\b', 'headphones': r'\b(airpods max|quietcomfort|wh-1000)', 'tablet': r'\b(ipad|galaxy tab)\b'}   # real ones that leave the word out of the title
NOW = dt.datetime.now(dt.timezone.utc); TODAY = NOW.date()
def txt(s): return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', html.unescape(s))).strip()
def one(q):
    r = urllib.request.Request('https://slickdeals.net/newsearch.php?mode=search&searcharea=deals&searchin=first&rss=1&q=' + q.replace(' ', '+'), headers={'User-Agent': 'Mozilla/5.0'})
    try: s = urllib.request.urlopen(r, timeout=20).read().decode('utf-8', 'replace')
    except Exception as e: return q, None
    out = []
    for it in re.findall(r'<item>(.*?)</item>', s, re.S):
        g = lambda k: (re.search(r'<%s[^>]*>(.*?)</%s>' % (k, k), it, re.S) or [0, ''])[1].replace('<![CDATA[', '').replace(']]>', '').strip()
        t, u = txt(txt(g('title'))), html.unescape(g('link')).split('?')[0]
        try: day = dt.datetime.strptime(g('pubDate')[:25], '%a, %d %b %Y %H:%M:%S').date()
        except ValueError: continue
        site = re.search(r'data-product-exitWebsite="([^"]+)"', it)
        if (TODAY - day).days > 14 or not site or NOT.search(t) or not re.match(r'https://slickdeals\.net/f/\d+', u): continue
        P = [m for m in re.finditer(r'\$(\d[\d,]*(?:\.\d\d?)?)(?![\d,]|\+| ?off| ?wm| ?value| ?shipping| ?s&h|k\b)', t, re.I) if not re.search(r'(\+|save|on|over|under|min\w*|extra|was|reg\.?|value|orders?) ?$', t[max(0, m.start() - 7):m.start()], re.I)]
        if not P: continue
        p = float(P[0][1].replace(',', ''))
        if p < 1: continue
        n = t[:P[0].start()] if P[0].start() > 14 else t[P[0].end():]
        n = re.sub(r"(?i)\W*\+? ?(with |w/ ?)?(free|fs)\b\W*(\d-day )?(s&h|shipping|ship|s/h|store pick ?up|pickup)?.*$", ' ', n) if re.search(r'(?i)(\+| w/ ?|with )? ?(free s|\bfs\b)', n) and not re.match(r'(?i)\W*(fs|free)', n) else re.sub(r'(?i)^\W*(fs|free (shipping|s&h))\b', ' ', n)
        n = re.sub(r'(?i)^\s*(\[[^\]]*\]|(?:ac|and up|shipped|at checkout)\b)\s*', ' ', n); n = re.sub(r'(?i)\b(at|@|via|from) (walmart|target|costco|amazon|ebay|best buy|woot)\b.*$', ' ', n); n = re.sub(r'\s+', ' ', n).strip(' -–|:,.*+@(=!')
        n = re.sub(r'(?i)\s+(for|only|just|now|is|at|on sale|from|starting at|as low as|\(?ac\)?)$', '', n)
        n = re.sub(r'^(or|to|-) ?\$[\d.]+\*?\s*\|?\s*', '', n)
        w = q.split(); low = n.lower()
        if len(n) < 10 or not (q in ALSO and re.search(ALSO[q], low) and p > 60) and not all(re.search(r'\b' + re.escape(re.sub(r'(?<!s)s$', '', x)) + r'(s|es)?\b', low) for x in w if x not in ('kitchen', 'school', 'kids', 'set')): continue
        x = {'t': re.sub(r'(?i) (w/|with) promo code$', '', n)[:110], 'p': p, 's': re.sub(r'^www\.', '', site[1].lower()), 'u': u, 'd': day.isoformat(), 'q': q}; b = txt(g('content:encoded')); one_price = len(re.findall(r'\$\d', t)) == 1
        m = re.search(r'(?i)(\d(?:\.\d)?) ?(?:/ ?5\S*|out of 5(?: stars)?|stars?) ?(?:\W|from|with|based on|over)* ?([\d,]+)\+? ?(?:customer |global |amazon )?(?:reviews|ratings)', b)
        if m and 1 <= float(m[1]) <= 5 and int(m[2].replace(',', '') or 0) > 4: x['r'], x['n'] = float(m[1]), int(m[2].replace(',', ''))
        m = re.search(r'(?i)(?:list price|regularly|reg(?:ular)?\.?(?: price)?|originally|orig\.?|msrp|was)\W{0,4}(?:of |is )?\$(\d[\d,]*(?:\.\d\d)?)(?![\d-])|\$(\d[\d,]*(?:\.\d\d)?) (?:list price|msrp|reg)', b); w0 = float((m[1] or m[2]).replace(',', '')) if m else 0
        if one_price and p < w0 < p * 6: x['w'] = w0
        m = re.search(r'(?i)90.day average(?: price)?\W{0,3}\$(\d[\d,]*(?:\.\d\d)?)', b)
        if m and one_price: x['a'] = float(m[1].replace(',', ''))
        m = re.search(r'(?:[Pp]romo |[Dd]iscount |[Cc]oupon )?[Cc]odes?:? (?:is )?([A-Z0-9]{5,14})\b', b)
        if m and re.search(r'\d', m[1]) and re.search(r'[A-Z]', m[1]): x['c'] = m[1]
        m = re.search(r'Thumb Score: \+?(-?\d+)', b)
        if m: x['v'] = int(m[1])
        if x.get('v', 0) < -2: continue
        out.append(x)
    return q, out
def main():
    try: old = json.load(open(OUT, encoding='utf-8'))['L']
    except Exception: old = []
    got, bad = [], 0
    with cf.ThreadPoolExecutor(4) as ex:
        for q, L in ex.map(one, Q):
            if L is None: bad += 1
            else: got += L
    if bad > len(Q) / 2: print('items: source not readable, list kept'); return
    seen, L = {}, []
    for x in got + [o for o in old if (TODAY - dt.date.fromisoformat(o['d'])).days <= 14]:
        if x['u'] in seen: 
            y = seen[x['u']]
            if x['q'] not in y['q'].split('|'): y['q'] += '|' + x['q']
            continue
        seen[x['u']] = x; L.append(x)
    L.sort(key=lambda x: x['d'], reverse=True)
    json.dump({'d': TODAY.isoformat(), 'L': L}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('items:', len(L), 'prices for', len({q for x in L for q in x['q'].split('|')}), 'of', len(Q), 'items; unread', bad)
main()
