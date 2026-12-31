#!/usr/bin/env bash
# Daily deals refresh, run by GitHub itself (.github/workflows/deals.yml). No AI and no keys.
# Publishes live.json (the deals) and auto.json (when it ran, and which parts could not be read).
cd "$(dirname "$0")/.." || exit 1
timeout 400 python3 tools/item_deals.py || true   # first: the other tools read its list
python3 tools/sd_pool.py update_live_v2 | tee /tmp/deals.log
[ "${PIPESTATUS[0]}" = 0 ] || { git checkout -q -- live.json; echo "Nothing could be read; the page stays as it was"; exit 1; }
python3 - <<'P' || { git checkout -q -- live.json auto.json; echo "Check failed; the page stays as it was"; exit 1; }
import json, re
d = json.load(open('live.json', encoding='utf-8')); assert len(d['cal']['L']) > 60 and re.match(r'\d{4}-\d\d-\d\dT', d['updated'])
log = open('/tmp/deals.log', encoding='utf-8').read()
bad = [x.strip() for x in re.search(r'problems: (.*)', log)[1].split(',') if x.strip() != 'none'] + ['fun ' + x for x in re.findall(r'KEPT OLD: fun (\w+)', log)]
json.dump({'deals': {'at': d['updated'], 'of': 14, 'old': bad}}, open('auto.json', 'w', encoding='utf-8'))
P
git config user.name "github-actions[bot]"; git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
python3 tools/merge_fliers.py || true   # grocery sale prices read from the weekly fliers on GitHub
python3 tools/costco_gas.py || true
python3 tools/costco_month.py || true   # Costco's own list of this month's warehouse prices
python3 tools/store_prices.py || true   # Desi Mandi's own ad, Costco items on the grocery list, watch for a Patel Texas flier
timeout 120 python3 tools/clips.py || git checkout -q -- clips.json   # Great Clips coupons, read from Great Clips' own pages
timeout 150 python3 tools/immig_news.py || git checkout -q -- immig.json
timeout 200 python3 tools/details.py || true
timeout 400 python3 tools/near.py || true   # car washes, oil change, salons... near home, for the search box
timeout 420 python3 tools/check_links.py || true
git add links.json 2>/dev/null; git add clips.json 2>/dev/null; git add near.json 2>/dev/null; git add deals.json detail.json live.json auto.json costco.json costco_month.json items.json hot.json immig.json; git diff --cached --quiet || git commit -qm "Deals: daily refresh by GitHub"
for i in 1 2 3; do git push -q origin HEAD:main && ok=1 && break; sleep 5; git pull -q --rebase -X theirs origin main; done
[ "$ok" = 1 ] || { echo "Could not publish"; exit 1; }
# more than half the parts unread = show the run as failed, so GitHub emails the owner
python3 -c "import json,sys;o=json.load(open('auto.json'))['deals']['old'];print('Published. Parts kept from before:', ', '.join(o) or 'none');sys.exit(len(o)>7)"
