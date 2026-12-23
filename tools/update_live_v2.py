#!/usr/bin/env python3
"""Daily reading for the Deals page: gas prices, GORUCK, local sales, store sale dates, coupons and hot deals -> live.json.
Run: python3 tools/update_live_v2.py     (about a minute, no keys, no AI)
Every part is read from a public page and checked. A part that cannot be read keeps its last good copy with its own date,
and the page hides anything too old. Nothing is ever estimated. If a site refuses, it is left alone."""
import concurrent.futures as cf, datetime as dt, html, json, os, re, subprocess, sys, time
from zoneinfo import ZoneInfo
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(HERE, "live.json")
NOW = dt.datetime.now(ZoneInfo("America/Chicago")); TODAY = NOW.date(); D = TODAY.isoformat(); STAMP = NOW.strftime("%Y-%m-%dT%H:%M")
CACHE = {}
def get(u, tries=2):
    if u in CACHE: return CACHE[u]
    for i in range(tries):
        r = subprocess.run(["curl", "-sL", "-m", "25", "--compressed", "--fail", u], capture_output=True)
        if r.returncode == 0 and r.stdout:
            s = r.stdout.decode("utf-8", "ignore")
            if "dealnews.com" in u or "slickdeals" in u: CACHE[u] = s   # one visit per page a day: coupons, stores and brands all read the same copy
            return s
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

# ---- Item prices at the stores the family uses. Two public sources: DealNews store pages and Slickdeals' own news feed (posted by shoppers, last 4 days).
# Only rows with a real item and a real dollar price are kept. Ross and in-store clearance have no online price list, so nothing is made up for them.
MONS = r"(January|February|March|April|May|June|July|August|September|October|November|December) (\d+)"
NOT = r"kni(fe|ves)|rifle|\bgun|scope|e-?bike|scooter|holster|ammo|vape|\bbeer|\bwine|whiskey|lingerie|hunting|gift ?card|\begift|membership|sweepstake|kindle|ebook|sex|cbd|pokemon|trading card|collectible|bullion|\blego\b|\btoys?\b|nerf|blaster|minecraft|\bps[45]\b|xbox|nintendo|ornament|pok.mon|kpop|k pop|kids.{0,3} bike|playground|dog collar|baby|toddler|\bcoins?\b"
def dn_items(path, days, shop):   # item rows on one DealNews page
    out = []
    for b in re.split(r'<div id="auto-id-\d+" class="content-media', get("https://www.dealnews.com/%s/" % path, 1))[1:]:
        i = re.search(r'data-id="(\d+)" data-type="OFFER"', b); ka = re.search(r'class="key-attribute [^>]*>(.*?)</div>', b, re.S); ti = re.search(r'title="([^"]+)">\s*<a class="title-link"', b); ca = re.search(r'<div class="callout [^>]*>(.*?)</div>', b, re.S)
        if not (i and ka and ti and ca): continue
        st, _, ver = txt(ka[1]).partition(" · "); t = txt(ti[1]); v = re.search(r"(\d+) (min|hr|day)s? ago", ver); m = re.match(r"\$([\d,]+(?:\.\d\d)?)(?: \$([\d,]+(?:\.\d\d)?))?$", txt(ca[1]))
        if not v or not m or (v[2] == "day" and int(v[1]) > days) or re.sub(r"\W", "", shop.lower())[:6] not in re.sub(r"\W", "", st.lower()) or "sponsored" in txt(b).lower() or re.search(NOT, t, re.I): continue
        mins = int(v[1]) * {"min": 1, "hr": 60, "day": 1440}[v[2]]
        r = {"st": shop, "t": t[:110], "p": float(m[1].replace(",", "")), "u": "https://www.dealnews.com/lw/click.html?20,2," + i[1], "d": (NOW - dt.timedelta(minutes=mins)).strftime("%Y-%m-%d"), "v": "DealNews"}
        if m[2]: r["was"] = float(m[2].replace(",", ""))
        cp = re.search(r'data-coupon="([A-Za-z0-9]{3,16})"', b)
        if cp: r["code"] = cp[1]
        out.append(r)
    return out
SHOPQ = {"Costco": ("costco", "s897/Costco", r"costco"), "eBay": ("ebay", "s50/eBay", r"\bebay\b"), "Target": ("target", "s318/Target", r"\btarget\b"), "Walmart": ("walmart", "s321/Walmart", r"walmart"), "Kroger": ("kroger", None, r"kroger"), "Ross": ("ross+dress+for+less", None, r"\bross (dress|store)")}
def sd_items(shop, brand=None):
    q, _, name = SHOPQ[shop] if not brand else (brand.lower().replace(" ", "+"), None, re.escape(brand)); out = []
    for it in re.findall(r"<item>(.*?)</item>", get("https://slickdeals.net/newsearch.php?q=%s&rss=1" % q, 1), re.S):
        g = lambda k: (re.search(r"<%s[^>]*>(.*?)</%s>" % (k, k), it, re.S) or [0, ""])[1].replace("<![CDATA[", "").replace("]]>", "").strip()
        t = re.sub(r"(?i)\W*\+? ?free\W+(\d-day )?(s&h|shipping|ship|s/h|store pick ?up|pickup)\b( w/.*| on \$.*)?|, FS\b,?", " ", txt(g("title"))).strip(); t = re.sub(r"\s+", " ", t); u = html.unescape(g("link")).split("?")[0]
        try: when = dt.datetime.strptime(g("pubDate")[:25], "%a, %d %b %Y %H:%M:%S").replace(tzinfo=dt.timezone.utc).astimezone(ZoneInfo("America/Chicago")).date()
        except ValueError: continue
        site = re.search(r'data-product-exitWebsite="([^"]+)"', it); here = (site and re.search(name, site[1], re.I)) or re.search(r"(@|at|from|via|\|)\s*%s|^\W*\$?[\d.]*\W*%s\b|%s(\.com)?\W*$" % (name, name, name), t, re.I)
        if site and not re.search(name, site[1], re.I) and not re.search(name, t, re.I): here = None
        if brand: here = re.search(r"\b%s\b" % name, t, re.I) and site
        if not here or (TODAY - when).days > 4 or not re.match(r"https://slickdeals\.net/f/\d+", u) or re.search(NOT + r"|ymmv|expired|\bfree\b[^$]*$|refurb.*lot|% off$", t, re.I): continue
        pr = [x for x in re.finditer(r"\$(\d[\d,]*(?:\.\d\d?)?)(?!\d|\+| ?off| ?wm| ?value| ?shipping| ?s&h|k\b)", t, re.I) if not re.search(r"(\+|save|on|over|min\w*|extra|was|reg\.?|value) ?$|^\[", t[max(0, x.start() - 6):x.start()], re.I)]
        if not pr: continue
        p = float(pr[0][1].replace(",", "")); 
        if p < 1: continue
        if pr[0].start() > 14: nm = t[:pr[0].start()]
        else: nm = t[pr[0].end():]
        nm = re.sub(r"^\s*\[[^\]]*\]|(?i:\+? ?free (s&h|shipping|store).*$|\bfs\b,?|\bshipped\b|\b(at|@|via|from) (%s)\b.*$)" % name, " ", nm); nm = re.sub(r"^(%s)\b(\.com)?[:,\s-]*" % name, "", nm.strip(" -–|:,.*+@"), flags=re.I); nm = re.sub(r"\s+", " ", nm).strip(" -–|:,.*+@(=")
        nm = re.sub(r"^(and up|members?( only)?|ymmv)\b[\s:–-]*", "", nm, flags=re.I); nm = re.sub(r"(?i)\s+(walmart|target|costco|kroger)(\.com)?$", "", nm); nm = re.sub(r"\s+(for|only|just|now|is|ac|at|on sale|on clearance|clearance|from|starting at)$", "", nm, flags=re.I)
        nm = re.sub(r"(?i)^(ebay\)|\$)\s*", "", nm); nm = re.sub(r"(?i)^\W*(cert\w*\.? ?)?refurb\w*[\s):-]+", "Refurbished: ", nm); nm = re.sub(r"\s*\| ?new$", "", nm, flags=re.I)
        if len(nm) < 12: continue
        off = re.search(r"\$(\d+) (?:OFF|savings)", g("description"), re.I); end = re.search(r"(?:through|thru|-) ?(\d+)/(\d+)/(\d\d)", g("description")); r = {"st": shop or brand, "t": nm[:110], "p": p, "u": u, "d": when.isoformat(), "v": "Slickdeals"}
        if brand: r.update(at=site[1], t=(nm if re.search(name, nm, re.I) else brand + " " + nm)[:110])
        if off and "costco" == q: r["was"] = round(p + float(off[1]), 2)
        if end:
            e = "20%s-%02d-%02d" % (end[3], int(end[1]), int(end[2]))
            if e < D: continue
            r["e"] = e
        out.append(r)
    return out
def feeds():   # Slickdeals feeds, read next to the DealNews pages so the whole run stays under two minutes
    for q in [v[0] for v in SHOPQ.values()] + [b.lower().replace(" ", "+") for b, _ in BRANDS]:
        try: get("https://slickdeals.net/newsearch.php?q=%s&rss=1" % q, 1)
        except Exception: print("feed", q, "not read")
        time.sleep(1.5)
def stores():
    out, seen = [], set()
    for shop, (_, page, _n) in SHOPQ.items():
        L = []
        for f in ((lambda: dn_items(page, 3, shop)) if page else None, lambda: sd_items(shop)):
            if not f: continue
            try: L += f()
            except Exception as e: print("stores", shop, repr(e)[:90])
        n = 0
        for x in L:
            k = re.sub(r"\W", "", x["t"].lower())[:28]
            if k in seen or n >= 18: continue
            seen.add(k); out.append(x); n += 1
    outs = []
    for b in re.split(r'<div id="auto-id-\d+" class="content-media', get("https://www.dealnews.com/s50/eBay/", 1))[1:]:
        i = re.search(r'data-id="(\d+)" data-type="OFFER"', b); ti = re.search(r'title="([^"]+)">\s*<a class="title-link"', b); ca = re.search(r'<div class="callout [^>]*>(.*?)</div>', b, re.S); w = ti and re.match(r"(Walmart|Target|Best Buy|Dyson|adidas|Lenovo|Sony|Bose) Outlet", txt(ti[1]))
        if i and w and ca and not any(o["t"].startswith(w[0]) for o in outs) and re.search(r"(min|hr|day)s? ago|1 wk ago", txt(b)): outs.append({"t": w[0] + " shop on eBay", "o": txt(ca[1])[:60], "u": "https://www.dealnews.com/lw/click.html?20,2," + i[1]})
    assert out; return {"d": D, "L": out, "outs": outs, "n": {s: sum(x["st"] == s for x in out) for s in SHOPQ}}
# ---- Single items on sale now at brands that have a store in Allen Premium Outlets (the outlet store itself publishes no item prices)
BRANDS = [("Nike", "s1186/Nike"), ("adidas", "s870/adidas"), ("Under Armour", "s2658/Under-Armour"), ("Columbia", "s38814/Columbia"), ("Crocs", "s5796/Crocs"), ("New Balance", None), ("ASICS", None), ("Skechers", None), ("Coach", None)]
def brands():
    out, seen = [], set()
    for b, path in BRANDS:
        L = []
        for f in ((lambda: dn_items(path, 5, b)) if path else None, lambda: sd_items(None, b)):
            if not f: continue
            try: L += f()
            except Exception as e: print("brands", b, repr(e)[:90])
        n = 0
        for x in L:
            k = re.sub(r"\W", "", x["t"].lower())[:26]
            if k in seen or n >= 9: continue
            seen.add(k); out.append(x); n += 1
    return {"d": D, "L": out, "checked": [b for b, _ in BRANDS]}
# ---- Gas away from home: every state's AAA average, and chain prices in the big Texas cities
TXC = ["houston", "austin", "san-antonio", "dallas", "fort-worth", "arlington", "irving", "garland", "waco", "college-station", "corpus-christi", "el-paso", "lubbock", "amarillo", "midland", "tyler", "beaumont", "mcallen", "denton", "carrollton", "lewisville", "galveston", "temple", "san-marcos"]
def gasaway():
    s = get("https://gasprices.aaa.com/state-gas-price-averages/"); st = {a: ok(p) for a, p in re.findall(r'\?state=([A-Z]{2})">.*?<td class="regular"[^>]*>\$([\d.]+)', s, re.S)}; m = re.search(r"as of (\d+)/(\d+)/(\d+)", s); assert len(st) > 45, len(st)
    tx = {}
    for c in TXC:
        try:
            L = [[html.unescape(n), float(r)] for n, r in re.findall(r'data-chain="([^"]+)" data-regular="([\d.]+)"', get("https://txgasprices.net/gas-prices/%s-tx/" % c, 1)) if n != "Costo" and abs(float(r) - st["TX"]) < 0.6]
            if L and abs(min(r for _, r in L) - st["TX"]) < 0.5: tx[c.replace("-", " ").title().replace("Mcallen", "McAllen")] = L[:7]
        except Exception as e: print("gas away", c, "not read")
        time.sleep(0.4)
    return {"d": "20%s-%02d-%02d" % (m[3], int(m[1]), int(m[2])), "at": STAMP, "st": st, "tx": tx}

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
    try:   # yard, garage, moving and in-person auction sales from a second site; city only, the link opens the street address
        for r in re.split(r'<div itemscope itemtype="https://schema.org/Event"', get("https://garagesalefinder.com/yard-sales/plano-tx/"))[1:]:
            g = lambda k: html.unescape((re.search(r'itemprop="%s" content="([^"]*)"' % k, r) or [0, ""])[1]); city = g("addressLocality"); u = re.search(r'href="(https://garagesalefinder\.com/s/\w+)/', r); ty = re.search(r'"type": (\d+)', r); kind = {"0": "Garage sale", "3": "Estate sale", "7": "Auction or special sale"}.get(ty and ty[1], "Garage sale")
            if not u or not re.fullmatch(NEAR, city, re.I) or g("endDate") < D: continue
            body = txt(r[r.find("sale-click"):]); nm = re.search(r"(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun), \w{3} \d+ (?:– (?:Mon|Tue|Wed|Thu|Fri|Sat|Sun), \w{3} \d+ )?(.{12,70}?)(?:[.!–]| - |\d+ Photos|$)", body); t = nm[1].strip() if nm else kind + " in " + city
            if re.search(r"\d{3}\W?\d{3}\W?\d{4}|\d{2,5} \w+ (st|dr|rd|ln|ave|ct|way|trl|blvd)\b", t, re.I): t = kind + " in " + city
            if any(x["c"].startswith(city) and x["b"] == g("startDate") and x["e"] == g("endDate") for x in out): continue
            out.append({"t": t[:90], "c": "%s %s" % (city, g("postalCode")), "k": kind, "b": g("startDate"), "h": "", "e": g("endDate"), "u": u[1] + "/x"})
    except Exception as e: print("garage sales", repr(e)[:100])
    return {"d": D, "L": sorted(out, key=lambda x: x["b"])[:22]}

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

# ---- Fun: Cinemark gift card tracker, movie ticket deals, free weekend events, flights from Dallas and trips
CINE = "https://www.costco.com/p/-/cinemark-theatres-4-x-25-egift-cards/4201061562"
def feed(q):   # one Slickdeals search feed: (title, link, date)
    out = []
    for it in re.findall(r"<item>(.*?)</item>", get("https://slickdeals.net/newsearch.php?q=%s&rss=1" % q, 1), re.S):
        g = lambda k: (re.search(r"<%s[^>]*>(.*?)</%s>" % (k, k), it, re.S) or [0, ""])[1].replace("<![CDATA[", "").replace("]]>", "").strip()
        try: when = dt.datetime.strptime(g("pubDate")[:25], "%a, %d %b %Y %H:%M:%S").replace(tzinfo=dt.timezone.utc).astimezone(ZoneInfo("America/Chicago")).date()
        except ValueError: continue
        u = html.unescape(g("link")).split("?")[0]
        if re.match(r"https://slickdeals\.net/f/\d+", u): out.append((txt(html.unescape(g("title"))), u, when))
    return out
def cine(old):   # Costco's own page: price and whether it can be bought online today
    s = get(CINE); m = re.search(r'"availability":"https://schema\.org/(\w+)","priceCurrency":"USD","price":([\d.]+)', s)
    assert m and "4 X $25" in s; p = float(m[2]); assert 50 < p < 100
    c = {"p": p, "v": 100, "in": m[1] == "InStock", "u": CINE, "d": D, "h": [x for x in old.get("h", []) if x[0] != D][-59:] + [[D, p, int(m[1] == "InStock")]], "o": []}
    try:
        for t, u, w in feed("cinemark"):
            if re.search(r"cinemark", t, re.I) and re.search(r"gift|ticket|movie club|\$\d", t, re.I) and (TODAY - w).days <= 90: c["o"].append({"t": t[:140], "u": u, "d": w.isoformat()})
    except Exception as e: print("fun cinemark deals", repr(e)[:80])
    try:
        time.sleep(1); t = txt(re.sub(r"(?s)<(script|style).*?</\1>", " ", get("https://www.cinemark.com/discounts/discount-tuesdays"))); b = re.search(r"[^.!?]*(?:not (?:valid|available|offered)|exclud|except)[^.!?]*(?:Nov|Dec|Jan|\d+/\d+)[^!?]{0,120}", t, re.I)
        if b: c["tue"] = b[0].strip()[:240]
    except Exception as e: print("fun tuesday", repr(e)[:80])
    return c
def events():
    out, seen = [], set(); M = {m: i + 1 for i, m in enumerate("January February March April May June July August September October November December".split())}
    for wk in ("weekend", "next-weekend"):
        s = get("https://dallas.kidsoutandabout.com/content/free-things-do-%s-and-around-dallas" % wk); time.sleep(10)   # the site asks for 10 seconds between pages
        for u, t, r in re.findall(r'<p><strong><a href="(https://dallas\.kidsoutandabout\.com/content/[\w-]+)"[^>]*>(.*?)</a></strong>(.*?)</p>', s, re.S):
            t, r = txt(t), txt(r).lstrip("-– "); m = re.search(r",\s*((?:%s) \d.*)$" % "|".join(M), r)
            if not m or u in seen or re.search(r"\b(baby|babies|toddler|infant|preschool|storytime|story time)\b", t, re.I): continue
            days = []
            for mo, a, b in re.findall(r"(%s) (\d+)(?:[–-](\d+))?" % "|".join(M), m[1]):
                for n in {int(a), int(b or a)}: days.append(dt.date(TODAY.year + (M[mo] < TODAY.month - 6), M[mo], n))
            if not days or max(days) < TODAY or (max(days) - TODAY).days > 21: continue
            w = r[:m.start()].strip(" ,"); ci = re.search(r"([A-Z][A-Za-z ]+), TX", w); seen.add(u)
            out.append({"t": t[:110], "w": w[:140], "c": ci[1].strip() if ci else "Dallas area", "b": min(days).isoformat(), "e": max(days).isoformat(), "h": m[1][:120], "u": u})
    near = ["Plano", "Allen", "Frisco", "Richardson", "McKinney"]; assert out
    return sorted(out, key=lambda x: (x["b"], x["c"] not in near))[:40]
US = r"\b(hawaii|alaska|las vegas|orlando|florida|california|new york|colorado|texas|san antonio|austin|galveston|arizona|sedona|nashville|branson|washington|chicago|new orleans|seattle|san diego|miami|rv\b|puerto rico|virgin islands|usvi)"
def trips():
    out = []
    for q in ("dallas", "dfw+airfare"):
        for t, u, w in feed(q):
            if (TODAY - w).days > 8 or not re.search(r"\b(dallas|dfw)\b", t, re.I) or not re.search(r"airfare|flight|round ?trip|nonstop", t, re.I) or re.search(r"award|miles", t, re.I) or any(x["u"] == u for x in out): continue
            p = re.search(r"\$(\d[\d,]*)", t)
            if p: out.append({"k": "fly", "t": re.sub(r"\s+", " ", re.sub(r"\s*\$[\d,]+", "", t, count=1))[:130], "p": int(p[1].replace(",", "")), "per": "round trip" if re.search(r"round ?trip", t, re.I) else "", "u": u, "d": w.isoformat(), "v": "Slickdeals"})
        time.sleep(1.5)
    for b in re.split(r'<div id="auto-id-\d+" class="content-media', get("https://www.dealnews.com/c206/Travel-Entertainment/", 1))[1:]:
        g = lambda r: txt((re.search(r, b, re.S) or [0, ""])[1]); i = re.search(r'data-id="(\d+)" data-type="OFFER"', b); t = g(r'title="([^"]+)">\s*<a class="title-link"'); t = txt(t); c = g(r'<div class="callout [^>]*>(.*?)</div>'); st, _, ver = g(r'class="key-attribute [^>]*>(.*?)</div>').partition(" · ")
        v = re.search(r"(\d+) (min|hr|day|wk)s? ago", ver); n = v and int(v[1]) * {"min": 0, "hr": 0, "day": 1, "wk": 7}[v[2]]
        if not (i and t and c and v) or n > 7 or any(x["t"] == t[:110] for x in out): continue
        mv = re.search(r"\b(AMC|Cinemark|Regal|Fandango|movie|theat)", t, re.I); m = re.match(r"(From )?\$([\d,.]+)(?: for (\d))?(?: \$([\d,.]+))?$", c)
        r = {"k": "movie" if mv else "us" if not re.search(r"cruise", t, re.I) and re.search(US, t + " " + st, re.I) else "abroad", "t": t[:110], "o": c[:70], "s": st[:40], "u": "https://www.dealnews.com/lw/click.html?20,2," + i[1], "d": (TODAY - dt.timedelta(days=n)).isoformat(), "v": "DealNews"}
        if m:
            r["o"] = (m[1] or "") + "$" + m[2] + (" for " + m[3] if m[3] else "")
            if m[4]: r["was"] = "$" + m[4]
        out.append(r)
    for t, u, w in feed("movie+ticket"):
        if (TODAY - w).days <= 7 and re.search(r"\b(AMC|Cinemark|Regal|Fandango)\b", t) and re.search(r"ticket|gift|gc\b", t, re.I) and not re.search(r"ymmv|expired", t, re.I): out.append({"k": "movie", "t": t[:130], "u": u, "d": w.isoformat(), "v": "Slickdeals"})
    assert out; return out
DTX = {"ATL": "Atlanta", "BNA": "Nashville", "DEN": "Denver", "LAS": "Las Vegas", "MSY": "New Orleans", "TPA": "Tampa", "MCO": "Orlando", "FLL": "Fort Lauderdale", "RSW": "Fort Myers", "SRQ": "Sarasota", "DJT": "West Palm Beach", "PBI": "West Palm Beach"}
def avelo():   # McKinney airport (DTX): Avelo's own current sale, the days each nonstop flies, and fares people posted
    plain = lambda s: re.sub(r"[\u200b-\u200d\u2060\ufeff]", "", txt(re.sub(r"(?s)<(script|style).*?</\1>", " ", s))).replace("\u2011", "-").replace("\u2010", "-")
    a = {"sale": None, "r": [], "f": []}; t = plain(get("https://www.aveloair.com/avelo-promo-codes")); assert "Avelo" in t
    day = lambda m: dt.date(2000 + int(m[3]) % 100, int(m[1]), int(m[2]))
    c = re.search(r"promo code:? ([A-Z][A-Z0-9]{3,15})\b", t); by = re.search(r"purchased by [^/]{0,30}?(\d+)/(\d+)/(\d+)", t); o = re.search(r"(?:up to )?(\$\d+|\d+%) off(?: [a-z-]+){0,4}", t, re.I); tr = re.search(r"completed between (\d+)/(\d+)/(\d+) and (\d+)/(\d+)/(\d+)", t); bl = re.search(r"blackout dates?: ([\d/, -]+)", t); mk = re.search(r"markets only: ([A-Z, and]+)\.", t)
    if c and by and o and day(by) >= TODAY:
        P = re.findall(r"\b([A-Z]{3})([A-Z]{3})\b", mk[1]) if mk else []; C = sorted({DTX.get(y if x == "DTX" else x, y if x == "DTX" else x) for x, y in P if "DTX" in (x, y)})
        if C or not mk:
            a["sale"] = {"o": re.sub(r"\s+", " ", o[0])[:60], "code": c[1], "e": day(by).isoformat(), "to": C, "u": "https://www.aveloair.com/avelo-promo-codes"}
            if tr: a["sale"].update(f=day(tr).isoformat(), l=dt.date(2000 + int(tr[6]) % 100, int(tr[4]), int(tr[5])).isoformat())
            if bl: a["sale"]["no"] = bl[1].strip(" ,")[:120]
    try:
        s = plain(get("https://www.flightsfrommckinney.com/")); i = s.index("Every nonstop and the days it flies:")
        for n, k, d in re.findall(r"([A-Z][A-Za-z ]+?) \( ([A-Z]{3})\b[^)]*\) ((?:(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?:, | & )?)+)", s[i + 36:i + 1500]): a["r"].append({"n": n.strip(), "k": k, "d": d.strip()})
    except Exception as e: print("fun mckinney routes", repr(e)[:80])
    for t, u, w in feed("avelo"):
        if re.search(r"mckinney|\bDTX\b", t, re.I) and re.search(r"\$\d+|\d+%", t) and not re.search("sweepstake", t, re.I) and (TODAY - w).days <= 14: a["f"].append({"t": t[:140], "u": u, "d": w.isoformat()})
    assert a["r"] or a["sale"]; return a
def fun(old=None):
    old = dict(old or {}); r = dict(old); n = 0
    for k, f in (("cine", lambda: cine(old.get("cine", {}))), ("av", avelo), ("ev", events), ("tr", trips)):
        try: r[k] = f(); r[k + "D"] = D; n += 1
        except Exception as e: print("KEPT OLD: fun", k, repr(e)[:140])
    assert n; return r

def main():
    try: old = json.load(open(OUT, encoding="utf-8"))
    except Exception: old = {}
    new = dict(old); bad = []
    P = {"gas": gas, "goruck": goruck, "local": local, "cal": cal, "clips": clips, "gasaway": gasaway}
    def news():   # one after the other: DealNews asks for 2 seconds between pages
        r = {}
        for k, f in (("hot", hot), ("codes", codes), ("stores", stores), ("brands", brands), ("fun", lambda: fun(old.get("fun")))):
            try: r[k] = f()
            except Exception as e: r[k] = e
        return r
    with cf.ThreadPoolExecutor(8) as ex:
        ex.submit(feeds); nf = ex.submit(news)
        for k, f in {k: ex.submit(f) for k, f in P.items()}.items():
            try: new[k] = f.result()
            except Exception as e: bad.append(k); print("KEPT OLD:", k, repr(e)[:160])
    for k, v in nf.result().items():
        if isinstance(v, Exception): bad.append(k); print("KEPT OLD:", k, repr(v)[:160])
        else: new[k] = v
    new["updated"] = STAMP; json.dump(new, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    g = new.get("gas", {}); print("LIVE: gas", [c["r"] for c in g.get("costco", [])], "Dallas avg", g.get("aaa", {}).get("now"), "| areas", [a["c"] for a in g.get("areas", [])], "| goruck", len(new.get("goruck", {}).get("L", [])), "| local", len(new.get("local", {}).get("L", [])), "| calendar", len(new.get("cal", {}).get("L", [])), "| hot", len(new.get("hot", {}).get("L", [])), "| codes", len(new.get("codes", {}).get("L", [])), "| great clips", len(new.get("clips", {}).get("L", [])), "| store items", new.get("stores", {}).get("n"), "| brand items", len(new.get("brands", {}).get("L", [])), "| gas away", len(new.get("gasaway", {}).get("tx", {})), "| fun", {k: len(v) if isinstance(v, list) else v.get("p") for k, v in new.get("fun", {}).items() if k in ("cine", "ev", "tr")}, "| avelo", (new.get("fun", {}).get("av", {}).get("sale") or {}).get("code"), len(new.get("fun", {}).get("av", {}).get("r", [])), "routes", "| problems:", ", ".join(bad) or "none")
    return 1 if len(bad) == len(P) + 5 else 0
if __name__ == "__main__": sys.exit(main())
