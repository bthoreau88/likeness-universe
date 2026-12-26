"use strict";
(() => {
 const Q=id=>document.getElementById(id), root=Q('playable-threshold'), stage=Q('thresholdStage'), cvs=Q('thresholdCanvas');
 const logic=window.LknThreshold;if(!root||!logic)return;
 const faces={
 thoreau:['Thoreau',.84,.53,.31,245,52],
 beni:['Beni',.80,.55,.30,248,50],
 'dark-beni':['Dark Beni',.92,.12,.07,230,49],
 obie:['Obie Redd',.86,.22,.12,216,53],
 visor:['The Visor',.22,.65,.69,248,50],
 adept:['The Adept',.88,.64,.24,245,50],
 teller:['The Teller',.57,.25,.91,223,52],
 mimic:['The Mimic',.25,.58,.45,203,53],
 scarface:['Scarface REAU',.84,.45,.22,248,49],
 filter:['The Filter',.81,.12,.11,248,50]};
 const mirror=Q('mirror');let face='thoreau',other=false,playing=false,ready=false,loading=false,failed=false,renderer=null,pose=logic.start(),raf=0,previous=0;
 const keys=new Set();
 const faceImage=Q('thresholdFaceImg'),status=Q('thresholdStatus'),interact=Q('thresholdInteract'),enter=Q('thresholdEnter'),still=Q('thresholdStill');
 function showFace(id){if(!faces[id])return;face=id;const f=faces[id];root.dataset.face=id;root.style.setProperty('--panel-accent',`rgb(${f.slice(1,4).map(c=>Math.round(c*255)).join(',')})`);faceImage.src='assets/faces/'+id+'.webp';faceImage.style.setProperty('--crop-zoom',f[4]+'%');faceImage.style.setProperty('--crop-y',f[5]+'%');Q('thresholdFaceName').textContent=f[0];Q('thresholdFaceIndex').textContent=String(logic.FACE_IDS.indexOf(id)+1).padStart(2,'0')+' / 10';Q('thresholdReveal').hidden=!people.find(p=>p.id===id&&p.clip&&!p.variant);}
 function syncMirror(){other=mirror.getAttribute('aria-pressed')==='true';root.dataset.reality=other?'mirror':'original';Q('thresholdReality').textContent=other?'MIRROR':'ORIGINAL';Q('thresholdMirror').setAttribute('aria-pressed',String(other));still.src='assets/threshold/threshold-'+(other?'mirror':'original')+'.jpg';}
 function choose(id){const k=logic.FACE_IDS.indexOf(id);if(k<0)return;Q('identitySelector').children[k]?.click();showFace(id)}
 Q('thresholdReveal').addEventListener('click',()=>{const p=people.find(p=>p.id===face&&p.clip&&!p.variant);if(p)showArtifact(p,'clip',Q('thresholdReveal'))});
 Q('thresholdPrevFace').addEventListener('click',()=>choose(logic.cycle(face,-1)));
 Q('thresholdNextFace').addEventListener('click',()=>choose(logic.cycle(face,1)));
 Q('thresholdMirror').addEventListener('click',()=>{mirror.click();syncMirror()});mirror.addEventListener('click',syncMirror);
 document.addEventListener('archive:select',e=>showFace(e.detail.id));
 function statusUpdate(){const inRange=logic.near(pose);interact.disabled=!playing||!inRange;Q('thresholdDistance').textContent=playing?Math.hypot(pose.x-logic.portal.x,pose.y-logic.portal.y).toFixed(1)+' m':'';if(playing){const msg=inRange?'Aperture in reach. Activate to switch reality.':'Move toward the luminous threshold.';status.textContent=msg;Q('thresholdGameStatus').textContent=msg}}
 function step(f,s){if(!playing)return;pose=logic.move(pose,f,s,.40);statusUpdate()}
 function action(){if(!playing||!logic.near(pose))return;mirror.click();syncMirror();status.textContent=other?'Mirror channel active. Return or inspect an identity.':'Original channel active. Return or inspect an identity.';Q('thresholdGameStatus').textContent=status.textContent;document.dispatchEvent(new CustomEvent("lkn:aperture",{detail:{face,reality:other?"mirror":"original"}}));}
 function exit(){playing=false;keys.clear();cancelAnimationFrame(raf);root.dataset.play='false';enter.closest('.threshold-copy').inert=false;enter.hidden=false;Q('thresholdExit').hidden=true;Q('thresholdControls').hidden=true;interact.disabled=true;status.textContent='An original interactive installation. Enter to explore.';enter.focus();if(renderer)renderer.clear()}
 function frame(now){if(!playing)return;const dt=previous?Math.min((now-previous)/1000,.075):.016;previous=now;let f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0),s=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);if(f||s){pose=logic.move(pose,f,s,dt);statusUpdate()}const world=window.LknWorld?.sample(now);renderer.draw(pose,world?.profile.light||faces[face].slice(1,4),other,world?.amount||0);raf=requestAnimationFrame(frame)}
 async function start(){
  if(playing||loading||failed)return;
  if(!ready){loading=true;enter.disabled=true;status.textContent='Loading the Blender-built environment…';try{renderer=await createRenderer(cvs);ready=true}catch(error){failed=true;status.textContent='Interactive 3D is unavailable on this device. The cinematic view and identity archive remain available.';enter.textContent='3D unavailable';enter.disabled=true;return}finally{loading=false}}
  playing=true;root.dataset.play='true';enter.closest('.threshold-copy').inert=true;pose=logic.start();previous=0;enter.hidden=true;Q('thresholdExit').hidden=false;Q('thresholdControls').hidden=false;statusUpdate();cvs.focus({preventScroll:true});raf=requestAnimationFrame(frame);
 }
 enter.addEventListener('click',start);Q('thresholdExit').addEventListener('click',exit);interact.addEventListener('click',action);
 for(const b of Q('thresholdControls').querySelectorAll('[data-step]'))b.addEventListener('click',()=>{const [f,s]=b.dataset.step.split(',').map(Number);step(f,s)});
 root.addEventListener('keydown',e=>{if(!playing||e.target!==cvs)return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.add(k)}else if(k==='e'){e.preventDefault();action()}else if(k==='escape'){e.preventDefault();exit()}});
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());cvs.addEventListener('blur',()=>keys.clear());
 let drag=null;cvs.addEventListener('pointerdown',e=>{if(!playing)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};cvs.setPointerCapture(e.pointerId);cvs.focus({preventScroll:true})});cvs.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;pose=logic.look(pose,e.clientX-drag.x,drag.y-e.clientY);drag.x=e.clientX;drag.y=e.clientY});for(const k of ['pointerup','pointercancel','lostpointercapture'])cvs.addEventListener(k,()=>{drag=null});
 function compile(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 async function createRenderer(canvas){
  const gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'low-power'});if(!gl)throw Error('WebGL unavailable');
  const meta=await fetch('assets/threshold/threshold-meta.json').then(r=>{if(!r.ok)throw Error('metadata');return r.json()});
  if(meta.schema!=='lkn-threshold-v003/1'||meta.stride!==10||meta.triangles<1||meta.triangles>100000)throw Error('geometry schema');
  if(typeof DecompressionStream==='undefined')throw Error('decompression');
  const response=await fetch('assets/threshold/threshold-mesh.f32.gz');if(!response.ok||!response.body)throw Error('mesh');
  const packed=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),data=new Float32Array(packed);
  if(data.length!==meta.triangles*3*10)throw Error('mesh length');
  const vs=`precision mediump float;attribute vec3 aPosition;attribute vec3 aNormal;attribute vec3 aColor;attribute float aEmission;
 uniform vec3 uEye,uRight,uUp,uForward;uniform float uAspect;
 varying vec3 vPos,vNorm,vColor;varying float vEmission,vDepth;
 void main(){vec3 rel=aPosition-uEye;float d=dot(rel,uForward);float focal=1.65;gl_Position=vec4(dot(rel,uRight)*focal/uAspect,dot(rel,uUp)*focal,d*1.003-0.10015,d);vPos=aPosition;vNorm=aNormal;vColor=aColor;vEmission=aEmission;vDepth=d;}`;
 const fs=`precision mediump float;varying vec3 vPos,vNorm,vColor;varying float vEmission,vDepth;uniform vec3 uAccent,uEye;uniform float uMirror,uSignal;
 float diffuse(vec3 n,vec3 l){return max(dot(n,normalize(l)),0.);}
 float specular(vec3 n,vec3 l,vec3 v,float power){return pow(max(dot(n,normalize(normalize(l)+v)),0.),power)/(1.+dot(l,l)*.22);}
 void main(){vec3 n=normalize(vNorm),view=normalize(uEye-vPos);vec3 a=vec3(-1.97,-3.,2.05)-vPos,b=vec3(0.,4.36,2.47)-vPos,c=vec3(1.97,1.1,2.05)-vPos,d=vec3(1.97,-3.,2.05)-vPos,e=vec3(-1.97,1.1,2.05)-vPos;
 float ka=diffuse(n,a)*4.9/(1.+dot(a,a)*1.3),kb=diffuse(n,b)*6.6/(1.+dot(b,b)*.8),kc=diffuse(n,c)*3.2/(1.+dot(c,c)*1.3),kd=diffuse(n,d)*4.8/(1.+dot(d,d)*1.3),ke=diffuse(n,e)*3.1/(1.+dot(e,e)*1.3);
 vec3 t=mix(vec3(.16,.76,.60),uAccent,.50);t=mix(t,vec3(1.,.075,.028),uMirror*.90);
 float pool=max(ka+kd,kc+ke);vec3 l=vec3(.042,.049,.039)+(ka+kd+kc+ke)*vec3(1.,.53,.21)+kb*t;
 float floorMask=(1.-step(.04,vPos.z))*step(.75,n.z),glassMask=(1.-step(.045,vColor.r))*step(.022,vColor.g),metalMask=step(.25,vColor.r)*step(vColor.b,.12);
 float gloss=max(max(floorMask*.58,glassMask*.95),metalMask*.4);
 float power=mix(13.,44.,glassMask);vec3 highlight=(specular(n,a,view,power)+specular(n,d,view,power)+specular(n,c,view,power)+specular(n,e,view,power))*vec3(.89,.53,.22)*1.45+specular(n,b,view,power)*t*2.2;
 float grain=fract(sin(dot(floor(vPos*90.),vec3(12.9898,78.233,39.425)))*43758.5453);
 vec3 col=vColor*l*(.91+.15*grain)+highlight*gloss;
 col+=kb*t*vColor*uSignal*.52;
 if(vEmission>.0){vec3 em=mix(vColor,t,uMirror*.85);col+=em*min(vEmission,3.)*(.68+uSignal*.15);}
 col=col/(col+vec3(.62));col=pow(max(col,vec3(0.)),vec3(.455));float fog=1.-exp(-max(vDepth,0.)*.047);col=mix(col,vec3(.014,.025,.019),fog);gl_FragColor=vec4(col,1.);}`;
  const prog=gl.createProgram();gl.attachShader(prog,compile(gl,gl.VERTEX_SHADER,vs));gl.attachShader(prog,compile(gl,gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(const [name,size,offset] of [['aPosition',3,0],['aNormal',3,12],['aColor',3,24],['aEmission',1,36]]){const l=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,40,offset)}
  const U=n=>gl.getUniformLocation(prog,n);const u={eye:U('uEye'),right:U('uRight'),up:U('uUp'),forward:U('uForward'),aspect:U('uAspect'),accent:U('uAccent'),mirror:U('uMirror'),signal:U('uSignal')};gl.enable(gl.DEPTH_TEST);gl.clearColor(.015,.024,.022,1);
  function draw(p,accent,isOther,signal=0){const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const sy=Math.sin(p.yaw),cy=Math.cos(p.yaw),sp=Math.sin(p.pitch),cp=Math.cos(p.pitch);
   gl.uniform3f(u.eye,p.x,p.y,p.z);gl.uniform3f(u.right,cy,-sy,0);gl.uniform3f(u.up,-sy*sp,-cy*sp,cp);gl.uniform3f(u.forward,sy*cp,cy*cp,sp);gl.uniform1f(u.aspect,w/h);gl.uniform3f(u.accent,...accent);gl.uniform1f(u.mirror,isOther?1:0);gl.uniform1f(u.signal,signal);gl.drawArrays(gl.TRIANGLES,0,data.length/10)}
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(playing)exit();failed=true;enter.disabled=true;status.textContent='3D context lost. Cinematic and identity views remain available.'});
  return {draw,clear:()=>gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)};
 }
 showFace('thoreau');syncMirror();
})();
