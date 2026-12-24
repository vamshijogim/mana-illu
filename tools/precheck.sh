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
exit $bad
