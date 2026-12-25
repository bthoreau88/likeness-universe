/* State and movement for the non-canon website threshold; no game-save mutation. */
(function(root){
 const FACE_IDS=['thoreau','beni','dark-beni','obie','visor','adept','teller','mimic','scarface','filter'];
 const PAIR={beni:'dark-beni','dark-beni':'beni',scarface:'filter',filter:'scarface'};
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const start=()=>({x:0,y:-4.03,z:1.55,yaw:0,pitch:0});
 const bounds={xmin:-1.65,xmax:1.65,ymin:-4.4,ymax:4.05};
 const portal={x:0,y:3.65,radius:1.4};
 function move(p,forward,strafe,dt,b=bounds){
  const m=Math.hypot(forward,strafe);if(m>1){forward/=m;strafe/=m}
  const speed=1.65*clamp(dt,0,.5);
  return {...p,x:clamp(p.x+(Math.sin(p.yaw)*forward+Math.cos(p.yaw)*strafe)*speed,b.xmin,b.xmax),y:clamp(p.y+(Math.cos(p.yaw)*forward-Math.sin(p.yaw)*strafe)*speed,b.ymin,b.ymax)};
 }
 const near=(p,target=portal)=>Math.hypot(p.x-target.x,p.y-target.y)<=target.radius;
 const look=(p,dx,dy)=>({...p,yaw:p.yaw+dx*.0045,pitch:clamp(p.pitch+dy*.0035,-.48,.48)});
 const cycle=(id,delta)=>FACE_IDS[(FACE_IDS.indexOf(id)+delta+FACE_IDS.length)%FACE_IDS.length];
 const alt=id=>PAIR[id]||id;
 root.LknThreshold={FACE_IDS,PAIR,start,bounds,portal,move,near,look,cycle,alt};
})(typeof window!=='undefined'?window:globalThis);
