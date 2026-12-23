import re,os,json,subprocess,glob,io,shutil
from PIL import Image, ImageOps
# Rebuilds the three design pages from their originals in git: image sizes, fonts, short hero film, loader
R=os.path.dirname(os.path.abspath(__file__))+'/'; N='/tmp/node_modules/'
def git(p,sha='2271979948f8f7ac006fa09771a202335a887c6b'): return subprocess.run(['git','-C',R,'show',f'{sha}:concepts/{p}'],capture_output=True,check=True).stdout
def save(im,path,q): im.save(path,'WEBP',quality=q,method=6,**({'alpha_quality':55} if im.mode=='RGBA' else {}))
def load(b):
    im=ImageOps.exif_transpose(Image.open(io.BytesIO(b))); return im.convert('RGBA' if im.mode in('RGBA','LA','P') and 'A' in im.convert('RGBA').getbands() and im.convert('RGBA').getextrema()[3][0]<255 else 'RGB')
def wid(im,w): return im if im.width<=w else im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
def rep(s,a,b,n=1):
    assert s.count(a)>=1,a[:90]; return s.replace(a,b) if n==0 else s.replace(a,b,n)
os.makedirs(R+'fonts',exist_ok=True)
F={'instrument-serif':'@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2','instrument-serif-italic':'@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2','courier-prime':'@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff2','courier-prime-bold':'@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff2','manrope':'@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2','baskervville':'@fontsource/baskervville/files/baskervville-latin-400-normal.woff2','baskervville-italic':'@fontsource/baskervville/files/baskervville-latin-400-italic.woff2','inter':'@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'}
for k,p in F.items(): shutil.copy(N+p,R+f'fonts/{k}.woff2')
def face(fam,f,w='400',st='normal'): return f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:{st};font-display:swap;src:url(__B__/fonts/{f}.woff2) format('woff2')}}"
def loader(name,s,title):
    js=json.dumps(s,ensure_ascii=False).replace('</script','<\\/script').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
    open(R+name+'/concept.js','w').write(f"""/* {title} homepage concept, by Funnal. Replaces this page with the concept. */
(function () {{
var B = document.currentScript.src.replace(/\\/[^\\/]+\\/concept\\.js.*$/, '');
var H = {js}.split('__B__').join(B);
var done = false;
function go() {{ if (done) return; done = true; document.open(); document.write(H); document.close(); }}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () {{ setTimeout(go, 0); }}); else setTimeout(go, 0);
}})();
""")
    open(R+name+'/src.html','w').write(s)
def fresh(p):
    if os.path.exists(p) and os.stat(p).st_mode&0o200==0: os.chmod(p,0o644)

# ---------- Cove Valley ----------
s=git('cove-valley/src.html').decode(); D=R+'cove-valley/i/'; shutil.rmtree(D,ignore_errors=True); os.makedirs(D)
I=json.loads(re.search(r'const IMG=(\{.*?\});',s)[1]); W={}
hero=('h33','e33','u57','e36','h37','u57','e33')
for k,p in I.items():
    im=load(git('cove-valley/img/'+p.split('/')[-1])); full=wid(im,1800); W[k]=full.width
    save(full,D+k+'.webp',72); save(wid(im,1000),D+k+'-1000.webp',72); save(wid(im,640),D+k+'-640.webp',72)
    if k in hero:
        w,h=im.size; cw=min(w,round(h*.66)); x=(w-cw)//2; save(wid(im.crop((x,0,x+cw,h)),900),D+k+'-p.webp',68)
s=re.sub(r'const IMG=\{.*?\};',lambda m:'const IW='+json.dumps(W,separators=(',',':'))+";const IU='__B__/cove-valley/i/';const TOUCH=!matchMedia('(hover:hover)').matches;\n// widths: phones and small slots get the 640 or 1000 file\nconst SS=k=>`${IU}${k}-640.webp 640w, ${IU}${k}-1000.webp 1000w`+(IW[k]>1000?`, ${IU}${k}.webp ${IW[k]}w`:'');\nconst FULL='(max-width:820px) 64vw, 50vw',CARD='(max-width:820px) 60vw, 32vw';",s,1)
s=rep(s,"""const im=(k,alt,eager)=>`<img src="${IMG[k]||''}" alt="${alt}" ${eager?'':'loading="lazy"'} decoding="async">`;""","""const im=(k,alt,eager,sz)=>IW[k]?`<img src="${IU}${k}-1000.webp" srcset="${SS(k)}" sizes="${sz||FULL}" alt="${alt}" ${eager?'':'loading="lazy"'} decoding="async">`:'';
// full-screen photos: phones get a portrait crop
const pic=(k,alt,now)=>`<picture><source media="(max-width:600px)" ${now?'':'data-'}srcset="${IU}${k}-p.webp"><img ${now?'':'data-'}src="${IU}${k}.webp" alt="${alt}" ${now?'fetchpriority="high"':''} decoding="async"></picture>`;
const wake=el=>{if(!el)return;const s=el.querySelector('source[data-srcset]'),i=el.querySelector('img[data-src]');if(s){s.srcset=s.dataset.srcset;s.removeAttribute('data-srcset')}if(i){i.src=i.dataset.src;i.removeAttribute('data-src')}};""")
s=rep(s,"i.loading='lazy';i.decoding='async';i.src=IMG[i.dataset.k]||''","const k=i.dataset.k;if(!IW[k])return;i.loading='lazy';i.decoding='async';i.sizes=FULL;i.srcset=SS(k);i.src=IU+k+'-1000.webp'")
s=rep(s,"${im(k,c,i===0)}","${pic(k,c,i===0)}")
s=rep(s,"${im(c.hero,c.name+' at Cove Valley',true)}","${pic(c.hero,c.name+' at Cove Valley',true)}")
s=rep(s,"${im(c.card,c.name+' at Cove Valley')}","${im(c.card,c.name+' at Cove Valley',false,CARD)}")
s=rep(s,"${im(CAB[o].card,CAB[o].name)}","${im(CAB[o].card,CAB[o].name,false,CARD)}")
s=rep(s,'<img class="b" src="${IMG[c.alt]}" alt="" loading="lazy">','${TOUCH?\'\':`<img class="b" src="${IU}${c.alt}-1000.webp" alt="" loading="lazy" fetchpriority="low" decoding="async">`}')
s=rep(s,'<img class="b" src="${IMG[CAB[o].alt]}" alt="" loading="lazy">','${TOUCH?\'\':`<img class="b" src="${IU}${CAB[o].alt}-1000.webp" alt="" loading="lazy" fetchpriority="low" decoding="async">`}')
# slideshow: fetch the next photo a few seconds before it shows; pause when the hero is off screen
s=rep(s,"const heroGo=i=>{hs=(i+HERO.length)%HERO.length;","const heroGo=i=>{hs=(i+HERO.length)%HERO.length;const sl=$$('.slide');wake(sl[hs]);setTimeout(()=>wake(sl[(hs+1)%HERO.length]),3500);")
s=rep(s,"hT=setTimeout(()=>heroGo(hs+1),7000)","const next=()=>{if(document.hidden||scrollY>innerHeight)hT=setTimeout(next,1500);else heroGo(hs+1)};hT=setTimeout(next,7000)")
# scroll: read everything first, then write, and only touch what changed
a=s.index("function onScroll(){const y=scrollY,top="); b=s.index("addEventListener('scroll',()=>{if(!tick)")
s=s[:a]+"""const tg=(el,c,v)=>{if(el&&el.classList.contains(c)!==v)el.classList.toggle(c,v)};
function onScroll(){tick=false;const y=scrollY,vh=innerHeight,cab=cur&&CAB[cur],top=$(cab?'.chero':'.hero');
 const over=!!(cur!=='plan'&&top&&top.offsetParent&&top.getBoundingClientRect().bottom>80);
 const par=$$('.view.on [data-par]').map(el=>{const r=el.parentElement.getBoundingClientRect();return r.bottom>0&&r.top<vh?[el.firstElementChild.tagName==='PICTURE'?el.firstElementChild.lastElementChild:el.firstElementChild,r.top*-el.dataset.par]:null}).filter(Boolean);
 let bar=false,on='';if(cab){const bk=$('#bk').getBoundingClientRect();bar=y>400&&(bk.top>vh||bk.bottom<0);['ov','gl','dy','in','gk'].forEach(s=>{const el=$('#s-'+s);if(el&&el.getBoundingClientRect().top<200)on=s})}
 tg(nav,'over',over);par.forEach(([el,t])=>el.style.transform=`translate3d(0,${t.toFixed(1)}px,0) scale(1.08)`);
 tg($('#mbar'),'on',bar);if(cab)$$('.subnav a[data-sec]').forEach(a=>tg(a,'on',a.dataset.sec===on));
 tg($('#spinTab'),'on',spinReady&&!over);lastY=y}
"""+s[b:]
s=re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">.*?display=swap">','<link rel="preload" as="image" href="__B__/cove-valley/i/h33-p.webp" media="(max-width:600px)" fetchpriority="high"><link rel="preload" as="image" href="__B__/cove-valley/i/h33.webp" media="(min-width:600.02px)" fetchpriority="high">\n<link rel="preload" as="font" type="font/woff2" href="__B__/fonts/instrument-serif.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="__B__/fonts/manrope.woff2" crossorigin>',s,1,re.S)
fc=face('Instrument Serif','instrument-serif')+face('Instrument Serif','instrument-serif-italic',st='italic')+face('Courier Prime','courier-prime')+face('Courier Prime','courier-prime-bold','700')+face('Manrope','manrope','200 800')
s=rep(s,':root{--rm:',fc+'\n:root{--rm:')
s=rep(s,'@media (prefers-reduced-motion:reduce)',"picture{display:contents}.drawer:not(.on){box-shadow:none}\n/* touch screens: no live blur while scrolling */\n@media (hover:none){.nav:not(.over){background:rgba(244,238,227,.97)}.nav,.wl div,.facts span,.ov{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}.facts span{background:rgba(27,32,16,.42)}}\n@media (prefers-reduced-motion:reduce)")
s=s.replace('__CVIMG__','__B__/cove-valley/img')
for l in s.split('\n'):
    if 'IMG[' in l: print('LEFT',l[:200])
loader('cove-valley',s,'Cove Valley')

# ---------- Scarlett Strings ----------
s=git('scarlett-strings/src.html').decode(); D=R+'scarlett-strings/i/'; shutil.rmtree(D,ignore_errors=True); os.makedirs(D); W={}
for p in subprocess.run(['git','-C',R,'ls-tree','--name-only','2271979948f8f7ac006fa09771a202335a887c6b','scarlett-strings/img/'],capture_output=True,text=True).stdout.split():
    b=p.split('/')[-1]; k=b.split('.')[0]; im=load(git('scarlett-strings/img/'+b)); full=wid(im,1600); W[k]=full.width
    save(full,D+k+'.webp',74); save(wid(im,1000),D+k+'-1000.webp',74); save(wid(im,512),D+k+'-512.webp',74)
s=re.sub(r'https://cdn\.jsdelivr\.net/gh/FunnalCode/Funnal_Website@\w+/concepts/','__B__/',s)
def ss(m):
    k=m[1]; return f'src="__B__/scarlett-strings/i/{k}-1000.webp" srcset="__B__/scarlett-strings/i/{k}-512.webp 512w, '+(f'__B__/scarlett-strings/i/{k}-1000.webp 1000w, ' if W[k]>1000 else '')+f'__B__/scarlett-strings/i/{k}.webp {W[k]}w"'
s,n=re.subn(r'src="__B__/scarlett-strings/img/([\w]+)\.\w+" srcset="[^"]+"',ss,s); print('ss imgs',n)
s=s.replace('(max-width:820px) 100vw','(max-width:820px) 64vw').replace('(max-width:820px) 70vw','(max-width:820px) 48vw')
s=s.replace('sizes="100vw"','sizes="(max-width:820px) 64vw, 100vw"')
s=re.sub(r"const U=\(f,s=1024\)=>'[^']+'\+f;","const U=(f,s=1024)=>'__B__/scarlett-strings/i/'+f.split('.')[0]+(s<=512?'-512':'-1000')+'.webp';",s,1)
s=re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">.*?display=swap">',f'<link rel="preload" as="image" href="__B__/scarlett-strings/i/7tbTXDrsuxbtFUTPjbvBOHbgTJM-1000.webp" imagesrcset="__B__/scarlett-strings/i/7tbTXDrsuxbtFUTPjbvBOHbgTJM-512.webp 512w, __B__/scarlett-strings/i/7tbTXDrsuxbtFUTPjbvBOHbgTJM-1000.webp 1000w, __B__/scarlett-strings/i/7tbTXDrsuxbtFUTPjbvBOHbgTJM.webp {W["7tbTXDrsuxbtFUTPjbvBOHbgTJM"]}w" imagesizes="(max-width:820px) 64vw, 34vw" fetchpriority="high">\n<link rel="preload" as="font" type="font/woff2" href="__B__/fonts/baskervville.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="__B__/fonts/inter.woff2" crossorigin>',s,1,re.S)
s=rep(s,'<style>','<style>\n'+face('Baskervville','baskervville')+face('Baskervville','baskervville-italic',st='italic')+face('Inter','inter','100 900')+'\n')
s=rep(s,'data-src="__B__/scarlett-strings/media/albqDeYU4KbF1cxtlKGnnytA.mp4"','data-src="__B__/scarlett-strings/media/hero.mp4"')
a=s.index("function onScroll(){tk=false;"); b=s.index("addEventListener('scroll',()=>{if(!tk)")
s=s[:a]+"""const tg=(el,c,v)=>{if(el.classList.contains(c)!==v)el.classList.toggle(c,v)};
function onScroll(){tk=false;const y=scrollY,vh=innerHeight;
  const par=RM?[]:$$('main:not([hidden]) [data-par]').map(el=>{const r=el.getBoundingClientRect();return r.bottom<-100||r.top>vh+100?null:[el,(r.top+r.height/2-vh/2)*+el.dataset.par]}).filter(Boolean);
  tg(hd,'solid',y>60);tg(hd,'hide',y>600&&y>lastY);lastY=y;tg(mbar,'on',y>vh*.8);
  par.forEach(([el,t])=>el.style.translate=`0 ${t.toFixed(1)}px`);
}
"""+s[b:]
i=s.rindex('</style>'); s=s[:i]+"/* touch screens: no live blur while scrolling */\n@media (hover:none){.hd.solid{background:rgba(246,241,232,.97)}.hd,.hd.solid{-webkit-backdrop-filter:none;backdrop-filter:none}.fade,.rq figure blockquote,.rq figcaption{filter:none}}\n"+s[i:]
print('left img refs',set(re.findall(r'/img/[\w.]+',s)))
loader('scarlett-strings',s,'Scarlett Strings')
subprocess.run(['ffmpeg','-y','-v','error','-ss','1.5','-t','14','-i',R+'scarlett-strings/media/albqDeYU4KbF1cxtlKGnnytA.mp4','-an','-vf','fps=24','-c:v','libx264','-profile:v','high','-crf','29','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',R+'scarlett-strings/media/hero.mp4'],check=True)

# ---------- Aurora Valley ----------
SHA='79174afbbc089ce701287d2b0f77facd09592a34'
s=subprocess.run(['node','-e',"global.document={readyState:'complete',open(){},close(){},write(h){process.stdout.write(h)}};eval(require('fs').readFileSync(0,'utf8'))"],input=git('aurora-valley/concept.js',SHA),capture_output=True).stdout.decode(); D=R+'aurora-valley/i/'; shutil.rmtree(D,ignore_errors=True); os.makedirs(D)
s=re.sub(r'https://cdn\.jsdelivr\.net/gh/FunnalCode/Funnal_Website@\w+/concepts/','__B__/',s)
for l in subprocess.run(['git','-C',R,'ls-tree','-r','-l','--full-tree',SHA,'concepts/aurora-valley/img/'],capture_output=True,text=True).stdout.splitlines():
    f=l.split('\t')[1].split('/')[-1]; k=f.rsplit('.',1)[0]; raw=git('aurora-valley/img/'+f,SHA); im=load(raw)
    mx={'hero':2000,'hero-hill':2000,'lace-edge':700,'doily':780}.get(k,1500); buf=io.BytesIO(); im=im.convert('RGB') if k=='linen' else im; save(wid(im,mx),buf,{'linen':45,'lace-edge':50,'doily':55}.get(k,70))
    b=buf.getvalue(); open(D+k+'.webp','wb').write(b if len(b)<len(raw) or f.endswith('png') else raw)
    print(k,im.size,len(raw)//1024,'>',os.path.getsize(D+k+'.webp')//1024,end='; ')
s=s.replace('/aurora-valley/img/linen.png','/aurora-valley/i/linen.webp').replace('/aurora-valley/img/','/aurora-valley/i/')
G='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
mq=re.search(r'(@media[^{]*)\{\s*(?:[^@]*?)\.stage \.d\{display:none\}',s)[1].replace('@media','').strip(); print('\nAV mq',mq)
def pc(m):
    d=' d"' in m[0]; med=mq if d else f'not all and {mq}' if mq.startswith('(') and ' and ' not in mq and ',' not in mq else None
    assert med,mq; return f'<picture><source media="{med}" srcset="{G}">{m[0]}</picture>'
s,n=re.subn(r'<img class="(?:bg|hill) [dm]"[^>]*>',pc,s); print('av pics',n)
s=rep(s,'body{margin:0;','picture{display:contents}body{margin:0;')
i=s.rindex('</style>') 
os.makedirs(R+'aurora-valley',exist_ok=True); loader('aurora-valley',s,'Aurora Valley')
for c in('cove-valley','scarlett-strings','aurora-valley'): print(c,sum(os.path.getsize(x) for x in glob.glob(R+c+'/i/*'))//1024,'KB in',len(glob.glob(R+c+'/i/*')))
