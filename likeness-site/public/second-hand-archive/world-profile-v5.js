/* Original non-canon website presentation profiles. No actor, story or game data is changed. */
(function(root){
 "use strict";
 const profiles={
  thoreau:{name:"Thoreau",mode:"PARALLAX",kind:"split",action:"Align the signal",description:"The frame divides into two slightly displaced planes.",color:"#c49c70",light:[.84,.53,.31],duration:1450},
  beni:{name:"Beni",mode:"ORIGINAL",kind:"orbit",action:"Focus the likeness",description:"The frame settles into a warm, open orbit.",color:"#d2a37c",light:[.83,.56,.33],duration:1450,pair:"dark-beni"},
  "dark-beni":{name:"Dark Beni",mode:"INVERSE",kind:"inverse",action:"Disturb the reflection",description:"The orbit contracts into an inverted, fractured field.",color:"#d45f50",light:[.92,.15,.095],duration:1450,pair:"beni"},
  obie:{name:"Obie Redd",mode:"DISPLACEMENT",kind:"offset",action:"Shift the frame",description:"Layered frames move out of registration.",color:"#d47859",light:[.9,.28,.15],duration:1350},
  visor:{name:"The Visor",mode:"SHUTTER",kind:"blade",action:"Split the aperture",description:"Angular shutters divide and rejoin the interface.",color:"#7abac4",light:[.17,.72,.8],duration:1250},
  adept:{name:"The Adept",mode:"LATTICE",kind:"lattice",action:"Reconfigure the lattice",description:"The optical grid rotates into a new alignment.",color:"#cbaa60",light:[.92,.68,.24],duration:1680},
  teller:{name:"The Teller",mode:"RESONANCE",kind:"resonance",action:"Resonate",description:"An expanding organic field responds to the signal.",color:"#b18ce3",light:[.61,.31,.91],duration:1850},
  mimic:{name:"The Mimic",mode:"ECHO / 420 MS",kind:"echo",action:"Release the echo",description:"Move across the face. Its duplicate follows after 420 milliseconds.",color:"#93bfa9",light:[.28,.66,.48],duration:1680,lag:420},
  scarface:{name:"Scarface REAU",mode:"MISALIGNMENT",kind:"fracture",action:"Reassemble the frame",description:"A broken registration line slowly reconnects.",color:"#bda081",light:[.87,.49,.24],duration:1450,pair:"filter"},
  filter:{name:"The Filter",mode:"ISOLATION",kind:"lens",action:"Isolate the field",description:"Twin optical apertures close in around the signal.",color:"#cf7d67",light:[.75,.14,.11],duration:1400,pair:"scarface"}
 };
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const profile=id=>profiles[id]||profiles.thoreau;
 // A short, bounded one-shot pulse fades to baseline; reduced motion is instantaneous.
 function pulseAt(elapsed,duration,reduced=false){
  if(reduced||!Number.isFinite(elapsed)||elapsed<0||elapsed>=duration)return 0;
  const t=clamp(elapsed/duration,0,1);
  return Math.sin(Math.PI*t)**1.25;
 }
 // Delayed cursor is a real sampled history, not an unrelated scripted animation.
 function echoAt(history,now,delay=420){
  if(!history.length)return [0,0];
  const target=now-delay;let a=history[0],b=history[0];
  for(const v of history){if(v.t>target){b=v;break}a=v;b=v;}
  // Long pauses are held, not interpolated into movement that never happened.
  const s=b.t===a.t||b.t-a.t>100?0:clamp((target-a.t)/(b.t-a.t),0,1);
  return [a.x+(b.x-a.x)*s,a.y+(b.y-a.y)*s];
 }
 // Abstract original interface linework in normalized local coordinates; shared by
 // live canvas and the visual QA renderer. All lines remain outside the portrait.
 function field(id,pulse=0,x=0,y=0,phase=0,other=false){
  const p=profile(id),out=[],a=clamp(pulse,0,1),shiftX=clamp(x,-1,1)*.065,shiftY=clamp(y,-1,1)*.065;
  const add=(points,alpha=.65,closed=false)=>out.push({points:points.map(q=>[q[0]+shiftX,q[1]+shiftY]),alpha,closed});
  const rect=(w,h,offsetX=0,offsetY=0)=>[[offsetX-w,offsetY-h],[offsetX+w,offsetY-h],[offsetX+w,offsetY+h],[offsetX-w,offsetY+h]];
  const circle=(r,spin=0,warp=0,n=72,sy=1)=>Array.from({length:n},(_,i)=>{const t=i*Math.PI*2/n+spin,R=r*(1+warp*Math.sin(5*t+phase));return [R*Math.cos(t),R*Math.sin(t)*sy]});
  switch(p.kind){
   case "echo":
    for(let i=0;i<3;i++){const s=.10*i+.11*a*i;add(rect(.45+s,.62+s*.72,(i-1)*(.08+.1*a),(i-1)*.022),.64-i*.17,true);}
    add([[-.7,-.31],[-.34,-.31],[-.34,.26],[.53,.26]],.46);
    break;
   case "resonance":
    for(let i=0;i<6;i++)add(circle(.29+i*.095+a*(.025+i*.019),i*.17,.075+.08*a,84,.87),.70-i*.075,true);
    break;
   case "blade":
    for(let i=0;i<4;i++){const dx=.105*i;add([[-.71+dx,-.8],[-.13+dx+.23*a,-.2],[.34+dx+.14*a,-.2],[.73+dx,.76]],.75-i*.11);}
    add([[-.73,-.15],[-.5,-.15],[-.2,.24],[.44,.24],[.74,.66]],.40);
    break;
   case "lattice":
    for(let i=0;i<5;i++){const r=.34+i*.11,rot=Math.PI/4+(i%2)*Math.PI/8+a*Math.PI/4*(i%2?1:-1);add(circle(r,rot,0,4),.75-i*.105,true);}
    for(let i=0;i<8;i++){const t=i*Math.PI/4+a*.36;add([[.36*Math.cos(t),.36*Math.sin(t)],[.87*Math.cos(t),.87*Math.sin(t)]],.35);}
    break;
   case "orbit":
    add(circle(.61+.07*a,0,0,80,1.08),.74,true);add(circle(.77+.05*a,0,0,80,1.05),.3,true);
    add([[-.9,0],[-.64,0]],.72);add([[.64,0],[.9,0]],.72);
    break;
   case "inverse":
    for(let i=0;i<3;i++){const r=.47+i*.12-.09*a;add(circle(r,Math.PI/4+i*.08,.055+i*.015,8,1.15),.8-i*.2,true);}
    add([[-.83,-.58],[-.48,-.2],[-.48,.04],[-.85,.7]],.6);add([[.85,-.58],[.48,-.2],[.48,.04],[.85,.7]],.6);
    break;
   case "offset":
    for(let i=0;i<4;i++)add(rect(.46+i*.065,.57+i*.04,(i-1.5)*(.07+.05*a),.055*i),.64-i*.13,true);
    break;
   case "fracture":
    add([[-.72,-.62],[-.42,-.62],[-.23,-.30],[-.33,.02],[-.10,.18]],.66);
    add([[.1*(1-a),.26],[.22,.34],[.12,.61],[.45,.7],[.74,.7]],.72);add(rect(.77,.79),.22,true);
    break;
   case "lens":
    for(const side of [-1,1]){const pts=circle(.41-.1*a,0,0,36,.85).map(q=>[q[0]+side*.37,q[1]-.04]);add(pts,.70,true);}
    add([[-.65,.46],[-.31,.58],[.31,.58],[.65,.46]],.48);break;
   default:
    add([[-.74,-.68],[-.13,-.68],[-.13,.64],[-.74,.64]],.63);add([[.13,-.64],[.74,-.64],[.74,.68],[.13,.68]],.63);
    add([[-.05-.07*a,-.82],[-.05-.07*a,.82]],.44);add([[.05+.07*a,-.82],[.05+.07*a,.82]],.44);
  }
  if(other)for(const l of out)l.points=l.points.map(([px,py])=>[-px,py]);
  return out;
 }
 root.LknWorldProfiles={profiles,profile,pulseAt,echoAt,field};
})(typeof window!=="undefined"?window:globalThis);
