#!/usr/bin/env bash
# Daily: read fresh gas, coupons, GORUCK, local sales, sale dates and hot deals, then publish live.json only. About 90 seconds.
cd "$(dirname "$0")/.." || exit 1
git checkout -q main && git pull -q --rebase origin main || { echo "LIVE: could not get the newest files"; exit 1; }
python3 tools/update_live.py || { git checkout -q -- live.json; echo "LIVE: nothing could be read, page left as it was"; exit 1; }
python3 -c "import json;d=json.load(open('live.json'));assert len(d['cal']['L'])>60 and d['updated']" || { git checkout -q -- live.json; echo "LIVE: check failed, page left as it was"; exit 1; }
git add live.json; git diff --cached --quiet || git commit -qm "Deals: daily refresh" -- live.json
for i in 1 2 3; do git push -q origin main && { echo "LIVE: published"; exit 0; }; sleep 5; git pull -q --rebase origin main; done
echo "LIVE: could not publish"; exit 1
