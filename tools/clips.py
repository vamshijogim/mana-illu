#!/usr/bin/env python3
"""Great Clips coupons beyond the ones in live.json (asked 12/31/2026). No AI, no keys, sends nothing.
Finds links on usnri.info (its public Great Clips list), a Frisco list and the ones the owner shared, plus yesterday's links (usnri.info did not answer GitHub on 12/31 and two coupons were lost), then reads price, place and dates only from
Great Clips' own pages. What cannot be read there is left out. Writes clips.json. python3 tools/clips.py [out.json] | --test"""
import datetime as dt, html, json, re, sys, urllib.request
from zoneinfo import ZoneInfo
D = dt.datetime.now(ZoneInfo('America/Chicago')).date()
SEED = ['https://experiences.greatclips.com/7ib8Rog', 'https://offers.greatclips.com/wc38aOZ']
LIST = 'https://usnri.info/api/posts?page=1&limit=12&categoryIds=17&status=approved'
MORE = ['https://dealsfinders.com/coupons/texas/frisco/']
CITY = 'Plano|Allen|Frisco|McKinney|Richardson|Garland|Wylie|Murphy|Sachse|The Colony|Carrollton|Lewisville|Addison|Dallas|Farmers Branch|Little Elm|Prosper|Rowlett|Rockwall|Coppell|Flower Mound'
OK = re.compile(r'https://(offers|experiences)\.greatclips\.com/\w{5,12}')
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=25) as r: return r.read(3_000_000).decode('utf-8', 'replace')
def text(s): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'(?s)<(script|style).*?</\1>', ' ', s)))).strip()
def day(s):
    m = re.match(r'([A-Z][a-z]{2})[a-z]* (\d+), (20\d\d)', s or ''); return dt.datetime.strptime(' '.join(m.groups()), '%b %d %Y').date().isoformat() if m else None
def form(url, page, inner):
    """An email form: the price is in the title, the dates in the rules."""
    o = re.search(r'<title>[^<]*?(\$\d+(?:\.\d\d)?(?: off)?) haircut', page, re.I); t = re.sub(r'<[^>]+>', ' ', inner.replace('\\u003c', '<').replace('\\u003e', '>'))  # the rules sit inside a script
    c = re.search(r'claimed through ([A-Z][a-z]+ \d+, 20\d\d)', t); e = re.search(r'redeemed through ([A-Z][a-z]+ \d+, 20\d\d)', t)
    if not (o and c and e and 'located in the United States' in t): return None
    return {'o': o[1], 'w': 'Any participating US salon', 'u': url, 'by': day(c[1]), 'e': day(e[1]), 'mail': 1}
def offer(url, page):
    s = text(page); g = re.search(r'Get a great haircut for (\$[\d.]+(?: off)?) (?:only )?at (.*?)\. To redeem', s); t = re.search(r'Terms and Conditions Valid (?:only )?at (.*?)\. Not valid', s); e = re.search(r'Expires ([A-Z][a-z]+ \d+, 20\d\d)', s)
    if not (g and t) or not ('participating' in t[1] or re.search(r'in (%s), TX' % CITY, t[1])): return None
    r = {'o': g[1].replace('.00', ''), 'w': 'Any participating US salon' if 'participating' in t[1] else t[1].replace('Great Clips ', ''), 'u': url}
    if e: r['e'] = day(e[1])
    return r
def read(url):
    p = get(url)
    if '//offers.' in url: return offer(url, p)
    f = re.search(r'https://us-x\.wayin\.com/display/container/dc/[0-9a-f-]{36}', p); return form(url, p, get(f[0] + '?mode=fixed')) if f else None
def old(out):
    try: return {x['u']: x for x in json.load(open(out, encoding='utf-8'))['L'] if OK.fullmatch(x.get('u', ''))}
    except Exception: return {}
def main(out):
    urls, bad, was = list(SEED), [], old(out)
    try: urls += [l.get('url', '') for x in json.loads(get(LIST)).get('data', []) for l in x.get('postLinks') or []]
    except Exception: bad.append('usnri.info')
    for m in MORE:
        try: urls += [x[0] for x in OK.finditer(get(m))]
        except Exception: bad.append(m.split('/')[2])
    urls += list(was)
    L = []
    for u in dict.fromkeys(m[0] for m in (OK.fullmatch(u.strip()) for u in urls) if m):
        try: r = read(u)
        except Exception: r = was[u] if was.get(u, {}).get('e') else None   # the page did not answer: keep a dated coupon until its last day
        if not r: bad.append(u)
        elif min(r.get('by') or '9', r.get('e') or '9') >= D.isoformat(): L.append(r)
    assert L, 'nothing could be read'
    json.dump({'d': D.isoformat(), 'L': L}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('CLIPS', len(L), [x['o'] for x in L], '| not read:', bad or 'none')
def test():
    P = '<title>Save Big with a $9.99 Haircut Coupon | Great Clips</title>'; I = "'\\u003cp>Valid only at salons located in the United States. Coupon code can be claimed through January 18, 2027 at 11:59PM CT and redeemed through January 22, 2027."
    r = form('u', P, I); assert r['o'] == '$9.99' and r['by'] == '2027-01-18' and r['e'] == '2027-01-22'
    assert form('u', '<title>Hello</title>', I) is None and form('u', P, 'no dates') is None
    a = '<p>Get a great haircut for $6.00 off at Great Clips X. To redeem it</p><p>Terms and Conditions Valid only at Great Clips Coit Main at 1 Coit Rd in %s, TX. Not valid with</p> Expires Jan 05, 2027'
    assert offer('u', a % 'Frisco') == {'o': '$6 off', 'w': 'Coit Main at 1 Coit Rd in Frisco, TX', 'u': 'u', 'e': '2027-01-05'} and offer('u', a % 'Houston') is None
    m = offer('u', a.replace('Coit Main at 1 Coit Rd', 'Frisco Marketplace at 7010 Preston Rd Ste. 130') % 'Frisco'); assert m and '7010 Preston' in m['w']
    assert old('/nowhere.json') == {}
    assert not OK.fullmatch('https://offers.greatclips.com.evil.com/abcdefg') and not OK.fullmatch('javascript:1'); print('ALL OK')
if __name__ == '__main__': test() if '--test' in sys.argv else main(sys.argv[1] if len(sys.argv) > 1 else 'clips.json')
