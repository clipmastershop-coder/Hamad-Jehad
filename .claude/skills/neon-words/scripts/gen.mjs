// node gen.mjs   (reads reel.json, writes index.html and events.json)
import fs from 'fs';
const R=JSON.parse(fs.readFileSync('reel.json')),A=R.accent||'#d6f54a',END=R.duration,J=[],ev=[],f=x=>+x.toFixed(3);let back='',front='',n=0;
const size=(w,m)=>Math.min(m,Math.round((/[A-Za-z]/.test(w)?1180:1560)/Math.max(3.6,[...w].length)));
const line=(p,o,end,where)=>{ // o={small,at,big,bigAt,after,afterAt,size}
 const i=n++,s=o.size||size(o.big,where=='top'?300:230),cy=where=='top'?(p.y||R.topY||390):(p.y2||R.chestY||1560),q=i%2?1:-1;
 const h=`<div class="big" id="g${i}" style="top:${cy-s*.8}px;font-size:${s}px">${o.big}</div>`,
 m=o.small?`<div class="sm" id="s${i}" style="top:${f(cy-s*.62-70)}px">${o.small}</div>`:'',z=o.after?`<div class="sm" id="z${i}" style="top:${f(cy+s*.68)}px">${o.after}</div>`:'';
 where=='top'?(back+=h,front+=''):front+=h;(where=='top')?back+=m+z:front+=m+z;
 const at=o.bigAt,d=Math.min(.32,end-at-.12);
 if(m){J.push(`tl.fromTo("#s${i}",{opacity:0,y:26,filter:"blur(10px)"},{opacity:1,y:0,filter:"blur(0px)",duration:.22,ease:"power3.out"},${o.at??at});`)}
 J.push(`tl.fromTo("#g${i}",{opacity:0,scale:.82,x:${q*60},filter:"blur(18px)"},{opacity:1,scale:1,x:0,filter:"blur(0px)",duration:${f(d)},ease:"expo.out"},${at});`);
 if(end-at>.75)J.push(`tl.to("#g${i}",{scale:1.045,duration:${f(end-at-.46)},ease:"none"},${f(at+.33)});`);
 if(z)J.push(`tl.fromTo("#z${i}",{opacity:0,y:-20,filter:"blur(10px)"},{opacity:1,y:0,filter:"blur(0px)",duration:.22,ease:"power3.out"},${o.afterAt??at});`);
 const all=JSON.stringify([m&&`#s${i}`,`#g${i}`,z&&`#z${i}`].filter(Boolean));
 J.push(`tl.to(${all},{opacity:0,duration:.1,ease:"power1.in"},${f(end-.11)}).set(${all},{opacity:0},${end});`);ev.push(['thud',at,.45])};
const Z=[[1.12,1.02],[1.02,1.12],[1.2,1.1],[1.03,1.14]];
R.phrases.forEach((p,k)=>{if(p.top)line(p,p.top,p.end,'top');if(p.chest)line(p,p.chest,p.end,'chest');
 const e=k+1<R.phrases.length?R.phrases[k+1].start:END,[a,b]=p.zoom||Z[k%4];
 J.push(`tl.fromTo(".cam",{scale:${a}},{scale:${b},duration:${f(e-p.start)},ease:"${a>b?'power3.out':'sine.inOut'}",immediateRender:${k==0}},${p.start});`);if(k){J.push(`tl.fromTo("#cam0,#cam1",{filter:"blur(9px)"},{filter:"blur(0px)",duration:.16,ease:"power2.out",immediateRender:false},${p.start});`);ev.push(['whoosh',f(p.start-.14),.3,.35])}});
fs.writeFileSync('events.json',JSON.stringify(ev));
const ff=x=>['arabic','latin'].map(s=>`@font-face{font-family:Alexandria;src:url(assets/fonts/alexandria-${s}-${x}-normal.woff2);font-weight:${x}${s=='latin'?';unicode-range:U+0000-00FF,U+2000-206F':''}}`).join('');
const v=(id,src,t)=>`<video id="${id}" class="clip" src="${src}" data-start="0" data-duration="${END}" data-track-index="${t}" data-layout-allow-occlusion="true" muted playsinline></video>`,au=(id,t,vol)=>fs.existsSync(`assets/${id}.wav`)||id=='sfx'?`<audio id="${id}" src="assets/${id}.wav" data-start="0" data-duration="${END}" data-track-index="${t}" data-volume="${vol}"></audio>`:'';
fs.writeFileSync('index.html',`<!doctype html><html lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=1080,height=1920"><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>
${ff(600)}${ff(700)}*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;background:#000}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000;font-family:Alexandria,sans-serif}
.cam,.lay{position:absolute;inset:0;transform-origin:540px ${R.zoomY||820}px}.cam video{width:1080px;height:1920px;object-fit:cover;display:block}
#dim{position:absolute;inset:0;background:linear-gradient(rgba(5,8,14,.5),rgba(5,8,14,.22) 55%,rgba(5,8,14,.45))}#shade{position:absolute;inset:0;background:linear-gradient(transparent 52%,rgba(5,8,14,.5) 72%,rgba(5,8,14,.62))}
.big,.sm{position:absolute;left:0;width:1080px;text-align:center;white-space:nowrap;direction:rtl;opacity:0}
.big{font-weight:700;line-height:1.6;color:${A};text-shadow:0 0 14px ${A}66,0 0 46px ${A}55,0 6px 26px rgba(0,0,0,.35)}
.sm{font-weight:600;font-size:60px;line-height:1.4;color:#fff;text-shadow:0 3px 18px rgba(0,0,0,.6)}
</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="${END}" data-width="1080" data-height="1920">
${au('voice',5,.9)}${au('music',6,R.musicVolume??.9)}${au('sfx',7,.28)}
<div class="cam" id="cam0">${v('bg','assets/bg.mp4',1)}</div><div id="dim"></div>
<div class="lay" data-layout-allow-occlusion="true" data-layout-allow-overlap="true">${back}</div>
<div class="cam" id="cam1">${v('cut','assets/cut.webm',2)}</div><div id="shade"></div>
<div class="lay" data-layout-allow-overlap="true">${front}</div>
</div><script>window.__timelines=window.__timelines||{};const tl=gsap.timeline({paused:true});
${J.join('\n')}
window.__timelines["main"]=tl;</script></body></html>`);
