"use strict";
(() => {
 const el=id=>document.getElementById(id);
 const data=[
  {id:"thoreau",name:"Thoreau",type:"Face study",accent:"#8b3028",zoom:245,cy:52,note:"The supplied beanie-and-glasses demo reel."},
  {id:"beni",name:"Beni",type:"Face study",accent:"#88573d",zoom:248,cy:50,note:"Finger-wave pixie. Supplied face study.",pair:"dark-beni"},
  {id:"dark-beni",name:"Dark Beni",type:"Masked face study",accent:"#9d302b",zoom:230,cy:49,note:"Supplied masked face card. Unmasked archive art is a separate campaign variant.",pair:"beni"},
  {id:"obie",name:"Obie Redd",type:"Face study",accent:"#9d3426",zoom:216,cy:53,note:"Red bucket hat and the supplied facial study."},
  {id:"visor",name:"The Visor",type:"Mask study",accent:"#376d73",zoom:248,cy:50,note:"Supplied blue mask face card. Sword authority remains separate."},
  {id:"adept",name:"The Adept",type:"Geometric face study",accent:"#897045",zoom:245,cy:50,note:"Supplied geometric pattern and head study."},
  {id:"teller",name:"The Teller",type:"Face study",accent:"#8051a4",zoom:223,cy:52,note:"Supplied cranial phenomenon face card."},
  {id:"mimic",name:"The Mimic",type:"Face study",accent:"#566b60",zoom:203,cy:53,note:"The supplied sideward-gaze face card."},
  {id:"scarface",name:"Scarface REAU",type:"Face study",accent:"#986649",zoom:248,cy:49,note:"Supplied facial-scar demo card.",pair:"filter"},
  {id:"filter",name:"The Filter",type:"Mask study",accent:"#9c3c34",zoom:248,cy:50,note:"Supplied respirator face card. Authority review remains separate.",pair:"scarface"},
 ];
 const root=el("identity"), frame=el("identityFace"), buttons=el("identitySelector"), mirror=el("mirror");
 let active=0, rendered=false, currentImage=null;
 const path=p=>"assets/faces/"+(p.asset||p.id)+".webp";
 const key=p=>p.archiveId||p.id;
 const reduced=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 function image(p){const im=document.createElement("img");im.src=path(p);im.alt="";im.style.setProperty("--zoom",p.zoom+"%");im.style.setProperty("--cy",p.cy+"%");im.decoding="async";return im}
 function reality(){const other=mirror.getAttribute("aria-pressed")==="true";root.dataset.reality=other?"mirror":"original";el("identityReality").textContent=other?"MIRROR":"ORIGINAL";el("identityMirror").setAttribute("aria-pressed",String(other))}
 function render(i,updateArchive=true){
  i=(i+data.length)%data.length;const p=data[i];if(rendered&&i===active){if(updateArchive)select(people.findIndex(q=>q.id===key(p)));return}
  active=i;rendered=true;root.dataset.face=key(p);root.style.setProperty("--i-accent",p.accent);el("identityOrdinal").textContent=String(i+1).padStart(2,"0");el("identityName").textContent=p.name;el("identityType").textContent=p.type;el("identityNote").textContent=p.note;el("identityAsset").textContent=p.name.toUpperCase();el("identityPartner").hidden=!p.pair;
  el("identityPartner").textContent=p.pair?"Switch to "+data.find(q=>q.id===p.pair).name+" ◈":"Switch identity";
  frame.setAttribute("aria-label",p.name+" — supplied low-poly face illustration");
  [...buttons.children].forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)));
  const im=image(p);im.className="incoming";if(currentImage){const outgoing=currentImage;outgoing.className="outgoing";if(reduced())outgoing.remove();else setTimeout(()=>outgoing.remove(),430)}
  frame.append(im);currentImage=im;
  if(updateArchive)select(people.findIndex(q=>q.id===key(p)));
 }
 data.forEach((p,i)=>{const b=document.createElement("button");b.type="button";b.className="identity-tile";b.setAttribute("aria-pressed","false");b.setAttribute("aria-label","Inspect "+p.name);const crop=document.createElement("div");crop.className="identity-tile-face";const im=image(p);im.loading="lazy";crop.append(im);const label=document.createElement("span");label.className="name";label.textContent=p.name;b.append(crop,label);b.addEventListener("click",()=>render(i));buttons.append(b)});
 const signal=el("identityWave");for(let i=0;i<29;i++){const mark=document.createElement("i");mark.style.setProperty("--h",Math.round(5+23*Math.abs(Math.sin(i*1.7)*Math.cos(i*.31)))+"px");mark.style.setProperty("--d",(-i*.09)+"s");signal.append(mark)}
 el("identityPrev").addEventListener("click",()=>render(active-1));el("identityNext").addEventListener("click",()=>render(active+1));
 el("identityPartner").addEventListener("click",()=>{const i=data.findIndex(p=>p.id===data[active].pair);if(i>=0)render(i)});
 el("identityOpen").addEventListener("click",e=>{e.preventDefault();select(people.findIndex(p=>p.id===key(data[active])),true)});
 el("identityMirror").addEventListener("click",()=>mirror.click());mirror.addEventListener("click",reality);
 document.addEventListener("archive:select",e=>{const i=data.findIndex(p=>key(p)===e.detail.id);if(i>=0)render(i,false)});
 buttons.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();const n=e.key==="Home"?0:e.key==="End"?data.length-1:active+(e.key==="ArrowLeft"?-1:1);render(n);buttons.children[active].focus()});
 let touchStart=null;
 const stage=el("identityWindow");stage.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")touchStart={x:e.clientX,y:e.clientY}});stage.addEventListener("pointerup",e=>{if(!touchStart)return;const dx=e.clientX-touchStart.x,dy=e.clientY-touchStart.y;touchStart=null;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.5)render(active+(dx<0?1:-1))});stage.addEventListener("pointercancel",()=>{touchStart=null});stage.addEventListener("pointermove",e=>{if(reduced()||e.pointerType==="touch")return;const r=stage.getBoundingClientRect();root.style.setProperty("--i-ry",((e.clientX-r.left)/r.width-.5)*12+"deg");root.style.setProperty("--i-rx",((.5-(e.clientY-r.top)/r.height)*9)+"deg")});stage.addEventListener("pointerleave",()=>{root.style.setProperty("--i-ry","0deg");root.style.setProperty("--i-rx","0deg")});
 for(const button of document.querySelectorAll(".campaign-card"))button.addEventListener("click",()=>{previousFocus=button;body.replaceChildren();const img=document.createElement("img");img.src=button.dataset.src;img.alt=button.dataset.title+(button.dataset.kind==="brand"?" — official artwork":" — campaign art");body.append(img);el("viewerTitle").textContent=button.dataset.title;el("viewerNote").textContent=button.dataset.kind==="brand"?"Founder-supplied official artwork. Displayed without a redesigned wordmark.":"Supplied production-book campaign artwork. Promotional material, not a canon update.";viewer.showModal();el("closeDialog").focus()});
 render(0,false);reality();
})();
