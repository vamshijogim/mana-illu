import json,re,urllib.request,subprocess
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36'
def get(u):
    r=subprocess.run(['curl','-sSL','--compressed','-m','20','-A',UA,u],capture_output=True);return r.stdout.decode('utf-8','replace')
P={}
s=get('https://www.estatesales.net/TX/Plano/75075/5197530');P['es']=[len(s)]+[m[:3500] for m in re.findall(r'<script[^>]*ld\+json[^>]*>(.*?)</script>',s,re.S)][:3]+re.findall(r'<meta (?:name|property)="(?:og:|desc)[^>]*>',s)[:9]+sorted(set(re.findall(r'https://picturescdn[^"\\ ]+',s)))[:6]+[s[max(0,s.find('escription')-200):][:1500]]
s=get('https://garagesalefinder.com/s/N9Qme/x');P['gs']=[len(s)]+re.findall(r'<meta (?:name|property)="(?:og:|desc)[^>]*>',s)[:9]+sorted(set(re.findall(r'https://[^"\\ ]+\.(?:jpg|jpeg|png|webp)[^"\\ ]*',s)))[:8]+[re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',re.sub(r'<(script|style)\b.*?</\1>',' ',s,flags=re.S)))[:2500]]
s=get('https://garagesalefinder.com/yard-sales/plano-tx/');i=s.find('N9Qme');P['gsl']=s[max(0,i-1500):i+3000]
s=get('https://slickdeals.net/newsearch.php?mode=search&searcharea=deals&searchin=first&rss=1&q=kohls');P['sd']=s[:4000]
s=get('https://www.dealnews.com/online-stores/');P['dn']=[len(s)]+sorted(set(re.findall(r'/s\d+/[^/"]+/',s)))[:400]
b=re.split(r'<div id="auto-id-\d+" class="content-media',get('https://www.dealnews.com/s279/Kohls/'))
P['dnb']=[len(b)]+[x[:3000] for x in b[1:3]]
json.dump(P,open('probe.json','w'),indent=0,ensure_ascii=False)
