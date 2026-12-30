#!/usr/bin/env python3
"""One file that opens Mana Illu (with Horoscope for every year) without GitHub, Google or Claude: double-click it on a laptop.
   python3 tools/make_offline.py <private hub page> <output.html>
The hub page is private: keep both files out of every repository; the output goes to OneDrive, 14. Master-Backups.
It holds the pages, the add-ons and the calendar rules. What was typed in the live app is not inside; anything typed here stays in that browser."""
import html, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); MI = os.path.join(HERE, '..'); page = open(sys.argv[1], encoding='utf-8').read(); idx = open(os.path.join(MI, 'index.html'), encoding='utf-8').read()
src = re.findall(r'<script src="(addons/[^"?]+)', idx); js = [open(os.path.join(MI, '..', 'learn-hub', f), encoding='utf-8').read() for f in ('role.js', 'notes.js')] + [open(os.path.join(MI, s), encoding='utf-8').read() for s in src]
safe = lambda t: t.replace('</script', '<\\/script').replace('<!--', '<\\!--')
data = safe(json.dumps(page))
boot = r"""(function(){var h=DATA;try{if(window.MANA_PATCH)h=window.MANA_PATCH(h)}catch(e){}var d=new DOMParser().parseFromString(h,'text/html'),A=Array.prototype;document.title=d.title||'Mana Illu';
A.forEach.call(d.head.querySelectorAll('style'),function(n){document.head.appendChild(document.importNode(n,true))});A.forEach.call(d.documentElement.attributes,function(a){if(a.name!=='lang')document.documentElement.setAttribute(a.name,a.value)});A.forEach.call(d.body.attributes,function(a){document.body.setAttribute(a.name,a.value)});document.body.innerHTML='';
A.forEach.call(d.body.childNodes,function(n){if(n.nodeName==='SCRIPT'){var s=document.createElement('script');s.textContent=n.textContent;document.body.appendChild(s)}else document.body.appendChild(document.importNode(n,true))})})();"""
out = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Mana Illu</title></head><body>' + ''.join('<script>' + safe(j) + '</script>' for j in js) + '<script>var DATA=' + data + ';' + boot + '</script></body></html>'
open(sys.argv[2], 'w', encoding='utf-8').write(out); print(len(out) // 1024, 'KB,', len(js), 'scripts')
