#!/usr/bin/env python3
"""Grocery prices from the stores' own pages -> deals.json. Run every morning by tools/auto_deals.sh, after merge_fliers.py. No AI, no key.
Desi Mandi: the store's own weekly ad as data, used only between its first and last day. Costco: rows of costco_month.json that ARE an item on the grocery list.
Patel Brothers: prints a line when its promotions page has a flier for a Texas store near home (none so far). Published only when check_deals.py says it is safe.   Test: --test"""
import copy, datetime as dt, html, json, os, re, subprocess, sys
from zoneinfo import ZoneInfo
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import check_deals
# name on the grocery list -> how a store writes it, and what it must not be
ITEM = [("Whole moong (also for sprouts)", r"moong whole|whole moong|sabut moong", r"split"), ("Moong dal", r"moong dal|moong split", r"whole|sabut|snack|chilka"), ("Toor dal", r"toor dal|tur dal|arhar", ""), ("Chana dal", r"chana dal", "snack|masala"), ("Urad dal", r"urad", r"papad|flour"), ("Rajma", r"rajma|kidney bean", "masala|canned|curry"),
        ("Alasande (black-eyed peas)", r"black.?eye|lobia|chori", "canned"), ("Idli rava", r"idli rava", ""), ("Dosa rice", r"(dosa|idli) rice", ""), ("Ragi flour", r"ragi (flour|atta)", ""), ("Jowar flour", r"jowar (flour|atta)", ""), ("Thick poha", r"poha.*thick|thick poha", ""), ("Cardamom", r"cardamom", "tea|powder"), ("Saunf", r"saunf|fennel seed", "tea"),
        ("Soya chunks", r"soya chunk", ""), ("Peanuts", r"\bpeanuts\b", "butter|oil|bar|roasted|candy|chikki"), ("Paneer", r"\bpaneer\b", "masala|tikka|curry|paratha|pizza|roll|biryani|makhani|mix"), ("Tofu", r"\btofu\b", "noodle|soup"), ("Buttermilk", r"buttermilk|chaas", "pancake|mix|powder"), ("Oats", r"\b(rolled|old fashioned|quick|steel cut) oats\b", "milk|bar|cookie|overnight"),
        ("Eggs", r"\beggs\b", "chocolate|noodle|kinder|toy"), ("Whey", r"\bwhey protein\b", "bar|shake|goat"), ("Vinegar", r"\bvinegar\b", "chips|gumm"), ("Chicken breast", r"chicken breasts?\b", "canned|bulk box|marinated|breaded|nugget|cooked|curry|plate|biryani"), ("Cucumber", r"cucumber", "case|wholesale|juice|pickle"), ("Tomatoes", r"\btomato(es)?\b", "sauce|paste|ketchup|soup|case|wholesale|sun"),
        ("Onions", r"\b(red|yellow|white) onions?\b|^onions?\b|indian onion", "green|ring|case|wholesale|powder|fried"), ("Spinach (palak)", r"\bspinach\b|\bpalak\b", "paneer|dip|case|wholesale|frozen"), ("Coriander", r"cilantro|coriander (leaves|bunch)|fresh coriander", "powder|seed|chutney"), ("Curry leaves", r"curry leaves", "powder"), ("Lemon", r"\blemons?\b|\blimes?\b", "juice|rice|pickle|soda|case|wholesale|tea"),
        ("Coconut", r"(fresh|whole) coconut\b", "oil|milk|water"), ("Capsicum", r"bell pepper|capsicum", "case|wholesale"), ("Cauliflower", r"cauliflower", "case|wholesale|rice"), ("Broccoli", r"broccoli", "case|wholesale|soup"), ("Gongura", r"gongura", "pickle"), ("Beans", r"\b(green|french|indian) beans?\b", "case|wholesale|can")]
def named(t):
    t = t.lower()
    if re.search(r"\d+ ?ct case|bulk|wholesale", t): return ""
    return next((g for g, y, n in ITEM if re.search(y, t) and not (n and re.search(n, t))), "")
def size(u): return re.sub(r"\s+", " ", re.sub(r"[^A-Za-z0-9./ ]", " ", re.sub(r"\([^)]*\)", " ", str(u or "")))).strip().lower().replace("each head", "each")[:30]
BR = ["Laxmi", "Deep", "Swad", "Desi Mandi", "Aara", "Jiva Organics", "Nanak", "Gopi", "Haldiram's", "Aashirvaad", "Tata Sampann", "MTR", "24 Mantra", "Shan", "Kirkland Signature"]
def brand(t): # the brand as the ad writes it; the shopping list shows it (addons/brands.js)
    b = next((b for b in BR if str(t).lower().startswith(b.lower())), ""); return {"n": "Brand: " + b} if b else {}
def mandi(j, T):
    f = j.get("flyer") or {}; b, e = str(f.get("validFrom"))[:10], str(f.get("validTo"))[:10]
    if f.get("status") != "PUBLISHED" or not (re.fullmatch(r"\d{4}-\d\d-\d\d", b) and re.fullmatch(r"\d{4}-\d\d-\d\d", e)): return [], "no ad"
    if not b <= T <= e: return [], "its ad ran %s to %s, not used" % (b, e)
    out = {}
    for x in j.get("items") or []:
        g, u, p = named(str(x.get("name"))), size(x.get("uom")), x.get("price")
        if g and u and isinstance(p, (int, float)) and not isinstance(p, bool) and .1 <= p <= 120 and (g not in out or p < out[g]["p"]): out[g] = {"st": "mandi", "p": round(p, 2), "u": u, "b": b, "e": e, "c": T, **brand(x["name"])}
    return list(out.items()), "%d prices" % len(out)
def costco(m, T):
    out = {}
    for x in m.get("L", []):
        g, b, e = named(x["t"]), x.get("b") or m["b"], x.get("e") or m["e"]
        if g and x["k"] == "Food" and b <= T <= e and x["p"] <= 120 and g not in out: out[g] = {"st": "costco", "p": x["p"], "u": size(x.get("z")) or "pack", "b": b, "e": e, "c": T, "n": "Costco warehouse savings", **brand(x["t"])}
    return list(out.items()), "%d on the grocery list" % len(out)
def put(old, R, T):
    new = copy.deepcopy(old); new["updated"] = T; G = {g["g"]: g for g in new["groceries"]}; n = 0
    for g, o in R:
        if g not in G: continue
        L = G[g]["o"] = [x for x in G[g]["o"] if not (x["st"] == o["st"] and x.get("e"))]
        if len(L) < 10: L.insert(0, o); n += 1
    return new, n
def patel(h):
    out = []
    for b in re.split(r'store-promo-list-item', h)[1:]:
        A = " ".join(html.unescape(x) for x in re.findall(r'promo-location-address">(.*?)<', b)); im = re.search(r'src="(https://cdn\.prod\.website-files\.com/[^"]+)"[^>]*class="store-promo-img', b)
        if re.search(r"(Plano|Frisco|McKinney|Irving|Allen)\b.*(Texas|TX)", A) and im: out.append(im[1])
    return out
def get(u): r = subprocess.run(["curl", "-sSL", "-m", "30", "--compressed", "--fail", u], capture_output=True, text=True, errors="ignore"); assert r.returncode == 0, "not reachable"; return r.stdout
def test():
    F = {"flyer": {"status": "PUBLISHED", "validFrom": "2026-12-20", "validTo": "2026-12-26"}, "items": [{"name": n, "price": p, "uom": u} for n, p, u in (("Laxmi Moong Whole (Sabut Moong Dal)", 5.99, "4 LB Bag"), ("Laxmi Chana Dal (Split Bengal Gram)", 4.99, "4 LB Bag"), ("Fresh Seedless English Cucumber (Save 67%)", .99, "Each"), ("English Cucumber Wholesale Case (12 CT Box)", 11.99, "12 CT Box"), ("Fresh Green Onion / Scallions", .79, "Per Bunch"), ("Laxmi Cold Pressed Peanut Oil (5 L)", 24.99, "5 L Jug"), ("Raw Marinated Chicken Breast", 6.99, "Per LB"), ("Fresh Halal Boneless Chicken Breast", 5.99, "Per LB"), ("Fresh Halal Boneless Chicken Breast Bulk Box", 299.99, "25 KG Box"))]}
    R, _ = mandi(F, "2026-12-24"); assert [(g, o["p"], o["u"]) for g, o in R] == [("Whole moong (also for sprouts)", 5.99, "4 lb bag"), ("Chana dal", 4.99, "4 lb bag"), ("Cucumber", .99, "each"), ("Chicken breast", 5.99, "per lb")], R
    assert mandi(F, "2026-12-27")[0] == [] and mandi({}, "2026-12-24")[0] == [] and named("Orgain Organic Protein Powder") == "" and named("Kirkland Organic Eggs") == "Eggs"
    P = lambda a: 'store-promo-list-item"><p class="promo-location-address">%s</p><img src="https://cdn.prod.website-files.com/a/b.avif" class="store-promo-img deals">' % a
    assert patel(P("Boston, Massachusetts")) == [] and len(patel(P("6205 Coit Rd, Plano, Texas 75024"))) == 1; print("rules right")
if __name__ == "__main__":
    if "--test" in sys.argv: test(); sys.exit()
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); T = dt.datetime.now(ZoneInfo("America/Chicago")).date().isoformat(); R = []
    for n, f in (("Desi Mandi", lambda: mandi(json.loads(get("https://desimate.app/api/flyerify/latest")), T)), ("Costco", lambda: costco(json.load(open("costco_month.json", encoding="utf8")), T))):
        try: L, say = f(); R += L; print("STORE", n + ":", say)
        except Exception as e: print("STORE", n + ": not read,", type(e).__name__, str(e)[:80])
    try: P = patel(get("https://www.patelbros.com/store-promotions")); print("STORE Patel Brothers: Texas flier FOUND " + P[0] if P else "STORE Patel Brothers: no Texas flier on its page")
    except Exception as e: print("STORE Patel Brothers: not read,", type(e).__name__)
    old = json.load(open("deals.json", encoding="utf8")); new, n = put(old, R, T)
    if n:
        bad = check_deals.run(old, new, T)
        if bad: sys.exit("STORE prices not used: " + "; ".join(bad[:4]))
        json.dump(new, open("deals.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print("STORE prices added", n)
