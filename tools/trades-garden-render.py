# Ridge & Rafter garden room. usage: garden.py out cam(site|plan|in) light(day|gold|dusk) width clad(0 cedar 1 charcoal 2 sage) stage(1-5) W H spp [depth]
import bpy, sys, math, random, json
from mathutils import Vector, noise
out,cam,light=sys.argv[1:4]; w=float(sys.argv[4]); clad=int(sys.argv[5]); stage=int(sys.argv[6]); W,H,SPP=map(int,sys.argv[7:10]); DEPTH=len(sys.argv)>10
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection; D=3.6; HT=2.55
dusk=light=='dusk'
def lk(m,a,b): m.node_tree.links.new(a,b)
def nd(m,t): return m.node_tree.nodes.new(t)
M={}
def mat(n,col,r=.5,metal=0,em=None,es=0,trans=0,sheen=0,sub=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metal; b.inputs['Transmission Weight'].default_value=trans; b.inputs['Sheen Weight'].default_value=sheen
    if em: b.inputs['Emission Color'].default_value=(*em,1); b.inputs['Emission Strength'].default_value=es
    M[n]=m; return m
def vary(n,cols,r=.6,grain=None,rand='island',bump=0,leaf=False,scale=3): # each board, stone or leaf gets its own shade
    m=mat(n,cols[0],r); P=m.node_tree.nodes['Principled BSDF']
    if rand=='island': g=nd(m,'ShaderNodeNewGeometry'); f=g.outputs['Random Per Island']
    else: g=nd(m,'ShaderNodeObjectInfo'); f=g.outputs['Random']
    rp=nd(m,'ShaderNodeValToRGB'); e=rp.color_ramp.elements
    while len(e)<len(cols): e.new(.5)
    for i,(x,c) in enumerate(zip(e,cols)): x.position=i/(len(cols)-1); x.color=(*c,1)
    lk(m,f,rp.inputs[0]); c=rp.outputs[0]
    if grain or bump:
        tc=nd(m,'ShaderNodeTexCoord'); mp=nd(m,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=grain or (1,1,1); lk(m,tc.outputs['Object'],mp.inputs[0]); nz=nd(m,'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=scale; nz.inputs['Detail'].default_value=8; nz.inputs['Distortion'].default_value=.5; lk(m,mp.outputs[0],nz.inputs['Vector'])
        r2=nd(m,'ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=.3; r2.color_ramp.elements[0].color=(.62,.6,.58,1); r2.color_ramp.elements[1].position=.72; r2.color_ramp.elements[1].color=(1.08,1.08,1.08,1); lk(m,nz.outputs[0],r2.inputs[0])
        mx=nd(m,'ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; lk(m,c,mx.inputs[6]); lk(m,r2.outputs[0],mx.inputs[7]); c=mx.outputs[2]
        b=nd(m,'ShaderNodeBump'); b.inputs['Strength'].default_value=bump or .25; b.inputs['Distance'].default_value=.01; lk(m,nz.outputs[0],b.inputs['Height']); lk(m,b.outputs[0],P.inputs['Normal'])
    lk(m,c,P.inputs['Base Color'])
    if leaf:
        tr=nd(m,'ShaderNodeBsdfTranslucent'); lk(m,c,tr.inputs[0]); ms=nd(m,'ShaderNodeMixShader'); ms.inputs[0].default_value=.42; o=m.node_tree.nodes['Material Output']; lk(m,P.outputs[0],ms.inputs[1]); lk(m,tr.outputs[0],ms.inputs[2]); lk(m,ms.outputs[0],o.inputs[0])
    return m
vary('clad',[[(.36,.17,.075),(.48,.25,.12),(.30,.13,.055),(.43,.21,.10)],[(.022,.022,.023),(.034,.033,.032),(.016,.016,.017),(.028,.027,.026)],[(.20,.245,.185),(.235,.28,.215),(.18,.225,.165),(.22,.262,.2)]][clad],.62 if clad else .55,(9,9,.7),bump=.3)
vary('deck',[(.23,.17,.125),(.30,.225,.165),(.19,.14,.10),(.265,.2,.145)],.58,(.8,9,9),bump=.25); vary('stud',[(.62,.44,.26),(.70,.51,.31),(.56,.39,.22),(.66,.47,.28)],.7,(5,5,.6),bump=.2); vary('osb',[(.50,.35,.19),(.55,.39,.22),(.46,.32,.17)],.8,(6,6,6),bump=.4,scale=8)
mat('wrap',(.16,.18,.20),.75); mat('frame',(.012,.012,.013),.38); mat('roof',(.03,.032,.034),.8); mat('alu',(.018,.018,.02),.32,.6); mat('wall',(.80,.77,.72),.9); mat('steel',(.45,.46,.47),.35,1); mat('conc',(.42,.41,.39),.9)
vary('floor',[(.40,.27,.16),(.46,.32,.195),(.36,.24,.14)],.4,(.7,8,1),bump=.12); mat('rug',(.62,.57,.49),1,sheen=.5); mat('boucle',(.70,.66,.59),1,sheen=.6); mat('leather',(.30,.135,.06),.42); mat('oak',(.40,.26,.145),.5); mat('black',(.02,.02,.02),.45); mat('screen',(.01,.012,.015),.12); mat('pot',(.50,.44,.38),.9)
vary('books',[(.45,.12,.07),(.10,.17,.22),(.66,.58,.44),(.12,.13,.11),(.5,.4,.27),(.18,.27,.22)],.7)
vary('stone',[(.27,.245,.205),(.35,.315,.265),(.21,.195,.17),(.31,.275,.22),(.40,.365,.31)],.93,(5,5,5),bump=.9,scale=2.2); vary('slab',[(.42,.39,.345),(.47,.435,.385),(.38,.35,.31)],.8,(2,2,2),bump=.35)
vary('leaf',[(.045,.105,.018),(.075,.155,.028),(.105,.185,.04),(.055,.12,.022)],.5,leaf=True); vary('leaf2',[(.10,.15,.05),(.15,.20,.07),(.075,.125,.04)],.55,leaf=True); vary('hedge',[(.022,.06,.014),(.038,.085,.02),(.05,.10,.026)],.55,leaf=True)
vary('grass',[(.065,.115,.022),(.10,.155,.034),(.145,.185,.06),(.08,.13,.028)],.55,leaf=True); vary('orn',[(.33,.29,.14),(.26,.27,.11),(.42,.36,.20)],.6,leaf=True); vary('lav',[(.22,.15,.42),(.30,.21,.52),(.17,.12,.34)],.8); mat('bark',(.16,.13,.10),.95); mat('soil',(.045,.034,.024),1); vary('dirt',[(.115,.078,.048),(.115,.078,.048)],1,(3,3,3),bump=.8); mat('turf',(.05,.085,.02),1)
on=1 if dusk else .35 if light=='gold' else .0
mat('bulb',(1,.85,.6),.3,em=(1,.70,.40),es=(60 if dusk else 14)); mat('strip',(1,.85,.6),.3,em=(1,.68,.38),es=22 if dusk else 3)
# window glass: see-through with fresnel reflections
gm=mat('glass',(1,1,1),0); n=gm.node_tree; o_=n.nodes['Material Output']; tb=nd(gm,'ShaderNodeBsdfTransparent'); tb.inputs[0].default_value=(.93,.96,.95,1); gl=nd(gm,'ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.0; fr=nd(gm,'ShaderNodeLayerWeight'); fr.inputs[0].default_value=.5; pw_=nd(gm,'ShaderNodeMath'); pw_.operation='POWER'; pw_.inputs[1].default_value=4.6; lk(gm,fr.outputs['Facing'],pw_.inputs[0]); ma=nd(gm,'ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; ma.inputs[1].default_value=.86; ma.inputs[2].default_value=.06; lk(gm,pw_.outputs[0],ma.inputs[0]); mm=nd(gm,'ShaderNodeMixShader'); lk(gm,ma.outputs[0],mm.inputs[0]); lk(gm,tb.outputs[0],mm.inputs[1]); lk(gm,gl.outputs[0],mm.inputs[2]); lk(gm,mm.outputs[0],o_.inputs[0])
class Geo:
    def __init__(s): s.v=[];s.f=[];s.m=[];s.ms=[];s.sm=[]
    def add(s,v,f,m,smooth=False):
        if m not in s.ms: s.ms.append(m)
        o=len(s.v); s.v+=v; s.f+=[tuple(i+o for i in q) for q in f]; s.m+=[s.ms.index(m)]*len(f); s.sm+=[smooth]*len(f)
    def box(s,a,b,m,j=0):
        x0,y0,z0=a;x1,y1,z1=b; J=(lambda:random.uniform(-j,j)) if j else (lambda:0)
        s.add([(x+J(),y+J(),z+J()) for z in(z0,z1) for x,y in((x0,y0),(x1,y0),(x1,y1),(x0,y1))],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
    def tube(s,p,q,r,m,n=8,r2=None):
        p,q=Vector(p),Vector(q); d=(q-p).normalized(); a=d.orthogonal().normalized(); b=d.cross(a); r2=r if r2 is None else r2; T=[i*math.tau/n for i in range(n)]
        s.add([tuple(p+(a*math.cos(t)+b*math.sin(t))*r) for t in T]+[tuple(q+(a*math.cos(t)+b*math.sin(t))*r2) for t in T],[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))],m,True)
    def lathe(s,prof,m,n=20,at=(0,0,0)):
        v=[(at[0]+r*math.cos(i*math.tau/n),at[1]+r*math.sin(i*math.tau/n),at[2]+z) for r,z in prof for i in range(n)]; s.add(v,[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(len(prof)-1) for i in range(n)],m,True)
    def soft(s,a,b,m,r=.05): # cushion
        x0,y0,z0=a;x1,y1,z1=b; me=[]; N=10; cx,cy,cz=(x0+x1)/2,(y0+y1)/2,(z0+z1)/2; hx,hy,hz=(x1-x0)/2,(y1-y0)/2,(z1-z0)/2; v=[]
        for i in range(N+1):
            ph=math.pi*i/N
            for k in range(2*N):
                th=k*math.pi/N; sg=lambda c,e:math.copysign(abs(c)**e,c); v.append((cx+hx*sg(math.sin(ph),.32)*sg(math.cos(th),.32),cy+hy*sg(math.sin(ph),.32)*sg(math.sin(th),.32),cz-hz*sg(math.cos(ph),.32)))
        s.add(v,[(i*2*N+k,i*2*N+(k+1)%(2*N),(i+1)*2*N+(k+1)%(2*N),(i+1)*2*N+k) for i in range(N) for k in range(2*N)],m,True)
    def mesh(s,n):
        me=bpy.data.meshes.new(n); me.from_pydata(s.v,[],s.f)
        for m in s.ms: me.materials.append(M[m])
        me.polygons.foreach_set('material_index',s.m); me.polygons.foreach_set('use_smooth',s.sm); me.update(); return me
    def obj(s,n): o=bpy.data.objects.new(n,s.mesh(n)); C.objects.link(o); return o
def put(me,at,rz=0,sc=1,sz=None):
    o=bpy.data.objects.new(me.name,me); o.location=at; o.rotation_euler=(0,0,rz); o.scale=(sc,sc,sz or sc); C.objects.link(o); return o
def scatter(me,pts,n): # instance a mesh on little faces, so a lawn costs almost nothing
    v=[];f=[]
    for x,y,z,s,a in pts:
        k=len(v); h=s/2
        for u in range(4): t=a+u*math.pi/2+math.pi/4; v.append((x+h*1.414*math.cos(t),y+h*1.414*math.sin(t),z))
        f.append((k,k+1,k+2,k+3))
    m=bpy.data.meshes.new(n); m.from_pydata(v,[],f); m.update(); p=bpy.data.objects.new(n,m); C.objects.link(p); p.instance_type='FACES'; p.use_instance_faces_scale=True; p.show_instancer_for_render=False; c=bpy.data.objects.new(n+'c',me); C.objects.link(c); c.parent=p; return p
# ---------- the garden
random.seed(3); FL=.22 # floor level
land=lambda x,y: .10*noise.noise((x*.13,y*.13,1)) + max(0,y-13)*.012
def ground():
    g=Geo(); N=70; v=[];f=[]
    for j in range(N+1):
        for i in range(N+1): x=-26+52*i/N; y=-14+46*j/N; v.append((x,y,land(x,y) if not(-5.5<x<5.5 and -4<y<5) else land(x,y)*.4))
    f=[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(N) for i in range(N)]
    dirt=[q for q in f if stage<5 and abs(v[q[0]][0]+.37)<w/2+1.6 and -3.6<v[q[0]][1]<D+1.4]; ds=set(dirt); g.add(v,[q for q in f if q not in ds],'turf',True); g.add(v,dirt,'dirt',True) if dirt else None; g.obj('ground')
    u=Geo(); u.add([(-300,-60,-.5),(300,-60,-.5),(300,60,-.5),(-300,60,-.5)],[(0,1,2,3)],'hill'); u.obj('under')
    h=Geo(); v=[]; N=60 # the hill behind
    for j in range(N+1):
        for i in range(N+1): x=-260+520*i/N; y=40+260*j/N; v.append((x,y,-3+ (j/N)**.8*46*(.75+.35*noise.noise((x*.008,y*.006,4)))+3*noise.noise((x*.03,y*.03,2))))
    h.add(v,[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(N) for i in range(N)],'hill',True); h.obj('hill')
hm=mat('hill',(.10,.15,.05),1); P=hm.node_tree.nodes['Principled BSDF']; tc=nd(hm,'ShaderNodeTexCoord'); vo=nd(hm,'ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=.022; lk(hm,tc.outputs['Object'],vo.inputs['Vector']); rp=nd(hm,'ShaderNodeValToRGB'); e=rp.color_ramp.elements; e[0].color=(.075,.12,.04,1); e[1].color=(.17,.20,.085,1); lk(hm,vo.outputs['Color'],rp.inputs[0]); lk(hm,rp.outputs[0],P.inputs['Base Color'])
ground()
hx=w/2; DK=1.75 # deck depth
bed=lambda x,y: (-hx-1.35<x<-hx-.12 and -DK-.1<y<D) or (hx+.12<x<hx+1.5 and -DK-.3<y<D+.5) or y>8.2
slabs=[(-1.5-.10*i+.13*math.sin(i*1.3),-DK-.75-i*.84) for i in range(9)]
def lawn(x,y): 
    if bed(x,y) or (-hx-.05<x<hx+.05 and -DK-.05<y<D+.05): return False
    if stage<5 and abs(x)<hx+1.0+.5*noise.noise((x,y,7)) and -DK-1.0+.6*noise.noise((x*.8,y*.8,3))<y<D+1: return random.random()<.10
    return not (stage>4 and any(abs(x-a)<.47 and abs(y-b)<.36 for a,b in slabs))
def blade(g,x,y,h,lean,a,wd,m,seg=3):
    v=[];ca,sa=math.cos(a),math.sin(a)
    for k in range(seg+1):
        t=k/seg; o=lean*t*t; ww=wd*(1-t)**.7; z=h*(t-.18*t*t*lean/max(h,.01)); v+=[(x+ca*o-sa*ww,y+sa*o+ca*ww,z),(x+ca*o+sa*ww,y+sa*o-ca*ww,z)]
    g.add(v,[(2*k,2*k+1,2*k+3,2*k+2) for k in range(seg)],m,True)
CLUMP=[]
for q in range(3):
    g=Geo()
    for i in range(70): blade(g,random.gauss(0,.33),random.gauss(0,.33),random.uniform(.32,.62),random.uniform(.05,.4),random.random()*6.3,.022,'grass',2)
    CLUMP.append(g.mesh('cl%d'%q))
sets=[[],[],[]]
for i in range(74000):
    y=-11.5+20.6*random.random()**1.2; x=random.uniform(-10,10)*(1+max(0,y+11.5)*.07)
    if lawn(x,y): sets[i%3].append((x,y,land(x,y)*(.4 if abs(x)<5.5 and -4<y<5 else 1)-.004,random.uniform(.085,.16)*(1+max(0,y+4)*.05),random.random()*6.3))
for q in range(3): scatter(CLUMP[q],sets[q],'lawn%d'%q)
if stage>4:
    g=Geo()
    for a,b in slabs: g.box((a-.43,b-.32,-.06),(a+.43,b+.32,.035),'slab',.012)
    g.obj('slabs')
# dry stone wall
g=Geo(); y0=9.6; random.seed(8)
for row in range(9):
    x=-19-random.random(); z=-.1+row*.135
    while x<19:
        l=random.uniform(.2,.62); dy=random.uniform(-.05,.05); g.box((x+.012,y0-.24+dy+row*.012,z+.008),(x+l-.012,y0+.24,z+.135-.006),'stone',.022); x+=l
x=-19
while x<19: l=random.uniform(.10,.2); hh=random.uniform(.2,.3); g.box((x+.01,y0-.17,1.12),(x+l-.01,y0+.2,1.12+hh),'stone',.03); x+=l
g.obj('wall')
# trees: trunk, branches, thousands of leaves
def leaf(g,p,d,s,m):
    d=d.normalized(); t=d.cross(Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1)))).normalized(); u=d.cross(t)*.12; a=p; b=p+d*s; c1=p+d*s*.45+t*s*.28+u*s; c2=p+d*s*.45-t*s*.28+u*s; g.add([tuple(a),tuple(c1),tuple(b),tuple(c2)],[(0,1,2,3)],m)
def tree(seed,H_,sp,lf,LS,m='leaf',multi=1):
    random.seed(seed); g=Geo(); tips=[]
    def br(p,d,L,r,lv):
        n=3 if lv else 5
        for k in range(n):
            q=p+d*L/n; g.tube(p,q,r*(1-.12*k),'bark',6 if lv else 9,r*(1-.12*(k+1))); p=q; d=(d+Vector((random.gauss(0,.13),random.gauss(0,.13),random.gauss(.03,.07)))).normalized()
            if lv>0 or k>1:
                for _ in range(2 if lv<2 else 1):
                    if lv<3: a=random.random()*6.3; e=(d*.55+Vector((math.cos(a),math.sin(a),random.uniform(.05,.55)))*sp).normalized(); br(p,e,L*random.uniform(.42,.62),r*.45,lv+1)
            if lv>=2: tips.append((p.copy(),d.copy()))
        tips.append((p,d))
    for _ in range(multi): br(Vector((random.gauss(0,.12) if multi>1 else 0,random.gauss(0,.12) if multi>1 else 0,-.1)),Vector((random.gauss(0,.12),random.gauss(0,.12),1)).normalized(),H_*.62,H_*.017/(1 if multi<2 else 1.8),0)
    per=max(3,int(lf/len(tips)))
    for p,d in tips:
        for _ in range(per): o=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,.8)))*H_*.036; leaf(g,p+o,(d*.4+o.normalized()+Vector((0,0,-.35))),LS*random.uniform(.7,1.25),m)
    return g.mesh('t%d'%seed)
T1=tree(11,7.5,.95,26000,.15); T2=tree(12,9,.8,30000,.17); T3=tree(13,4.4,.7,11000,.085,'leaf2',3)
random.seed(21)
for i in range(26):
    a=random.uniform(-1.15,1.15); R=random.uniform(17,46); x=math.sin(a)*R*1.25; y=4+math.cos(a)*R
    if y<11.5: continue
    put(random.choice([T1,T2]),(x,y,land(x,min(y,30))-.1),random.random()*6.3,random.uniform(.75,1.25))
random.seed(33)
for i in range(64): # the wood behind, and the far side of the garden that the glass reflects
    x=-44+i*1.4+random.uniform(-1.4,1.4); put(random.choice([T1,T2]),(x,random.uniform(24,37),random.uniform(-1.2,.6)),random.random()*6.3,random.uniform(.8,1.3),random.uniform(.75,1.15))
for i in range(34):
    x=-26+i*1.7+random.uniform(-.8,.8)
    if x<-9: continue
    put(random.choice([T1,T2]),(x,random.uniform(-31,-25),0),random.random()*6.3,random.uniform(.8,1.2))
put(T2,(-9.6,12.2,0),1.1,1.12); put(T1,(8.8,12.6,0),2.2,1.05); put(T3,(hx+2.7,1.6,0),.6,1.0); put(T3,(-hx-3.4,4.4,0),2.6,1.15)
# borders
def ball(R,n):
    g=Geo()
    for _ in range(n): d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(); leaf(g,d*R*random.uniform(.86,1.0),d+Vector((random.gauss(0,.5),random.gauss(0,.5),.3)),.05,'hedge')
    g.lathe([(max(1e-3,R*.86*math.sin(math.pi*k/9)),-R*.86*math.cos(math.pi*k/9)) for k in range(10)],'soil',12); return g.mesh('box')
def orn():
    g=Geo()
    for _ in range(230): blade(g,random.gauss(0,.05),random.gauss(0,.05),random.uniform(.55,1.05),random.uniform(.1,.6),random.random()*6.3,.0045,'orn',5)
    return g.mesh('orn')
def lav():
    g=Geo()
    for _ in range(110):
        a=random.random()*6.3; l=random.uniform(.06,.3); h=random.uniform(.32,.52); blade(g,random.gauss(0,.05),random.gauss(0,.05),h,l,a,.003,'hedge',3); p=Vector((math.cos(a)*l*1.02,math.sin(a)*l*1.02,h*.86)); g.tube(p,p+Vector((math.cos(a)*.02,math.sin(a)*.02,.075)),.0085,'lav',5,.004)
    return g.mesh('lav')
random.seed(5); BX,ORN,LAV=ball(.36,3600),[orn(),orn()],[lav(),lav()]
if stage>4:
    for sd in (-1,1):
        y=-DK+.15
        while y<D:
            xx=sd*(hx+.72+random.uniform(-.2,.25)); k=random.random()
            if k<.3: put(BX,(xx,y,.27),0,random.uniform(.7,1.15))
            elif k<.66: put(random.choice(ORN),(xx,y,0),random.random()*6,random.uniform(.8,1.1))
            else: put(random.choice(LAV),(xx-sd*.25,y,0),random.random()*6,random.uniform(.9,1.2)); put(random.choice(LAV),(xx+sd*.3,y+.1,0),random.random()*6,1)
            y+=random.uniform(.36,.55)
for i in range(46):
    x=random.uniform(-15,15); y=random.uniform(8.5,9.2); k=random.random(); put(BX if k<.35 else random.choice(ORN) if k<.7 else random.choice(LAV),(x,y,.25 if k<.35 else 0),random.random()*6,random.uniform(.9,1.6))
# ---------- the building, as far as it has got
g=Geo(); random.seed(17); RF=FL+HT; op0,op1=-hx+.75,hx-(1.35 if w>4.5 else .75); side=(D*.3,D*.72)
def studs(a,b,ax,at,holes=()): # wall of studs along an axis
    t=a
    while t<=b+.001:
        if not any(h0+.02<t<h1-.02 for h0,h1 in holes): 
            (g.box((t-.022,at,FL),(t+.022,at+.09,RF-.1),'stud') if ax=='x' else g.box((at,t-.022,FL),(at+.09,t+.022,RF-.1),'stud'))
        else: (g.box((t-.022,at,FL+2.12),(t+.022,at+.09,RF-.1),'stud') if ax=='x' else None)
        t+=.4
    for z in (FL,RF-.145): (g.box((a,at,z),(b,at+.09,z+.045),'stud') if ax=='x' else g.box((at,a,z),(at+.09,b,z+.045),'stud'))
i=-hx+.2 # footings
while i<=hx: 
    for y in (.15,D/2,D-.15): g.tube((i,y,-.3),(i,y,FL-.15),.038,'steel',10); g.box((i-.07,y-.07,FL-.16),(i+.07,y+.07,FL-.15),'steel')
    i+=(w-.4)/round((w-.4)/1.4)
if stage<=2 or True:
    x=-hx
    while x<=hx+.01: g.box((x-.024,0,FL-.15),(x+.024,D,FL-.002),'stud'); x+=.4
    for y in (0,D-.045): g.box((-hx,y,FL-.152),(hx,y+.045,FL),'stud')
if stage==1:
    k=0; x=-hx
    while x<hx*.15: g.box((x,0,FL),(min(x+1.22,hx),1.8 if k%2 else 2.44,FL+.018),'osb'); x+=1.225; k+=1
if stage==2:
    x=-hx
    while x<hx-.01: g.box((x,0,FL),(min(x+1.22,hx),D,FL+.018),'osb'); x+=1.225
    studs(-hx,hx,'x',0,[(op0,op1)]); studs(-hx,hx,'x',D-.09); studs(0,D,'y',-hx,[side]); studs(0,D,'y',hx-.09)
    g.box((op0,0,FL+2.12),(op1,.09,FL+2.3),'stud'); g.box((-hx,side[0],FL+.85),(-hx+.09,side[1],FL+.9),'stud'); g.box((-hx,side[0],FL+2.05),(-hx+.09,side[1],FL+2.12),'stud')
    x=-hx
    while x<=hx+.01: g.box((x-.024,-.32,RF-.1),(x+.024,D+.12,RF+.1),'stud'); x+=.4
def panel(z0,z1,mt,th=0): # walls with the openings left out
    for a,b,c,d_ in ((-hx,op0,z0,z1),(op1,hx,z0,z1),(op0,op1,FL+2.14,z1)): g.box((a,-th,c),(b,.1,d_),mt)
    g.box((-hx,D-.1,z0),(hx,D+th,z1),mt); g.box((hx-.1,.1,z0),(hx+th,D-.1,z1),mt)
    for a,b,c,d_ in ((.1,side[0],z0,z1),(side[1],D-.1,z0,z1),(side[0],side[1],z0,FL+.85),(side[0],side[1],FL+2.12,z1)): g.box((-hx-th,a,c),(-hx+.1,b,d_),mt)
if stage>=3:
    g.box((-hx,0,FL-.01),(hx,D,FL+.02),'floor' if stage>4 else 'osb'); panel(FL-.06,RF,'wrap' if stage<5 else 'wall')
    if stage>=5: g.box((-hx+.05,.05,RF-.12),(hx-.05,D-.05,RF-.08),'wall')
    ov=.42; g.box((-hx-.12,-ov,RF),(hx+.12,D+.12,RF+.2),'roof' if stage>3 else 'osb')
    if stage>3: g.box((-hx-.14,-ov-.02,RF-.02),(hx+.14,D+.14,RF+.24),'alu'); g.box((-hx-.10,-ov+.02,RF+.2),(hx+.10,D+.10,RF+.245),'roof'); 
    if stage>3: g.box((-hx-.08,-ov+.04,RF-.035),(hx+.08,-.03,RF-.021),'clad')
if stage>=3: # battens, then boards
    if stage<5:
        z=FL+.05
        while z<RF-.05:
            for a,b in ((-hx,op0),(op1,hx)): g.box((a,-.03,z),(b,-.005,z+.045),'stud')
            for a,b in ((0,side[0]),(side[1],D)): g.box((-hx-.03,a,z),(-hx-.005,b,z+.045),'stud')
            z+=.5
if stage>=4:
    pw,gap=.066,.012; lim=1e9 if stage>4 else op1
    x=-hx-.045
    while x<hx+.045-pw+.001:
        cut=stage==4 and x>op1-.02
        if not cut:
            if x+pw>op0 and x<op1: g.box((x,-.055,FL+2.2),(x+pw,-.03,RF-.03),'clad',.0008)
            else: g.box((x,-.055,FL-.13+random.uniform(0,.002)),(x+pw,-.03,RF-.03),'clad',.0008)
        x+=pw+gap
    y=-.05
    while y<D:
        if not(stage==4 and y>side[1]-.02):
            if y+pw>side[0] and y<side[1]:
                g.box((-hx-.055,y,FL-.13),(-hx-.03,y+pw,FL+.8),'clad',.0008); g.box((-hx-.055,y,FL+2.17),(-hx-.03,y+pw,RF-.03),'clad',.0008)
            else: g.box((-hx-.055,y,FL-.13),(-hx-.03,y+pw,RF-.03),'clad',.0008)
        y+=pw+gap
    if stage>4: g.box((-hx-.02,-.028,FL-.1),(hx+.02,-.004,RF),'black') if False else None
    # bifold doors
    n=max(3,round((op1-op0)/.92)); dw=(op1-op0)/n; z0,z1=FL+.01,FL+2.14; f=.055
    g.box((op0-.05,-.075,z0-.03),(op1+.05,.06,z0),'alu'); g.box((op0-.05,-.075,z1),(op1+.05,.06,z1+.055),'alu')
    for s_ in (op0-.05,op1): g.box((s_,-.075,z0),(s_+.05,.06,z1),'alu')
    for i in range(n):
        a,b=op0+i*dw,op0+(i+1)*dw
        for q0,q1 in ((a,a+f),(b-f,b)): g.box((q0+.002,-.03,z0),(q1-.002,.03,z1),'alu')
        g.box((a,-.03,z0),(b,.03,z0+.08),'alu'); g.box((a,-.03,z1-f),(b,.03,z1),'alu'); g.add([(a+f,0,z0+.08),(b-f,0,z0+.08),(b-f,0,z1-f),(a+f,0,z1-f)],[(0,1,2,3)],'glass')
        if i==n-1: g.tube((a+.03,-.07,z0+.95),(a+.03,-.07,z0+1.25),.009,'steel',8)
    a,b=side; z0,z1=FL+.85,FL+2.12
    for q in ((a,a+.05,z0,z1),(b-.05,b,z0,z1),(a,b,z0,z0+.05),(a,b,z1-.05,z1)): g.box((-hx-.075,q[0],q[2]),(-hx+.02,q[1],q[3]),'alu')
    g.add([(-hx-.02,a,z0),(-hx-.02,b,z0),(-hx-.02,b,z1),(-hx-.02,a,z1)],[(0,1,2,3)],'glass')
if stage>4: # deck, steps, wall lights
    y=-DK; bw=.135
    while y<-.06: g.box((-hx-.05,y,FL-.045),(hx+.05,y+bw,FL-.018),'deck',.001); y+=bw+.006
    g.box((-hx-.05,-DK-.02,0),(hx+.05,-DK,FL-.02),'deck'); g.box((-1.5-.75,-DK-.42,.0),(-1.5+.75,-DK-.02,.10),'deck'); 
    for xx in (op0-.36,op1+.36 if w>4.5 else None):
        if xx is None: continue
        g.box((xx-.04,-.13,FL+1.72),(xx+.04,-.055,FL+1.98),'black'); g.box((xx-.028,-.118,FL+1.708),(xx+.028,-.067,FL+1.72),'strip'); g.box((xx-.028,-.118,FL+1.98),(xx+.028,-.067,FL+1.992),'strip')
    g.box((-hx+.1,-.33,RF-.045),(hx-.1,-.31,RF-.037),'strip')
if stage>4: # furnished inside
    bx=hx-.12; g.soft((-1.2+.4,.95,FL+.02),(1.5+.1,2.6,FL+.045),'rug')
    dk0=(bx-1.75,D-.72); g.box((dk0[0],dk0[1],FL+.72),(bx-.12,D-.14,FL+.755),'oak'); 
    for q in (dk0[0]+.06,bx-.2): g.box((q,dk0[1]+.05,FL),(q+.045,dk0[1]+.095,FL+.72),'black'); g.box((q,D-.24,FL),(q+.045,D-.195,FL+.72),'black')
    g.box((dk0[0]+.5,D-.36,FL+.92),(dk0[0]+1.18,D-.33,FL+1.32),'screen'); g.box((dk0[0]+.8,D-.36,FL+.755),(dk0[0]+.86,D-.33,FL+.93),'black'); g.box((dk0[0]+.6,dk0[1]+.12,FL+.756),(dk0[0]+1.05,dk0[1]+.25,FL+.77),'black')
    cx=dk0[0]+.82; cy=dk0[1]-.28; g.soft((cx-.25,cy-.25,FL+.42),(cx+.25,cy+.25,FL+.52),'leather'); g.soft((cx-.23,cy-.29,FL+.56),(cx+.23,cy-.21,FL+1.0),'leather'); g.tube((cx,cy,FL+.08),(cx,cy,FL+.43),.025,'black')
    for a in range(5): t=a*math.tau/5; g.tube((cx,cy,FL+.1),(cx+.27*math.cos(t),cy+.27*math.sin(t),FL+.05),.014,'black',6)
    ax=-hx+1.15; ay=1.75 # sofa
    g.soft((ax-.75,ay+.55,FL+.12),(ax+1.05,ay+1.42,FL+.46),'boucle'); g.soft((ax-.75,ay+1.2,FL+.3),(ax+1.05,ay+1.5,FL+.86),'boucle')
    for q in (ax-.84,ax+.92): g.soft((q,ay+.58,FL+.14),(q+.22,ay+1.46,FL+.64),'boucle')
    g.soft((ax-.6,ay+1.02,FL+.44),(ax-.14,ay+1.22,FL+.82),'leather'); g.lathe([(.001,.38),(.34,.38),(.35,.395),(.34,.41),(.001,.41)],'oak',28,(.35,1.65,FL)); g.lathe([(.05,.02),(.03,.38)],'black',12,(.35,1.65,FL)); g.lathe([(.2,.02),(.2,.03),(.001,.035)],'black',24,(.35,1.65,FL))
    for q in (FL+1.42,FL+1.78): # shelves
        g.box((-hx+1.0,D-.34,q),(hx-2.15 if w>4.5 else .4,D-.1,q+.03),'oak'); x=-hx+1.06
        while x<(hx-2.3 if w>4.5 else .3):
            if random.random()<.75: t_=random.uniform(.02,.045); g.box((x,D-.31,q+.03),(x+t_,D-.14,q+.03+random.uniform(.17,.25)),'books'); x+=t_+.003
            else: x+=random.uniform(.1,.24)
    for i,(px,py,L) in enumerate(((.35,1.65,.85),)): g.tube((px,py,RF-.12),(px,py,RF-.12-L),.004,'black',5); g.lathe([(.02,.14),(.09,.1),(.17,0),(.165,0),(.085,.092),(.015,.13)],'black',24,(px,py,RF-.12-L-.13)); g.lathe([(max(.001,.045*math.sin(math.pi*k/8)),-.045*math.cos(math.pi*k/8)) for k in range(9)],'bulb',14,(px,py,RF-.12-L-.08))
    fx,fy=hx-.42,.75; g.lathe([(.12,0),(.15,.28),(.14,.28),(.11,.02)],'pot',20,(fx,fy,FL+.02)); 
    for _ in range(46): a=random.random()*6.3; L=random.uniform(.35,.95); p=Vector((fx,fy,FL+.28+L*.8)); d=Vector((math.cos(a),math.sin(a),.35)); g.tube((fx,fy,FL+.25),tuple(p),.004,'bark',4); leaf(g,p,d,.24,'leaf')
if stage<5: # site kit: timber, trestles, ladder
    random.seed(2); X,Y=hx+1.3,-1.6
    if cam!='site': X,Y=99,99
    for r in range(4):
        for c_ in range(6): g.box((X-1.9+random.uniform(-.05,.05),Y+c_*.155,.07+r*.055),(X+1.3+random.uniform(-.1,.12),Y+c_*.155+.145,.07+r*.055+.047),'stud' if stage<4 else 'clad')
    for q in (X-1.3,X+.8): g.box((q,Y-.03,0),(q+.08,Y+.95,.07),'stud')
    tx,ty=-hx-1.9,-1.9
    for q in (0,1.25):
        g.box((tx-.45,ty+q-.03,.74),(tx+.45,ty+q+.05,.80),'stud')
        for sx in (-.36,.36):
            for sy in (-.22,.22): g.tube((tx+sx,ty+q,.75),(tx+sx*1.12,ty+q+sy,0),.02,'stud',4)
    g.box((tx-.4,ty-.6,.80),(tx-.255,ty+2.0,.825),'stud'); g.box((tx-.1,ty-.5,.80),(tx+.045,ty+1.9,.825),'stud'); g.box((tx+.16,ty+.2,.80),(tx+.42,ty+.38,.95),'black')
    if stage in (2,3,4):
        lx=op1+.3 if stage<4 else op1+.55
        for q in (0,.42): g.tube((lx+q,-1.15,0),(lx+q,-.35,RF+.62),.024,'steel',8)
        for k in range(10): t=(k+.6)/10.3; g.tube((lx,-1.15+.8*t,(RF+.62)*t),(lx+.42,-1.15+.8*t,(RF+.62)*t),.016,'steel',6)
g.obj('room')
# ---------- light
def lamp(t,at,e,col,size=.1,rot=None,**k):
    l=bpy.data.lights.new(t,t); l.energy=e; l.color=col
    if t in('POINT','SPOT'): l.shadow_soft_size=size
    if t=='AREA': l.size=size
    for a,v in k.items(): setattr(l,a,v)
    o=bpy.data.objects.new(t,l); o.location=at
    if rot: o.rotation_euler=rot
    C.objects.link(o); return o
warm=(1,.74,.48) if cam!='in' else (1,.82,.62)
if stage>4 and on:
    lamp('AREA',(0,D/2,RF-.16),95*on*w/6,warm,1.0,shape='RECTANGLE',size_y=1.2); lamp('POINT',(.35,1.65,RF-1.08),42*on,warm,.05); lamp('AREA',(0,-.3,RF-.06),16*on,warm,.05,shape='RECTANGLE',size_y=.02) if False else None
    for xx in ([op0-.36,op1+.36] if w>4.5 else [op0-.36]): lamp('SPOT',(xx,-.10,FL+1.70),20*on,warm,.03,(0,0,0),spot_size=2.0,spot_blend=.9); lamp('SPOT',(xx,-.10,FL+2.0),16*on,warm,.03,(math.pi,0,0),spot_size=1.9,spot_blend=.9)
    for i in range(3): a,b=slabs[1+i*2]; lamp('POINT',(a+.62,b,.22),4.5*on,warm,.03)
    for p,e_ in (((hx+2.7,1.0,.1),70),((-hx-3.4,3.7,.1),80),((-9.4,11.0,.2),160),((7.6,11.2,.2),130)): lamp('SPOT',p,e_*on,(1,.74,.46),.06,(math.pi-.12,0,0),spot_size=1.25,spot_blend=1)
wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground')
tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],rp.inputs[0])
SK={'day':([(0,(.80,.88,.97)),(.14,(.52,.70,.94)),(.45,(.22,.42,.80)),(1,(.12,.27,.64))],1.35),'gold':([(0,(1,.66,.38)),(.10,(1,.78,.56)),(.32,(.60,.68,.82)),(1,(.22,.36,.66))],.95),'dusk':([(0,(.62,.36,.32)),(.07,(.42,.30,.40)),(.22,(.13,.17,.36)),(1,(.03,.055,.17))],.85)}[light]
e=rp.color_ramp.elements
while len(e)<4: e.new(.5)
for x,(p,cc) in zip(e,SK[0]): x.position=p; x.color=(*cc,1)
nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.2; nz.inputs['Detail'].default_value=7; mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,3.4); nt.links.new(tc.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],nz.inputs['Vector']); cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.48; cr.color_ramp.elements[1].position=.66; cr.color_ramp.elements[0].color=(0,0,0,1); cr.color_ramp.elements[1].color=(.85,.85,.85,1); nt.links.new(nz.outputs[0],cr.inputs[0])
mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; nt.links.new(cr.outputs[0],mx.inputs[0]); nt.links.new(rp.outputs[0],mx.inputs[6]); mx.inputs[7].default_value={'day':(1.35,1.33,1.3,1),'gold':(1.15,.82,.62,1),'dusk':(.30,.23,.33,1)}[light]; nt.links.new(mx.outputs[2],bg.inputs[0]); bg.inputs[1].default_value=SK[1]
if not dusk:
    el,az,en,cl=((41,-136,10.5,(1,.93,.83)) if light=='day' else (14,-124,10,(1,.63,.35)))
    d=Vector((math.sin(math.radians(az))*math.cos(math.radians(el)),math.cos(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(el)))); s_=lamp('SUN',(0,0,20),en,cl); s_.data.angle=math.radians(.7); s_.rotation_euler=d.to_track_quat('Z','Y').to_euler()
# ---------- camera
cd=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cd); C.objects.link(co); S.camera=co; cd.sensor_width=36; cd.dof.use_dof=True
if cam=='site': co.location=(-5.9,-9.4,1.62); tg=Vector((.55,1.2,1.75)); cd.lens=29; cd.dof.focus_distance=10.5; cd.dof.aperture_fstop=2.0
elif cam=='plan': co.location=(-5.6,-9.9,1.75); tg=Vector((.75,1.0,1.42)); cd.lens=32; cd.dof.focus_distance=10.5; cd.dof.aperture_fstop=2.4
else: co.location=(hx-.22,1.28,FL+1.42); tg=Vector((-hx,1.62,FL+1.08)); cd.lens=19; cd.dof.use_dof=False
co.rotation_euler=(tg-co.location).to_track_quat('-Z','Y').to_euler()
S.render.engine='CYCLES'; cy=S.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.035; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=6; cy.diffuse_bounces=3; cy.glossy_bounces=3; cy.transmission_bounces=4; cy.transparent_max_bounces=12; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=5; cy.blur_glossy=1; cy.use_light_tree=True
S.render.resolution_x=W; S.render.resolution_y=H; S.render.image_settings.file_format='PNG'
if DEPTH:
    m=bpy.data.materials.new('z'); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); cdn=n.nodes.new('ShaderNodeCameraData'); mr=n.nodes.new('ShaderNodeMath'); mr.operation='DIVIDE'; mr.inputs[0].default_value=3.2; em=n.nodes.new('ShaderNodeEmission'); ou=n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(cdn.outputs['View Distance'],mr.inputs[1]); n.links.new(mr.outputs[0],em.inputs[0]); n.links.new(em.outputs[0],ou.inputs[0])
    for vl in S.view_layers: vl.material_override=m
    nt.links.remove(bg.inputs[0].links[0]); bg.inputs[0].default_value=(0,0,0,1); S.view_settings.view_transform='Raw'; cy.samples=16; cd.dof.use_dof=False; cy.use_denoising=False
else:
    S.view_settings.view_transform='AgX'
    try: S.view_settings.look='AgX - Medium High Contrast'
    except Exception as x: print(x)
    S.view_settings.exposure=({'day':.0,'gold':.12,'dusk':1.22}[light] if cam!='in' else {'day':1.35,'gold':1,'dusk':.15}[light])
if cam=='plan':
    from bpy_extras.object_utils import world_to_camera_view as wc
    bpy.context.view_layer.update(); print('PTS',w,json.dumps([[round(v,4) for v in (lambda q:(q.x,1-q.y))(wc(S,co,Vector(p)))] for p in ((-hx,-DK-.05,.02),(hx,-DK-.05,.02),(hx+.14,-.44,RF+.24),(hx+.14,-.44,0))]))
S.render.filepath=out; bpy.ops.render.render(write_still=True)
