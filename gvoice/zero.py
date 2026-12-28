#!/usr/bin/env python3
"""zero.txt (easy to read and correct) -> zero.json (what the app reads). Run after changing zero.txt."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); L = []
for n, r in enumerate(open(os.path.join(H, 'zero.txt'), encoding='utf-8'), 1):
    r = r.strip()
    if not r or r[0] == '#': continue
    k, p = r[0], [x.strip() for x in r[2:].split('|')]
    if k == 'L': assert len(p) == 4, n; L.append(dict(id=p[0], t=p[1], te=p[2], say=p[3], i=[], b=[], d=[]))
    elif k == 'I': assert len(p) == 3, n; L[-1]['i'].append(dict(en=p[0], te=p[1], **({'tip': p[2]} if p[2] else {})))
    elif k == 'T': assert len(p) == 2, n; L[-1]['b'].append(dict(en=p[0], te=p[1]))
    elif k == 'D': assert len(p) == 4, n; L[-1]['d'].append(dict(a=p[0], at=p[1], me=p[2], mt=p[3]))
    else: raise SystemExit(f'line {n}: {r[:40]}')
for x in L: assert len(x['i']) == 6 and x['b'] and len(x['d']) == 2, x['id']
assert len({x['id'] for x in L}) == len(L)
S = dict( # what the teacher says between the lines
    hear='వినండి.', how='దీన్ని ఇంగ్లీషులో ఇలా అంటారు.', you='ఇప్పుడు మీరు చెప్పండి.', slow='మెల్లగా వినండి.', once='మరోసారి చెప్పండి.',
    g1='చాలా బాగుంది!', g2='సరిగ్గా చెప్పారు!', g3='అద్భుతం!', g4='భలే చెప్పారు!', near='దాదాపు వచ్చింది. మళ్ళీ వినండి.', on='పర్వాలేదు, ఇది తర్వాత మళ్ళీ చేద్దాం. ముందుకు వెళ్దాం.', quiet='మీ మాట వినపడలేదు. కొంచెం గట్టిగా చెప్పండి.',
    recall='ఇప్పుడు నేను తెలుగులో చెబుతాను. మీరు ఇంగ్లీషులో చెప్పండి.', build='ఇప్పుడు మీరే కొత్త వాక్యం తయారు చేయండి. ఇంగ్లీషులో ఎలా అంటారు?', talk='ఇప్పుడు నిజంగా మాట్లాడదాం. అవతలి వాళ్ళు అడుగుతారు, మీరు బదులు చెప్పండి.', say='మీరు ఇలా చెప్పండి.', ans='సరైన సమాధానం ఇది.',
    old='ముందుగా, నిన్నటివి గుర్తున్నాయా చూద్దాం.', echo='మైక్ పని చేయడం లేదు. పర్వాలేదు. నేను ఆగినప్పుడు మీరు గట్టిగా చెప్పండి.', end='ఈ పాఠం పూర్తయింది. మీరు చాలా బాగా నేర్చుకున్నారు. రేపు మళ్ళీ కలుద్దాం!', pause='సరే, ఆగాను. మళ్ళీ మొదలుపెట్టడానికి మధ్యలో ఉన్న బటన్ నొక్కండి.', here='మీరు ఉన్నారా? నేను ఇక్కడ ఆగుతాను.')
json.dump(dict(L=L, S=S), open(os.path.join(H, 'zero.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(len(L), 'lessons', sum(len(x['i']) + len(x['b']) + len(x['d']) for x in L), 'lines')
