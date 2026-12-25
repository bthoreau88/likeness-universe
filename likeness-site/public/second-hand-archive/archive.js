"use strict";
const media = (name, ext="jpeg") => "assets/"+name+"."+ext;
// Campaign/authority metadata only; this isolated preview makes no story-canon changes.
const people = [
 {id:"thoreau",name:"Thoreau",poster:"poster-thoreau",study:"authority-thoreau",portrait:"portrait-thoreau",note:"Compare the illustrated campaign look with the supplied face and wardrobe authority. The photographic portrait is presented separately."},
 {id:"beni",name:"Beni",poster:"poster-beni",study:"authority-beni",clip:"door-beni",note:"Campaign art, face and wardrobe study, and a photographic door reveal."},
 {id:"dark-beni",name:"Dark Beni",poster:"poster-dark-beni",clip:"door-dark-beni-variant",variant:true,note:"The supplied artwork and door reveal are campaign variants. They are not a substitute for the locked masked Dark Beni identity."},
 {id:"visor",name:"The Visor",poster:"poster-visor",study:"authority-visor",note:"Illustrated campaign art with the supplied Mourning Visor mask and wardrobe study. The locked sword design remains a separate authority."},
 {id:"mimic",name:"The Mimic",poster:"poster-mimic",study:"authority-mimic",clip:"door-mimic",note:"Campaign portrait, supplied facial and wardrobe study, and a door-reveal motion record."},
 {id:"teller",name:"The Teller",poster:"poster-teller",study:"authority-teller",clip:"door-teller",note:"Campaign artwork, supplied cranial phenomenon study, and motion record."},
 {id:"obie",name:"Obie Redd",poster:"poster-obie",study:"authority-obie",clip:"door-obie",note:"Campaign poster, supplied face and wardrobe study, and the short door reveal."},
 {id:"adept",name:"The Cipher Adept",poster:"poster-adept",study:"authority-adept",clip:"door-adept",note:"The supplied geometric costume and facial authority study accompanies the campaign art and motion record."},
 {id:"piper",name:"The Piper",poster:"authority-piper",study:"authority-piper",note:"The bronze material and silhouette authority sheet is the available visual record. A separate campaign poster has not been supplied."},
 {id:"scarface",name:"Scarface REAU",poster:"poster-scarface",note:"The supplied illustrated campaign variant. A separate photographic authority sheet and door reveal have not been supplied in this intake."},
 {id:"filter",name:"The Filter",poster:"poster-filter",study:"authority-filter",clip:"door-filter",pending:true,note:"Campaign artwork and supplied mask and wardrobe reference. The Filter authority sheet is marked pending founder approval; its appearance here does not promote that status."}
];
const partners={"beni":"dark-beni","dark-beni":"beni","scarface":"filter","filter":"scarface"};
const $=id=>document.getElementById(id);
let index=0, alternate=false, sound=false, previousFocus=null;
const viewer=$("viewer"), body=$("viewerBody"), audio=$("ambience");
const create=(tag, cls, text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const revealName=p=>p.variant?"Dark Beni — unmasked variant":p.name;
function showArtifact(p, kind, origin){
 previousFocus=origin||document.activeElement; body.replaceChildren();
 if(kind==="clip"){
  $("viewerTitle").textContent=revealName(p)+" / Door reveal";
  const video=create("video");video.src=media(p.clip,"mp4");video.controls=true;video.playsInline=true;video.muted=true;video.preload="metadata";video.setAttribute("aria-label",revealName(p)+" motion study");body.append(video);
  $("viewerNote").textContent=(p.variant?"Unmasked campaign variant, not masked canon. ":"")+"Original supplied motion. Audio muted by default.";
  viewer.showModal();video.play().catch(()=>{});
 }else{
  const portrait=kind==="portrait";$("viewerTitle").textContent=p.name+(portrait?" / Photographic portrait":" / Identity study");
  const img=create("img");img.src=media(portrait?p.portrait:p.study);img.alt=$("viewerTitle").textContent;body.append(img);
  $("viewerNote").textContent=p.pending?"Source sheet marked pending founder approval.": "Original supplied reference; presentation does not modify identity or canon.";
  viewer.showModal();
 }
 $("closeDialog").focus();
}
viewer.addEventListener("close",()=>{body.querySelector("video")?.pause();body.replaceChildren();if(previousFocus instanceof HTMLElement)previousFocus.focus()});
$("closeDialog").addEventListener("click",()=>viewer.close());
viewer.addEventListener("click",e=>{if(e.target===viewer)viewer.close()});
function select(i,scroll=false){
 index=(i+people.length)%people.length;const p=people[index];$("record").textContent="CHARACTER / "+String(index+1).padStart(2,"0");$("characterName").textContent=p.name.toUpperCase();$("feature").src=media(p.poster);$("feature").alt=p.name+(p.id==="piper"?" authority sheet":" supplied campaign artwork");
 $("artLabel").textContent=p.id==="piper"?"IDENTITY STUDY":"CAMPAIGN ART";
 $("classification").textContent=p.pending?"PENDING AUTHORITY":p.variant?"CAMPAIGN VARIANT":p.id==="piper"?"SOURCE STUDY":"CAMPAIGN ART";
 $("characterNote").textContent=p.note;
 $("authority").hidden=!p.study;$("motion").hidden=!p.clip;$("counterpart").hidden=!partners[p.id];
 $("counterpart").textContent=partners[p.id]?"View "+people.find(x=>x.id===partners[p.id]).name+" ◈":"View alternate form";
 $("availability").textContent=p.clip?"Door reveal available.": "No matching door reveal in this intake.";
 $("position").textContent=String(index+1).padStart(2,"0")+" / "+people.length;
 $("specimen").replaceChildren();
 for(const [key,label] of [["study","Identity study"],["portrait","Photographic portrait"]]){
  if(!p[key])continue;const b=create("button");b.type="button";const im=create("img");im.src=media(p[key]);im.loading="lazy";im.alt=p.name+" "+label;b.append(im,create("span",null,label+" ↗"));b.addEventListener("click",()=>showArtifact(p,key==="study"?"study":"portrait",b));$("specimen").append(b);
 }
 [...$("roster").children].forEach((b,j)=>b.setAttribute("aria-pressed",String(j===index)));
 if(typeof CustomEvent!=="undefined")document.dispatchEvent?.(new CustomEvent("archive:select",{detail:{id:p.id}}));
 if(scroll){$("dossier").scrollIntoView({block:"start"});$("dossier").focus({preventScroll:true})}
}
for(const [i,p] of people.entries()){
 const b=create("button","card-button");b.type="button";b.setAttribute("aria-pressed","false");const img=create("img");img.src=media(p.poster);img.alt="";img.loading="lazy";b.append(img,create("span",null,p.name));b.addEventListener("click",()=>select(i,true));$("roster").append(b);
 if(p.clip){const c=create("button","clip-button");c.type="button";const visual=create("div","clip-still");const im=create("img");im.src=media(p.clip,"jpg");im.alt="";im.loading="lazy";visual.append(im,create("span","play-mark","▶"));c.append(visual,create("span","clip-title",revealName(p)),create("small",null,"DOOR REVEAL / 2 SEC"));c.addEventListener("click",()=>showArtifact(p,"clip",c));$("screeningGrid").append(c)}
}
$("prev").addEventListener("click",()=>select(index-1));
$("next").addEventListener("click",()=>select(index+1));
$("authority").addEventListener("click",()=>showArtifact(people[index],"study",$("authority")));
$("motion").addEventListener("click",()=>showArtifact(people[index],"clip",$("motion")));
$("counterpart").addEventListener("click",()=>{const target=partners[people[index].id];if(target)select(people.findIndex(p=>p.id===target))});
$("mirror").addEventListener("click",()=>{alternate=!alternate;document.body.classList.toggle("reality-other",alternate);$("mirror").setAttribute("aria-pressed",String(alternate));$("primary").classList.toggle("current",!alternate);$("other").classList.toggle("current",alternate);$("primary").setAttribute("aria-hidden",String(alternate));$("other").setAttribute("aria-hidden",String(!alternate));$("reality").textContent=alternate?"REALITY 02":"REALITY 01";const pair=partners[people[index].id];if(pair)select(people.findIndex(p=>p.id===pair))});
audio.volume=.28;
function soundUI(){ $("sound").setAttribute("aria-pressed",String(sound));$("soundState").textContent=sound?"ON":"OFF";$("sound").setAttribute("aria-label",sound?"Disable room ambience":"Enable room ambience")}
$("sound").addEventListener("click",async()=>{if(sound){audio.pause();sound=false;soundUI();return}try{await audio.play();sound=true}catch{sound=false;$("soundState").textContent="UNAVAILABLE";return}soundUI()});
audio.addEventListener("error",()=>{sound=false;soundUI();$("soundState").textContent="UNAVAILABLE"});
select(0);

