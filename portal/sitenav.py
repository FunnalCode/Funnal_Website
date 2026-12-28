#!/usr/bin/env python3
"""Pulls just the shared site header's rules out of funnal.css into sitenav.css, so the portal's
login screen and demo can show the same nav bar without loading the whole site stylesheet.
Usage: python3 portal/sitenav.py path/to/funnal.css"""
import re,sys,os
src=open(sys.argv[1]).read(); src=re.sub(r'/\*.*?\*/','',src,flags=re.S)
OK=set('hdr topbar tb-l tb-s tb-xs tb-sep arr nav nav-in nav-r nav-links nav-link nav-cta nav-contact nav-burger nav-chev pill pillbox svc-wrap wrap drop drop-item dd-panel hdd msheet msub mdrop-item m-item m-first m-contact sheet-item btn th-btn th-ic th-core th-cut th-rays snd-btn burger-btn bar logo backdrop'.split())
def blocks(s):
    i=0
    while True:
        j=s.find('{',i)
        if j<0: return
        d=1;k=j+1
        while d: d+={'{':1,'}':-1}.get(s[k],0);k+=1
        yield s[i:j].strip(),s[j+1:k-1]; i=k
def split(sel):
    out=[];d=0;c=''
    for ch in sel:
        d+={'(':1,')':-1}.get(ch,0)
        if ch==',' and not d: out.append(c.strip());c=''
        else: c+=ch
    return out+[c.strip()]
def keep(sel):
    r=[]
    for s in split(sel):
        cl=re.findall(r'\.fn-([\w-]+)',s)
        if cl and all(c in OK for c in cl): r.append(s)
    return ','.join(r)
out=[]
for sel,body in blocks(src):
    if sel.startswith('@media'):
        inner=''.join('%s{%s}'%(keep(a),b) for a,b in blocks(body) if keep(a))
        if inner: out.append('%s{%s}'%(sel,inner))
    elif sel.startswith('@keyframes') and sel.split()[1] in('fxDrop','fxIn'): out.append('%s{%s}'%(sel,body))
    elif not sel.startswith('@') and keep(sel): out.append('%s{%s}'%(keep(sel),body))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sitenav.css'),'w').write('/* Made by sitenav.py from funnal.css. Do not edit by hand. */\n'+'\n'.join(out)+'\n')
print(len(out),'rules')
