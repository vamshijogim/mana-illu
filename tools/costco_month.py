#!/usr/bin/env python3
"""Costco's own list of this month's warehouse savings -> costco_month.json. Run every morning by tools/auto_deals.sh. No AI, no key, one page a day.
Every row is copied from the official page: name, size, final price, dollars off, limit, item number, dates. A row without a clear price AND dollars off is left out.
Nothing readable = the old file stays, and its rows end by themselves on their last day.   Test: costco_month.py --test   From a saved page: costco_month.py page.html"""
import datetime as dt, html, json, os, re, subprocess, sys
from zoneinfo import ZoneInfo
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); URL = "https://www.costco.com/warehouse-savings.html"
KIND = [("Food", r"yogurt|protein|snack|cheese|milk|egg|juice|water|coffee|tea\b|cereal|bar\b|bars\b|chips|cracker|cookie|nut|almond|cashew|pistachio|rice|pasta|sauce|soup|fruit|berr|vegetable|salad|chicken|beef|pork|turkey|sausage|salmon|shrimp|fish|bread|bagel|tortilla|frozen|pizza|chocolate|candy|granola|oat|honey|oil\b|drink|soda|energy|dumpling|potsticker|hummus|butter|waffle|popcorn|sparkling|kombucha|creatine|broth|noodle|ramen|seaweed|fries|bacon|ham\b|meatball|burrito|creamer|avocado|syrup|seasoning|olive"),
        ("Health and beauty", r"vitamin|supplement|capsule|tablet|softgel|gumm|probiotic|toothpaste|toothbrush|oral|floss|shampoo|conditioner|lotion|cream\b|serum|sunscreen|deodorant|razor|cartridge|shav|allergy|pain|cold|flu\b|omega|collagen|melatonin|contact|eye|makeup|skin|body wash|soap|pads|tampon|underwear for|depend|poise|zyrtec|advil|tylenol|mouthwash|hair"),
        ("Home", r"paper|tissue|towel|detergent|cleaner|cleaning|dish|trash|bag|wipe|laundry|softener|battery|batteries|bulb|filter|air |vacuum|mattress|pillow|sheet|blanket|rug|pan\b|cookware|knife|storage|container|foil|wrap|candle|diaper|litter|dog|cat\b|pet\b|tire|tool|ladder|shelf|lamp|cooler|fryer|blender|mixer"),
        ("Clothes", r"men's|women's|ladies|youth|kids|boys|girls|sock|pant|legging|jogger|jacket|shirt|tee\b|hoodie|shoe|boot|slipper|bra\b|underwear|short|sweater|pajama|robe|glove"),
        ("Tech", r"tv\b|laptop|computer|monitor|headphone|earbud|speaker|camera|phone|ipad|macbook|tablet|watch|printer|router|charger|soundbar|console")]
def kind(n):
    n = n.lower().replace("’", "'")
    if re.search(r"\bdogs?\b|\bcats?\b|\bpets?\b", n): return "Home"
    if re.search(r"protein|yogurt|shake|shots|udon|ravioli|creatine", n): return "Food"
    if re.search(r"sofa|sectional|recliner|sink|faucet|shower|toilet|mattress|chair|table\b|desk|bed\b", n): return "Home"
    for k in (KIND[3], KIND[1], KIND[4], KIND[2], KIND[0]) if re.search(KIND[3][1], n) else (KIND[1], KIND[4], KIND[2], KIND[0]):
        if re.search(k[1], n): return k[0]
    return "Other"
def clean(s): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s or ""))).replace("<", "").replace(">", "").strip()
def day(m, d, y): return dt.date(2000 + int(y) if int(y) < 100 else int(y), int(m), int(d)).isoformat()
def read(h, today):
    h = re.sub(r"<script.*?</script>", "", h, flags=re.S); L, seen = [], set()
    top = re.search(r"Valid (\d{1,2})/(\d{1,2})/(\d{2,4})\s*[-–]\s*(\d{1,2})/(\d{1,2})/(\d{2,4})", h); assert top, "no dates on the page"
    b0, e0 = day(*top.groups()[:3]), day(*top.groups()[3:]); assert b0 <= e0 and (dt.date.fromisoformat(e0) - dt.date.fromisoformat(b0)).days < 70, "dates look wrong"
    for t in re.split(r'(?=<div class="[^"]*MuiGrid-root[^"]*MuiGrid-grid)', h):
        n = re.search(r'-item-description">(.*?)</div></div></div>', t, re.S); a = re.search(r'prices_append_text">(.*?)</div>', t, re.S) or re.search(r'append_text">(.*?)</div>', t, re.S); p = re.search(r'prices_and_percentages_prices">(.*?)</p>', t, re.S)
        if not (n and a and p): continue
        name, a, p = clean(n[1]), clean(a[1]), clean(p[1]).replace(" ", ""); off = re.search(r"After \$([\d,]+(?:\.\d\d)?) OFF", a, re.I); pr = re.fullmatch(r"\$([\d,]+(?:\.\d\d)?)", p); item = re.search(r">Item (\d{3,8})<", t); u = re.search(r'href="(https://www\.costco\.com/(?:p/-/[^"?]*|[^"?]*\.product\.)\d+(?:\.html)?)"', t)
        if not (off and pr and 3 < len(name) <= 120): continue
        P, O = float(pr[1].replace(",", "")), float(off[1].replace(",", "")); size = clean((re.search(r'mui-1upc632"><div[^>]*mui-17ue058[^>]*>(.*?)</div>', t, re.S) or ["", ""])[1]); lim = re.search(r">(Limit \d+)", t); k = item[1] if item else name
        if not (0.5 <= P <= 10000 and 0 < O <= 5000) or k in seen: continue
        seen.add(k); own = re.search(r"Valid (\d{1,2})/(\d{1,2})/(\d{2,4})\s*[-–]\s*(\d{1,2})/(\d{1,2})/(\d{2,4})", t)
        L.append({"t": name, "z": size[:60], "p": P, "off": O, "k": kind(name), "u": html.unescape(u[1]) if u else URL, **({"i": item[1]} if item else {}), **({"l": lim[1]} if lim else {}), **({"where": "warehouse only"} if re.search(r"warehouse[- ]only|in warehouse only", t, re.I) else {}), **({"b": day(*own.groups()[:3]), "e": day(*own.groups()[3:])} if own and own[0] != top[0] else {})})
    assert len(L) >= 8, "only %d rows" % len(L); return {"at": today, "b": b0, "e": e0, "src": URL, "L": L}
def test():
    T = lambda n, p, a, i: '<div class="MuiGrid-root MuiGrid-grid-sm-6"><div id="x-item-description"><div><div>%s</div></div></div><div>Item %s</div><p data-testid="Text_prices_and_percentages_prices"><span>$</span><span>%s</span><span>.</span><span>99</span></p><div data-testid="Text_prices_and_percentages_append_text">%s</div></div>' % (n, i, p, a)
    h = "Valid 12/21/26 - 1/18/27" + "".join(T("Greek Yogurt %d &amp; Co" % i, 9 + i, "After $5 OFF", 100 + i) for i in range(9)) + T("No discount", 5, "", 900) + T("Percent", 5, "After 20% OFF", 901) + T("Greek Yogurt twice", 9, "After $5 OFF", 100)
    r = read(h, "2026-12-24"); assert len(r["L"]) == 9 and r["L"][0]["p"] == 9.99 and r["L"][0]["off"] == 5 and r["L"][0]["t"] == "Greek Yogurt 0 & Co" and r["e"] == "2027-01-18" and r["L"][0]["k"] == "Food"
    for bad in ("", h.replace("Valid", ""), "Valid 1/1/27 - 1/9/27"):
        try: read(bad, "2026-12-24"); raise SystemExit("bad page was accepted")
        except AssertionError: pass
    print("rules right")
if __name__ == "__main__":
    if "--test" in sys.argv: test(); sys.exit()
    try:
        if len(sys.argv) > 1: h = open(sys.argv[1], encoding="utf8", errors="ignore").read()
        else:
            r = subprocess.run(["curl", "-sSL", "-m", "40", "--compressed", "--fail", "-A", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36", URL], capture_output=True, text=True, errors="ignore"); assert r.returncode == 0, "page not reachable: " + r.stderr[:80]; h = r.stdout
        j = read(h, dt.datetime.now(ZoneInfo("America/Chicago")).date().isoformat())
    except Exception as e: sys.exit("COSTCO MONTH kept as it was: %s %s" % (type(e).__name__, str(e)[:120]))
    json.dump(j, open(os.path.join(ROOT, "costco_month.json"), "w", encoding="utf8"), ensure_ascii=False, indent=0); print("COSTCO MONTH:", len(j["L"]), "prices,", j["b"], "to", j["e"])
