"""Places and services near home, for the search box on the Deals page (car wash, oil change, tires, haircut...). Runs daily on GitHub: no AI, no key, no cost.
Where: OpenStreetMap (free map data). Monthly plans: read from each business's own page. A price is shown only with the day it was read; if a page cannot be read, the older line stays with its own date.
To add a kind of place: add one line to KINDS. To add a plan page: add one line to PLANS."""
import datetime as dt, html, json, math, os, re, sys, time, urllib.parse, urllib.request, urllib.robotparser
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'near.json')
LAT, LON, R = 33.09, -96.74, 14000   # middle of ZIP 75025, about 9 miles around
TODAY = dt.date.today().isoformat(); UA = {'User-Agent': 'Mozilla/5.0 (compatible; family-deals-page/1.0)'}
# key, name on the page, words that find it, map tags
KINDS = [
 ('wash', 'Car washes', r'car ?wash|auto ?wash|wash my car|unlimited wash', ['amenity=car_wash']),
 ('auto', 'Car repair and oil change', r'oil change|car repair|mechanic|car service|brakes?\b|inspection|alignment|car (battery|ac)|dent repair|body shop', ['shop=car_repair']),
 ('tire', 'Tire shops', r'\btires?\b|tyre|flat tire|puncture|wheel', ['shop=tyres']),
 ('hair', 'Haircuts and salons', r'hair ?cut|hair ?color|barber|salon|hairdresser|hair ?style|\btrim\b', ['shop=hairdresser']),
 ('beauty', 'Beauty, nails, threading', r'nails?\b|threading|eyebrow|facial|waxing|manicure|pedicure|\bspa\b|massage|beauty parlou?r|makeup artist|mehendi|henna', ['shop=beauty']),
 ('gym', 'Gyms', r'\bgyms?\b|fitness (club|cent)|personal train', ['leisure=fitness_centre']),
 ('yoga', 'Yoga and martial arts', r'yoga (class|studio|mat)|\byoga\b|karate|martial|taekwondo|kung ?fu|shaolin', ['sport=yoga', 'sport=martial_arts', 'sport=karate', 'sport=taekwondo']),
 ('clean', 'Dry cleaners and laundry', r'dry ?clean|laundry (service|place|mat)|laundromat|ironing|steam press|wash (and|&) fold', ['shop=dry_cleaning', 'shop=laundry']),
 ('tailor', 'Tailors and shoe repair', r'tailor|alteration|shoe repair|cobbler|stitch|hemming|blouse', ['shop=tailor', 'craft=tailor', 'craft=shoemaker', 'shop=shoe_repair']),
 ('rx', 'Pharmacies', r'pharmac|drug ?store|medicines?\b|prescription|flu shot|vaccine', ['amenity=pharmacy']),
 ('urgent', 'Urgent care and clinics', r'urgent care|walk.?in clinic|\bclinics?\b|blood test|\bdoctors?\b|x.?ray', ['amenity=clinic', 'healthcare=urgent_care']),
 ('dent', 'Dentists', r'dentist|orthodont|teeth|tooth|dental|braces', ['amenity=dentist']),
 ('eye', 'Eye doctors and glasses shops', r'optician|optometrist|eye (doctor|exam|test|check)|eye ?glass|\bglasses\b|spectacles|contact lens|\bspecs\b|eye ?wear', ['shop=optician', 'healthcare=optometrist']),
 ('groc', 'Grocery stores', r'(grocery|indian) stores?|supermarket|groceries', ['shop=supermarket']),
 ('indian', 'Indian restaurants', r'indian (food|restaurant)|dosa|biryani|south indian|tiffin|\bidli\b|\bthali\b|\bchaat\b|tandoori', ['amenity=restaurant][cuisine~indian']),
 ('eat', 'Restaurants', r'restaurants?|places to eat|dinner place|\bpizza\b|\btacos?\b|\bburgers?\b|\bsushi\b|buffet|thai food|chinese food|mexican food|italian food', ['amenity=restaurant']),
 ('cafe', 'Coffee and tea', r'coffee shop|\bcafes?\b|chai place|tea shop|boba|\blatte\b', ['amenity=cafe']),
 ('sweet', 'Bakeries and ice cream', r'bakery|ice cream|birthday cake|cake shop|\bcakes?\b|donuts?|gelato|pastr(y|ies)', ['shop=bakery', 'amenity=ice_cream']),
 ('fix', 'Hardware and home stores', r'hardware store|home improvement|paint store|plumbing|lumber|key (copy|cut)|duplicate key', ['shop=hardware', 'shop=doityourself', 'shop=paint']),
 ('phone', 'Phone and computer repair', r'(phone|screen|laptop|computer|ipad|iphone|mobile) (repair|fix)|fix my (phone|laptop)|cracked screen|battery replacement', ['shop=mobile_phone', 'craft=electronics_repair', 'shop=computer']),
 ('ship', 'Shipping and post offices', r'post office|\busps\b|\bups\b|fedex|ship a (box|package)|shipping store|passport photo|notary|print(ing)? (shop|store|place)|photocop|parcel', ['amenity=post_office', 'shop=copyshop']),
 ('pet', 'Pet stores and vets', r'pet (store|food|shop)|\bvets?\b|veterinar|groom', ['shop=pet', 'amenity=veterinary', 'shop=pet_grooming']),
 ('store', 'Storage units', r'storage unit|self storage', ['shop=storage_rental']),
 ('lib', 'Libraries', r'librar(y|ies)|borrow books', ['amenity=library']),
 ('pool', 'Pools and swim schools', r'swim(ming)?\b|public pool|water ?park', ['leisure=swimming_pool][access=public', 'leisure=water_park', 'sport=swimming][name']),
 ('kids', 'Play places', r'trampoline|bowling|arcade|mini ?golf|play ?(place|area|ground)|escape room|skating|birthday party|laser tag', ['leisure=bowling_alley', 'leisure=amusement_arcade', 'leisure=trampoline_park', 'leisure=miniature_golf', 'leisure=escape_game', 'leisure=ice_rink']),
 ('charge', 'Tesla and EV charging', r'charging station|supercharger|ev charg|charge my (car|tesla)|tesla charg', ['amenity=charging_station']),
]
# kind, name, street, city, page to read, price seen in a web search (low, high, note) with its day: used until the page itself is read
PLANS = [
 ('wash', 'Quick N Clean Car Wash', '8020 Coit Rd, Plano 75025', '', (20, 0, 'Also listed as Fountain Car Wash')),
 ('wash', 'Wash Masters', '6912 Independence Pkwy, Plano 75023', 'https://washmasters.com/locations/plano/', (21.99, 39.99, '')),
 ('wash', 'Car Spa Plano', '5028 W Park Blvd, Plano', 'https://www.carspa.net/locations/plano-car-wash/', (20, 40, 'New members: a lower price for the first 3 months')),
 ('wash', "Tommy's Express", '1101 Coit Rd, Plano 75075', 'https://tommys-express.com/tommyclub/', None),
 ('wash', 'Captain Car Wash', 'Plano', 'https://www.captaincarwashco.com/locations/plano/', (19.99, 39.99, '')),
 ('wash', 'Car Spa Allen', 'Allen', 'https://www.carspa.net/locations/allen-car-wash/', (20, 40, '')),
 ('wash', 'Snap Clean Car Wash', 'McKinney', 'https://snapcleancarwash.com/locations/mckinney-tx/', (15.95, 0, '')),
]
SEEN = '2026-12-27'
T0 = time.time(); ERR = []; MAPS = ('https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter')
def get(u, data=None, t=60, h=None): return urllib.request.urlopen(urllib.request.Request(u, data=data, headers=h or UA), timeout=t).read(4_000_000).decode('utf-8', 'replace')
def allowed(u):
    p = urllib.parse.urlparse(u); r = urllib.robotparser.RobotFileParser()
    try: r.parse(get(f'{p.scheme}://{p.netloc}/robots.txt', t=15).splitlines())
    except Exception: return True
    return r.can_fetch('family-deals-page', u)
def miles(a, b):
    p = math.pi / 180; h = .5 - math.cos((a - LAT) * p) / 2 + math.cos(LAT * p) * math.cos(a * p) * (1 - math.cos((b - LON) * p)) / 2
    return round(7917.5 * math.asin(math.sqrt(h)), 1)
def tag(t): return ''.join('[' + ('"%s"="%s"' % tuple(x.split('=')) if '=' in x else '"%s"~"%s",i' % tuple(x.split('~')) if '~' in x else '"%s"' % x).replace('",i', '",i') + ']' for x in t.split(']['))
def has(g, t): return all((g.get(x.split('=')[0]) == x.split('=')[1]) if '=' in x else (x.split('~')[1] in g.get(x.split('~')[0], '').lower()) if '~' in x else x in g for x in t.split(']['))
def places():
    J, T = {'elements': []}, [t for k in KINDS for t in k[3]]; S = list(MAPS)
    for i in range(0, len(T), 8):   # small questions: big ones time out
        q = '[out:json][timeout:60];(' + ''.join(f'nwr{tag(t)}(around:{R},{LAT},{LON});' for t in T[i:i + 8]) + ');out center tags;'
        for h in S * 2:
            if time.time() - T0 > 300: ERR.append('out of time'); break
            try: J['elements'] += json.loads(get(h, urllib.parse.urlencode({'data': q}).encode(), 75, {'User-Agent': 'family-deals-page/1.0'}))['elements']; S = [h] + [x for x in S if x != h]; break
            except Exception as e: ERR.append((h.split('/')[2] + ' ' + str(e))[:70]); time.sleep(4)
        time.sleep(2)
    if not J['elements']: return None
    P = {}
    for k in KINDS:
        L, seen = [], set()
        for e in J['elements']:
            g = e.get('tags', {}); n = (g.get('name') or g.get('brand') or g.get('operator') or '').strip(); c = e.get('center', e)
            if not n or 'lat' not in c or not any(has(g, t) for t in k[3]) or g.get('access') == 'private' or g.get('disused:shop'): continue
            a = ' '.join(x for x in (g.get('addr:housenumber'), g.get('addr:street')) if x); m = miles(c['lat'], c['lon']); s = (n.lower(), a.lower() or m)
            if s in seen: continue
            seen.add(s); w = g.get('website') or g.get('contact:website') or ''
            x = {'n': n[:60], 'm': m, 'p': [round(c['lat'], 5), round(c['lon'], 5)]}
            if a: x['a'] = (a + (', ' + g['addr:city'] if g.get('addr:city') else ''))[:70]
            if re.match(r'https?://[^\s"<>]+$', w): x['u'] = w.replace('http://', 'https://', 1)
            if g.get('opening_hours') and len(g['opening_hours']) < 60: x['h'] = g['opening_hours']
            L.append(x)
        if L: P[k[0]] = sorted(L, key=lambda x: x['m'])[:25]
    return P
def plan(u):
    """lowest and highest price named 'a month' on the business's own page"""
    if not u or not allowed(u): return None
    s = html.unescape(re.sub(r'<(script|style)[\s\S]*?</\1>|<[^>]+>', ' ', get(u, t=30))); s = re.sub(r'\s+', ' ', s)
    V = [float(x) for x in re.findall(r'\$ ?(\d{1,2}(?:\.\d\d)?) ?(?:/|per|a|each)? ?(?:mo\b|month)', s, re.I)]; V = sorted(x for x in V if 8 <= x <= 99)
    if not V or 'unlimited' not in s.lower(): return None
    return V[0], V[-1] if V[-1] > V[0] else 0, 'An offer for new members is on the page' if re.search(r'first (?:\w+ )?months?|new members?', s, re.I) else ''
def main():
    try: old = json.load(open(OUT, encoding='utf-8'))
    except Exception: old = {}
    P = places(); pl = []
    for k, n, a, u, s in PLANS:
        r = None
        try: r = plan(u)
        except Exception as e: ERR.append((n + ' ' + str(e))[:70])
        x = {'k': k, 'n': n, 'a': a, 'u': u}; o = next((y for y in old.get('plans', []) if y['n'] == n), None)
        if r: x.update(lo=r[0], hi=r[1], w=r[2], d=TODAY, src='page')
        elif o and o.get('src') == 'page': x = {**o, 'a': a, 'u': u}
        elif s: x.update(lo=s[0], hi=s[1], w=s[2], d=SEEN, src='search')
        pl.append(x); print('plan', n, x.get('lo'), x.get('hi'), x.get('src'))
    if P is None and not old.get('P') and '--seed' not in sys.argv: print('no map data; only the plans are written')
    kept = old.get('P') or {}
    if P: kept = {**kept, **P}   # a kind the map did not answer today keeps its last list
    J = {'d': TODAY if P else old.get('d', ''), 'kinds': [[k[0], k[1], k[2]] for k in KINDS], 'plans': pl, 'P': kept, 'err': ERR[-6:]}
    json.dump(J, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('near.json', {k: len(v) for k, v in kept.items()}, os.path.getsize(OUT))
main()
