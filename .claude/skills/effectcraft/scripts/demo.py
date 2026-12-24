import math,random,sys,time
from mcp import M,S
random.seed(7);m=M();FPS=30;DUR=8.0;D=1900
m.c('comp.new',name='EffectCraft Demo',width=1080,height=1920,frameRate=FPS,duration=DUR,background='#07090d',shutterAngle=200,motionBlurSamples=24,adaptiveSampleLimit=64)
cl=lambda x:max(0,min(1,x))
out=lambda x:1-(1-cl(x))**4
io=lambda x:(lambda x:16*x**5 if x<.5 else 1-(-2*x+2)**5/2)(cl(x))
back=lambda x:1+2.7*(cl(x)-1)**3+1.7*(cl(x)-1)**2
def setp(l,p,v):m.t('set_property',layer=l,path=p,value=v)
def key(l,p,f,a,b):
    n=round((b-a)*FPS);m.t('add_keyframe',layer=l,path=p,keys=[{'time':a+i/FPS,'value':f(a+i/FPS)} for i in range(n+1)],timeBase='comp',interpolation='linear')
def tim(l,a,b):m.c('layer.timing',layers=[l],**{'in':a,'out':b})
def sw(l,s,v=True):m.c('layer.setSwitch',layers=[l],switch=s,value=v)
def solid(n,c,a,b):
    l=m.c('layer.newSolid',name=n,color=c)['layer'];tim(l,a,b);return l
# backgrounds
G=[0,2.1,4.1,6.3,DUR]
for i,(c1,c2) in enumerate([('#3b4350','#07090d'),('#7d0f16','#0d0304'),('#0d4fd6','#020814'),('#12306e','#03060f')]):
    l=solid(f'bg{i}',c1,max(0,G[i]-.25),min(DUR,G[i+1]+.3))
    e=m.t('add_effect',layer=l,effect='ec.generate.gradientramp')
    h=lambda c:[int(c[j:j+2],16)/255 for j in(1,3,5)]+[1]
    for p in e['params']:
        k=p['path'].split('/')[-1].lower()
        if p['type']=='vec2':setp(l,p['path'],[540,700] if 'start' in k else [540,1900])
        elif p['type']=='color':setp(l,p['path'],h(c1) if 'start' in k else h(c2))
        elif p['type']=='enum':setp(l,p['path'],1)
    if i:key(l,'transform/opacity',lambda t,i=i:100*io((t-G[i]+.2)/.4),G[i]-.23,G[i]+.23)
def three(l,x,y,z,mb=True):
    sw(l,'threeD');mb and sw(l,'motionBlur');setp(l,'transform/position',[x,y,z])
# drifting dust for depth
for i in range(46):
    r=random.choice([5,7,10,16]);l=m.c('layer.newShape',kind='ellipse',size=[r,r],fill='#ffffff',position=[540,960],name=f'dust{i}')['layer']
    x,y,z=random.uniform(-500,1580),random.uniform(-300,2200),random.uniform(-900,12500);three(l,x,y,z)
    setp(l,'transform/opacity',random.uniform(15,55));key(l,'transform/position',lambda t:[x+14*math.sin(t+i),y-28*t,z],0,DUR)
def shape(n,size,x,y,z,a,b,fill='#ffffff',op=100,kind='rounded',stroke=None,nofill=False):
    q=dict(kind=kind,name=n,size=size,position=[540,960],fill=fill)
    if stroke:q.update(stroke=stroke,strokeWidth=4)
    l=m.c('layer.newShape',**q)['layer'];three(l,x,y,z);tim(l,a,b);setp(l,'transform/opacity',op)
    if nofill:setp(l,'contents/group/contents/fill/opacity',0)
    return l
def text(s,size,x,y,z,a,b,style='Bold',fill='#ffffff'):
    l=m.c('layer.newText',text=s,font='Alexandria',style=style,size=size,fill=fill,position=[540,960],justify='center',direction='rtl')['layer']
    three(l,x,y,z);setp(l,'transform/anchor',[0,-size*.3,0]);tim(l,a,b);return l
def slam(l,t0,s0=3.2,d=.3):
    key(l,'transform/scale',lambda t:[100*(1+(s0-1)*(1-out((t-t0)/d)))]*3,t0,t0+d);key(l,'transform/opacity',lambda t:100*cl((t-t0)/.1),t0,t0+.12)
def rise(l,t0,x,y,z,dy=120):
    key(l,'transform/position',lambda t:[x,y+dy*(1-out((t-t0)/.45)),z],t0,t0+.45);key(l,'transform/opacity',lambda t:100*cl((t-t0)/.25),t0,t0+.27)
def pop(l,t0,d=.4,k=100):
    key(l,'transform/scale',lambda t:[k*max(.01,back((t-t0)/d))]*3,t0,t0+d)
def glow(l,r=60,i=.6):
    e=m.t('add_effect',layer=l,effect='ec.stylize.glow')['path'];setp(l,e+'/threshold',30);setp(l,e+'/radius',r);setp(l,e+'/intensity',i)
def sweep(l,t0):
    e=m.t('add_effect',layer=l,effect='ec.generate.cclightsweep')['path'];setp(l,e+'/width',90);setp(l,e+'/sweepIntensity',70);setp(l,e+'/edgeIntensity',40)
    key(l,e+'/center',lambda t:[1300-1500*cl((t-t0)/.8),960],t0,t0+.8)
def burst(t0,x,y,z,col,n=22):
    for i in range(n):
        a=random.uniform(0,6.283);v=random.uniform(350,950);w=random.uniform(8,26);l=shape(f'shard{i}',[w,w*random.uniform(1,3)],x,y,z,t0,t0+.9,col,kind='rect');zz=random.uniform(-700,300);r=random.uniform(-400,400)
        key(l,'transform/position',lambda t:[x+math.cos(a)*v*out((t-t0)/.85),y+math.sin(a)*v*out((t-t0)/.85)+250*(t-t0)**2,z+zz*out((t-t0)/.85)],t0,t0+.87)
        key(l,'transform/rotation',lambda t:r*(t-t0),t0,t0+.87);key(l,'transform/opacity',lambda t:100*(1-cl((t-t0-.3)/.55)),t0,t0+.87)
def grid(z,a,b,filled,t0):
    n=m.c('layer.newNull',name='gridNull')['layer'];sw(n,'threeD');setp(n,'transform/anchor',[50,50,0]) ;setp(n,'transform/position',[540,1350,z+150]);tim(n,a,b)
    key(n,'transform/rotationY',lambda t:-20+11*(t-a),a,b-1/FPS);setp(n,'transform/rotationX',-24.)
    k=0
    for r in range(4):
        for c in range(3):
            px,py=(1-c)*300,(r-1.5)*190
            def par(l):
                m.c('layer.setParent',layers=[l],parent=n,compensate=False);setp(l,'transform/position',[50+px,50+py,0])
            s=shape('slot',[270,160],0,0,0,a,b,'#ffffff',op=16);par(s)
            pop(s,a+.05+.035*k,.35)
            if filled:
                f=shape('booked',[270,160],0,0,0,a,b,'#2f7bff');par(f);setp(f,'transform/position',[50+px,50+py,-14]);t1=t0+.085*k;pop(f,t1,.38)
                q=text('محجوز',54,0,0,0,a,b,'SemiBold');par(q);setp(q,'transform/position',[50+px,50+py,-34]);pop(q,t1+.06,.38)
            else:
                q=shape('dash',[70,10],0,0,0,a,b,'#ffffff',op=45);par(q)
            k+=1
Z=[0,3500,7000,10500]
# 1 empty
grid(Z[0],0,2.4,False,0)
l=text('صالونك اليوم',78,540,430,Z[0],0.1,2.4,'Light');rise(l,.1,540,430,Z[0])
l=text('فاضي؟',250,540,690,Z[0]-60,.75,2.4);slam(l,.75);sweep(l,1.15);burst(.88,540,690,Z[0]-60,'#c9d2df')
# 2 problem
for i,h in enumerate([620,500,370,240,110]):
    x=900-i*180;l=shape('bar',[120,h],x,1620,Z[1]+200,2.0,4.4,'#ff3b45' if i==4 else '#ffffff',op=100 if i==4 else 26)
    setp(l,'transform/anchor',[0,h/2,0]);t0=2.4+i*.12;key(l,'transform/scale',lambda t:[100,100*max(.01,back((t-t0)/.45)),100],t0,t0+.47)
l=text('الزبون إجا مرّة',78,540,430,Z[1],2.3,4.4,'Light');rise(l,2.3,540,430,Z[1])
l=text('وما رجع',250,540,690,Z[1]-60,2.95,4.4);slam(l,2.95);glow(l,50,.25);burst(3.08,540,690,Z[1]-60,'#ff4a52')
# 3 solution
grid(Z[2],4.0,6.6,True,4.95)
l=text('ذكّره بموعده',78,540,430,Z[2],4.3,6.6,'Light');rise(l,4.3,540,430,Z[2])
l=text('بيرجع',300,540,690,Z[2]-60,4.8,6.6);slam(l,4.8);sweep(l,5.25);glow(l,70,.45);burst(4.93,540,690,Z[2]-60,'#6fa8ff')
# 4 end
for i,(r,o) in enumerate([(820,70),(1000,40),(1240,22)]):
    l=shape('ring',[r,r],540,930,Z[3]+150*i,6.2,DUR,'#3f86ff',op=o,kind='ellipse',stroke='#5b9bff',nofill=True);pop(l,6.45+i*.08,.6)
l=text('فيديوهاتك',84,540,740,Z[3]-40,6.5,DUR,'Light');rise(l,6.5,540,740,Z[3]-40)
l=text('بتتحرّك',240,540,940,Z[3]-60,6.75,DUR);slam(l,6.75);sweep(l,7.1);glow(l,60,.35);burst(6.9,540,940,Z[3]-60,'#6fa8ff')
l=text('تجربة EffectCraft',52,540,1160,Z[3]-40,7.05,DUR,'Light');rise(l,7.05,540,1160,Z[3]-40,60)
# camera
cam=m.c('layer.newCamera',type='oneNode',zoom=D,position=[540,960,-D])['layer']
hits=[.86,3.06,4.91,6.86]
def cz(t):
    z=-D-420+300*t*.5
    for i,g in enumerate(G[1:4]):z+=(3500-300*(.5*2)+0)*io((t-g+.22)/.6)
    return z
def shake(t,k):return sum(34*math.exp(-9*(t-h))*math.sin(75*(t-h)+k) for h in hits if t>=h)
base=lambda t:sum(3500*io((t-g+.22)/.6) for g in G[1:4])
seg=lambda t:t-max([g for g in G[:4] if g<=t+1e-6])
push=lambda t:-D-330+  330*sum(0 for _ in [0])+  (lambda i:150*(t-G[i]))(max(j for j in range(4) if G[j]<=t+1e-6))*1
def smooth(t):return sum(push(t+d/90) for d in range(-9,10))/19 if .1<t<DUR-.1 else push(t)
key(cam,'transform/position',lambda t:[540+30*math.sin(t*1.1)+shake(t,0),960+18*math.cos(t*.9)+shake(t,1.6),base(t)+smooth(t)],0,DUR-1/FPS)
key(cam,'transform/rotation',lambda t:1.6*math.sin(t*1.3)+.05*shake(t,.7)+sum(7*math.exp(-((t-g-.05)/.13)**2)*(-1)**i for i,g in enumerate(G[1:4])),0,DUR-1/FPS)
for h in hits:
    l=solid('flash','#ffffff',h-.03,h+.25);key(l,'transform/opacity',lambda t:38*math.exp(-14*max(0,t-h+.03)),h-.03,h+.2)
m.t('save_project',path=S+'/out/demo.ecproj')
t=time.time()
m.t('render_frame',times=[.3,.8,1.0,1.7,2.1,2.6,3.05,3.7,4.1,4.85,5.3,6.0,6.3,6.75,7.1,7.8],columns=8,max_side=460);open(S+'/out/sheet.png','wb').write(m.img);print('sheet',time.time()-t)
if 'render' in sys.argv:
    t=time.time();m.c('renderQueue.add',format='h264',output=S+'/out/demo_silent.mp4',bitrate=14000,timeSpan='comp',audio='off');print(str(m.c('renderQueue.render',wait=True))[:600],time.time()-t)
