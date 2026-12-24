#!/usr/bin/env python3
"""Immigration page, daily refresh, run by GitHub itself (tools/auto_deals.sh). No AI, no keys, nothing personal.
Reads public pages only: USCIS alerts, USCIS news, USCIS Policy Manual updates, USCIS filing-chart page, USCIS guide pages
(only their "Last Reviewed/Updated" date), Murthy Law Firm news. Keeps employment visa, green card, child-age, travel and student topics.
Writes immig.json. A source that cannot be read keeps its last good data and is named in "old". It never guesses a date.
USCIS does not answer GitHub's computers, so "uscis" keeps the day its pages were last really read (by the morning job or by hand)."""
import datetime as D, email.utils, html, json, os, re, subprocess, sys
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'immig.json')
U = 'https://www.uscis.gov'
PAGES = [ # id, name, address
    ['h1b', 'H-1B work visa', U + '/working-in-the-united-states/h-1b-specialty-occupations'],
    ['h1breg', 'H-1B registration (the lottery)', U + '/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/h-1b-electronic-registration-process'],
    ['h1bfaq', 'H-1B questions: job change, travel, after year six', U + '/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/faqs-for-individuals-in-h-1b-nonimmigrant-status'],
    ['cos', 'Changing from one visa to another inside the US', U + '/visit-the-united-states/change-my-nonimmigrant-status'],
    ['h4ead', 'H-4 spouse work card', U + '/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/employment-authorization-for-certain-h-4-dependent-spouses'],
    ['l1a', 'L-1A managers', U + '/working-in-the-united-states/temporary-workers/l-1a-intracompany-transferee-executive-or-manager'],
    ['cspa', 'Children turning 21 (CSPA)', U + '/green-card/green-card-processes-and-procedures/child-status-protection-act-cspa'],
    ['eb1', 'EB-1 green card', U + '/working-in-the-united-states/permanent-workers/employment-based-immigration-first-preference-eb-1'],
    ['chart', 'Which visa bulletin chart to use this month', U + '/green-card/green-card-processes-and-procedures/visa-availability-priority-dates/adjustment-of-status-filing-charts-from-the-visa-bulletin'],
    ['addr', 'Change of address (AR-11)', U + '/addresschange'],
    # for the steps that change with "Where I am now" (addons/me.js)
    ['aos', 'Green card form I-485', U + '/i-485'],
    ['trip', 'Travel papers and re-entry permit', U + '/i-131'],
    ['ead', 'Work card', U + '/i-765'],
    ['card', 'Renew or replace a green card', U + '/i-90'],
    ['gcr', 'Rights and duties of a green card holder', U + '/green-card/after-we-grant-your-green-card'],
    ['cit', 'How to become a US citizen', U + '/citizenship'],
    ['n400', 'Citizenship form N-400', U + '/n-400'],
    ['rel', 'Bring a relative (I-130)', U + '/i-130']]
TOPICS = [ # first match wins
    ['Bulletin', r'visa bulletin|priority date|filing chart'],
    ['Child turning 21', r'\bcspa\b|child status|aging out|age.?out'],
    ['H-4', r'\bh-?4\b'],
    ['H-1B', r'\bh-?1b\b|specialty occupation|prevailing wage|labor condition'],
    ['L-1', r'\bl-?1[ab]?\b|\bl-?2\b|intracompany'],
    ['Green card', r'\beb-?1c?\b|i-?140\b|i-?485\b|\bi-?765\b|adjustment of status|employment.based|multinational|\bperm\b|green card|public charge|\bead\b'],
    ['Travel', r'travel|visa stamp|consula|vetting|re-?entry|proclamation|embass|i-?94\b|port of entry'],
    ['Student', r'\bf-?1\b|\bopt\b|student visa|cap.gap'],
    ['Rules', r'address|unlawful presence|biometric|\bfees?\b|premium processing|social media|litigation|inadmissib']]
# other people's cases and visa types this page is not about
SKIP = r'sentenced|indict|arrest|convict|pleads? guilty|charged|smuggl|fraud scheme|terroris|temporary protected|\btps\b|asylum|refugee|\bh-?2[ab]\b|\beb-?5\b|religious|special immigrant juvenile|naturali[sz]|n-400|diversity|\bdaca\b|citizenship|field office|office closed|foreign government employees|teleconference|webinar|class members|trafficking'
def get(url):
    r = subprocess.run(['curl', '-sSL', '--fail', '-m', '30', '--retry', '2', '-A', 'Mozilla/5.0 (X11; Linux x86_64)', url], capture_output=True, timeout=100)
    if r.returncode or len(r.stdout) < 400: raise RuntimeError(url.split('/')[2] + ' gave no page')
    return r.stdout.decode('utf-8', 'replace')
def text(s):
    s = re.sub(r'(?s)<(script|style)\b.*?</\1>', '', s)
    return re.sub(r'\s*\n\s*', '\n', html.unescape(re.sub(r'<[^>]+>', '\n', s)))
def clean(t): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<!\[CDATA\[|\]\]>', '', t)))).strip()
def topic(t, more=''):
    if re.search(SKIP, t, re.I): return None
    for s in (t, more):
        for k, rx in TOPICS:
            if s and re.search(rx, s, re.I): return k
    return None
def feed(url, src, deep):
    out = []
    for x in re.findall(r'(?s)<item>(.*?)</item>', get(url)):
        g = lambda n: clean((re.search(r'(?s)<%s[^>]*>(.*?)</%s>' % (n, n), x) or [0, ''])[1])
        t, l, p = g('title'), g('link'), g('pubDate')
        p = re.sub(r'^(\w+, \d+ \w+) (\d\d) ', r'\1 20\2 ', p)
        try: d = email.utils.parsedate_to_datetime(p).date().isoformat()
        except Exception: continue
        k = topic(t, g('description')[:300] if deep else '')
        if k and t and re.match(r'https://www\.(uscis|murthy)\.(gov|com)/', l): out.append({'d': d, 'k': k, 't': re.sub(r'^NewsFlash!\s*', '', t)[:200], 'u': l, 's': src})
    return out
def policy():
    L, out = text(get(U + '/policy-manual/updates')).split('\n'), []
    for i, t in enumerate(L[:-1]):
        m = re.match(r'(?:POLICY ALERT|TECHNICAL UPDATE) - (.+)', t)
        if not m: continue
        try: d = D.datetime.strptime(L[i + 1].strip(), '%B %d, %Y').date().isoformat()
        except ValueError: continue
        k = topic(m[1], ' '.join(L[i + 2:i + 5])[:400])
        if k: out.append({'d': d, 'k': k, 't': 'USCIS rule book update: ' + m[1][:170], 'u': U + '/policy-manual/updates', 's': 'USCIS'})
    if not any('POLICY ALERT' in t for t in L): raise RuntimeError('policy page changed')
    return out
def chart():
    """USCIS says each month which chart counts. The newest month on the page is kept."""
    T, best = re.sub(r'\s+', ' ', text(get(PAGES[8][2]))), None
    for m in re.finditer(r'For all employment-based preference categories, you must use the (Dates for Filing|Final Action Dates?) chart in the Department of State Visa Bulletin for ([A-Z][a-z]+ \d{4})', T):
        mo = D.datetime.strptime(m[2], '%B %Y').date().isoformat()[:7]
        if not best or mo > best['m']: best = {'m': mo, 'use': 'filing' if 'Filing' in m[1] else 'final'}
    if not best: raise RuntimeError('chart line not found')
    return best
def india(news):
    """Final action dates for India (EB-1, EB-2, EB-3), from the newest monthly bulletin article."""
    L = sorted((x for x in news if x['s'] == 'Murthy Law Firm' and re.fullmatch(r'[A-Z][a-z]+ \d{4} Visa Bulletin', x['t'])), key=lambda x: x['d'])
    if not L: raise RuntimeError('no bulletin article')
    T, o = re.sub(r'\s+', ' ', text(get(L[-1]['u']))), {'m': D.datetime.strptime(L[-1]['t'][:-14], '%B %Y').date().isoformat()[:7], 'u': L[-1]['u']}
    for k, rx in (('eb1', r'In the EB1 category,(.*?)In the EB2'), ('eb2', r'In the EB2 category,(.*?)(?:For|In the) EB3'), ('eb3', r'For EB3 skilled workers and professionals,(.*?)In the EB3 Other')):
        p = re.search(rx, T); m = p and re.search(r"India(?:[\u2019']s cutoff date|[\u2019']s)[^.]*?\b(?:to|at) (\d\d)\.([A-Z][a-z]{2})\.(\d{4})", p[1])
        if m: o[k] = D.datetime.strptime('-'.join(m.groups()), '%d-%b-%Y').date().isoformat()
    if 'eb1' not in o: raise RuntimeError('India dates not found')
    return o
def main():
    try: old = json.load(open(OUT, encoding='utf-8'))
    except Exception: old = {}
    today, bad, news = D.date.today(), [], []
    def part(name, f, keep=None):
        try: return f()
        except Exception as e: print('KEPT OLD', name, e); bad.append(name); return keep
    prev = old.get('news', [])
    for name, f, src in (('USCIS alerts', lambda: feed(U + '/news/rss-feed/22984', 'USCIS', 0), 'USCIS'), ('USCIS news', lambda: feed(U + '/news/rss-feed/59144', 'USCIS', 0), 'USCIS'),
                         ('USCIS rule book', policy, 'USCIS'), ('Murthy', lambda: feed('https://www.murthy.com/feed/', 'Murthy Law Firm', 1), 'Murthy Law Firm')):
        news += part(name, f) or []
    ch, ind = part('filing chart', chart, old.get('chart')), part('India dates', lambda: india(news + prev), old.get('india'))
    op, pages = {p['id']: p for p in old.get('pages', [])}, []
    for i, n, u in PAGES:
        def one():
            m = re.search(r'Last Reviewed/Updated:\s*(\d\d)/(\d\d)/(\d{4})', text(get(u)))
            if not m: raise RuntimeError('no date on page')
            return f'{m[3]}-{m[1]}-{m[2]}'
        d = part('guide ' + i, one, op.get(i, {}).get('d'))
        pages.append({'id': i, 't': n, 'u': u, 'd': d})
        if d and op.get(i, {}).get('d') and d > op[i]['d']: news.append({'d': d, 'k': 'Rules', 't': 'USCIS changed its page: ' + n, 'u': u, 's': 'USCIS'})
    seen, L, lim = set(), [], (today - D.timedelta(days=120)).isoformat()
    for x in sorted(news + prev, key=lambda x: x['d'], reverse=True):
        k = re.sub(r'\W+', '', x['t'].lower())
        if k in seen or x['d'] < lim or x['d'] > (today + D.timedelta(days=1)).isoformat() or re.search(SKIP, x['t'], re.I): continue
        seen.add(k); L.append(x)
    assert L or not prev, 'no news left'
    json.dump({'at': D.datetime.now(D.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), 'old': bad, 'uscis': str(today) if len([n for n in bad if n not in ('Murthy', 'India dates')]) < 8 else old.get('uscis'), 'chart': ch, 'india': ind, 'pages': pages, 'news': L[:40]}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('Immigration:', len(L), 'items; not read:', ', '.join(bad) or 'none')
if __name__ == '__main__': main()
