#!/bin/bash
# Run inside a repository before every commit: files with a typo never go out. (12/24/2026: a comment swallowed half a line and the card vanished.)
bad=0
for f in $(git diff --name-only --diff-filter=ACM HEAD; git ls-files --others --exclude-standard); do
  case "$f" in
    *.js|*.mjs) node --check "$f" >/dev/null 2>&1 || { echo "TYPO in $f"; bad=1; } ;;
    *.py) python3 -c "import ast,sys;ast.parse(open(sys.argv[1],encoding='utf8').read())" "$f" 2>/dev/null || { echo "TYPO in $f"; bad=1; } ;;
    *.json) python3 -c "import json,sys;json.load(open(sys.argv[1],encoding='utf8'))" "$f" 2>/dev/null || { echo "BROKEN $f"; bad=1; } ;;
  esac
done
# the girls get every new feature too (12/26): each new line in whatsnew.json says where in their apps it is, or "no: " and the reason
if [ -f whatsnew.json ]; then python3 - <<'P' || bad=1
import json,sys
m=[x['id'] for x in json.load(open('whatsnew.json',encoding='utf8'))['items'] if x.get('d','')>='2026-12-26' and len(str(x.get('kids','')))<6]
b=[x['id'] for x in json.load(open('whatsnew.json',encoding='utf8'))['items'] if x.get('d','')>='2026-12-31' and len(str(x.get('was','')))<10]
if b: print('BEFORE MISSING for '+', '.join(b)+': add "was": how it was before, in one line (rule 57)'); sys.exit(1)
if m: print('KIDS VERSION MISSING for '+', '.join(m)+': add "kids": where it is in their apps, or "no: reason"'); sys.exit(1)
P
fi
exit $bad
