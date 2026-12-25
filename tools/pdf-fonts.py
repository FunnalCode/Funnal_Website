# makes the little font files the PDFs embed: only the letters needed, one weight each, with their spacing pairs
import json,base64,io,os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
import uharfbuzz as hb
A='/home/claude/cw/assets/fonts/crm/'; O='/home/claude/cw/assets/pdf/'; os.makedirs(O,exist_ok=True)
CH=''.join(chr(c) for c in list(range(32,127))+list(range(0xA0,0x100)))+'‘’“”–—−•…€ŒœŠšŽžŸı'
B={'venues':{'d':('cormorant',500),'r':('dmsans',400),'s':('dmsans',600)},'trades':{'d':('mona',600),'r':('mona',400),'s':('mona',600)},'wellness':{'d':('figtree',500),'r':('figtree',400),'s':('figtree',600)},'shops':{'d':('cormorant',400),'r':('inter',400),'s':('inter',600)},'solo':{'d':('urbanist',300),'r':('urbanist',400),'s':('urbanist',600)}}
for key,fs in B.items():
    out={}
    for role,(n,w) in fs.items():
        f=TTFont(A+n+'.woff2')
        if 'fvar' in f:
            loc={a.axisTag:(w if a.axisTag=='wght' else a.defaultValue) for a in f['fvar'].axes}; f=instancer.instantiateVariableFont(f,loc)
        f.flavor=None; b=io.BytesIO(); f.save(b); face=hb.Face(b.getvalue()); font=hb.Font(face); order=f.getGlyphOrder(); cm=f.getBestCmap()
        def sh(t):
            u=hb.Buffer(); u.add_str(t); u.guess_segment_properties(); hb.shape(font,u,{'lnum':True,'liga':False,'clig':False,'dlig':False,'zero':False}); return [(g.codepoint,p.x_advance) for g,p in zip(u.glyph_infos,u.glyph_positions)]
        one={c:sh(c)[0] for c in CH if ord(c) in cm}; ks='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789£,.\'’“”- '
        kern={}
        for x in ks:
            for y in ks:
                if x in one and y in one:
                    s=sh(x+y)
                    if len(s)==2 and [q[0] for q in s]==[one[x][0],one[y][0]]:
                        k=sum(q[1] for q in s)-one[x][1]-one[y][1]
                        if abs(k)>=4: kern[x+y]=k
        names=[g for g,_ in one.values()]
        o=subset.Options(); o.layout_features=[]; o.name_IDs=[]; o.notdef_outline=True; o.hinting=False; o.glyph_names=False; o.drop_tables+=['GSUB','GPOS','GDEF','DSIG','STAT','name','OS/2','post','cmap','HVAR','MVAR','avar','gasp','meta']
        f=TTFont(io.BytesIO(b.getvalue())); order=list(f.getGlyphOrder()); s=subset.Subsetter(o); s.populate(gids=names); s.subset(f); new=f.getGlyphOrder(); ix={g:i for i,g in enumerate(new)}
        for t in ('OS/2','cmap','name','post'):
            if t in f: del f[t]
        b2=io.BytesIO(); f.save(b2); hh=f['hhea']; hd=f['head']
        out[role]={'n':n.title()+str(w),'u':hd.unitsPerEm,'a':hh.ascent,'d':hh.descent,'x':[hd.xMin,hd.yMin,hd.xMax,hd.yMax],'c':{c:[ix[order[g]],adv] for c,(g,adv) in one.items()},'k':kern,'b':base64.b64encode(b2.getvalue()).decode()}
        print(key,role,n,w,len(names),len(kern),len(b2.getvalue()))
    json.dump(out,open(O+key+'.json','w'),ensure_ascii=False,separators=(',',':'))
