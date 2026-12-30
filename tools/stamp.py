"""Run before every publish that changes food/ or poker/: python tools/stamp.py
Writes a short fingerprint of the folder into its page (data-build), so an open or stored copy updates itself (see fresh.js)."""
import hashlib, os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
for d in ('food', 'poker'):
    p = os.path.join(R, d, 'index.html'); s = open(p, encoding='utf-8').read(); bare = re.sub(r'data-build="\w*"', 'data-build=""', s); h = hashlib.sha256(bare.encode())
    for f in sorted(os.listdir(os.path.join(R, d))):
        if f.endswith('.js'): h.update(open(os.path.join(R, d, f), 'rb').read())
    n = re.sub(r'data-build="\w*"', 'data-build="%s"' % h.hexdigest()[:10], s)
    if n != s: open(p, 'w', encoding='utf-8').write(n); print('stamped', d)
