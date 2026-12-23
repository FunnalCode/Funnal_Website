# Larkmoor hall, rendered with Cycles. usage: hall.py out.png cam(hero|plan) light(day|gold|eve) tables long W H samples [depth]
import bpy, sys, math, random
from mathutils import Vector
out,cam,light,NT,LONG,W,H,SPP=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6]),int(sys.argv[7]),int(sys.argv[8]); DEPTH=len(sys.argv)>9
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection
HW,LEN,EV,RG=6.6,27.0,4.6,8.6
def mat(n,col,r=.5,metal=0,trans=0,em=None,es=0,sheen=0,spec=.5):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metal
    b.inputs['Transmission Weight'].default_value=trans; b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Specular IOR Level'].default_value=spec
    if em: b.inputs['Emission Color'].default_value=(*em,1); b.inputs['Emission Strength'].default_value=es
    return m
def nd(m,t,**k):
    n=m.node_tree.nodes.new(t)
    for a,v in k.items():
        if a in n.inputs: n.inputs[a].default_value=v
        else: setattr(n,a,v)
    return n
def lk(m,a,b): m.node_tree.links.new(a,b)
def ramp(m,f,stops):
    r=m.node_tree.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for x,(p,c) in zip(e,stops): x.position=p; x.color=(*c,1)
    lk(m,f,r.inputs[0]); return r.outputs[0]
def bump(m,f,st,dist=.02):
    b=nd(m,'ShaderNodeBump'); b.inputs['Strength'].default_value=st; b.inputs['Distance'].default_value=dist; lk(m,f,b.inputs['Height']); lk(m,b.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Normal'])
def wood(n,a,b_,r,scale,planks=None):
    m=mat(n,a,r); P=m.node_tree.nodes['Principled BSDF']; tc=nd(m,'ShaderNodeTexCoord'); mp=nd(m,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale; lk(m,tc.outputs['Object'],mp.inputs[0])
    nz=nd(m,'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2; nz.inputs['Detail'].default_value=9; nz.inputs['Roughness'].default_value=.62; nz.inputs['Distortion'].default_value=.6; lk(m,mp.outputs[0],nz.inputs['Vector'])
    c=ramp(m,nz.outputs[0],[(.32,b_),(.68,a)])
    if planks:
        mp2=nd(m,'ShaderNodeMapping'); mp2.inputs['Rotation'].default_value=(0,0,math.pi/2); lk(m,tc.outputs['Object'],mp2.inputs[0])
        br=nd(m,'ShaderNodeTexBrick'); br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=2.6; br.inputs['Row Height'].default_value=planks; br.inputs['Mortar Size'].default_value=.004; br.inputs['Color1'].default_value=(.62,.62,.62,1); br.inputs['Color2'].default_value=(1.05,1.05,1.05,1); br.inputs['Mortar'].default_value=(.12,.1,.09,1); lk(m,mp2.outputs[0],br.inputs['Vector'])
        mx=nd(m,'ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; lk(m,c,mx.inputs[6]); lk(m,br.outputs[0],mx.inputs[7]); c=mx.outputs[2]
        rr=ramp(m,nz.outputs[0],[(.3,(r+.14,)*3),(.7,(r-.05,)*3)]); lk(m,rr,P.inputs['Roughness'])
    lk(m,c,P.inputs['Base Color']); bump(m,nz.outputs[0],.18,.01); return m
M=dict(
 floor=wood('floor',(.30,.185,.105),(.165,.095,.052),.34,(9,.8,1),.19),
 oak=wood('oak',(.25,.155,.09),(.12,.07,.04),.62,(2,2,2)),
 plaster=mat('plaster',(.74,.70,.64),.9), roof=wood('roof',(.42,.30,.20),(.27,.185,.12),.7,(7,.6,7)),
 frame=mat('frame',(.028,.028,.03),.35), linen=mat('linen',(.86,.84,.80),.85,sheen=.3), brass=mat('brass',(.62,.43,.2),.24,1),
 chair=wood('chair',(.27,.165,.095),(.15,.088,.048),.42,(6,6,1)), seat=mat('seat',(.72,.67,.58),.9,sheen=.3),
 china=mat('china',(.88,.87,.85),.12), napkin=mat('nap',(.33,.38,.31),.9), glass=mat('glass',(1,1,1),.0,trans=1), wax=mat('wax',(.93,.88,.78),.45),
 petal=mat('petal',(.90,.80,.74),.7), petal2=mat('petal2',(.93,.90,.85),.7), petal3=mat('petal3',(.72,.42,.36),.7), leaf=mat('leaf',(.10,.17,.075),.6), leaf2=mat('leaf2',(.19,.26,.18),.65),
 tl=mat('tl',(.10,.17,.045),.8,trans=0), tl2=mat('tl2',(.17,.24,.07),.8),
 lawn=mat('lawn',(.12,.15,.06),1), hedge=mat('hedge',(.035,.075,.02),1), stone=mat('stone',(.5,.47,.42),.9))
gm=M['glass'].node_tree; gb=gm.nodes['Principled BSDF']; go=gm.nodes['Material Output']; tb=gm.nodes.new('ShaderNodeBsdfTransparent'); gl=gm.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.02; fr=gm.nodes.new('ShaderNodeLayerWeight'); fr.inputs[0].default_value=.22; mm=gm.nodes.new('ShaderNodeMixShader'); tb.inputs[0].default_value=(.97,.98,.98,1)
gm.links.new(fr.outputs['Facing'],mm.inputs[0]); gm.links.new(tb.outputs[0],mm.inputs[1]); gm.links.new(gl.outputs[0],mm.inputs[2]); gm.links.new(mm.outputs[0],go.inputs[0])
pn=nd(M['plaster'],'ShaderNodeTexNoise'); pn.inputs['Scale'].default_value=5; pn.inputs['Detail'].default_value=8; bump(M['plaster'],pn.outputs[0],.22,.03)
on={'day':0,'gold':.45,'eve':1}[light]
M['bulb']=mat('bulb',(1,.8,.5),.3,em=(1,.66,.36),es=[1.5,16,46][[0,.45,1].index(on)]); M['flame']=mat('flame',(1,.7,.3),.3,em=(1,.56,.2),es=22+60*on)
def obj(n,vs,fs,m,smooth=False,link=True):
    me=bpy.data.meshes.new(n); me.from_pydata(vs,[],fs); me.materials.append(M[m]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(n,me)
    if link: C.objects.link(o)
    return o
class Geo:
    def __init__(s): s.v=[];s.f=[];s.m=[];s.ms=[];s.sm=[]
    def add(s,v,f,m,smooth=False):
        if m not in s.ms: s.ms.append(m)
        o=len(s.v); s.v+=v; s.f+=[tuple(i+o for i in q) for q in f]; s.m+=[s.ms.index(m)]*len(f); s.sm+=[smooth]*len(f)
    def box(s,a,b,m):
        x0,y0,z0=a;x1,y1,z1=b; s.add([(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
    def tube(s,p,q,r,m,n=8,r2=None):
        p,q=Vector(p),Vector(q); d=(q-p).normalized(); a=d.orthogonal().normalized(); b=d.cross(a); r2=r if r2 is None else r2
        v=[tuple(p+(a*math.cos(t)+b*math.sin(t))*r) for t in [i*math.tau/n for i in range(n)]]+[tuple(q+(a*math.cos(t)+b*math.sin(t))*r2) for t in [i*math.tau/n for i in range(n)]]
        s.add(v,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))],m,True)
    def beam(s,p,q,w,h,m): # square section
        p,q=Vector(p),Vector(q); d=(q-p).normalized(); a=Vector((0,1,0)); b=d.cross(a).normalized(); v=[]
        for e in (p,q):
            for i,j in ((-1,-1),(1,-1),(1,1),(-1,1)): v.append(tuple(e+a*i*w/2+b*j*h/2))
        s.add(v,[(0,1,2,3)[::-1],(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
    def lathe(s,prof,m,n=24,at=(0,0,0),fold=None):
        v=[];K=len(prof)
        for k,(r,z) in enumerate(prof):
            for i in range(n):
                t=i*math.tau/n; R=r+(fold(t,z) if fold else 0); v.append((at[0]+R*math.cos(t),at[1]+R*math.sin(t),at[2]+z))
        s.add(v,[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(K-1) for i in range(n)],m,True)
    def ball(s,c,r,m,n=8,sq=1):
        s.lathe([(max(1e-4,r*math.sin(math.pi*k/n)),-r*sq*math.cos(math.pi*k/n)) for k in range(n+1)],m,n+2,c)
    def mesh(s,n):
        me=bpy.data.meshes.new(n); me.from_pydata(s.v,[],s.f)
        for m in s.ms: me.materials.append(M[m])
        me.polygons.foreach_set('material_index',s.m); me.polygons.foreach_set('use_smooth',s.sm); me.update(); return me
def put(me,at,rz=0,sc=1):
    o=bpy.data.objects.new(me.name,me); o.location=at; o.rotation_euler=(0,0,rz); o.scale=(sc,)*3; C.objects.link(o); return o
# ---- the building
g=Geo(); g.box((-HW-.4,-6,-.2),(HW+.4,LEN,0),'floor')
BAY=4.5; wins=[1.4+i*BAY for i in range(-1,6)]
for sd in (-1,1):
    x0,x1=sorted((sd*HW,sd*(HW+.42))); y=-6
    for w in wins:
        a,b=w-.0,w+2.3; g.box((x0,y,0),(x1,a,EV),'plaster'); g.box((x0,a,0),(x1,b,.55),'plaster'); g.box((x0,a,3.95),(x1,b,EV),'plaster'); y=b
        xm=sd*(HW+.26)
        for k in range(4): yy=a+.04+k*(b-a-.08)/3; g.box((xm-.03,yy-.025,.55),(xm+.03,yy+.025,3.95),'frame')
        for k in range(6): zz=.58+k*3.34/5; g.box((xm-.025,a,zz-.02),(xm+.025,b,zz+.02),'frame')
        g.box((sd*(HW-.09) if sd>0 else -HW-.02,a-.08,.5),(HW+.02 if sd>0 else sd*(HW-.09),b+.08,.56),'oak')
    g.box((x0,y,0),(x1,LEN,EV),'plaster')
# far gable: a great gridded window
GW,GZ=3.5,6.3
g.box((-HW-.4,LEN,0),(-GW,LEN+.4,RG+.6),'plaster'); g.box((GW,LEN,0),(HW+.4,LEN+.4,RG+.6),'plaster'); g.box((-GW,LEN,GZ),(GW,LEN+.4,RG+.6),'plaster')
for k in range(8): x=-GW+k*2*GW/7; g.box((x-.035,LEN+.16,0),(x+.035,LEN+.24,GZ),'frame')
for k in range(8): z=k*GZ/7; g.box((-GW,LEN+.17,z-.03),(GW,LEN+.23,z+.03),'frame')
g.box((-HW-.4,-6.4,0),(HW+.4,-6,RG+.6),'plaster')
for sd in (-1,1): # roof
    e=.35; g.add([(sd*(HW+e),-6.4,EV-.15),(0,-6.4,RG+.1),(0,LEN+.4,RG+.1),(sd*(HW+e),LEN+.4,EV-.15)],[(0,1,2,3)],'roof')
    for k in range(5): f=(k+.7)/5.4; g.box((sd*HW*(1-f)-.07,-6,EV+(RG-EV)*f-.14),(sd*HW*(1-f)+.07,LEN,EV+(RG-EV)*f+.02),'oak')
for i in range(-1,7): # trusses
    y=.2+i*BAY
    if y>LEN-.5: continue
    for sd in (-1,1):
        g.beam((sd*HW,y,EV-.12),(0,y,RG-.12),.24,.3,'oak'); g.beam((sd*(HW-.12),y,2.9),(sd*(HW-1.7),y,EV+.12+.62),.18,.2,'oak'); g.box((min(sd*HW,sd*(HW-.24)),y-.12,0),(max(sd*HW,sd*(HW-.24)),y+.12,EV),'oak')
        g.beam((sd*.25,y,EV+.95),(sd*2.4,y,EV+(RG-EV)*(1-2.4/HW)-.2),.14,.16,'oak')
    g.beam((-HW+2.0,y,EV+1.0),(HW-2.0,y,EV+1.0),.2,.28,'oak'); g.beam((0,y,EV+1.0),(0,y,RG-.2),.18,.2,'oak')
C.objects.link(bpy.data.objects.new('hall',g.mesh('hall')))
# ---- outside
o=Geo(); o.add([(-220,-120,-.25),(220,-120,-.25),(220,320,-.25),(-220,320,-.25)],[(0,1,2,3)],'lawn')
TR=[]
for q in range(4): # leafy trees, seen soft through the glass
    t=Geo(); hh=random.uniform(9,13); t.tube((0,0,0),(0,0,hh*.45),.3,'oak',7,.16); cl=[(Vector((random.gauss(0,hh*.17),random.gauss(0,hh*.17),hh*random.uniform(.36,.9))),random.uniform(1.4,2.7)) for _ in range(26)]
    for p,rr in cl:
        for _ in range(150):
            d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(); c_=p+d*rr*random.uniform(.72,1.08); u=(d+Vector((random.gauss(0,.6),random.gauss(0,.6),random.gauss(0,.6)))).orthogonal().normalized()*random.uniform(.13,.26); v_=d.cross(u).normalized()*random.uniform(.13,.24)
            t.add([tuple(c_-u),tuple(c_-v_),tuple(c_+u),tuple(c_+v_)],[(0,1,2,3)],random.choice(['tl','tl','tl2']))
    TR.append(t.mesh('tree%d'%q))
for i in range(120):
    a=random.uniform(-2,2); R=random.uniform(46,100); x,y=math.sin(a)*R,LEN-10+math.cos(a)*R
    if abs(x)<24 and y<LEN+24: continue
    put(TR[i%4],(x,y,-.3),random.random()*6,random.uniform(.6,1.15))
C.objects.link(bpy.data.objects.new('out',o.mesh('out')))
# ---- chair (cross back)
c=Geo(); sw,sdp,sh=.2,.2,.46
for x in (-1,1):
    c.tube((x*sw*.92,-sdp*.9,sh),(x*sw*1.05,-sdp*1.12,0),.016,'chair'); c.tube((x*sw*.8,sdp*.9,sh),(x*sw*.95,sdp*1.25,0),.016,'chair')
    c.tube((x*sw*.8,sdp*.9,sh),(x*sw*.95,sdp*1.18,.72),.016,'chair'); c.tube((x*sw*.95,sdp*1.18,.72),(x*sw*.98,sdp*1.2,.78),.016,'chair')
    c.tube((x*sw*.8,sdp*.95,sh+.03),(-x*sw*.6,sdp*1.3,.875),.009,'chair',6); c.tube((x*sw*1.0,-sdp*1.0,.2),(x*sw*.92,sdp*1.1,.2),.009,'chair',6)
arc=[(-sw*.98*math.cos(k*math.pi/12)*(1 if True else 1),sdp*(1.2+.14*math.sin(k*math.pi/12)),.78+.125*math.sin(k*math.pi/12)**.8) for k in range(13)]
for p_,q_ in zip(arc,arc[1:]): c.tube(p_,q_,.0165,'chair')
c.tube((-sw,-sdp*1.05,.24),(sw,-sdp*1.05,.24),.009,'chair',6)
c.lathe([(.001,sh-.012),(.215,sh-.012),(.228,sh),(.215,sh+.014),(.001,sh+.014)],'chair',20); c.lathe([(.2,sh+.012),(.212,sh+.03),(.19,sh+.05),(.001,sh+.056)],'seat',20)
CH=c.mesh('chair')
# ---- table dressing
def wine(g,x,y,z,s=1): g.lathe([(.033*s,0),(.033*s,.003),(.004,.006),(.0035,.085*s),(.012*s,.095*s),(.036*s,.125*s),(.041*s,.155*s),(.033*s,.205*s),(.0322*s,.205*s),(.0395*s,.155*s),(.034*s,.127*s),(.001,.1*s)],'glass',14,(x,y,z))
def setting(g,x,y,z,a):
    ca,sa=math.cos(a),math.sin(a); P=lambda u,v:(x+u*ca-v*sa,y+u*sa+v*ca)
    g.lathe([(.001,.004),(.1,.004),(.15,.016),(.152,.019),(.1,.009),(.001,.009)],'brass',28,(x,y,z)); g.lathe([(.001,.012),(.085,.012),(.13,.025),(.132,.028),(.085,.018),(.001,.018)],'china',28,(x,y,z))
    q=[P(-.13,-.035),P(.13,-.035),P(.13,.035),P(-.13,.035)]; g.add([(u,v,z+.021) for u,v in q]+[(u,v,z+.034) for u,v in q],[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],'napkin')
    for v in (-.185,.185,.205):
        a0,b0=P(-.09,v),P(.09,v); g.tube((*a0,z+.004),(*b0,z+.004),.0045,'brass',5)
    wine(g,*P(-.2,.13),z); wine(g,*P(-.2,.05),z,.86)
def flowers(g,at,R,n,hang=0):
    for i in range(n):
        u,v=random.random(),random.random(); th=u*math.tau; ph=math.acos(1-1.25*v); r=R*random.uniform(.78,1.05)
        p=(at[0]+r*math.sin(ph)*math.cos(th),at[1]+r*math.sin(ph)*math.sin(th),at[2]+r*math.cos(ph)*.72)
        k=random.choice(['petal','petal2','petal2','petal','petal3']); s=random.uniform(.028,.055)
        for j in range(3): # a rose is a few cupped shells
            q=s*(1-.27*j); g.lathe([(q*.25,-q*.55),(q*.9,-q*.2),(q*1.02,q*.25),(q*.86,q*.5+.01*j),(q*.78,q*.42)],k,9,p,lambda t,z,j=j,q=q:q*.09*math.sin(t*3+j*2))
    for i in range(n*2):
        th=random.random()*math.tau; ph=random.uniform(.5,2.0); r=R*random.uniform(.9,1.45); d=Vector((math.sin(ph)*math.cos(th),math.sin(ph)*math.sin(th),math.cos(ph)*.7)); p=Vector(at)+d*r; t=d.orthogonal().normalized()*random.uniform(.014,.024); L=d*random.uniform(.06,.11)
        g.add([tuple(p-L*.5),tuple(p+t),tuple(p+L*.6),tuple(p-t)],[(0,1,2,3)],random.choice(['leaf','leaf2','leaf2']))
def candle(g,x,y,z,h):
    g.lathe([(.034,.004),(.036,.006),(.036,h+.07),(.0345,h+.07),(.0345,.008)],'glass',16,(x,y,z)); g.lathe([(.022,.008),(.022,h),(.001,h-.004)],'wax',12,(x,y,z)); g.lathe([(.001,h+.004),(.0055,h+.013),(.004,h+.026),(.0005,h+.042)],'flame',8,(x,y,z))
def rnd(seed):
    random.seed(seed); g=Geo(); R,z=.9,.76; k1,k2=random.random()*6,random.random()*6
    f=lambda t,q:(max(0,(z-q)/z)**1.3)*(.055*math.sin(t*11+k1)+.03*math.sin(t*17+k2)+.02*math.sin(t*5))
    g.lathe([(.001,z),(R*.6,z),(R-.01,z),(R+.004,z-.012),(R+.012,z-.05)]+[(R+.02+.1*(k/12),z-.05-(z-.055)*k/12) for k in range(1,13)],'linen',132,(0,0,0),f)
    for i in range(10): a=i*math.tau/10; setting(g,.68*math.cos(a),.68*math.sin(a),z,a)
    g.lathe([(.05,0),(.052,.01),(.012,.03),(.009,.2),(.05,.23),(.075,.27),(.07,.27),(.001,.24)],'brass',20,(0,0,z)); flowers(g,(0,0,z+.32),.17,46)
    for i in range(6): a=i*math.tau/6+.4; candle(g,.31*math.cos(a),.31*math.sin(a),z,[.1,.16,.075][i%3])
    return g.mesh('round')
def longt(seed,L):
    random.seed(seed); g=Geo(); z=.76; g.box((-.5,0,z-.045),(.5,L,z),'oak')
    for y in (.7,L/2,L-.7):
        for x in (-1,1): g.beam((x*.38,y,z-.04),(x*.44,y,0),.09,.09,'oak')
        g.box((-.4,y-.04,.16),(.4,y+.04,.24),'oak')
    g.add([(-.17,-.0,z+.003),(.17,0,z+.003),(.17,L,z+.003),(-.17,L,z+.003)],[(0,1,2,3)],'linen')
    n=round(L/.62)
    for i in range(n):
        y=(i+.5)*L/n
        for x in (-1,1): setting(g,x*.31,y,z,0 if x>0 else math.pi)
    y=.35
    while y<L-.2:
        flowers(g,(random.uniform(-.04,.04),y,z+.035),.1,11); candle(g,random.uniform(-.1,.1),y+.24,z,random.choice([.08,.12,.17])); y+=.5
    return g.mesh('long'),n
RT=[rnd(i) for i in range(3)]
spots=[]
if LONG:
    rows=max(1,math.ceil(NT*10/ (2*23))); L=NT*10/(2*rows)*.62; me,n=longt(5,L); y0=21.6-L
    for r in range(rows):
        x=(r-(rows-1)/2)*3.05; put(me,(x,y0,0))
        for i in range(n):
            yy=y0+(i+.5)*L/n
            for sd in (-1,1): put(CH,(x+sd*.74+random.uniform(-.02,.02),yy,0),(-sd*math.pi/2)+random.uniform(-.06,.06))
else:
    for i in range(NT):
        r,k=divmod(i,3); left=min(3,NT-r*3); x=(k-(left-1)/2)*(3.85 if left!=2 else 4.6); y=20.4-r*3.75+(.0 if k!=1 else -.0); spots.append((x,y)); a=random.uniform(0,.6); put(RT[i%3],(x,y,0),a)
        for j in range(10): t=a+j*math.tau/10+random.uniform(-.02,.02); q=1.2+random.uniform(-.03,.03); put(CH,(x+q*math.cos(t),y+q*math.sin(t),0),t-math.pi/2+random.uniform(-.07,.07))
# top table
g=Geo(); g.box((-2.9,23.9,0),(2.9,24.75,.76),'linen')
for i in range(8): setting(g,-2.45+i*.7,24.5,.76,math.pi/2)
for i in range(9): flowers(g,(-2.6+i*.65,24.05,.8),.17,18)
for i in range(8): candle(g,-2.28+i*.65,24.1,.76,.12+.05*(i%2))
C.objects.link(bpy.data.objects.new('top',g.mesh('top')))
for i in range(8): put(CH,(-2.45+i*.7,25.15,0),0)
# lights: festoons and three hoops
g=Geo(); pts=[]
random.seed(9)
for i in range(0,6):
    ya=.2+i*BAY
    for (xa,xb) in ((-HW+.3,0),(0,HW-.3)):
        za,zb=(EV-.25,EV+1.0) if xa<0 and xb==0 else (EV+1.0,EV-.25); y1=ya+BAY*.5; prev=None
        for k in range(13):
            f=k/12; p=(xa+(xb-xa)*f,ya+BAY*.5*0,za+(zb-za)*f-1.0*4*f*(1-f)*.55)
            if prev: g.tube(prev,p,.006,'frame',5)
            if 0<k<12: g.tube(p,(p[0],p[1],p[2]-.06),.014,'frame',6); g.ball((p[0],p[1],p[2]-.1),.038,'bulb',8,1.1); pts.append((p[0],p[1],p[2]-.1))
            prev=p
hoops=[(0,6.0,3.9),(0,12.2,3.9),(0,18.4,3.9)]
for hx,hy,hz in hoops:
    R=1.15; N=40; 
    for k in range(N): a,b=k*math.tau/N,(k+1)*math.tau/N; g.tube((hx+R*math.cos(a),hy+R*math.sin(a),hz),(hx+R*math.cos(b),hy+R*math.sin(b),hz),.02,'frame',8)
    for k in range(3): a=k*math.tau/3+.3; g.tube((hx+R*math.cos(a),hy+R*math.sin(a),hz),(hx,hy,hz+1.75),.006,'frame',5)
    for k in range(12): a=k*math.tau/12; p=(hx+R*math.cos(a),hy+R*math.sin(a)); g.lathe([(.022,0),(.022,.1),(.014,.11)],'brass',10,(*p,hz+.02)); g.ball((*p,hz+.17),.034,'bulb',8,1.35)
C.objects.link(bpy.data.objects.new('lights',g.mesh('lights')))
def lamp(t,at,e,col,size=.1,rot=None,**k):
    l=bpy.data.lights.new(t,t); l.energy=e; l.color=col
    if t in('POINT','SPOT'): l.shadow_soft_size=size
    if t=='AREA': l.size=size
    for a,v in k.items(): setattr(l,a,v)
    o=bpy.data.objects.new(t,l); o.location=at
    if rot: o.rotation_euler=rot
    C.objects.link(o); return o
warm=(1,.70,.42)
if on:
    for h in hoops: lamp('POINT',(h[0],h[1],h[2]+.1),85*on,warm,.5)
    for i in range(-1,6):
        for sd in (-1,1): lamp('SPOT',(sd*(HW-.42),.2+i*BAY,.15),300*on,(1,.62,.32),.06,(0,math.radians(180-sd*7*-1),0),spot_size=math.radians(62),spot_blend=1)
    for i in range(3): lamp('POINT',(0,3.5+i*8,6.6),55*on,warm,.8)
# windows as light portals help the sampler
for (x,y) in spots: lamp('POINT',(x,y,1.12),2.2+(11*on),(1,.6,.28),.12)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background'] if 'Background' in nt.nodes else nt.nodes.new('ShaderNodeBackground')
tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],rp.inputs[0]); nt.links.new(rp.outputs[0],bg.inputs[0])
SK={'day':([(0,(.95,.97,1)),(.25,(.62,.78,1)),(1,(.42,.62,.98))],7.5),'gold':([(0,(1,.60,.30)),(.13,(1,.72,.47)),(.4,(.55,.62,.80)),(1,(.22,.34,.62))],3.0),'eve':([(0,(.20,.20,.36)),(.10,(.10,.14,.34)),(.45,(.035,.06,.19)),(1,(.012,.022,.09))],.62)}[light]
e=rp.color_ramp.elements
while len(e)<len(SK[0]): e.new(.5)
for x,(p,cc) in zip(e,SK[0]): x.position=p; x.color=(*cc,1)
bg.inputs[1].default_value=SK[1]
if light!='eve':
    el,az,en,cl=((40,-62,20,(1,.94,.84)) if light=='day' else (13,-38,15,(1,.60,.29)))
    d=Vector((math.sin(math.radians(az))*math.cos(math.radians(el)),math.cos(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(el)))); s_=lamp('SUN',(0,0,20),en,cl); s_.data.angle=math.radians(.8); s_.rotation_euler=d.to_track_quat('Z','Y').to_euler()
if light=='day': # fill from behind the camera
    lamp('AREA',(0,-4,4),420,(1,.97,.93),5,(math.radians(75),0,0))
# camera
cd=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cd); C.objects.link(co); S.camera=co; cd.sensor_width=36
if cam=='hero': co.location=(-1.1,.6,1.78); tg=Vector((.35,16,2.35)); cd.lens=25; cd.dof.use_dof=True; cd.dof.focus_distance=10; cd.dof.aperture_fstop=2.2
else: co.location=(0,-2.2,4.25); tg=Vector((0,14.5,1.0)); cd.lens=25
co.rotation_euler=(tg-co.location).to_track_quat('-Z','Y').to_euler()
S.render.engine='CYCLES'; cy=S.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=7; cy.diffuse_bounces=4; cy.glossy_bounces=3; cy.transmission_bounces=5; cy.transparent_max_bounces=14; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=6; cy.blur_glossy=1
try: cy.use_light_tree=True
except: pass
S.render.resolution_x=W; S.render.resolution_y=H; S.render.threads_mode='AUTO'; S.render.image_settings.file_format='PNG'
if DEPTH:
    m=bpy.data.materials.new('z'); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); cdn=n.nodes.new('ShaderNodeCameraData'); mr=n.nodes.new('ShaderNodeMath'); mr.operation='DIVIDE'; mr.inputs[0].default_value=1.6; em=n.nodes.new('ShaderNodeEmission'); ou=n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(cdn.outputs['View Distance'],mr.inputs[1]); n.links.new(mr.outputs[0],em.inputs[0]); n.links.new(em.outputs[0],ou.inputs[0])
    for vl in S.view_layers: vl.material_override=m
    bg.inputs[1].default_value=0; S.view_settings.view_transform='Raw'; cy.samples=16; cd.dof.use_dof=False; cy.use_denoising=False
else:
    S.view_settings.view_transform='AgX'
    try: S.view_settings.look='AgX - Medium High Contrast'
    except Exception as x: print(x)
    S.view_settings.exposure={'day':.75,'gold':.75,'eve':.62}[light]
S.render.filepath=out; bpy.ops.render.render(write_still=True)
