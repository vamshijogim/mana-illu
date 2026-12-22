#!/usr/bin/env python3
"""Daily reading for the Deals page: gas prices, GORUCK, local sales, store sale dates, coupons and hot deals -> live.json.
Run: python3 tools/update_live.py     (about a minute, no keys, no AI)
Every part is read from a public page and checked. A part that cannot be read keeps its last good copy with its own date,
and the page hides anything too old. Nothing is ever estimated. If a site refuses, it is left alone."""
import concurrent.futures as cf, datetime as dt, html, json, os, re, subprocess, sys, time
from zoneinfo import ZoneInfo
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(HERE, "live.json")
NOW = dt.datetime.now(ZoneInfo("America/Chicago")); TODAY = NOW.date(); D = TODAY.isoformat(); STAMP = NOW.strftime("%Y-%m-%dT%H:%M")
def get(u, tries=2):
    for i in range(tries):
        r = subprocess.run(["curl", "-sL", "-m", "25", "--compressed", "--fail", u], capture_output=True)
        if r.returncode == 0 and r.stdout: return r.stdout.decode("utf-8", "ignore")
        time.sleep(2)
    raise RuntimeError("could not read " + u)
def txt(s): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()
def ok(p, lo=1.5, hi=7): p = round(float(p), 3); assert lo < p < hi, p; return p

# ---- Gas: Costco's own price service, AAA's Dallas average, and an area list by chain
COSTCO = [("664", "Costco East Plano", "3800 N Central Expy, Plano"), ("684", "Costco West Plano", "1701 Dallas Pkwy, Plano"), ("1097", "Costco Frisco", "11220 Dallas Pkwy, Frisco")]
AREAS = ["plano", "allen", "frisco", "mckinney", "richardson"]
def gas():
    g = {"at": STAMP, "costco": [], "areas": []}
    for w, n, a in COSTCO:
        try:
            j = json.loads(get("https://www.costco.com/AjaxGetGasPricesService?warehouseid=" + w))[w]
            g["costco"].append({"n": n, "a": a, "r": ok(j["regular"]), "p": ok(j["premium"])})
        except Exception as e: print("gas", n, e)
        time.sleep(1)
    s = txt(get("https://gasprices.aaa.com/?state=TX")); i = s.index(" Dallas Regular"); b = s[i:i + 420]
    rows = dict((k, re.search(k + r" Avg\. \$([\d.]+) \$[\d.]+ \$([\d.]+)", b)) for k in ("Current", "Yesterday", "Week Ago", "Month Ago"))
    day = re.search(r"Texas Avg\. \$[\d.]+ Price as of (\d+)/(\d+)/(\d+)", s)
    g["aaa"] = {"d": "20%s-%02d-%02d" % (day[3], int(day[1]), int(day[2])), "now": ok(rows["Current"][1]), "prem": ok(rows["Current"][2]), "yday": ok(rows["Yesterday"][1]), "week": ok(rows["Week Ago"][1]), "month": ok(rows["Month Ago"][1])}
    for c in AREAS:
        try:
            s = get("https://txgasprices.net/gas-prices/%s-tx/" % c)
            L = [(html.unescape(n), float(r)) for n, r in re.findall(r'data-chain="([^"]+)" data-regular="([\d.]+)"', s)]
            # an area list that is far from AAA's average is an old copy: leave it out
            if L and abs(min(r for _, r in L) - g["aaa"]["now"]) < 0.45: g["areas"].append({"c": c.replace("mckinney", "McKinney").title() if c != "mckinney" else "McKinney", "L": [[n, r] for n, r in L if n not in ("Costo", "Costco") and abs(r - g["aaa"]["now"]) < 0.6][:8]})
            else: print("gas area left out (old):", c, L[:1])
        except Exception as e: print("gas", c, e)
    assert g["costco"] or g["areas"]; return g

# ---- GORUCK: their own Deals list
def goruck():
    out = []
    for p in json.loads(get("https://www.goruck.com/collections/deals/products.json?limit=250"))["products"]:
        ty = p["product_type"]
        if re.search(r"Patch|Laces|Lifestyle|Seconds|Add-On|Pouch", ty): continue
        v = [x for x in p["variants"] if x["available"] and x.get("compare_at_price") and float(x["compare_at_price"]) > float(x["price"])]
        if not v: continue
        shoe = ty == "Footwear"
        if shoe and len({x["option1"] for x in v} | {x.get("option2") for x in v}) < 7: continue   # last odd sizes only
        b = min(v, key=lambda x: float(x["price"])); pr, was = float(b["price"]), float(b["compare_at_price"])
        out.append({"t": p["title"].strip(), "g": "Shoes" if shoe else "Clothes" if re.search("Tops|Bottoms|Hats|Socks", ty) else "Rucks and gear", "p": pr, "was": was, "u": "https://www.goruck.com/products/" + p["handle"], "n": len(v)})
    out.sort(key=lambda x: (x["g"] != "Rucks and gear", -(x["was"] - x["p"]))); assert out
    pick, cnt = [], {}
    for x in out:
        if cnt.get(x["g"], 0) < {"Rucks and gear": 12, "Shoes": 5, "Clothes": 9}[x["g"]]: pick.append(x); cnt[x["g"]] = cnt.get(x["g"], 0) + 1
    return {"d": D, "L": pick, "all": len(out)}

# ---- Local estate and moving sales, in person, within about 15 miles. City only: no street addresses of private homes here.
NEAR = r"Plano|Allen|Frisco|Mc ?kinney|Richardson|Garland|Wylie|Murphy|Sachse|Fairview|Lucas|Parker|The Colony|Carrollton|Lewisville|Addison|Prosper|Little Elm|Rowlett"
def local():
    out = []
    for raw in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', get("https://www.estatesales.net/TX/Plano/75025"), re.S):
        try: j = json.loads(raw)
        except Exception: continue
        if j.get("@type") != "SaleEvent" or "Offline" not in j.get("eventAttendanceMode", ""): continue
        ad = j["location"].get("address", {}); city = ad.get("addressLocality", ""); z = ad.get("postalCode", "")
        if not re.fullmatch(NEAR, city, re.I) and z not in ("75248", "75252", "75287"): continue
        a, b = (dt.datetime.fromisoformat(j[k].replace("Z", "+00:00")).astimezone(ZoneInfo("America/Chicago")) for k in ("startDate", "endDate"))
        n = txt(j["name"]).strip("~*! "); n = n.capitalize() if n.isupper() or sum(c.isupper() for c in n) > len(n) * .6 else n
        out.append({"t": re.sub(r"!{2,}", "!", n)[:90], "c": "%s %s" % (city.title().replace("Mckinney", "McKinney"), z), "k": j.get("description", "Estate Sale")[:24], "b": a.date().isoformat(), "h": a.strftime("%-I:%M %p").replace(":00", ""), "e": b.date().isoformat(), "u": j["url"]})
    return {"d": D, "L": sorted(out, key=lambda x: x["b"])[:15]}

# ---- Store sale dates for the next 12 months. A = the store announced it, E = expected from last year's date
KIND = {"Clothes and shoes": "Old Navy|Gap|Banana Republic|J.Crew|Levi's|Uniqlo|H&M|American Eagle|Aerie|Hollister|Abercrombie & Fitch|Tommy Hilfiger|Calvin Klein|Ralph Lauren|DSW|Skechers|Converse|Vans|Crocs|Clarks|Brooks Brothers|Jos. A. Bank|Carter's|Coach|Coach Outlet|Kate Spade|Michael Kors|Tory Burch|Ann Taylor|LOFT",
  "Sports": "Academy Sports + Outdoors|Dick's Sporting Goods|REI|Nike|Adidas|Under Armour|New Balance|Hoka|ASICS|Lululemon|Athleta|Gymshark|Fabletics|Foot Locker|The North Face|Patagonia|Columbia|Cabela's|L.L.Bean",
  "Big stores": "Target|Walmart|Costco|Sam's Club|Kohl's|Macy's|JCPenney|Nordstrom|Nordstrom Rack|Dillard's|TJ Maxx|Marshalls|Ross 49 Cent Sale|Prime Day|Prime Big Deal Days|Amazon Big Spring Sale|Wayfair Way Day|After Christmas Sales",
  "Home": "Home Depot|Lowe's|IKEA|Ashley Furniture|Rooms To Go|Mattress Firm|KitchenAid|Le Creuset|Harbor Freight|Ace Hardware|Crate & Barrel|Pottery Barn|Williams Sonoma|Yankee Candle|Discount Tire",
  "Tech and books": "Best Buy|Samsung|Dell|HP|Lenovo|Barnes & Noble|Michaels", "Beauty": "Sephora|Ulta Beauty|Bath & Body Works"}
KOF = {n: k for k, v in KIND.items() for n in v.split("|")}
def cal():
    def day(s, y): return dt.datetime.strptime(s + " " + y, "%b %d %Y").date()
    out, seen = [], set(); s = get("https://nextsaledate.com/sale-calendar/")
    for sec in re.split(r"<h2", s)[1:]:
        h = re.search(r"(January|February|March|April|May|June|July|August|September|October|November|December) (20\d\d)", txt(sec[:400]))
        if not h: continue
        for n, when, name, st in re.findall(r'<tr><th scope="row">(.*?)</th><td[^>]*>(.*?)</td><td>(.*?)</td><td>(.*?)</td></tr>', sec, re.S):
            n, when, name, st = map(txt, (n, when, name, st))
            if n not in KOF or st == "Holiday": continue
            m = re.fullmatch(r"([A-Z][a-z]{2} \d+)(?:, (\d{4}))?(?: to ([A-Z][a-z]{2} \d+)(?:, (\d{4}))?)?", when)
            if not m: continue
            a = day(m[1], m[2] or h[2]); b = day(m[3], m[4] or m[2] or h[2]) if m[3] else None
            if b and b < a: b = b.replace(year=b.year + 1)
            if (b or a + dt.timedelta(days=0 if a > TODAY else 14)) < TODAY: continue
            if re.search("Black Friday|Cyber", name) and a.month not in (10, 11): continue   # an old banner the store left up
            if name.isupper(): name = name.capitalize()
            if n == "After Christmas Sales": n, name = name.split()[0], "After-Christmas clearance"
            if n == "Ross 49 Cent Sale": n, name = "Ross", "49¢ clearance (Ross never announces it)"
            k = (n, a.isoformat()[:7], re.sub(r"\W", "", name.lower())[:10])
            if k in seen: continue
            seen.add(k); out.append({"n": n, "k": KOF.get(n, "Big stores"), "b": a.isoformat(), **({"e": b.isoformat()} if b else {}), "t": re.split(r" / ", name)[0][:60], "s": "E" if st == "Expected" else "A"})
    assert len(out) > 60, len(out); return {"d": D, "L": sorted(out, key=lambda x: x["b"])}

# ---- Hot deals checked in the last 2 days, from DealNews. Unknown sellers, adverts, knives and e-bikes are left out.
SHOPS = r"Amazon|Walmart|Target|Costco|Sam's Club|Best Buy|Dick's Sporting Goods|Academy|REI|Nike|adidas|Under Armour|New Balance|Kohl's|Macy's|Nordstrom Rack|Nordstrom|Old Navy|Gap|JCPenney|lululemon|Columbia|Crocs|Skechers|Home Depot|Lowe's|Woot|Ace Hardware|Scheels|Lenovo|Dell|HP|Apple|Samsung|eBay|Staples|Levi's|Finish Line|Eddie Bauer|Lands' End|IKEA"
def hot():
    out, seen = [], set()
    for cat, u in (("sport", "https://www.dealnews.com/c211/Sports-Fitness/"), ("clothes", "https://www.dealnews.com/c202/Clothing-Accessories/"), ("home", "https://www.dealnews.com/c196/Home-Garden/"), ("tech", "https://www.dealnews.com/c142/Electronics/")):
        n = 0
        for b in re.split(r'<div id="auto-id-\d+" class="content-media', get(u))[1:]:
            i = re.search(r'data-id="(\d+)" data-type="OFFER"', b); ka = re.search(r'class="key-attribute [^>]*>(.*?)</div>', b, re.S); ti = re.search(r'title="([^"]+)">\s*<a class="title-link"', b); ca = re.search(r'<div class="callout [^>]*>(.*?)</div>', b, re.S)
            if not (i and ka and ti and ca) or i[1] in seen: continue
            shop, _, ver = txt(ka[1]).partition(" · "); t = txt(ti[1]); c = txt(ca[1]); body = txt(b)
            if "sponsored" in body.lower() or not re.match(SHOPS, shop, re.I) or not re.search(r"(hr|min)s? ago|1 day ago", ver) or re.search(r"kni(fe|ves)|rifle|scope|e-?bike|scooter|holster|ammo|refurb|vape|beer|wine|lingerie|toy|lego|mini hockey", t, re.I): continue
            cp = re.search(r'data-coupon="([A-Za-z0-9]{3,16})"', b); r = None
            m = re.match(r"\$([\d,]+(?:\.\d\d)?)(?: \$([\d,]+(?:\.\d\d)?))?$", c); r = {"c": cat, "t": t[:110], "st": re.sub(r"!? An Amazon Company", "", shop), "u": "https://www.dealnews.com/lw/click.html?20,2," + i[1], "d": D}
            if cp: r["code"] = cp[1]
            if m: r["p"] = float(m[1].replace(",", "")); m[2] and r.update(was=float(m[2].replace(",", "")))
            elif re.search(r"% off", c): r["off"] = re.sub(r"free shipping.*", "", c)[:40].strip()
            else: continue
            e = re.search(r"(?:ends?|through|until|expires?) (?:on )?(January|December|February|March|April|May|June|July|August|September|October|November) (\d+)", body)
            if "Ends Today" in body: r["e"] = D
            elif e:
                x = dt.datetime.strptime("%s %s %d" % (e[1], e[2], TODAY.year), "%B %d %Y").date(); x = x.replace(year=x.year + 1) if x < TODAY - dt.timedelta(days=60) else x
                if x < TODAY: continue
                r["e"] = x.isoformat()
            seen.add(i[1]); out.append(r); n += 1
            if n == 12: break
        time.sleep(2)
    assert out; return {"d": D, "L": out}

# ---- Coupons. Codes: only ones DealNews re-checked in the last 3 days. Great Clips: read from Great Clips' own offer page, or not shown.
CSTORES = [("Amazon", "s313/Amazon"), ("Nike", "s1186/Nike"), ("adidas", "s870/adidas"), ("Kohl's", "s1009/Kohls"), ("Macy's", "s288/Macys"), ("JCPenney", "s320/JCPenney"), ("Under Armour", "s2658/Under-Armour"), ("DICK'S", "s355/Dicks-Sporting-Goods"), ("Target", "s318/Target"), ("Walmart", "s321/Walmart"), ("Best Buy", "s560/Best-Buy"), ("Home Depot", "s958/Home-Depot"), ("Lowe's", "s1308/Lowes"), ("Costco", "s897/Costco"), ("Nordstrom Rack", "s41081/Nordstrom-Rack"), ("Lands' End", "s1715/Lands-End"), ("Levi's", "s1491/Levis"), ("lululemon", "s42512/lululemon"), ("Crocs", "s5796/Crocs"), ("Columbia", "s38814/Columbia"), ("Finish Line", "s682/Finish-Line"), ("Walgreens", "s289/Walgreens"), ("Staples", "s274/Staples"), ("eBay", "s50/eBay")]
def codes():
    out, checked, seen, pages = [], [], set(), [(None, "c202/Clothing-Accessories"), (None, "c142/Electronics"), (None, "c196/Home-Garden"), (None, "c39/Computers")] + CSTORES
    names = {re.sub(r"\W", "", n.lower()): n for n, _ in CSTORES}; names["dickssportinggoods"] = "DICK'S"
    for shop, path in pages:
        try: s = get("https://www.dealnews.com/%s/" % path, 1)
        except Exception as e: print("coupons", path, "not read"); time.sleep(2); continue
        if shop: checked.append(shop)
        for b in re.split(r'<div id="auto-id-\d+" class="content-media', s)[1:]:
            i = re.search(r'data-id="(\d+)"', b); c = re.search(r'data-coupon="([A-Za-z0-9]{3,16})"', b); ka = re.search(r'class="key-attribute [^>]*>(.*?)</div>', b, re.S); ti = re.search(r'title="([^"]+)">\s*<a class="title-link"', b); ca = re.search(r'<div class="callout [^>]*>(.*?)</div>', b, re.S)
            if not (i and c and ka and ti) or i[1] in seen: continue
            st, _, ver = txt(ka[1]).partition(" · "); st = names.get(re.sub(r"\W", "", st.lower())); v = re.search(r"(\d+) (min|hr|day)", ver)
            if not st or "ago" not in ver or not v or (v[2] == "day" and int(v[1]) > 3) or "sponsored" in txt(b).lower() or re.search(r"kni(fe|ves)|vape|lingerie|ammo", txt(ti[1]), re.I): continue
            seen.add(i[1]); mins = int(v[1]) * {"min": 1, "hr": 60, "day": 1440}[v[2]]
            x = {"st": st, "code": c[1], "t": txt(ti[1])[:100], "o": re.sub(r"\$(\S+) \$(\S+)$", r"$\1 (was $\2)", txt(ca[1]))[:60] if ca else "", "u": "https://www.dealnews.com/lw/click.html?20,2," + i[1], "d": (NOW - dt.timedelta(minutes=mins)).strftime("%Y-%m-%d")}
            e = re.search(r"[Ee]nds (?:on )?(January|December|February|March) (\d+)", txt(b))
            if e:
                q = dt.datetime.strptime("%s %s %d" % (e[1], e[2], TODAY.year), "%B %d %Y").date(); q = q.replace(year=q.year + 1) if q < TODAY - dt.timedelta(days=60) else q; x["e"] = q.isoformat()
            if x.get("e", "9") >= D: out.append(x)
        time.sleep(2)
    assert len(checked) > 5; return {"d": D, "L": out, "checked": checked}
CLIPS = r"Plano|Allen|Frisco|McKinney|Richardson|Garland|Wylie|Murphy|Sachse|The Colony|Carrollton|Lewisville|Addison|Dallas|Farmers Branch|Corinth|Little Elm|Prosper|Rowlett|Rockwall|Fate|Coppell|Flower Mound"
def clips():
    ids = []
    for u in ("https://dealsfinders.com/coupons/texas/plano/", "https://greatclips.coupons/great-clips-coupons-texas/", "https://couponlantern.com/guides/great-clips-coupon/"):
        try: s = get(u, 1)
        except Exception: print("clips", u, "not read"); continue
        for m in re.finditer(r"https://offers\.greatclips\.com/(\w{7})", s):
            near = s[max(0, m.start() - 700):m.start() + 300]
            if m[1] not in ids and (m[1] == "wc38aOZ" or re.search(r"(%s), TX" % CLIPS, near)): ids.append(m[1])
    out = []
    for i in ids[:14]:
        try: s = txt(re.sub(r"(?s)<(script|style).*?</\1>", " ", get("https://offers.greatclips.com/" + i, 1)))
        except Exception: continue
        time.sleep(1); g = re.search(r"Get a great haircut for (\$[\d.]+(?: off)?) (?:only )?at (.*?)\. To redeem", s); t = re.search(r"Terms and Conditions Valid (?:only )?at (.*?)\. Not valid", s); e = re.search(r"Expires ([A-Z][a-z]{2}) (\d+), (20\d\d)", s)
        if not (g and t): continue
        city = re.search(r"in (%s), TX" % CLIPS, t[1]); ends = dt.datetime.strptime(" ".join(e.groups()), "%b %d %Y").date().isoformat() if e else None
        if ends and ends < D or not ("participating" in t[1] or city): continue
        out.append({"o": g[1].replace(".00", ""), "w": "Any participating US salon" if "participating" in t[1] else t[1].replace("Great Clips ", ""), "u": "https://offers.greatclips.com/" + i, **({"e": ends} if ends else {})})
    assert out; return {"d": D, "L": sorted(out, key=lambda x: "Any" not in x["w"])}

def main():
    try: old = json.load(open(OUT, encoding="utf-8"))
    except Exception: old = {}
    new = dict(old); bad = []
    P = {"gas": gas, "goruck": goruck, "local": local, "cal": cal, "clips": clips}
    def news():   # one after the other: DealNews asks for 2 seconds between pages
        r = {}
        for k, f in (("hot", hot), ("codes", codes)):
            try: r[k] = f()
            except Exception as e: r[k] = e
        return r
    with cf.ThreadPoolExecutor(6) as ex:
        nf = ex.submit(news)
        for k, f in {k: ex.submit(f) for k, f in P.items()}.items():
            try: new[k] = f.result()
            except Exception as e: bad.append(k); print("KEPT OLD:", k, repr(e)[:160])
    for k, v in nf.result().items():
        if isinstance(v, Exception): bad.append(k); print("KEPT OLD:", k, repr(v)[:160])
        else: new[k] = v
    new["updated"] = STAMP; json.dump(new, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    g = new.get("gas", {}); print("LIVE: gas", [c["r"] for c in g.get("costco", [])], "Dallas avg", g.get("aaa", {}).get("now"), "| areas", [a["c"] for a in g.get("areas", [])], "| goruck", len(new.get("goruck", {}).get("L", [])), "| local", len(new.get("local", {}).get("L", [])), "| calendar", len(new.get("cal", {}).get("L", [])), "| hot", len(new.get("hot", {}).get("L", [])), "| codes", len(new.get("codes", {}).get("L", [])), "| great clips", len(new.get("clips", {}).get("L", [])), "| problems:", ", ".join(bad) or "none")
    return 1 if len(bad) == len(P) + 2 else 0
if __name__ == "__main__": sys.exit(main())
