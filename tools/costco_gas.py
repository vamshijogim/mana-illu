#!/usr/bin/env python3
"""Costco gas near home, from Costco's own price service -> costco.json. Run every morning by tools/auto_deals.sh.
To add a warehouse: put its number, name and address in LIST. A price that cannot be read keeps nothing old: that row is left out."""
import datetime as dt, json, os, subprocess, sys, time
from zoneinfo import ZoneInfo
LIST = [("1739", "Costco Allen", "1067 SH 121, Allen"), ("664", "Costco East Plano", "3800 N Central Expy, Plano"), ("684", "Costco West Plano", "1701 Dallas Pkwy, Plano"), ("1097", "Costco Frisco", "11220 Dallas Pkwy, Frisco")]
out = []
for w, n, a in LIST:
    for i in range(3):
        try:
            r = subprocess.run(["curl", "-sL", "-m", "25", "--compressed", "--fail", "https://www.costco.com/AjaxGetGasPricesService?warehouseid=" + w], capture_output=True, text=True)
            j = json.loads(r.stdout)[w]; p, q = round(float(j["regular"]), 3), round(float(j["premium"]), 3); assert 1.5 < p < 7 and 1.5 < q < 8
            out.append({"n": n, "a": a, "r": p, "p": q}); break
        except Exception as e: print("costco", n, "try", i + 1, type(e).__name__); time.sleep(3)
if not out: sys.exit("No Costco price could be read; the old file stays with its own date")
json.dump({"at": dt.datetime.now(ZoneInfo("America/Chicago")).strftime("%Y-%m-%dT%H:%M"), "L": out}, open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "costco.json"), "w"))
print("COSTCO:", ", ".join("%s %.3f" % (x["n"], x["r"]) for x in out))
