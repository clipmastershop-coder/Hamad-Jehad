import fs from 'fs';import {spawn} from 'child_process';
const END=39,ev=[],J=[],j=s=>J.push(s),f=x=>+x.toFixed(2);
// b-roll: src, in-point, start, end, mode, crop centre, grade
const B=[
['bar3',1,.75,2.0,'panel',.33],['fire',2,2.0,3.02,'panel',.5],['bar1',0,3.02,4.26,'panel',.42],
['leave2',4.6,4.26,5.56,'panel',.5,'red'],['crowd',6,5.56,6.98,'full',.2,'up'],
['riy',.5,8.02,9.84,'full',.6],['bar2',20,9.84,11.42,'panel',.7],
['bar2',2,13.0,14.9,'s1',.45],['tools',1,13.15,14.9,'s2',.25],['bar3',5,13.3,14.9,'s3',.4],
['bar1',21,14.9,16.64,'panel',.4],['bar2',12,16.64,18.72,'panel',.55],
['bar3',2.5,18.72,21.02,'full',.5],['tl',0,21.02,23.32,'panel',.4],
['crowd2',1,23.32,24.08,'panel',.5,'red'],['flym',1,24.08,25.4,'full',.5,'red'],
['bar3',6,25.4,27.18,'panel',.4],['bar1',12,29.34,31.0,'panel',.4],
['leave2',7.2,31.0,32.76,'panel',.55],['book',4,32.76,34.42,'panel',.62],['book',7,34.42,35.9,'full',.86,'up']];
const dim={panel:[960,1400],full:[1080,1920],s1:[430,560],s2:[430,560],s3:[430,560]};
const jobs=B.map(([s,i,a,b,m,c,g],k)=>{const[w,h]=dim[m];const r=w/h;
 const vf=`setpts=PTS-STARTPTS,crop='min(iw,ih*${r.toFixed(4)})':ih:'(iw-ow)*${c}':0,scale=${w}:${h}:flags=lanczos,fps=30,${g=='red'?'hue=s=.25,colorbalance=rs=.32:rm=.28:gm=-.12:bm=-.12,eq=contrast=1.15:brightness=-.05':g=='up'?'eq=contrast=1.12:brightness=.09:gamma=1.45:saturation=1.15':'eq=contrast=1.08:saturation=1.05'}`;
 return ['-v','error','-y','-ss',i,'-t',f(b-a+.4),'-i',`broll/${s}.mp4`,'-an','-vf',vf,'-c:v','libx264','-preset','veryfast','-crf','17','-g','15','-pix_fmt','yuv420p',`assets/b${k}.mp4`].map(String)});
if(process.argv[2]=='clips'){let q=[...jobs];await Promise.all([0,1,2,3].map(async()=>{while(q.length){const a=q.shift();await new Promise(r=>spawn('ffmpeg',a,{stdio:'inherit'}).on('close',r))}}))}
let broll='',fulls='';
B.forEach(([s,i,a,b,m],k)=>{const v=`<video id="bv${k}" class="clip" src="assets/b${k}.mp4" data-start="${a}" data-duration="${f(b-a+.12)}" data-track-index="${10+k}" data-layout-allow-occlusion="true" muted playsinline></video>`;
 const el=`<div class="b ${m[0]=='s'?'scr '+m:m}" id="b${k}"><div class="bi" id="bi${k}">${v}</div></div>`;
 if(m=='full')fulls+=el;else broll+=el;const dir=k%2?1:-1,d=f(b-a);
 if(m=='full'){j(`tl.set("#b${k}",{opacity:1},${a}).set("#b${k}",{opacity:0},${b});tl.fromTo("#bi${k}",{scale:${k%2?1.28:1.04}},{scale:${k%2?1.06:1.26},duration:${d},ease:"none"},${a});`);
  j(`tl.fromTo("#b${k}",{scale:1.35,filter:"blur(18px)"},{scale:1,filter:"blur(0px)",duration:.3,ease:"power3.out"},${a});`)}
 else if(m=='panel'){j(`tl.set("#b${k}",{opacity:1},${a}).set("#b${k}",{opacity:0},${b});tl.fromTo("#b${k}",{rotationY:${dir*26},x:${dir*150},scale:.84,filter:"blur(12px)"},{rotationY:${dir*5},x:0,scale:1,filter:"blur(0px)",duration:.4,ease:"power3.out"},${a});`);
  if(d>.95)j(`tl.to("#b${k}",{rotationY:${-dir*6},scale:1.07,duration:${f(d-.4)},ease:"none"},${f(a+.4)});`);
  j(`tl.fromTo("#bi${k}",{scale:1.18,x:${-dir*30}},{scale:1.05,x:${dir*30},duration:${d},ease:"none"},${a});`)}
 else{j(`tl.set("#b${k}",{opacity:1},${a}).to("#b${k}",{opacity:0,y:-120,filter:"blur(12px)",duration:.16},${f(b-.16)});tl.fromTo("#b${k}",{y:420,scale:.5,rotationY:${dir*50}},{y:0,scale:1,rotationY:${m=='s1'?16:m=='s3'?-16:0},duration:.55,ease:"back.out(1.3)"},${a}).to("#b${k}",{y:${m=='s2'?-26:22},duration:${f(d-.72)},ease:"sine.inOut"},${f(a+.56)});`)}});
// words. pos: back (behind head) | low (in front, chest) | mid (cutaway)
let back='',front='',n=0;const RED='linear-gradient(180deg,#ff6a60 20%,#e01820 80%)',WH='linear-gradient(180deg,#fff 50%,#c9cbd3 90%)',BL='linear-gradient(180deg,#fff 40%,#9fc0ff 88%)';
const W=(ts,sm,tb,big,te,col,size,pos='back')=>{const i=n++,yc={back:520,low:1625,mid:930}[pos],y=[yc-size*.5-(big.includes('أ')?150:128),yc];
 const h=`<div class="sm" id="s${i}" style="top:${y[0]}px">${sm}</div><div class="bw" id="g${i}" style="top:${y[1]-size*.75}px;font-size:${size}px"><span style="background-image:${col}">${big}</span></div>`;
 pos=='back'?back+=h:front+=h;
 j(`tl.fromTo("#s${i}",{opacity:0,y:24,filter:"blur(8px)"},{opacity:1,y:0,filter:"blur(0px)",duration:.22,ease:"power2.out"},${ts});`);
 j(`tl.fromTo("#g${i}",{opacity:0,scale:${pos=='back'?.7:1.5},filter:"blur(18px)"},{opacity:1,scale:1,filter:"blur(0px)",duration:${f(Math.min(.32,te-tb-.18))},ease:"power4.out"},${tb});`);
 if(te-tb>.8)j(`tl.to("#g${i}",{scale:1.06,duration:${f(te-tb-.5)},ease:"none"},${f(tb+.33)});`);
 j(`tl.to(["#s${i}","#g${i}"],{opacity:0,duration:.1},${f(te-.11)}).set(["#s${i}","#g${i}"],{opacity:0},${te});`)};
W(.96,'تخيل إنك صاحب',1.24,'صالون',2.0,WH,230);
W(2.02,'وفي اليوم',2.1,'الوطني',3.0,WH,230);
W(3.04,'أفضل',3.42,'حلاق عندك',4.24,WH,172);
W(4.27,'فجأة',4.3,'يستقيل',5.54,RED,235);
W(5.6,'والصالون',6.1,'ملان زباين',6.96,WH,172,'mid');
W(7.0,'هذا بالضبط',7.56,'اللي صار',8.0,WH,170,'low');
W(8.06,'مع صاحب صالون في',8.9,'الرياض',9.82,WH,230,'mid');
W(9.86,'لكن المشكلة',10.54,'ما أثرت',11.4,WH,225);
W(11.44,'بتعرفوا',11.84,'ليش؟',12.3,WH,210,'low');
W(12.36,'لأنه عنده',13.28,'نظام ذكي',14.88,BL,150,'low');
W(14.92,'أي حلاق',15.62,'جديد',16.62,BL,240);
W(16.66,'بيتعلم طريقة الشغل',18.04,'بسرعة',18.7,BL,235);
W(18.76,'وبيبدأ يشتغل بنفس',20.12,'الجودة',21.0,WH,230,'mid');
W(21.04,'كأنه بيشتغل بهذا الصالون',22.92,'سنين',23.3,BL,240);
W(23.34,'ما فيه',23.64,'فوضى',24.06,RED,240);
W(24.12,'ما فيه',24.4,'خسائر',25.38,WH,230,'mid');
W(25.44,'والشغل بيكمل',26.28,'بدون توقف',27.16,WH,168);
W(27.22,'إذا تبي تبني',27.98,'نفس النظام',29.32,BL,150,'low');
W(29.38,'وتضمن إنه شغلك',30.38,'ما يتعطل',30.98,WH,195);
W(31.02,'إذا طلع أي',31.64,'حلاق عندك',32.72,WH,172);
W(32.82,'شرحته إلك',33.44,'بالتفصيل',34.4,WH,195);
W(34.44,'في كتاب',34.5,'فن إدارة',35.04,WH,180,'mid');
W(35.04,'فن إدارة',35.06,'صالون الحلاقة',35.88,WH,140,'mid');
// colour worlds
const G={gray:['#08080a','150,154,168'],red:['#0d0304','200,22,28'],blue:['#030a1e','40,104,255']};
const S=[[0,'gray'],[4.26,'red'],[6.98,'gray'],[12.3,'blue'],[23.32,'red'],[25.4,'gray'],[27.2,'blue'],[31,'gray']];
const worlds=S.map(([,k],i)=>`<div class="world" id="w${i}" style="background:radial-gradient(ellipse 900px 1000px at 50% 46%,rgba(${G[k][1]},.55),rgba(${G[k][1]},0)),${G[k][0]}"></div>`).join('');
S.forEach(([t],i)=>i&&j(`tl.set("#w${i}",{opacity:1},${t});`));
// camera on the speaker: [start,end, from{scale,x,y,rot}, to{}, ease]
const C=[[1.15,2.0,1,1.1,0,0,0,0],[2.0,3.02,1.22,1.04,20,-20,-1.2,.6],[3.02,4.26,1.0,1.28,-30,20,.8,-1],[4.26,5.56,1.62,1.12,0,0,-2,1],
[6.98,8.02,1.1,1.5,0,0,0,-1.5],[9.84,11.42,1.3,1.02,40,-30,1.4,-.6],[11.42,12.3,1.2,1.6,0,0,0,1.6],[12.3,13.0,1.6,1.05,0,0,-1,0],[13.0,14.9,1.05,.98,0,0,0,0],
[14.9,16.64,1.0,1.24,-40,30,-.8,.8],[16.64,18.72,1.32,1.05,40,-20,1,-1],[21.02,23.32,1.02,1.34,0,0,0,-1.2],[23.32,24.08,1.5,1.25,-30,30,2,-1.5],
[25.4,27.18,1.36,1.02,30,-30,1.2,-.4],[27.18,29.34,1.1,1.5,0,0,0,1.2],[29.34,31.0,1.02,1.26,-30,30,-1,.6],[31.0,32.76,1.34,1.06,30,-10,1,-.8],[32.76,34.42,1.0,1.28,0,0,-.6,.8],[35.9,36.7,1.3,1.5,0,0,0,0]];
C.forEach(([a,b,s0,s1,x0,x1,r0,r1],i)=>{j(`tl.fromTo("#man",{scale:${s0},x:${x0},rotation:${r0}},{scale:${s1},x:${x1},rotation:${r1},duration:${f(b-a)},ease:"${s0>s1?'expo.out':'power2.inOut'}",immediateRender:false},${a});`);
 if(i)j(`tl.fromTo("#man",{filter:"blur(12px)"},{filter:"blur(0px)",duration:.2,ease:"power2.out",immediateRender:false},${a});`)});
for(const[a,b]of[[5.56,6.98],[8.02,9.84],[18.72,21.02],[24.08,25.4],[34.42,35.9]])j(`tl.set("#man",{opacity:0},${a}).set("#man",{opacity:1},${b});`);
// impact shake + flash
const shake=(t,a,k=7)=>{for(let q=0;q<k;q++)j(`tl.set("#cam",{x:${f((q%2?1:-1)*a*(1-q/k))},y:${f((q%3-1)*a*.7*(1-q/k))}},${f(t+q*.034)});`);j(`tl.set("#cam",{x:0,y:0},${f(t+k*.034)});`)};
shake(4.32,30,10);shake(23.66,20);shake(24.42,20);shake(13.3,10,5);
const fl=t=>j(`tl.fromTo("#flash",{opacity:.75},{opacity:0,duration:.25,ease:"power2.out",immediateRender:false},${t});`);[2.0,4.26,12.3,18.72,25.4,34.42].forEach(fl);
for(const c of new Set([...B.map(b=>b[2]),6.98,11.42,12.3,27.18]))if(c>1)ev.push(['whoosh',f(c-.16),.32,.42]);
for(const t of[4.3,13.28,23.66,24.42])ev.push(['thud',t,1]);for(const t of[1.24,2.1,8.9,11.84,18.04,20.12,26.28,30.38,33.44,35.06])ev.push(['thud',t,.45]);
ev.push(['whoosh',.35,.6,.6],['whoosh',36.4,.5,.5],['thud',36.9,.7]);
fs.writeFileSync('events.json',JSON.stringify(ev));
const ff=x=>`@font-face{font-family:Alexandria;src:url(assets/fonts/alexandria-arabic-${x}-normal.woff2);font-weight:${x}}`;
fs.writeFileSync('index.html',`<!doctype html><html lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=1080,height=1920"><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>
${ff(300)}${ff(600)}${ff(700)}*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;background:#000}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#08080a;font-family:Alexandria,sans-serif}
#cam,.world,#stage,#shade,#fade{position:absolute;inset:0}.world{inset:-60px;opacity:0}#w0{opacity:1}#stage{perspective:1600px}
.b{position:absolute;opacity:0;overflow:hidden}.bi{position:absolute;inset:0}.b video{width:100%;height:100%;object-fit:cover;display:block}
.panel{left:60px;top:170px;width:960px;height:1400px;border-radius:60px;box-shadow:0 0 0 2px rgba(255,255,255,.28),0 60px 140px rgba(0,0,0,.6)}
.panel::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,.34) 45%,rgba(0,0,0,.6))}
.full{inset:0}.full::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,.5),rgba(0,0,0,.28) 60%,rgba(0,0,0,.6))}
.scr{width:430px;height:560px;border-radius:40px;box-shadow:0 0 0 3px rgba(190,215,255,.7),0 0 90px rgba(60,130,255,.65)}.s1{left:-30px;top:330px}.s2{left:325px;top:150px}.s3{left:680px;top:330px}
.sm,.bw{position:absolute;left:0;width:1080px;text-align:center;white-space:nowrap;direction:rtl;opacity:0}
.sm{font-size:58px;line-height:1.5;font-weight:600;color:#fff;text-shadow:0 4px 24px rgba(0,0,0,.6)}
.bw{font-weight:700;line-height:1.5}.bw span{display:inline-block;padding:20px 30px 90px;margin-top:-20px;-webkit-background-clip:text;background-clip:text;color:transparent}
#man,#rawb{position:absolute;left:175px;top:620px;width:730px;height:1298px;transform-origin:365px 500px}#man video,#rawb video{width:730px;height:1298px;display:block}#rawb{transform-origin:0 0}#manin{position:absolute;inset:0;transform-origin:0 0}
#fade{background:linear-gradient(transparent 66%,rgba(0,0,0,.72) 96%)}#flash{position:absolute;inset:0;background:#fff;opacity:0}
#end{position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse 800px 900px at 50% 46%,#33353c,#08080a)}
#logo{position:absolute;left:190px;top:600px;width:700px;filter:invert(1) grayscale(1) contrast(1.6) brightness(1.05);mix-blend-mode:screen}.e{position:absolute;left:0;width:1080px;text-align:center;direction:rtl;color:#fff;white-space:nowrap}
</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="${END}" data-width="1080" data-height="1920">
<audio id="voice" src="assets/voice.wav" data-start="0" data-duration="36.6" data-track-index="5" data-volume="0.85"></audio><audio id="sfx" src="assets/sfx.wav" data-start="0" data-duration="${END}" data-track-index="6" data-volume="0.5"></audio><audio id="mus" src="assets/music.wav" data-start="0" data-duration="${END}" data-track-index="7" data-volume="1"></audio>
<div id="cam">${worlds}<div id="stage">${broll}</div><div data-layout-allow-occlusion="true" data-layout-allow-overlap="true">${back}</div>
<div id="man"><div id="manin"><video id="cut" class="clip" src="assets/man.webm" data-start="0" data-duration="36.6" data-track-index="1" data-layout-allow-occlusion="true" muted playsinline></video></div></div>
<div id="rawb"><video id="raw" class="clip" src="assets/raw.mp4" data-start="0" data-duration="1.3" data-track-index="2" muted playsinline></video></div><div id="fade"></div>${fulls}<div data-layout-allow-overlap="true">${front}</div></div>
<div id="flash"></div><div id="end"><img id="logo" src="assets/logo.jpg" alt=""><div class="e" id="e1" style="top:985px;font-size:52px;font-weight:300">فن إدارة صالون الحلاقة</div><div class="e" id="e2" style="top:1075px;font-size:96px;font-weight:700">الرابط في البايو</div></div>
</div><script>window.__timelines=window.__timelines||{};const tl=gsap.timeline({paused:true});
const full={x:-175,y:-620,scale:1080/730};
tl.fromTo("#fade",{opacity:0},{opacity:1,duration:.4},.6);
tl.fromTo(["#manin","#rawb"],full,{x:0,y:0,scale:1,duration:.7,ease:"power3.inOut"},.35).to("#rawb",{opacity:0,duration:.3,ease:"power1.inOut"},.5).set("#rawb",{opacity:0},.82);
${J.join('\n')}
tl.to("#end",{opacity:1,duration:.25},36.5).fromTo("#logo",{opacity:0,scale:1.25},{opacity:1,scale:1,duration:.55,ease:"power4.out"},36.65).fromTo("#e1",{opacity:0,y:30},{opacity:1,y:0,duration:.4,ease:"power3.out"},36.8).fromTo("#e2",{opacity:0,scale:.8},{opacity:1,scale:1,duration:.5,ease:"back.out(1.6)"},36.95).to("#e2",{scale:1.05,duration:1.4,ease:"sine.inOut"},37.5);
window.__timelines["main"]=tl;</script></body></html>`);
