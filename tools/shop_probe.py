"""One check, run by GitHub: do the two Indian stores' own online shops open, and how do their pages look? Writes shop_probe.json. Reads public pages only."""
import json, re, subprocess, time
out = {}
for u in ("https://shop.indiabazaar.us/robots.txt", "https://shop.indiabazaar.us/catalog/category/lentilbeans.html", "https://store.patelbros.com/robots.txt", "https://store.patelbros.com/flour"):
    r = subprocess.run(["curl", "-sSL", "-m", "25", "--compressed", "-w", "\n%{http_code}", u], capture_output=True, text=True, errors="ignore"); h, _, c = r.stdout.rpartition("\n")
    P = [m.start() for m in re.finditer(r"\$\s?\d+\.\d\d", h)]
    out[u] = {"code": c, "err": r.stderr[:200], "len": len(h), "prices": len(P), "title": (re.findall(r"<title>(.*?)</title>", h, re.S) or [""])[0].strip()[:100], "text": h[:900] if "robots" in u else "", "near": [re.sub(r"\s+", " ", h[max(0, i - 700):i + 60]) for i in P[:3]]}; time.sleep(3)
json.dump(out, open("shop_probe.json", "w"), indent=1); print({k: v["code"] for k, v in out.items()})
