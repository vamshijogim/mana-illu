"""Puts the sale prices of learn-hub/fliers.json (weekly fliers read by the free Google AI) into deals.json. Runs in tools/auto_deals.sh.
A price a person or Claude already entered for that store and week stays. The whole file is published only when check_deals.py says it is safe."""
import copy, datetime as dt, json, os, sys, urllib.request
from zoneinfo import ZoneInfo
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_deals
def merge(old, fl, T):
    new = copy.deepcopy(old); new['updated'] = T; n = 0; R = {g['g']: g for g in new['groceries']}
    for g in new['groceries']: g['o'] = [o for o in g['o'] if not o.get('e') or o['e'] >= T]
    if fl.get('v') != 3: return new, 0
    for s in fl['S'].values():
        if s['e'] < T or s['st'] not in new['stores']: continue
        for x in s['L']:
            g = R.get(x['g'])
            if not g or len(g['o']) >= 9 or any(o['st'] == s['st'] and o.get('e') and o['e'] >= s['b'] and (o.get('b') or o['c']) <= s['e'] for o in g['o']): continue
            g['o'].insert(0, {'st': s['st'], 'p': x['p'], 'u': x['u'], 'b': s['b'], 'e': s['e'], 'c': min(s['c'], T), 'n': ('Flier, read by AI. ' + x.get('w', '').capitalize()).strip()}); n += 1
    return new, n
if __name__ == '__main__':
    T = dt.datetime.now(ZoneInfo('America/Chicago')).date().isoformat(); old = json.load(open('deals.json', encoding='utf8'))
    fl = json.load(open(sys.argv[1], encoding='utf8')) if len(sys.argv) > 1 else json.load(urllib.request.urlopen('https://vamshijogim.github.io/learn-hub/fliers.json', timeout=30))
    new, n = merge(old, fl, T); bad = check_deals.run(old, new, T)
    if bad: print('Flier prices not used:', bad[:5]); sys.exit(1)
    if n: json.dump(new, open('deals.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print('flier prices added', n)
