# Collects the memory drafts that this session has just read from Gmail into one text file for OneDrive.
# It reads only this computer's own session log, so nothing has to be retyped. It sends nothing and holds no private data itself.
# Use: python3 -I backup_drafts.py <out.txt> <YYYY-MM-DD> [last good copy]
import glob, json, os, re, sys
NEED = ["MASTER INBOX", "MASTER SNAPSHOT", "WORK REGISTER", "MANA TODO"]
ALSO = ["MASTER SYNC STATE", "MANA AGENT", "MANA BUILD QUEUE", "MANA MADE", "MANA TOOLS", "MANA CAL", "KIDS OPPS", "VIBHA APP FINDS", "VIBHA APP PUBLISHED"]
out, day = sys.argv[1], sys.argv[2]; old = sys.argv[3] if len(sys.argv) > 3 else ""
found = {}; when = {}
def keep(o):
    if isinstance(o, dict):
        s = re.sub(r"\s+from master.*$|^\W+", "", str(o.get("subject", ""))).strip(); b = o.get("plaintextBody")
        if s in NEED + ALSO and isinstance(b, str) and "DRAFT" in o.get("labelIds", ["DRAFT"]) and str(o.get("date", "")) >= when.get(s, ""):
            found[s] = b; when[s] = str(o.get("date", ""))   # the newest version of each draft wins
        for v in o.values(): keep(v)
    elif isinstance(o, list):
        for v in o: keep(v)
    elif isinstance(o, str) and "plaintextBody" in o:
        try: keep(json.loads(o))
        except ValueError: pass
logs = sorted(glob.glob(os.path.expanduser("~/.claude/projects/**/*.jsonl"), recursive=True), key=os.path.getmtime)[-1:]
for f in logs:
    big = os.path.join(os.path.splitext(f)[0], "tool-results")   # long answers are kept in their own files
    for line in open(f, encoding="utf-8"):
        if "plaintextBody" in line:
            try: keep(json.loads(line))
            except ValueError: pass
    for g in sorted(glob.glob(big + "/*"), key=os.path.getmtime):
        try: t = open(g, encoding="utf-8").read()
        except (UnicodeDecodeError, OSError): continue
        if "plaintextBody" in t: keep(t)
MARK = "\n\n===== DRAFT: %s =====\n"
before = dict(re.findall(r"\n\n===== DRAFT: (.+?) =====\n(.*?)(?=\n\n===== DRAFT: |\Z)", open(old, encoding="utf-8").read(), re.S)) if old else {}
bad = [n + " not read" for n in NEED if len(found.get(n, "").strip()) < 60]
bad += ["%s shrank from %d to %d characters" % (n, len(before[n]), len(found[n])) for n in ("MASTER SNAPSHOT", "WORK REGISTER") if n in before and n in found and len(found[n]) < len(before[n]) / 2.5]
if bad: print("BACKUP STOP: " + "; ".join(bad)); sys.exit(1)
text = "MEMORY BACKUP " + day + ". A copy of the Gmail memory drafts. Gmail is the working copy; read this only when a draft is missing or Gmail cannot be reached."
for n in NEED + ALSO:
    if n in found: text += MARK % n + "(last changed in Gmail " + when[n] + ")\n" + found[n].strip()
open(out, "w", encoding="utf-8", newline="\n").write(text + "\n")
print("BACKUP OK: %d drafts, %d characters: %s" % (len(found), len(text), ", ".join("%s %d" % (n, len(found[n])) for n in NEED + ALSO if n in found)))
