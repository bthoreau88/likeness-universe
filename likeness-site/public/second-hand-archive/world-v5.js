"use strict";
(() => {
 const Q=id=>document.getElementById(id),root=Q("playable-threshold"),identity=Q("identity"),P=window.LknWorldProfiles;
 if(!root||!identity||!P)return;
 const stage=Q("thresholdStage"),portrait=Q("thresholdFaceImg"),echo=Q("thresholdEcho"),buttons=[Q("worldActivate"),Q("identityActivate")],pair=Q("worldPair");
 const canvases=[Q("worldField"),Q("identityField")].filter(Boolean).map(canvas=>({canvas,ctx:canvas.getContext("2d"),w:0,h:0,visible:true}));
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
 let id=root.dataset.face||"thoreau",other=root.dataset.reality==="mirror",started=-Infinity,frame=0,current=[0,0],samples=[],signalActive=false,reducedSignal=false,lastPointer=-Infinity;
 function p(){return P.profile(id)}
 function now(){return performance.now()}
 function sample(t=now()){return {profile:p(),amount:reduced.matches?(reducedSignal ? .65 : 0):P.pulseAt(t-started,p().duration,false)}}
 // Renderer reads the same deterministic signal state. No geometry or canon mutation.
 window.LknWorld={sample};
 function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
 function setLabel(node,text){if(node)node.textContent=text;}
 function sync(){
  const next=root.dataset.face||"thoreau",nextOther=root.dataset.reality==="mirror";
  if(next!==id||nextOther!==other){id=next;other=nextOther;started=-Infinity;signalActive=false;reducedSignal=false;current=[0,0];samples=[];lastPointer=-Infinity;}
  const profile=p();
  for(const element of [root,identity]){
   element.dataset.world=profile.kind;element.dataset.signal=signalActive?"active":reducedSignal?"held":"idle";
   element.style.setProperty("--field-accent",profile.color);
  }
  setLabel(Q("worldMode"),profile.mode);setLabel(Q("identityWorldMode"),profile.mode);setLabel(Q("identityWorldHint"),profile.description);
  setLabel(Q("worldHudMode"),profile.mode);
  for(const b of buttons){if(!b)continue;b.hidden=false;b.textContent=profile.action+" ↗";}
  if(pair){pair.hidden=!profile.pair;pair.textContent=profile.pair?"Switch to "+P.profile(profile.pair).name+" ◈":"";}
  if(echo&&portrait){echo.src=portrait.src;echo.style.setProperty("--crop-zoom",portrait.style.getPropertyValue("--crop-zoom")||"203%");echo.style.setProperty("--crop-y",portrait.style.getPropertyValue("--crop-y")||"53%");}
  request();
 }
 function trigger(){
  started=now();signalActive=!reduced.matches;reducedSignal=reduced.matches&&!reducedSignal;
  root.dataset.signal=identity.dataset.signal=signalActive?"active":reducedSignal?"held":"idle";
  setLabel(Q("worldFeedback"),p().mode+" signal "+(reduced.matches&&!reducedSignal?"reset.":"activated."));
  request();
 }
 function choosePair(){
  const partner=p().pair;if(!partner)return;
  const i=window.LknThreshold?.FACE_IDS.indexOf(partner);
  if(i===undefined||i<0)return;
  // Mirror already flips paired identities. Change reality first, then select
  // the requested identity only if necessary. This avoids a double swap.
  const desired=partner==="dark-beni"||partner==="filter";
  const mirror=Q("mirror");
  if(mirror&&((mirror.getAttribute("aria-pressed")==="true")!==desired))mirror.click();
  if(root.dataset.face!==partner)Q("identitySelector")?.children[i]?.click();
  sync();trigger();
 }
 for(const b of buttons)if(b)b.addEventListener("click",trigger);
 if(pair)pair.addEventListener("click",choosePair);
 document.addEventListener("lkn:aperture",()=>{sync();trigger()});
 const observer=new MutationObserver(sync);
 observer.observe(root,{attributes:true,attributeFilter:["data-face","data-reality","data-play"]});
 function pointer(e,element){
  if(reduced.matches||e.pointerType==="touch"||id!=="mimic")return;
  const rect=element.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  current=[Math.max(-1,Math.min(1,2*(e.clientX-rect.left)/rect.width-1)),Math.max(-1,Math.min(1,2*(e.clientY-rect.top)/rect.height-1))];
  const t=now();if(!samples.length)samples.push({t:t-420,x:0,y:0});samples.push({t,x:current[0],y:current[1]});
  samples=samples.filter(v=>v.t>=t-1100).slice(-90);lastPointer=t;request();
 }
 for(const elem of [stage,Q("identityWindow")])if(elem){
  elem.addEventListener("pointermove",e=>pointer(e,elem));
  elem.addEventListener("pointerleave",()=>{if(id!=="mimic")return;current=[0,0];const t=now();samples.push({t,x:0,y:0});lastPointer=t;request()});
 }
 function paint(item,t,amount,pos,lag){
  if(!item.ctx||!item.visible)return;
  const box=item.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.45),w=Math.round(box.width*dpr),h=Math.round(box.height*dpr);
  if(!w||!h)return;
  if(item.w!==w||item.h!==h){item.w=w;item.h=h;item.canvas.width=w;item.canvas.height=h}
  const ctx=item.ctx,isIdentity=item.canvas.id==="identityField",narrow=w/h<.83;
  const cx=w*(isIdentity ? .5 : narrow ? .5 : .56),cy=h*(isIdentity ? .50 : narrow ? .55 : .51);
  const size=Math.min(w*(isIdentity ? .43 : narrow ? .45 : .31),h*(isIdentity ? .45 : .43));
  ctx.clearRect(0,0,w,h);ctx.lineWidth=Math.max(1,dpr*.9);
  const lines=P.field(id,amount,pos[0],pos[1],reduced.matches||!Number.isFinite(started)||!signalActive?0:Math.max(0,t-started)/700*amount,other);
  function drawLines(paths,alpha,dx=0,dy=0){
   for(const line of paths){ctx.beginPath();ctx.strokeStyle=p().color;ctx.globalAlpha=Math.min(.88,line.alpha*alpha);
    for(let i=0;i<line.points.length;i++){const [x,y]=line.points[i];const px=cx+x*size+dx,py=cy+y*size+dy;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}
    if(line.closed)ctx.closePath();ctx.stroke();
   }
  }
  drawLines(lines,isIdentity ? .60 : .52+amount*.44);
  if(id==="mimic"&&!reduced.matches)drawLines(P.field(id,amount,lag[0],lag[1],0,other),.25,lag[0]*size*.11,lag[1]*size*.11);
  ctx.globalAlpha=1;
 }
 function draw(t){
  frame=0;if(document.hidden)return;
  const amount=sample(t).amount,stillActive=t-started<p().duration&&!reduced.matches&&signalActive;
  if(signalActive&&!stillActive){signalActive=false;root.dataset.signal=identity.dataset.signal="idle";}
  const lag=P.echoAt(samples,t,p().lag||420);
  if(echo&&portrait){portrait.style.setProperty("--face-x",current[0]*10+"px");portrait.style.setProperty("--face-y",current[1]*8+"px");echo.style.setProperty("--echo-x",(lag[0]*10+5*amount)+"px");echo.style.setProperty("--echo-y",lag[1]*8+"px");}
  for(const item of canvases)paint(item,t,amount,current,lag);
  if(stillActive||(id==="mimic"&&!reduced.matches&&t-lastPointer<500))frame=requestAnimationFrame(draw);
 }
 if("ResizeObserver" in window){const ro=new ResizeObserver(request);for(const item of canvases)ro.observe(item.canvas)}
 else window.addEventListener("resize",request);
 if("IntersectionObserver" in window){const io=new IntersectionObserver(entries=>{for(const e of entries){const item=canvases.find(v=>v.canvas===e.target);if(item)item.visible=e.isIntersecting}request()});for(const item of canvases)io.observe(item.canvas)}
 document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else request()});
 if(reduced.addEventListener)reduced.addEventListener("change",()=>{samples=[];current=[0,0];started=-Infinity;signalActive=false;reducedSignal=false;sync()});
 sync();
})();
