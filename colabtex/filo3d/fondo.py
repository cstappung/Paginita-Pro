# El horizonte de Nimbo: la ciudad lejana (desde 340 m) trazada con Cycles a un
# panorama. Lo cercano y La Corona son geometría de verdad (viste.py y mundo.js),
# por eso aquí no están: si no, se verían dos veces.
#   python fondo.py ../../juegos/club/filo/tex 4096 24
import bpy,os,sys,math,random,numpy as np,time,mathutils,json,tempfile
AQUI=os.path.dirname(os.path.abspath(__file__)); TEX=os.path.abspath(sys.argv[1]); W=int(sys.argv[2]); SPP=int(sys.argv[3]); random.seed(5); V=mathutils.Vector
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=SPP; S.cycles.max_bounces=3; S.cycles.use_denoising=True
SUELO=-170; CEL=json.load(open(AQUI+'/celdas.json'))['letrero']; IMG=bpy.data.images.load(TEX+'/letrero.webp')
class NT:
    def __init__(s,nt): s.t=nt
    def n(s,k): return s.t.nodes.new(k)
    def l(s,a,b):
        if isinstance(a,(int,float)): b.default_value=a
        elif isinstance(a,tuple): b.default_value=a
        else: s.t.links.new(a,b)
    def m(s,op,a,b=0,c=0,cl=False):
        x=s.n('ShaderNodeMath'); x.operation=op; x.use_clamp=cl
        for i,q in enumerate((a,b,c)): s.l(q,x.inputs[i])
        return x.outputs[0]
    def mix(s,f,a,b,t='MIX'):
        x=s.n('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=t; s.l(f,x.inputs[0]); s.l(a,x.inputs[6]); s.l(b,x.inputs[7]); return x.outputs[2]
    def ruido(s,a,b,c):
        v=s.n('ShaderNodeCombineXYZ'); s.l(a,v.inputs[0]); s.l(b,v.inputs[1]); s.l(c,v.inputs[2]); w=s.n('ShaderNodeTexWhiteNoise'); w.noise_dimensions='3D'; s.t.links.new(v.outputs[0],w.inputs[0]); return w.outputs[0]
def base(n,fog=1/640):
    """material con niebla: densa y tibia abajo, violeta oscura arriba, nubes sobre 230 m"""
    m=bpy.data.materials.new(n); m.use_nodes=True; T=NT(m.node_tree); b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); out=next(x for x in m.node_tree.nodes if x.type=='OUTPUT_MATERIAL')
    g=T.n('ShaderNodeNewGeometry'); sp=T.n('ShaderNodeSeparateXYZ'); T.l(g.outputs['Position'],sp.inputs[0]); z=sp.outputs[2]
    cd=T.n('ShaderNodeCameraData'); d=cd.outputs['View Distance']
    bajo=T.m('DIVIDE',T.m('SUBTRACT',40,z),210,cl=True); alto=T.m('DIVIDE',T.m('SUBTRACT',z,190),230,cl=True)
    nz=T.n('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=.009; nz.inputs['Detail'].default_value=5; T.l(g.outputs['Position'],nz.inputs[0])
    k=T.m('MULTIPLY',fog,T.m('ADD',1,T.m('MULTIPLY',bajo,.35)))
    vis=T.m('EXPONENT',T.m('MULTIPLY',T.m('MULTIPLY',d,k),-1))
    nube=T.m('SUBTRACT',1,T.m('MULTIPLY',alto,T.m('ADD',.55,nz.outputs[0]),cl=True))
    vis=T.m('MULTIPLY',vis,nube)
    n2=T.n('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=.0042; n2.inputs['Detail'].default_value=2; T.l(g.outputs['Position'],n2.inputs[0]); q2=T.m('DIVIDE',T.m('SUBTRACT',n2.outputs[0],.38),.24,cl=True)
    col=T.mix(bajo,T.mix(q2,(.055,.06,.12,1),(.125,.06,.13,1)),T.mix(q2,(.07,.10,.13,1),(.24,.085,.09,1))); col=T.mix(alto,col,(.13,.075,.16,1))
    e=T.n('ShaderNodeEmission'); T.l(col,e.inputs[0]); mx=T.n('ShaderNodeMixShader'); T.l(vis,mx.inputs[0]); T.t.links.new(e.outputs[0],mx.inputs[1]); T.t.links.new(b.outputs[0],mx.inputs[2]); T.t.links.new(mx.outputs[0],out.inputs[0])
    return m,T,b
def luzm(n,c,f,fog=1/2200):
    m,T,b=base(n,fog); b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=f; return m
def malla(n,v,f,m,uv=None,at=None):
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); me.materials.append(m)
    if uv: me.uv_layers.new(name='u').data.foreach_set('uv',np.array(uv,np.float32).ravel())
    if at: me.color_attributes.new('col','FLOAT_COLOR','CORNER').data.foreach_set('color',np.array(at,np.float32).ravel())
    o=bpy.data.objects.new(n,me); S.collection.objects.link(o)
# --- fachada: cada ventana se decide por ruido
def fachada():
    m,T,b=base('fachada'); u=T.n('ShaderNodeUVMap'); s=T.n('ShaderNodeSeparateXYZ'); T.l(u.outputs[0],s.inputs[0]); a=T.n('ShaderNodeAttribute'); a.attribute_name='col'; c=T.n('ShaderNodeSeparateColor'); T.l(a.outputs[0],c.inputs[0]); tono,sem,est=c.outputs[0],T.m('MULTIPLY',c.outputs[1],997),c.outputs[2]
    an=T.m('ADD',2.2,T.m('MULTIPLY',est,2.6)); U=T.m('DIVIDE',s.outputs[0],an); H=T.m('DIVIDE',s.outputs[1],3.5)
    i,j=T.m('FLOOR',U),T.m('FLOOR',H); x,y=T.m('FRACT',U),T.m('FRACT',H)
    vid=T.m('GREATER_THAN',est,.6); dentro=T.m('MULTIPLY',T.m('LESS_THAN',T.m('ABSOLUTE',T.m('SUBTRACT',x,.5)),T.m('ADD',.30,T.m('MULTIPLY',vid,.16))),T.m('LESS_THAN',T.m('ABSOLUTE',T.m('SUBTRACT',y,.52)),T.m('ADD',.27,T.m('MULTIPLY',vid,.05))))
    piso=T.ruido(j,sem,3); zona=T.ruido(T.m('FLOOR',T.m('DIVIDE',U,3)),T.m('FLOOR',T.m('DIVIDE',H,4)),sem); p=T.m('ADD',.015,T.m('ADD',T.m('MULTIPLY',T.m('MULTIPLY',zona,zona),T.m('ADD',.12,T.m('MULTIPLY',tono,.34))),T.m('MULTIPLY',T.m('GREATER_THAN',piso,.94),T.m('MULTIPLY',vid,.8))))
    on=T.m('LESS_THAN',T.ruido(i,j,sem),p); r=T.ruido(i,j,T.m('ADD',sem,9)); r2=T.ruido(i,j,T.m('ADD',sem,21))
    frio=T.m('GREATER_THAN',T.m('ADD',r,T.m('MULTIPLY',T.m('GREATER_THAN',est,.6),.45)),.78)
    co=T.mix(frio,(1,.55,.23,1),(.45,.8,1,1)); co=T.mix(T.m('GREATER_THAN',r2,.985),co,(1,.12,.45,1))
    ba=T.mix(dentro,T.mix(tono,(.035,.045,.055,1),(.10,.085,.085,1)),(.008,.012,.018,1)); T.l(ba,b.inputs['Base Color']); T.l(T.m('SUBTRACT',.62,T.m('MULTIPLY',dentro,.45)),b.inputs['Roughness'])
    T.l(co,b.inputs['Emission Color']); T.l(T.m('MULTIPLY',T.m('MULTIPLY',on,dentro),T.m('ADD',.35,T.m('MULTIPLY',T.m('POWER',r2,4),6.5))),b.inputs['Emission Strength']); return m
def letrerom():
    m,T,b=base('let',1/1700); u=T.n('ShaderNodeUVMap'); t=T.n('ShaderNodeTexImage'); t.image=IMG; T.l(u.outputs[0],t.inputs[0]); b.inputs['Base Color'].default_value=(0,0,0,1); T.l(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=7; return m
fv,ff,fu,fa=[],[],[],[]; tv,tf=[],[]; lv,lf,lu=[],[],[]; N={k:([],[]) for k in 'MCAVBR'}
def q(v,f,p): i=len(v); v+=p; f.append(tuple(range(i,i+len(p))))
BAJA=False
def torre(x,y,w,d,z0,z1,g,at):
    global BAJA  # la torre que taparía La Corona se queda baja, sin cambiar el azar del resto
    BAJA=False
    if BAJA: z1=-24; z0=min(z0,z1-1)
    c,s=math.cos(g),math.sin(g); P=lambda a,b,z:(x+c*a-s*b,y+s*a+c*b,z); a,b=w/2,d/2; E=[(-a,-b),(a,-b),(a,b),(-a,b)]
    for k in range(4):
        A,B=E[k],E[(k+1)%4]; L=math.dist(A,B); o=k*131
        q(fv,ff,[P(*A,z0),P(*B,z0),P(*B,z1),P(*A,z1)]); fu.extend([(o,z0+200),(o+L,z0+200),(o+L,z1+200),(o,z1+200)]); fa.extend([at]*4)
    q(tv,tf,[P(-a,-b,z1),P(a,-b,z1),P(a,b,z1),P(-a,b,z1)]); return P,E
def barra(k,p,r):  # tubo de luz que siempre se ve: dos planos cruzados
    if BAJA: return
    (x0,y0,z0),(x1,y1,z1)=p; d=V((x1-x0,y1-y0,z1-z0)).normalized(); s=V((-(y0+y1),x0+x1,0)).normalized()*r; t=V((0,0,1))*r if abs(d.z)<.5 else V((x0,y0,0)).normalized()*r
    for e in (s,t): q(*N[k],[(x0-e.x,y0-e.y,z0-e.z),(x1-e.x,y1-e.y,z1-e.z),(x1+e.x,y1+e.y,z1+e.z),(x0+e.x,y0+e.y,z0+e.z)])
CV=[k for k in CEL if k[0]=='v' and k[1].isdigit()]; CH=[k for k in CEL if k[0]=='h' and k[1].isdigit()]
def cartel(P,E,z,k,ancho=None):
    """letrero en la cara que mira a la cámara"""
    best=min(range(4),key=lambda i:sum(c*c for c in P((E[i][0]+E[(i+1)%4][0])/2,(E[i][1]+E[(i+1)%4][1])/2,0)[:2])); A,B=E[best],E[(best+1)%4]; L=math.dist(A,B); c=CEL[k]; asp=(c[2]-c[0])/(c[3]-c[1])
    w=ancho or min(L*.86,60); h=w/asp
    if k[0]=='v': h=ancho or random.uniform(28,60); w=h*asp
    m=((A[0]+B[0])/2,(A[1]+B[1])/2); u=((B[0]-A[0])/L,(B[1]-A[1])/L); n=(u[1],-u[0]); off=(L/2-w/2-1)*random.choice((-1,1)) if k[0]=='v' else 0; m=(m[0]+n[0]*1.1+u[0]*off,m[1]+n[1]*1.1+u[1]*off)
    if BAJA: return
    q(lv,lf,[P(m[0]-u[0]*w/2,m[1]-u[1]*w/2,z),P(m[0]+u[0]*w/2,m[1]+u[1]*w/2,z),P(m[0]+u[0]*w/2,m[1]+u[1]*w/2,z+h),P(m[0]-u[0]*w/2,m[1]-u[1]*w/2,z+h)]); lu.extend([(c[0],c[1]),(c[2],c[1]),(c[2],c[3]),(c[0],c[3])])
# --- manzanas de 74 m con calles de 20
CO=(0,990)  # donde irá La Corona: se deja despejado
for ix in range(-26,27):
    for iy in range(-26,27):
        X,Y=ix*74+37,iy*74+10; r=math.hypot(X,Y)
        if r<340 or r>1900 or math.dist((X,Y),CO)<130: continue
        for sub in ([(0,0,1)] if random.random()<.55 else [(-14,-13,.5),(14,-13,.5),(-14,13,.5),(14,13,.5)]):
            w=(50 if sub[2]==1 else 25)*random.uniform(.72,1); d=(50 if sub[2]==1 else 25)*random.uniform(.72,1); x,y=X+sub[0],Y+sub[1]
            al=random.random(); h=70+110*al if random.random()<.62 else 170+330*al**1.6
            if r<170: h=min(h,random.choice((95,120,140,235,320)))
            if abs(math.degrees(math.atan2(x,y))-0.)<15 and y>0 and r<900: h=min(h,random.uniform(80,150)); cen=1
            else: cen=0   # deja ver la Corona al fondo
            at=(random.random(),random.random(),random.random(),1); z0=SUELO; z1=SUELO+h; g=random.choice((0,0,0,.12,-.1))
            P,E=torre(x,y,w,d,z0,z1,g,at)
            if not cen and h>150 and random.random()<.6:
                k=random.uniform(.5,.8); hh=h*random.uniform(.12,.3); P2,E2=torre(x,y,w*k,d*k,z1,z1+hh,g,at); z1+=hh
            if random.random()<.4: barra('A' if random.random()<.3 else 'B',(P(0,0,z1),P(0,0,z1+random.uniform(6,24))),.12)
            if h>140 and random.random()<.5: rr=max(.5,r/900); barra('R',(P(0,0,z1+3),P(0,0,z1+3+2*rr)),rr)
            if r<950:
                if random.random()<.36: cartel(P,E,z0+h*random.uniform(.35,.72),random.choice(CV))
                if random.random()<.13 and w>24: cartel(P,E,z0+h*random.uniform(.55,.8),random.choice(CH))
                if random.random()<.20:
                    k=random.choice('MCVBA'); 
                    for e in random.sample(E,2): barra(k,(P(e[0]*1.01,e[1]*1.01,z0+h*.25),P(e[0]*1.01,e[1]*1.01,z0+h)),.22+r/2600)
                if random.random()<.16:
                    k=random.choice('MCA'); zz=z0+h*.985
                    for i in range(4): barra(k,(P(E[i][0]*1.02,E[i][1]*1.02,zz),P(E[(i+1)%4][0]*1.02,E[(i+1)%4][1]*1.02,zz)),.25+r/2600)
BAJA=False
# calles: asfalto mojado con luz y autos
for k in range(-26,28):
    for hor in (0,1):
        c=k*74+(-27 if hor else 0)
        for _ in range(150):
            t=random.uniform(-1300,1300); s=random.choice((-1,1)); o=c+s*random.uniform(2,6.5); L=random.uniform(3,9); w=.75; Z=SUELO+1.2
            p=[(t,o-w,Z),(t+L,o-w,Z),(t+L,o+w,Z),(t,o+w,Z)] if hor else [(o-w,t,Z),(o+w,t,Z),(o+w,t+L,Z),(o-w,t+L,Z)]
            q(*N['B' if s>0 else 'R'],p)
        for t in range(-1300,1300,26):
            for s in (-9.5,9.5): p=(t,c+s) if hor else (c+s,t); q(*N['A'],[(p[0]-.9,p[1]-.9,SUELO+9),(p[0]+.9,p[1]-.9,SUELO+9),(p[0]+.9,p[1]+.9,SUELO+9),(p[0]-.9,p[1]+.9,SUELO+9)])
# autopista elevada que cruza la ciudad
def pista(f,n,z):
    pt=[f(i/n) for i in range(n+1)]
    for i in range(n):
        a,b=V((*pt[i],z)),V((*pt[i+1],z)); t=(b-a).normalized(); s=V((-t.y,t.x,0))
        q(tv,tf,[tuple(a-s*9),tuple(b-s*9),tuple(b+s*9),tuple(a+s*9)]); q(tv,tf,[tuple(a-s*9-V((0,0,3))),tuple(b-s*9-V((0,0,3))),tuple(b-s*9),tuple(a-s*9)]); q(tv,tf,[tuple(b+s*9-V((0,0,3))),tuple(a+s*9-V((0,0,3))),tuple(a+s*9),tuple(b+s*9)])
        for sg,k in ((-1,'R'),(1,'B')):
            for ln in (2.4,6.2):
                if random.random()<.75: c=a+(b-a)*random.random()+s*sg*ln+V((0,0,1.1)); q(*N[k],[tuple(c-t*3-s*.7),tuple(c+t*3-s*.7),tuple(c+t*3+s*.7),tuple(c-t*3+s*.7)])
        for sg in (-1,1): q(*N['A'],[tuple(a+s*9.1*sg-V((0,0,1.0))),tuple(b+s*9.1*sg-V((0,0,1.0))),tuple(b+s*9.1*sg-V((0,0,.6))),tuple(a+s*9.1*sg-V((0,0,.6)))])
pista(lambda t:(-900+1800*t,130+70*math.sin(t*7)),170,-62); pista(lambda t:(-150+40*math.sin(t*6),-900+1900*t),170,-88); pista(lambda t:(190+50*math.sin(t*5+1),-900+1900*t),170,-40)
malla('fach',fv,ff,fachada(),fu,fa); m,T,b=base('techo'); b.inputs['Base Color'].default_value=(.03,.032,.04,1); b.inputs['Roughness'].default_value=.22; malla('techo',tv,tf,m)
m,T,b=base('suelo'); b.inputs['Base Color'].default_value=(.02,.02,.025,1); b.inputs['Roughness'].default_value=.2; malla('suelo',[(-6000,-6000,SUELO),(6000,-6000,SUELO),(6000,6000,SUELO),(-6000,6000,SUELO)],[(0,1,2,3)],m)
malla('let',lv,lf,letrerom(),lu)
for k,(c,f) in dict(M=((1,.06,.38),15),C=((.08,.7,1),13),A=((1,.45,.12),12),V=((.12,1,.4),9),B=((.85,.92,1),13),R=((1,.05,.03),16)).items(): malla('n'+k,*N[k],luzm('l'+k,c,f))
# cielo: nubes bajas encendidas desde abajo
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; T=NT(w.node_tree); bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND')
tc=T.n('ShaderNodeTexCoord'); sp=T.n('ShaderNodeSeparateXYZ'); T.l(tc.outputs['Generated'],sp.inputs[0]); z=T.m('MAXIMUM',sp.outputs[2],.03)
v=T.n('ShaderNodeCombineXYZ'); den=T.m('ADD',z,.16); T.l(T.m('DIVIDE',sp.outputs[0],den),v.inputs[0]); T.l(T.m('DIVIDE',sp.outputs[1],den),v.inputs[1])
nz=T.n('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=.75; nz.inputs['Detail'].default_value=8; nz.inputs['Roughness'].default_value=.56; nz.inputs['Distortion'].default_value=.5; T.l(v.outputs[0],nz.inputs[0])
f=T.m('DIVIDE',T.m('SUBTRACT',nz.outputs[0],.36),.34,cl=True); hor=T.m('POWER',T.m('SUBTRACT',1,z),5)
osc=T.mix(hor,(.012,.014,.032,1),(.10,.055,.13,1)); cla=T.mix(hor,(.060,.045,.095,1),(.30,.14,.22,1)); T.l(T.mix(f,osc,cla),bg.inputs[0]); bg.inputs[1].default_value=1
cd=bpy.data.cameras.new('c'); cd.type='PANO'; cd.panorama_type='EQUIRECTANGULAR'; co=bpy.data.objects.new('c',cd); co.location=(0,0,2); co.rotation_euler=(math.pi/2,0,0); S.collection.objects.link(co); S.camera=co; cd.clip_end=20000
S.render.resolution_x=W; S.render.resolution_y=W//2; S.render.resolution_percentage=100
S.render.image_settings.file_format='OPEN_EXR'; S.render.image_settings.color_depth='16'; S.render.filepath=tempfile.gettempdir()+'/nimbo-fondo.exr'; S.view_settings.view_transform='Standard'
print('caras',len(ff),len(tf)); t=time.time(); bpy.ops.render.render(write_still=True); print('panorama',time.time()-t)
# se guarda como raíz cúbica de luz/8: con 8 bits alcanza para la noche y los letreros
import cv2
i=bpy.data.images.load(S.render.filepath); a=np.empty(i.size[0]*i.size[1]*4,np.float32); i.pixels.foreach_get(a); a=a.reshape(i.size[1],i.size[0],4)[::-1,:,2::-1]; e=np.clip(a/8,0,1)**(1/3)
cv2.imwrite(TEX+'/pano.webp',(e*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82]); print(os.path.getsize(TEX+'/pano.webp')/1e6,'MB')
