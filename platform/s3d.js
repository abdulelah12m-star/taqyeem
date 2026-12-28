// المجمّع الحي: مجسم المسجد ثلاثي الأبعاد في خلفية الرئيسية. الكاميرا تنتقل بين أجزائه حسب القسم المختار
import*as T from'./vendor/three.module.min.js';
// هدف الكاميرا، اتجاهها، ارتفاعها، وعرض ما يجب أن يظهر وارتفاعه (بالمتر)
const SPOT={hero:{t:[1,5.5,0],az:30,el:21,w:80,h:42},alr:{t:[-13.6,17,5.5],az:-24,el:9,w:23,h:25},mny:{t:[0,17.2,0],az:14,el:13,w:23,h:20},cats:{t:[0,4.8,11],az:-17,el:9,w:27,h:15},map:{t:[1,2,0],az:52,el:56,w:86,h:60}};
export const PIN={hero:[0,21,-.5],alr:[-13.6,19,5.5],mny:[0,17,-.5],cats:[0,8,11],map:[25,1,2]};
const DLY=[0,0,.25,.75,.55,.7,.35,.45,.4,.5,.38,.6,.95,1,1.05,.9];
const rad=Math.PI/180,mix=(a,b,t)=>a+(b-a)*t;
async function load(u,pre){const{h,b:z}=await(pre||fetch(u+'.json').then(r=>r.json())),b=await new Response(new Blob([Uint8Array.from(atob(z),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();let o=0;
 return h.map(m=>{const n=m.v,g=new T.BufferGeometry(),pos=new Int16Array(b,o,n*3),nor=new Int8Array(b,o+n*6,n*3),prt=new Uint8Array(b,o+n*9,n),ao=new Uint8Array(b,o+n*10,n);o+=n*11;o+=-o&3;
  const P=new Float32Array(n*3),N=new Int8Array(n*4),X=new Uint8Array(n*4);for(let i=0;i<n;i++){P[i*3]=pos[i*3]/800;P[i*3+1]=pos[i*3+2]/800;P[i*3+2]=-pos[i*3+1]/800;N[i*4]=nor[i*3];N[i*4+1]=nor[i*3+2];N[i*4+2]=-nor[i*3+1];X[i*4]=prt[i];X[i*4+1]=ao[i]}
  const I=n<65536?new Uint16Array(b,o,m.i):new Uint32Array(b,o,m.i);o+=I.byteLength;o+=-o&3;
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('px',new T.BufferAttribute(X,4));g.setIndex(new T.BufferAttribute(I,1));return{m,g}})}
export async function create(cv,{still=false,phone=false,region,zoom,onframe,night=false,model,skip}){
 const parts=await load('model/site',model);
 const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});let ratio=Math.min(devicePixelRatio||1,phone?1.75:2);
 R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
 const S=new T.Scene(),C=new T.PerspectiveCamera(24,1,2,900),U={uG:{value:new Array(16).fill(still?1:0)},uT:{value:0}};
 // انعكاسات ناعمة: قبة سماء مع لوحي إضاءة
 {const e=new T.Scene(),bx=(c,k,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(new T.BoxGeometry(sx,sy,sz),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);e.add(m)};e.add(new T.Mesh(new T.SphereGeometry(50,24,16),new T.MeshBasicMaterial({color:'#cfe3dc',side:T.BackSide})));bx('#fff4e0',9,-18,22,16,12,1,12);bx('#ffffff',4,24,14,10,1,14,10);bx('#9fb8ae',.6,0,-20,0,60,1,60);const p=new T.PMREMGenerator(R);S.environment=p.fromScene(e,.03).texture}
 const sun=new T.DirectionalLight('#fff0dc',3.1),sky=new T.HemisphereLight('#eaf4ff','#d9c9ae',1.05);sun.position.set(-48,62,44);sun.castShadow=true;sun.shadow.mapSize.setScalar(phone?1536:2048);Object.assign(sun.shadow.camera,{left:-46,right:46,top:44,bottom:-44,near:10,far:170});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=3;S.add(sun,sky);
 const warm=[[0,7,15,130],[0,15,13,190],[-22,5,16,60]].map(([x,y,z,p])=>{const l=new T.PointLight('#ffb765',0,46,1.7);l.position.set(x,y,z);l.userData.p=p;S.add(l);return l});
 // نمو الأجزاء من القاعدة عند أول ظهور
 const grow=(s,ao)=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 px;uniform float uG[16];uniform float uT;varying float vAo;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat g_=uG[int(px.x+.5)];vAo=px.y/255.;if(px.x>1.5){transformed.y*=g_;'+(ao==='leaf'?'transformed.x+=sin(uT*1.1+position.x*.7+position.z)*.13*smoothstep(4.,9.,position.y);':'')+'}');if(ao)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAo;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.42,1.,pow(clamp(vAo*1.12,0.,1.),1.15));')};
 const dep=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});dep.onBeforeCompile=s=>grow(s,0);
 const lit=[],G=new T.Group();
 for(const{m,g}of parts){const c=new T.Color().setRGB(...m.c),M=new T.MeshStandardMaterial({color:c,roughness:m.n==='dg'?.26:m.r,metalness:m.m,envMapIntensity:m.m?1.5:m.n==='dg'?1:.55,side:m.n==='leaf'?T.DoubleSide:T.FrontSide});M.onBeforeCompile=s=>grow(s,m.n==='leaf'?'leaf':1);M.customProgramCacheKey=()=>m.n==='leaf'?'l':'n';
  if(['warm','glass','lb'].includes(m.n)){M.emissive=new T.Color('#ffb458');M.emissiveIntensity=0;M.userData.e=m.n==='lb'?5:m.n==='warm'?1.5:.85;lit.push(M)}
  const o=new T.Mesh(g,M);o.castShadow=!['tile','pave','line'].includes(m.n);o.receiveShadow=true;o.customDepthMaterial=dep;o.frustumCulled=false;G.add(o)}
 S.add(G);
 const tex=(f,w=128)=>{const c=document.createElement('canvas');c.width=c.height=w;f(c.getContext('2d'),w);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t},rg=(c,w,st)=>{const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);st.forEach(([o,k])=>g.addColorStop(o,k));c.fillStyle=g;c.fillRect(0,0,w,w)};
 // ظل المجسم على الأرض
 const sh=new T.Mesh(new T.PlaneGeometry(96,80),new T.MeshBasicMaterial({map:tex((c,w)=>rg(c,w,[[0,'rgba(10,40,32,.55)'],[.55,'rgba(10,40,32,.38)'],[.8,'rgba(10,40,32,.1)'],[1,'rgba(10,40,32,0)']])),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(3,-1.7,2);S.add(sh);
 const gl=tex((c,w)=>rg(c,w,[[0,'rgba(255,214,140,1)'],[.25,'rgba(255,190,100,.45)'],[1,'rgba(255,170,80,0)']])),lamps=[[-4.6,14.6],[4.6,14.6],[-4.6,22],[4.6,22],[17.6,12],[17.6,-12]].map(([x,z])=>{const s=new T.Sprite(new T.SpriteMaterial({map:gl,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));s.position.set(x,5,z);s.scale.setScalar(5);const p=new T.Mesh(new T.PlaneGeometry(13,13),new T.MeshBasicMaterial({map:gl,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));p.rotation.x=-Math.PI/2;p.position.set(x,.22,z);S.add(s,p);return[s,p]});
 // موجات المكبرات عند التنبيهات، وبريق الهلال عند المبالغ
 const waves=[0,1,2].map(()=>{const r=new T.Mesh(new T.RingGeometry(.93,1,64),new T.MeshBasicMaterial({color:'#FF8578',transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));r.position.set(-13.6,17.4,7.6);S.add(r);return r});
 const spark=new T.Sprite(new T.SpriteMaterial({map:gl,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));spark.position.set(0,18.3,-.5);S.add(spark);
 // سرب حمام حول القبة
 const wing=new T.BufferGeometry();wing.setAttribute('position',new T.Float32BufferAttribute([0,0,-.34,0,0,.4,1.15,0,.12],3));wing.computeVertexNormals();const bm=new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide}),birds=still?[]:Array.from({length:9},(_,i)=>{const b=new T.Group(),l=new T.Mesh(wing,bm),r=new T.Mesh(wing,bm);r.scale.x=-1;b.add(l,r);b.userData={p:i*.21+Math.sin(i*7)*.12,r:19+Math.sin(i*3)*3.2,y:22+Math.cos(i*5)*2.4,f:i};S.add(b);return b});
 const quick=!still&&skip?.();if(quick)U.uG.value.fill(1);let tGo=performance.now(),cur='hero',goal={...SPOT.hero},cam=null,mid=null,n=night?1:0,nT=n,t0=performance.now(),last=t0,intro=still||quick?9:0,raf=0,on=false,drag=0,dv=0,px=0,py=0,dive=1,W=0,H=0,acc=0,cnt=0,dirty=true;
 const num=(s,z=s.w<30?zoom?.()||1:1)=>({x:s.t[0],y:s.t[1],z:s.t[2],az:s.az,el:s.el,w:s.w*z,h:s.h*z*(phone?.74:1),rx:0,ry:0,rw:1,rh:1});
 const size=()=>{W=innerWidth;H=cv.clientHeight||innerHeight;R.setPixelRatio(ratio);R.setSize(W,H,false);C.aspect=W/H;dirty=true};
 const reg=()=>{const r=region();return r&&r.width>20&&r.height>20?{rx:(r.left+r.width/2)/W,ry:(r.top+r.height/2)/H,rw:r.width/W,rh:r.height/H}:{rx:.5,ry:.4,rw:.9,rh:.6}};
 const v=new T.Vector3();
 function step(now){raf=0;
  // الجوال: 30 لقطة في الثانية حين لا تتحرك الكاميرا، توفيرًا للبطارية
  if(phone&&!still&&intro>4&&!held&&now-tGo>2600&&now-last<30){raf=requestAnimationFrame(step);return}
  const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;U.uT.value=still?0:t;
  Object.assign(goal,num(SPOT[cur]),reg());if(!mid){mid={...goal};cam={...goal};if(!still&&!quick){cam.az+=70;cam.el+=16;mid.az+=30}}
  const k1=still?1:1-Math.exp(-dt*4.2),k2=still?1:1-Math.exp(-dt*3.6);for(const k in goal){mid[k]=mix(mid[k],goal[k],k1);cam[k]=mix(cam[k],mid[k],k2)}
  drag+=dv*dt;dv*=Math.exp(-dt*3);if(!held)drag*=Math.exp(-dt*(Math.abs(dv)<4?.5:0));
  if(intro<3.2){intro+=dt;for(let i=0;i<16;i++){const x=Math.min(1,Math.max(0,(intro-DLY[i]-.15)/1.15)),c=1.25,y=x-1;U.uG.value[i]=i<2?1:Math.max(.001,1+(c+1)*y*y*y+c*y*y)}R.shadowMap.needsUpdate=true}
  if(Math.abs(nT-n)>.002){n=mix(n,nT,still?1:1-Math.exp(-dt*3.4));dirty=true}
  sun.intensity=mix(3.1,.55,n);sun.color.set('#fff0dc').lerp(new T.Color('#8fb6d8'),n);sky.intensity=mix(.8,.28,n);S.environmentIntensity=mix(.8,.16,n);R.toneMappingExposure=mix(.92,1.12,n);lit.forEach(m=>m.emissiveIntensity=m.userData.e*n);warm.forEach(l=>l.intensity=l.userData.p*n);lamps.forEach(([s,p])=>{s.material.opacity=n*.95;p.material.opacity=n*.42});sh.material.opacity=mix(.8,1,n);
  const sway=still?0:Math.sin(t*.16)*7,az=(cam.az+sway+drag+px*5)*rad,el=Math.max(3,Math.min(80,cam.el+(still?0:Math.sin(t*.21)*1.2)+py*3))*rad,tn=Math.tan(C.fov*rad/2),d=Math.max(cam.w/(2*tn*cam.rw*C.aspect),cam.h/(2*tn*cam.rh));
  C.position.set(cam.x+d*Math.sin(az)*Math.cos(el),cam.y+d*Math.sin(el),cam.z+d*Math.cos(az)*Math.cos(el));C.lookAt(cam.x,cam.y,cam.z);C.setViewOffset(W,H,W*(.5-cam.rx),H*(.5-cam.ry),W,H);C.updateMatrixWorld();
  waves.forEach((r,i)=>{const q=((t*.55+i/3)%1);r.scale.setScalar(.6+q*5);r.material.opacity=cur==='alr'&&!still?(1-q)*.8*Math.min(1,q*6):still?0:Math.max(0,r.material.opacity-dt*2);r.lookAt(C.position)});
  {const a=cur==='mny'?.55+(still?0:Math.sin(t*2.4)*.2):0;spark.material.opacity=mix(spark.material.opacity,a,still?1:1-Math.exp(-dt*3));spark.scale.setScalar(7+(still?0:Math.sin(t*2.4)*1.1))}
  bm.color.setScalar(mix(1,.45,n));for(const b of birds){const u=b.userData,a=-t*.34-u.p*1.6,rr=u.r+Math.sin(t*.5+u.f)*1.4;b.position.set(Math.cos(a)*rr,u.y+Math.sin(t*.8+u.f)*1.1,Math.sin(a)*rr*.8);b.rotation.y=-a+Math.PI;const f=Math.sin(t*9+u.f*1.7)*.62*(Math.sin(t*.6+u.f)>-.35?1:.12)+.16;b.children[0].rotation.z=f;b.children[1].rotation.z=-f;b.visible=intro>1.6}
  R.render(S,C);onframe?.(k=>{v.set(...PIN[k]).project(C);return[(v.x+1)/2*W,(1-v.y)/2*H,v.z<1]},cam);
  // خفض الدقة إن كان الجهاز بطيئًا
  if(!still&&intro>3){acc+=now-lastR;cnt++;if(cnt===50){if(acc/cnt>(phone&&now-tGo>2600?44:27)&&ratio>1){ratio=Math.max(1,ratio-.4);size()}acc=cnt=0}}lastR=now;
  if(on&&!still)raf=requestAnimationFrame(step)}
 let lastR=performance.now(),held=false;
 const kick=()=>{if(!raf&&on){last=lastR=performance.now();acc=cnt=0;raf=requestAnimationFrame(step)}};
 size();R.shadowMap.needsUpdate=true;
 return{go(k){tGo=performance.now();cur=k;dv=0;if(still)drag=0;kick()},night(b){nT=b?1:0;kick()},run(b){on=b;if(b)kick();else{cancelAnimationFrame(raf);raf=0}},resize(){size();kick()},hold(b){held=b},spin(dx,vel){tGo=performance.now();drag+=dx;dv=vel;kick()},look(x,y){px=x;py=y},replay(){if(!still){intro=0;kick()}},info:()=>({tri:R.info.render.triangles,calls:R.info.render.calls,ratio,cur})}}
