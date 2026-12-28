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
R = dict( # the friend's short answers in a long talk, by mood; several of each so that it never sounds like a machine
    good=['Oh, that sounds lovely!', 'That is great!', 'Nice! I like that.', 'How nice!', 'I love that.'], sad=["Oh, I'm sorry to hear that.", 'That must be hard.', 'I hope it gets better soon.'], wow=['Really? Wow!', "No way! That's amazing.", "Wow, I didn't know that."],
    agree=['Yes, me too.', 'I think so too.', "That's true.", 'I know what you mean.'], fun=["Ha! That's funny.", 'You made me smile.'], ask=["Good question! Let me think.", "I'm glad you asked."], ok=['I see.', 'Okay, got it.', 'That makes sense.', 'Interesting!'],
    more=['Tell me more about that.', 'Why is that?', 'And then what happened?', 'What do you like about it?', 'Can you give me an example?'], lost=["Sorry, I didn't catch that. Can you say it again?", 'Could you say that one more time?'], next=["Let's talk about something else.", "Here's another thing I wanted to ask you.", 'You know what I was thinking about?'], bye=["It was so nice talking with you. See you next time!", "I really enjoyed our talk. Bye for now!"])
C = dict(help='ఇలా చెప్పవచ్చు.', free='మీ మాటల్లో చెప్పండి. తప్పులైనా పర్వాలేదు.', first='మనం ఇప్పుడు స్నేహితుల్లా మాట్లాడుకుందాం. ఎమ్మా ఇంగ్లీషులో అడుగుతుంది. మీకు వచ్చినంత చెప్పండి. తెలియకపోతే ఊరుకోండి, నేను సహాయం చేస్తాను.', better='చిన్న సవరణ.', long='చాలా బాగా మాట్లాడారు! ఇంకొంచెం పెద్ద వాక్యం చెప్పి చూడండి.', end='ఈ రోజు మీరు చాలా సేపు ఇంగ్లీషులో మాట్లాడారు. చాలా గర్వంగా ఉంది! ఇప్పుడు మీకు కష్టమైన వాక్యాలు మళ్ళీ చెబుదాం.', endok='ఈ రోజు మీరు చాలా సేపు ఇంగ్లీషులో మాట్లాడారు. చాలా గర్వంగా ఉంది!')
json.dump(dict(L=L, S=S, R=R, C=C), open(os.path.join(H, 'zero.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(len(L), 'lessons', sum(len(x['i']) + len(x['b']) + len(x['d']) for x in L), 'lines')
