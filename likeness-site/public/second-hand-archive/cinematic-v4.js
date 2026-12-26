"use strict";
(() => {
 const root=document.getElementById("playable-threshold");
 const video=document.getElementById("thresholdFilm"),toggle=document.getElementById("thresholdFilmToggle");
 if(!root||!video||!toggle)return;
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
 let active=false,request=0,hasPlayed=false;
 const available=()=>root.dataset.play==="false"&&root.dataset.reality==="original";
 const label=()=>{toggle.setAttribute("aria-pressed",String(active));toggle.textContent=active?"Stop entrance film ×":hasPlayed?"Replay entrance film ▶":"Play entrance film ▶";toggle.hidden=!available()};
 function stop(){request++;active=false;video.pause();root.dataset.film="still";label()}
 async function play(){
  if(!available())return;
  const thisRequest=++request;
  try{
   if(!video.getAttribute("src"))video.src="assets/plates/approach.mp4";
   video.muted=true;video.currentTime=0;active=true;label();
   await video.play();
   if(thisRequest!==request)return;
   if(!available()){stop();return}
   hasPlayed=true;root.dataset.film="playing";label();
  }catch{if(thisRequest===request)stop()}
 }
 toggle.addEventListener("click",()=>active?stop():play());
 video.addEventListener("ended",stop);
 video.addEventListener("error",stop);
 const observer=new MutationObserver(()=>{if(!available()&&active)stop();label()});
 observer.observe(root,{attributes:true,attributeFilter:["data-play","data-reality"]});
 document.addEventListener("visibilitychange",()=>{if(document.hidden&&active)stop()});
 if(reduced.addEventListener)reduced.addEventListener("change",e=>{if(e.matches&&active)stop()});
 const films=[...document.querySelectorAll(".plate-grid video")];
 for(const film of films)film.addEventListener("play",()=>{if(active)stop();for(const other of films)if(other!==film)other.pause()});
 if("IntersectionObserver" in window){
  const visible=new IntersectionObserver(items=>{if(!items.some(e=>e.isIntersecting)&&active)stop()});
  visible.observe(root);
 }
 label();
 // One gentle entrance pass only; explicit replay remains available. No looping.
 if(!reduced.matches&&!navigator.connection?.saveData&&!document.hidden)play();
})();
