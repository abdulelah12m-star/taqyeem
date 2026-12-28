// المجمّع الحي: مجسم المسجد ثلاثي الأبعاد في خلفية الرئيسية. الكاميرا تنتقل بين أجزائه حسب القسم المختار
import*as T from'./vendor/three.module.min.js';
// هدف الكاميرا، اتجاهها، ارتفاعها، وعرض ما يجب أن يظهر وارتفاعه (بالمتر)
const SPOT={hero:{t:[1.8,6.8,0],az:30,el:21,w:82,h:48},alr:{t:[-11.3,17,8.8],az:-24,el:9,w:23,h:25},mny:{t:[0,13.6,-.8],az:22,el:15,w:23,h:20},cats:{t:[0,4.6,10],az:-17,el:9,w:27,h:15},map:{t:[1,2,0],az:52,el:56,w:86,h:60}};
export const PIN={hero:[0,18.5,-.8],alr:[-11.3,19,8.8],mny:[0,13,-.8],cats:[0,7,9],map:[25,1,2]};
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
 for(const{m,g}of parts){const c=new T.Color().setRGB(...m.c),M=new T.MeshStandardMaterial({color:c,roughness:m.n==='dg'?.26:m.r,metalness:m.m,envMapIntensity:m.m?1.5:m.n==='dv'?.8:.55,side:m.n==='leaf'?T.DoubleSide:T.FrontSide});M.onBeforeCompile=s=>grow(s,m.n==='leaf'?'leaf':1);M.customProgramCacheKey=()=>m.n==='leaf'?'l':'n';
  if(['warm','glass','lb'].includes(m.n)){M.emissive=new T.Color('#ffb458');M.emissiveIntensity=0;M.userData.e=m.n==='lb'?5:m.n==='warm'?1.5:.85;lit.push(M)}
  const o=new T.Mesh(g,M);o.castShadow=!['tile','pave','line'].includes(m.n);o.receiveShadow=true;o.customDepthMaterial=dep;o.frustumCulled=false;G.add(o)}
 S.add(G);
 const tex=(f,w=128)=>{const c=document.createElement('canvas');c.width=c.height=w;f(c.getContext('2d'),w);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t},rg=(c,w,st)=>{const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);st.forEach(([o,k])=>g.addColorStop(o,k));c.fillStyle=g;c.fillRect(0,0,w,w)};
 // ظل المجسم على الأرض
 const sh=new T.Mesh(new T.PlaneGeometry(96,80),new T.MeshBasicMaterial({map:tex((c,w)=>rg(c,w,[[0,'rgba(10,40,32,.55)'],[.55,'rgba(10,40,32,.38)'],[.8,'rgba(10,40,32,.1)'],[1,'rgba(10,40,32,0)']])),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(3,-1.7,2);S.add(sh);
 const gl=tex((c,w)=>rg(c,w,[[0,'rgba(255,214,140,1)'],[.25,'rgba(255,190,100,.45)'],[1,'rgba(255,170,80,0)']])),lamps=[[-4.6,14.6],[4.6,14.6],[-4.6,22],[4.6,22],[17.6,12],[17.6,-12]].map(([x,z])=>{const s=new T.Sprite(new T.SpriteMaterial({map:gl,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));s.position.set(x,5,z);s.scale.setScalar(5);const p=new T.Mesh(new T.PlaneGeometry(13,13),new T.MeshBasicMaterial({map:gl,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));p.rotation.x=-Math.PI/2;p.position.set(x,.22,z);S.add(s,p);return[s,p]});
 // موجات المكبرات عند التنبيهات، وبريق الهلال عند المبالغ
 const waves=[0,1,2].map(()=>{const r=new T.Mesh(new T.RingGeometry(.93,1,64),new T.MeshBasicMaterial({color:'#FF8578',transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));r.position.set(-11.3,18,10.6);S.add(r);return r});
 const spark=new T.Sprite(new T.SpriteMaterial({map:gl,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));spark.position.set(0,17,-.8);S.add(spark);
 // سرب حمام حول القبة
 const wing=new T.BufferGeometry();wing.setAttribute('position',new T.Float32BufferAttribute([0,0,-.34,0,0,.4,1.15,0,.12],3));wing.computeVertexNormals();const bm=new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide}),birds=still?[]:Array.from({length:9},(_,i)=>{const b=new T.Group(),l=new T.Mesh(wing,bm),r=new T.Mesh(wing,bm);r.scale.x=-1;b.add(l,r);b.userData={p:i*.21+Math.sin(i*7)*.12,r:21.5+Math.sin(i*3)*3.2,y:22+Math.cos(i*5)*2.4,f:i};S.add(b);return b});
 // ---- أشكال المساجد المصغرة: كل شكل جسم ومئذنة منفصلة، والأجزاء محايد (0) ولون التصنيف (1) ونوافذ تضيء ليلًا (2)
 const kShape=(()=>{const Pi=Math.PI,iv='#fdf8ee',st='#e3d8bf',gd='#c8993a',at=(g,x,y,z)=>g.translate(x,y,z),
  box=(w,h,d,x,y,z)=>at(new T.BoxGeometry(w,h,d),x,y+h/2,z),cyl=(a,b,h,x,y,z,s=16)=>at(new T.CylinderGeometry(a,b,h,s),x,y+h/2,z),
  fr=(w,d,w2,d2,h,x,y,z)=>{const g=new T.BoxGeometry(1,h,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)>0;p.setX(i,p.getX(i)*(t?w2:w));p.setZ(i,p.getZ(i)*(t?d2:d))}g.computeVertexNormals();return at(g,x,y+h/2,z)},
  lat=(P,x,y,z,s=28)=>at(new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),s),x,y,z),
  onion=(r,h,x,y,z,s)=>lat(Array.from({length:15},(_,i)=>{const t=i/14;return[Math.max(.0001,r*(t<.3?1+.09*Math.sin(t/.3*Pi):Math.cos((t-.3)/.7*Pi/2)**.82)),h*(t<.3?t*.9:.27+(t-.3)/.7*.73)]}),x,y,z,s),
  half=(r,h,x,y,z,s=28)=>{const g=new T.SphereGeometry(r,s,12,0,Pi*2,0,Pi/2);g.scale(1,h/r,1);return at(g,x,y,z)},
  arch=(w,h,x,y,z,ry=0,d=.03)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,h*.55);s.quadraticCurveTo(-w/2,h*.86,0,h);s.quadraticCurveTo(w/2,h*.86,w/2,h*.55);s.lineTo(w/2,0);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:5});g.rotateY(ry);return at(g,x,y,z)},
  tri=(w,h,x,y,z,ry=0)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(0,h);s.lineTo(w/2,0);const g=new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false});g.rotateY(ry);return at(g,x,y,z)},
  fin=(x,y,z,k=1)=>[cyl(.012*k,.018*k,.16*k,x,y,z,6),at(new T.SphereGeometry(.03*k,8,6),x,y+.07*k,z),at(new T.TorusGeometry(.055*k,.014*k,6,14,Pi*1.5).rotateZ(Pi*.75),x,y+.21*k,z)],
  edge=(w,d,n,m,f)=>{const L=[];for(let i=0;i<n;i++)for(const s of[-1,1])L.push(f(-w/2+w*i/(n-1),s*d/2));for(let i=1;i<m-1;i++)for(const s of[-1,1])L.push(f(s*w/2,-d/2+d*i/(m-1)));return L},
  // لوح بفتحة عقد، وإطار العقد وحده
  pan=(W,H,w0,h0,dp)=>{const s=new T.Shape();s.moveTo(-W/2,0);s.lineTo(-W/2,H);s.lineTo(W/2,H);s.lineTo(W/2,0);s.lineTo(w0/2,0);s.lineTo(w0/2,h0*.45);s.quadraticCurveTo(w0/2,h0*.7,0,h0);s.quadraticCurveTo(-w0/2,h0*.7,-w0/2,h0*.45);s.lineTo(-w0/2,0);return new T.ExtrudeGeometry(s,{depth:dp,bevelEnabled:false,curveSegments:6})},rim=(w0,h0,b)=>{const s=new T.Shape();s.moveTo(-w0/2-b,.0);s.lineTo(-w0/2-b,h0*.47);s.quadraticCurveTo(-w0/2-b,h0*.74,0,h0+b*1.2);s.quadraticCurveTo(w0/2+b,h0*.74,w0/2+b,h0*.47);s.lineTo(w0/2+b,0);s.lineTo(w0/2,0);s.lineTo(w0/2,h0*.45);s.quadraticCurveTo(w0/2,h0*.7,0,h0);s.quadraticCurveTo(-w0/2,h0*.7,-w0/2,h0*.45);s.lineTo(-w0/2,0);return new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:6})},
  A=(L,c,b=0)=>L.map(g=>[g,c,b]);
 return[
  // 0 الشكل العام، للمساجد التي لم تصل صورها: كلاسيكي، بوابة وقوس وشرفات وقبة بصلية
  ()=>({b:[...A([box(2.1,.07,1.75,0,0,0),box(1.95,.07,1.6,0,.07,0)],st),...A([box(1.6,.62,1.2,0,.14,0),box(.66,.82,.2,0,.14,.62),cyl(.47,.5,.2,0,.82,-.08,24)],iv),...A([box(1.7,.05,1.3,0,.76,0),box(.74,.05,.28,0,.96,.62),cyl(.52,.52,.04,0,1.02,-.08,24)],st),...A(edge(1.62,1.22,11,8,(x,z)=>box(.075,.09,.075,x,.81,z)),iv),
    ...A([onion(.48,.68,0,1.05,-.08)],0,1),...A(fin(0,1.71,-.08,1.15),gd),...A([arch(.4,.62,0,.14,.705),...[-.62,-.43,.43,.62].map(x=>arch(.12,.36,x,.27,.585)),...[-.36,0,.36].flatMap(z=>[arch(.14,.36,.785,.27,z,Pi/2),arch(.14,.36,-.785,.27,z,-Pi/2)])],0,2)],
   m:[...A([box(.3,.86,.3,0,0,0),cyl(.115,.125,.86,0,.9,0,8),cyl(.08,.085,.3,0,1.84,0,8)],iv),...A([box(.35,.05,.35,0,.86,0),cyl(.19,.12,.09,0,1.72,0,12),cyl(.12,.09,.04,0,2.12,0,10)],st),...A([lat([[.115,0],[.12,.05],[.07,.22],[.0001,.42]],0,2.16,0,14)],0,1),...A(fin(0,2.55,0,.9),gd),...A([arch(.09,.24,0,.45,.14),arch(.06,.18,0,1.3,.095)],0,2)],o:[.86,.56]}),
  // مسجد الصفا رقم 3 كما في صور تقرير الجاهزية: ألواح حجرية مائلة بينها شقوق، وفتحات مثلثة مذهبة، ومنارة مائلة بلا قبة. لون التصنيف على القاعدة
  ()=>{const s1='#efdfc3',s2='#e2d1b2',jn='#c4b08d',dk='#3b3a36',ln=.11,
   pl=(P,d,z,sh=0)=>{const s=new T.Shape();P.forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),q=g.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,q.getZ(i)+z-q.getY(i)*sh);g.computeVertexNormals();return g},
   cut=(P,y)=>{const X=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length];if((a[1]-y)*(b[1]-y)<0)X.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))});return X.sort((a,b)=>a-b)},
   // لوح حجري بمداميكه
   slab=(P,d,z,ty=.09)=>{const L=[[pl(P,d,z,ln),s1,0]],t=Math.max(...P.map(p=>p[1]));for(let y=ty;y<t-.03;y+=ty){const X=cut(P,y),Y=cut(P,y+.007);if(X.length===2&&Y.length===2)L.push([pl([[X[0],y],[X[1],y],[Y[1],y+.007],[Y[0],y+.007]],.004,z+d,ln),jn,0])}return L},
   tr=(x,y,r,z)=>[pl([[x-r,y],[x+r,y],[x,y-r*1.25]],.008,z,ln),0,2],F=.62,A1=[[-1.1,0],[-.28,0],[-.2,.86],[-.66,.86]],A2=[[-.1,0],[.49,0],[.47,.86],[-.15,.86]],A3=[[.71,0],[1.12,0],[1.02,.84],[.52,.86]],
   side=(L,s)=>L.map(([g,c,b])=>[g.rotateY(s*Pi/2).translate(s*.36,0,-.17),c,b]),R1=[[-.78,0],[-.1,0],[-.03,.86],[-.72,.86]],R2=[[.12,0],[.7,0],[.62,.86],[.05,.86]],TS=(z,L)=>L.map(([x,y,r])=>tr(x,y,r,z));
   return{gl:'#e0a92e',b:[...A([box(2.7,.06,2.15,0,-.02,-.12)],0,1),...A([box(2.52,.05,1.98,0,.02,-.12)],'#d8cfc0'),...[
    ...A([box(1.98,.9,1.24,.02,0,-.16),box(1.5,.07,.9,.1,.9,-.2)],s2),...A([box(1.86,.02,1.1,.02,.9,-.16)],'#d5c9b4'),
    ...A([pl([[-.29,.02],[-.09,.02],[-.14,.84],[-.21,.84]],.02,.475),pl([[.48,.02],[.72,.02],[.53,.84],[.47,.84]],.02,.475)],dk),...A([box(.15,.26,.02,-.19,.03,.5)],'#7b4a2c'),
    ...slab(A1,.12,F-.03),...slab(A2,.12,F-.03),...slab(A3,.12,F-.03),
    ...TS(F+.094,[[-.52,.74,.028],[-.43,.7,.04],[-.5,.66,.022],[-.4,.62,.026],[-.05,.75,.022],[.02,.75,.026],[.0,.69,.026],[.25,.76,.022],[.32,.76,.022],[.24,.69,.028],[.32,.69,.04],[.33,.6,.024],[.78,.74,.028],[.86,.7,.036],[.93,.7,.022],[.76,.63,.024],[.85,.62,.03]]),
    ...side([...slab(R1,.12,.62),...slab(R2,.12,.62),...TS(.744,[[-.5,.72,.03],[-.38,.72,.026],[-.44,.64,.045],[-.52,.58,.024],[-.38,.57,.03],[.28,.72,.04],[.4,.68,.026],[.34,.6,.04]]),[pl([[-.1,.02],[.12,.02],[.05,.84],[-.03,.84]],.02,.62),dk,0]],1),
    ...side([...slab(R1.map(([x,y])=>[-x,y]).reverse(),.12,.62),...slab(R2.map(([x,y])=>[-x,y]).reverse(),.12,.62),...TS(.744,[[.5,.72,.03],[.38,.72,.026],[.44,.64,.045],[-.3,.7,.04]])],-1),
    // المنارة: حافة قائمة وأخرى مائلة تنزل إلى الجدار
    [pl([[-1.12,.05],[-.57,.05],[-.57,1.95],[-.78,1.95]],.34,.2),s1,0],...Array.from({length:20},(_,i)=>.14+i*.09).map(y=>[pl([[-1.12+(y-.05)*.179,y],[-.57,y],[-.57,y+.007],[-1.12+(y-.043)*.179,y+.007]],.348,.196),jn,0]),
    ...[[-.67,1.86,.03],[-.735,1.79,.026],[-.67,1.79,.034],[-.61,1.79,.024],[-.73,1.71,.024],[-.67,1.71,.036]].map(([x,y,r])=>[pl([[x-r,y],[x+r,y],[x,y-r*1.25]],.012,.538),0,2])].map(([g,c,b])=>[g.translate(0,.06,0),c,b])],m:[],o:[0,0]}},
  // جامع الملك عبدالعزيز بحي العدل كما في صوره: ثلاثة أدوار بيضاء بشرائح بنية، وركن مشطوف، وقبة عاجية، ومنارتان مثمنتان على قاعدتين مربعتين في ركنين متقابلين. لون التصنيف على القاعدة
  ()=>{const w='#fffdf7',c1='#ece6d8',br='#7d4a33',bz='#6d5a3a',dm='#f3e8cf',h=.7,V=[[-.9,.78],[.48,.78],[.88,.42],[.88,-.74],[-.9,-.74]],N=V.length,
   ext=(P,y,hh)=>{const s=new T.Shape();P.forEach(([x,z],i)=>s[i?'lineTo':'moveTo'](x,-z));return new T.ExtrudeGeometry(s,{depth:hh,bevelEnabled:false}).rotateX(-Pi/2).translate(0,y,0)},
   // عنصر ملصق على ضلع: من u0 إلى u1 بطوله، وارتفاعه عن الأرض
   on=(i,u0,u1,y,hh,d,o=0)=>{const a=V[i],b=V[(i+1)%N],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),u=(u0+u1)/2,g=new T.BoxGeometry(l*Math.abs(u1-u0),hh,d);g.rotateY(-Math.atan2(dz,dx));return g.translate(a[0]+dx*u-dz/l*o,y+hh/2,a[1]+dz*u+dx/l*o)},
   sl=(i,u0,u1,y,hh=.052)=>[[on(i,u0,u1,y,hh,.016),br,0],[on(i,u0,u1,y+hh,.012,.026),c1,0]],
   mnr=(x,z)=>{const L=[],oc=(a,b,hh,y,c=w)=>L.push([cyl(a,b,hh,0,y,0,8),c,0]),win=(r,y,hh,ww,nn=2)=>{for(let f=0;f<8;f++){const t=Pi/8+f*Pi/4,R=r*Math.cos(Pi/8);for(let j=0;j<nn;j++){const o=(j-(nn-1)/2)*ww*2.1,g=new T.BoxGeometry(ww,hh,.012);g.translate(o,0,R);g.rotateY(t);L.push([g.translate(0,y+hh/2,0),0,2])}}},ring=(r,y,k=1)=>{oc(r*1.2,r*1.0,.045*k,y);oc(r*1.23,r*1.23,.022,y+.045*k)};
    L.push([box(.34,.76,.34,0,0,0),w,0],[fr(.34,.34,.23,.23,.17,0,.76,0),w,0]);for(const t of[0,Pi/2,Pi,-Pi/2])for(const o of[-.05,.05]){const g=new T.BoxGeometry(.035,.34,.014);g.translate(o,.44,.17);g.rotateY(t);L.push([g,0,2])}
    oc(.135,.135,.12,.9);ring(.135,1);oc(.13,.13,.36,1.05);win(.13,1.13,.2,.024);ring(.13,1.38);oc(.1,.1,.32,1.44);win(.1,1.5,.18,.018);ring(.1,1.73);oc(.074,.074,.26,1.78);win(.074,1.83,.12,.013);ring(.074,1.99,.8);oc(.052,.052,.13,2.04);oc(.062,.062,.02,2.16);
    L.push([lat([[.036,0],[.018,.08],[.024,.12],[.026,.16],[.008,.22],[.014,.24],[.0001,.26]],0,2.18,0,10),bz,0],...fin(0,2.42,0,.72).map(g=>[g,bz,0]));return L.map(([g,c,b])=>[g.translate(x,0,z),c,b])};
   return{gl:'#2f7364',b:[...A([box(2.55,.06,2.3,0,-.06,0)],0,1),...A([box(2.4,.02,2.15,0,0,0)],'#d9d2c2'),...[
    [ext(V,0,h),w,0],[ext(V.map(([x,z])=>[x*.95,z*.94]),h,.008),c1,0],...V.map((_,i)=>[on(i,0,1,h,.045,.035,-.018),w,0]),...V.flatMap((a,i)=>{const b=V[(i+1)%N],n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.09);return Array.from({length:n},(_,j)=>[on(i,(j+.3)/n,(j+.7)/n,h+.045,.026,.03,-.018),w,0])}),
    // الواجهة الأمامية ثم الركن المشطوف ثم الجانبان
    ...[.12,.33,.54].flatMap(y=>[...sl(0,.27,.8,y),...sl(2,.2,.72,y),...sl(3,.2,.8,y)]),...[.12,.33,.54].flatMap(y=>sl(4,.32,.8,y)),...[.33,.54].flatMap(y=>sl(1,.32,.68,y)),
    [on(0,.24,.32,.01,.13,.02),0,2],[on(0,.86,.94,.01,.13,.02),0,2],[on(1,.32,.68,.01,.17,.02),0,2],[on(4,.86,.93,.01,.22,.02),0,2],[on(0,.2,.24,.47,.012,.02),c1,0],
    ...A([cyl(.4,.42,.06,0,h,0,32)],c1),...A([half(.385,.37,0,h+.06,0,40)],dm),...A([lat([[.03,0],[.016,.05],[.026,.09],[.01,.14]],0,h+.42,0,10),...fin(0,h+.55,0,.75)],bz),...A([box(.2,.09,.16,.42,h,.3),box(.16,.07,.2,-.45,h,-.35)],c1),
    ...mnr(-.88,.74),...mnr(.84,-.72)].map(([g,c,b])=>[g.translate(0,.02,0),c,b])],m:[],o:[0,0]}},
  // جامع الأميرة شهيدة بالعزيزية كما في صوره: مبنى حجري فاتح، وواجهة بارزة بمشربيات مدببة ومظلة نصف مثمنة بثلاثة عقود فوق درج، وقبة خضراء واسعة منخفضة وأخرى صغيرة فوق المدخل، ومنارة خلفية، وملحق مثمن في الجانب. لون التصنيف على القاعدة
  ()=>{const w='#f1e4d0',w2='#e2d3ba',jn='#d2c1a6',rf='#ece3d3',gr='#256b4c',g2='#1d573e',bz='#3a3f3a',dk='#4b4a42',ln='#fffaf0',h=.64,
   ext=(P,y,hh)=>{const s=new T.Shape();P.forEach(([x,z],i)=>s[i?'lineTo':'moveTo'](x,-z));return new T.ExtrudeGeometry(s,{depth:hh,bevelEnabled:false}).rotateX(-Pi/2).translate(0,y,0)},
   // كتلة بمداميكها وحافة سطحها
   blk=(P,hh)=>{const L=[[ext(P,0,hh),w,0]],cx=P.reduce((s,p)=>s+p[0],0)/P.length,cz=P.reduce((s,p)=>s+p[1],0)/P.length,sc=(k)=>P.map(([x,z])=>[x+Math.sign(x-cx)*k,z+Math.sign(z-cz)*k]);for(let y=.08;y<hh-.03;y+=.08)L.push([ext(sc(.002),y,.005),jn,0]);L.push([ext(sc(.012),hh-.012,.03),w2,0],[ext(sc(-.03),hh+.016,.006),rf,0]);return L},
   R=(x0,x1,z0,z1)=>[[x0,z1],[x1,z1],[x1,z0],[x0,z0]],
   // مشربية: خلفية داكنة تضيء ليلًا وفوقها حلقات متلاصقة داخل القوس
   mash=(W,H,x,y,z,ry=0)=>{const L=[[arch(W,H,0,0,0,0,.012),0,2]],r=.0235,dx=r*1.86,dy=r*1.62,inn=(X,Y)=>{const t=Y/H,e=t<.55?1:Math.sqrt(Math.max(0,1-(t-.55)/.45));return Math.abs(X)<W/2*e-r*.35&&Y>r*.5&&Y<H-r*1.2};
    for(let j=0,Y=r;Y<H;j++,Y+=dy)for(let i=-5;i<6;i++){const X=(i+(j%2)/2)*dx;if(inn(X,Y))L.push([new T.RingGeometry(r*.56,r*1.06,8).translate(X,Y,.016),ln,0])}
    const o=arch(W+.035,H+.03,0,-.006,-.004,0,.008);L.push([o,w2,0]);return L.map(([g,c,b])=>[g.rotateY(ry).translate(x,y,z),c,b])},
   oct=(a,b,hh,x,y,z)=>cyl(a,b,hh,x,y,z,8).translate(-x,0,-z).rotateY(Pi/8).translate(x,0,z),MX=.16,MZ=-.86,cx=-.13,
   can=[[-.36,.98],[-.2,1.16],[.2,1.16],[.36,.98]].map(([x,z])=>[x+cx,z]);
   return{gl:'#5a5b50',b:[...A([box(2.6,.06,2.45,.06,-.06,.06)],0,1),...A([box(2.46,.02,2.3,.06,0,.06)],'#ddd3c2'),...[
    ...blk(R(-1.03,1.03,-.95,.76),h),...blk(R(-.66,-.4,.7,.98),h+.02),...blk(R(.14,.42,.7,.98),h+.02),...blk(R(-.42,.16,.7,.86),h+.02),
    // المدخل: باب غائر ومظلة نصف مثمنة بثلاثة عقود ودرج
    ...A([box(.4,.3,.02,cx,.05,.855)],dk),[ext(can,.35,.1),w,0],[ext(can.map(([x,z])=>[(x-cx)*1.03+cx,z+(z>1?.008:0)]),.45,.018),w2,0],
    ...A([box(.05,.3,.12,cx-.3,.05,.92),box(.05,.3,.12,cx+.3,.05,.92)],w),
    ...[-.133,0,.133].map(x=>[arch(.115,.085,cx+x,.35,1.158,0,.012),'#a8824f',0]),...[-1,1].map(s=>[arch(.14,.085,cx+s*.28,.35,1.066,s*Pi/4,.01),'#a8824f',0]),
    ...A([box(.32,.1,.008,cx,.5,.862)],w2),...A([box(.05,.075,.01,cx-.032,.512,.866),box(.05,.075,.01,cx+.032,.512,.866)],0,2),
    ...[0,1,2].map(i=>{const q=.05*i;return[ext([[-.3-q,.86],[-.3-q,1.1+q],[-.17-q,1.22+q],[.17+q,1.22+q],[.3+q,1.1+q],[.3+q,.86]].map(([x,z])=>[x+cx,z]),0,.05-i*.016),i%2?w2:w,0]}),
    ...mash(.155,.42,-.53,.06,.984),...mash(.155,.42,.28,.06,.984),...mash(.16,.42,.66,.06,.764),...mash(.14,.36,-.79,.12,.764),
    // الرواقان الصغيران في الزاويتين، والباب الجانبي
    ...[[-.72,1],[.48,1]].flatMap(([x])=>[...A([box(.13,.34,.19,x,0,.86)],w),...A([box(.145,.02,.205,x,.34,.86)],w2),[arch(.085,.27,x,.02,.953,0,.008),dk,0]]),...A([box(.07,.17,.01,-.95,.02,.762)],dk),
    // الجانب الأيمن: مظلة منخفضة. الجانب الأيسر لم يظهر في الصور فبقي سادة
    ...A([box(.09,.09,.62,1.07,.26,.2)],w),...A([box(.105,.015,.64,1.07,.35,.2)],w2),...[-.2,-.1,0,.1,.2].map(z=>[arch(.09,.07,1.112,.26,.2+z,Pi/2,.008),'#a8824f',0]),
    // الملحق المثمن
    [oct(.3,.3,.5,1.0,0,-.5),w,0],[oct(.312,.312,.025,1.0,.49,-.5),w2,0],...[1,2,3].map(i=>{const t=i*Pi/4;return[arch(.12,.34,1.0+Math.sin(t)*.273,.06,-.5+Math.cos(t)*.273,t,.01),dk,0]}),
    // القبة الكبيرة على رقبة قصيرة بنوافذ، ثم الصغيرة
    ...A([cyl(.5,.5,.05,.05,h+.01,-.2,40)],w),...Array.from({length:24},(_,i)=>{const t=i*Pi/12;return[new T.BoxGeometry(.05,.028,.01).rotateY(t).translate(.05+Math.sin(t)*.5,h+.036,-.2+Math.cos(t)*.5),0,2]}),
    ...A([cyl(.535,.535,.022,.05,h+.058,-.2,40)],g2),...A([lat([[.53,0],[.5,.05],[.42,.125],[.3,.2],[.16,.26],[.05,.29],[.0001,.3]],.05,h+.078,-.2,40)],gr),...A([lat([[.424,.122],[.424,.13],[.414,.134]],.05,h+.082,-.2,40)],g2),
    ...A([cyl(.265,.265,.03,cx,h+.02,.6,32)],w2),...A([half(.255,.235,cx,h+.045,.6,32)],gr),...A([...fin(.05,h+.37,-.2,.85),...fin(cx,h+.27,.6,.75)],bz),
    // تجهيزات السطح
    ...A([[-.75,-.55],[-.78,.1],[.8,-.75],[.8,-.1],[.78,.3]].map(([x,z])=>box(.13,.08,.1,x,h+.02,z)),'#cfcabf'),
    // المنارة: بدن مثمن، ثم أركان بارزة عند الشرفة، ثم بدن يضيق إلى تاج مدبب بقبيبة خضراء
    [oct(.135,.15,1.12,MX,0,MZ),w,0],...[.3,.5,.7,.9].map(y=>[oct(.152-y*.012,.152-y*.012,.006,MX,y,MZ),jn,0]),[oct(.15,.138,.05,MX,1.1,MZ),w2,0],[oct(.118,.135,.56,MX,1.15,MZ),w,0],
    ...[0,1,2,3].flatMap(i=>{const t=i*Pi/2,s=Math.sin(t),c=Math.cos(t),t2=t+Pi/4;return[[new T.BoxGeometry(.035,.17,.012).rotateY(t).translate(MX+s*.128,1.27,MZ+c*.128),0,2],[new T.BoxGeometry(.03,.13,.012).rotateY(t).translate(MX+s*.133,1.01,MZ+c*.133),0,2],[fr(.05,.05,.034,.034,.2,0,0,0).rotateY(t2).translate(MX+Math.sin(t2)*.133,1.1,MZ+Math.cos(t2)*.133),w,0],[arch(.09,.12,MX+s*.082,1.71,MZ+c*.082,t,.014),w,0]]}),
    [oct(.122,.122,.02,MX,1.7,MZ),w2,0],...A([onion(.082,.17,MX,1.72,MZ,16)],gr),...A(fin(MX,1.87,MZ,.95),bz)
    ].map(([g,c,b])=>[g.translate(0,.02,0),c,b])],m:[],o:[0,0]}},
  // جامع الأمير متعب بحي الثغر كما في صوره: مبنى طويل منخفض بلون رملي بلا قبة ظاهرة، وأعمدة رخامية بين نوافذ ثلاثية مدببة، وبوابة رخامية بعقد مدبب، ومنارة مثمنة عالية بمخروط أخضر على قاعدة مربعة. لون التصنيف على القاعدة
  ()=>{const w='#ecd294',w2='#dcbf7e',mb='#d3bfb4',mb2='#c2aca1',rf='#e6dcc6',ln='#faf0d6',gr='#256b4c',bz='#3a3f3a',dk='#4a3a33',h=.46,U=.225,X=i=>(i-5)*U,F=.55,MX=X(2),MZ=F-.02,
   oct=(a,b,hh,y)=>new T.CylinderGeometry(a,b,hh,8).rotateY(Pi/8).translate(MX,y+hh/2,MZ),
   // ثلاث نوافذ مدببة داخل إطار بارز
   win3=(x,y)=>[...A([box(.178,.012,.03,x,y+.158,F+.01),box(.17,.01,.022,x,y-.012,F+.006)],ln),...[-.055,0,.055].map(o=>[arch(.038,.135,x+o,y,F+.002,0,.008),0,2]),...A([-.0275,.0275].map(o=>box(.009,.1,.014,x+o,y,F+.004)),w2)],
   ogee=(W,H,z,d)=>{const s=new T.Shape();s.moveTo(-W/2,0);s.lineTo(-W/2,H*.6);s.bezierCurveTo(-W/2,H*.8,-W*.1,H*.76,0,H);s.bezierCurveTo(W*.1,H*.76,W/2,H*.8,W/2,H*.6);s.lineTo(W/2,0);return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:8}).translate(X(5),.02,z)};
   return{gl:'#474a45',b:[...A([box(2.75,.06,1.62,0,-.06,.03)],0,1),...A([box(2.62,.02,1.5,0,0,.03)],'#d9cfbf'),...[
    ...A([box(2.475,h,1.1,0,0,0)],w),...A([box(2.5,.03,1.125,0,h-.03,0)],w2),...A([box(2.44,.006,1.065,0,h,0)],rf),...A([box(2.48,.07,.012,0,0,F)],mb),
    // الأعمدة الرخامية بين الأجزاء
    ...A([0,1,2,3,4,7,8,9,10,11].map(i=>box(.032,h+.025,.035,(i-5.5)*U,0,F+.012)),mb),
    ...[3,4,6,7,8,9,10].flatMap(i=>[...win3(X(i),.1),[box(.165,.045,.008,X(i),.335,F+.001),0,2],...A([box(.178,.01,.022,X(i),.385,F+.004)],ln)]),
    // الجزآن الأيسران: نوافذ علوية فوق مدخلين
    ...[0,1].flatMap(i=>[...win3(X(i),.24),[box(.19,.17,.01,X(i),.005,F+.008),dk,0]]),
    // البوابة
    ...A([box(.3,h+.1,.12,X(5),0,F+.01)],mb),...A([box(.316,.03,.136,X(5),h+.085,F+.01),box(.02,h+.05,.012,X(5)-.128,.02,F+.072),box(.02,h+.05,.012,X(5)+.128,.02,F+.072)],mb2),[ogee(.2,.4,F+.07,.006),mb2,0],[ogee(.182,.385,F+.072,.008),'#5b3d33',0],...A([box(.09,.17,.008,X(5),.02,F+.079)],'#2f2723'),...A([box(.34,.02,.1,X(5),0,F+.11),box(.3,.036,.05,X(5),0,F+.09)],rf),
    // وحدات التكييف على الحافة
    ...A([0,1,3,4,6,7,8,9,10].map(i=>box(.05,.055,.035,X(i)+(i%2?.04:-.03),h,F-.07)),'#d8d6cf'),...A([[-.7,-.2],[.2,-.25],[.8,-.15]].map(([x,z])=>box(.14,.07,.1,x,h,z)),'#cfcabf'),
    // المنارة
    ...A([box(.235,h+.02,.2,MX,0,MZ)],w),[fr(.235,.2,.19,.19,.05,MX,h+.02,MZ),w2,0],[oct(.09,.104,.82,h+.03),w,0],...[0,1,2,3,4,5].map(i=>[oct(.1+i*.0095,.094+i*.0095,.019,1.28+i*.021),i%2?w2:w,0]),[oct(.152,.152,.075,1.406),w,0],[oct(.158,.158,.014,1.478),ln,0],
    ...[0,1,2,3].map(i=>{const t=i*Pi/2;return[arch(.02,.6,MX+Math.sin(t)*.088,.6,MZ+Math.cos(t)*.088,t,.008),0,2]}),...[0,1,2,3,4,5,6,7].map(i=>{const t=i*Pi/4;return[new T.BoxGeometry(.075,.035,.006).rotateY(t).translate(MX+Math.sin(t)*.1415,1.443,MZ+Math.cos(t)*.1415),w2,0]}),
    [oct(.084,.088,.25,1.49),w,0],[oct(.092,.092,.016,1.735),ln,0],...[0,1,2,3].map(i=>{const t=i*Pi/2+Pi/4;return[arch(.028,.14,MX+Math.sin(t)*.075,1.51,MZ+Math.cos(t)*.075,t,.008),0,2]}),
    [oct(.012,.08,.3,1.75),gr,0],...A(fin(MX,2.04,MZ,.8),bz)
    ].map(([g,c,b])=>[g.translate(0,.02,0),c,b])],m:[],o:[0,0]}},
  // جامع الأمير متعب بالحوايا كما في صورتيه: مصلى أبيض بشرفات مفرغة وشريط نوافذ، وأمامه محلات منخفضة ومدخل بدرج، ومنارة حجرية من بدنين ومثمن علوي بشرفتين ومخروط، ثم مبنى ملحق من دورين. لم تظهر قبة في الصور. لون التصنيف على القاعدة
  ()=>{const w='#f8f3e8',w2='#e6dccb',oc='#c98f3f',st1='#dcc9a5',st2='#c9b48c',cr='#efe0c2',rf='#e9e2d4',br='#8a4a28',sh='#f2efe8',sl='#d3cec2',bz='#6b5a44',h=.62,MX=.22,MZ=.5,
   oct=(a,b,hh,y)=>new T.CylinderGeometry(a,b,hh,8).rotateY(Pi/8).translate(MX,y+hh/2,MZ),sq=(a,b,hh,y)=>fr(b,b,a,a,hh,MX,y,MZ),
   dia=(r,R,y,t)=>new T.BoxGeometry(r,r,.008).rotateZ(Pi/4).rotateY(t).translate(MX+Math.sin(t)*R,y,MZ+Math.cos(t)*R),slit=(ww,hh,R,y,t)=>arch(ww,hh,MX+Math.sin(t)*R,y,MZ+Math.cos(t)*R,t,.008),Q=[0,1,2,3].map(i=>i*Pi/2),E8=[0,1,2,3,4,5,6,7].map(i=>i*Pi/4);
   return{gl:'#46504c',b:[...A([box(2.72,.06,1.8,0,-.06,-.03)],0,1),...A([box(2.6,.02,1.68,0,0,-.03)],'#d9d2c4'),...[
    ...A([box(1.55,h,1.05,-.45,0,-.27)],w),...A([box(1.57,.02,1.07,-.45,h-.02,-.27)],w2),...A([box(1.5,.006,1,-.45,h,-.27)],rf),
    // شرفات مفرغة على حافة السطح
    ...A([...Array.from({length:22},(_,i)=>-1.19+i*.0705).flatMap(x=>[.24,-.78].map(z=>[x,z,0])),...Array.from({length:14},(_,i)=>-.73+i*.0705).flatMap(z=>[-1.21,.31].map(x=>[x,z,Pi/2]))].flatMap(([x,z,r])=>[new T.TorusGeometry(.021,.0085,5,10).rotateY(r).translate(x,h+.035,z),box(.045,.014,.018,x,h,z)]),w),
    ...Array.from({length:12},(_,i)=>[box(.1,.05,.008,-1.13+i*.115,.43,.256),0,2]),...A([box(1.42,.012,.02,-.49,.49,.258)],w2),
    // المحلات بأبوابها ومظلتها
    ...A([box(.92,.33,.34,-.76,0,.42)],oc),...A([box(1.32,.035,.44,-.56,.33,.44)],w2),...[-1.06,-.76,-.46].flatMap(x=>[[box(.235,.25,.012,x,.03,.592),sh,0],[box(.25,.03,.03,x,.275,.594),sl,0],...[0,1,2,3,4,5,6].map(i=>[box(.235,.004,.004,x,.06+i*.031,.599),sl,0])]),...A([box(.92,.03,.05,-.76,0,.61)],'#dba85c'),
    // المدخل ودرجه
    ...A([box(.36,.33,.2,-.13,0,.33),box(.04,.33,.04,-.02,0,.6)],w),[box(.1,.2,.01,-.2,.08,.432),br,0],...A([box(.3,.075,.16,-.14,0,.5),box(.3,.05,.22,-.14,0,.52),box(.3,.025,.28,-.14,0,.54)],w2),
    // الملحق: جزء منخفض ببابين ومظلة معدنية، ثم دوران
    ...A([box(.36,.28,.55,.5,0,.3),box(.56,.56,.75,.95,0,.2)],cr),...A([box(.58,.03,.78,.95,.56,.2),box(.57,.022,.77,.95,.28,.2),box(.37,.02,.57,.5,.28,.3)],st1),...A([box(.24,.09,.3,.47,.3,.38)],'#b9b7b0'),...A([box(.26,.012,.34,.47,.39,.38)],'#7d7f7c'),
    ...A([box(.075,.19,.01,.43,.02,.578),box(.055,.19,.01,.72,.02,.578)],br),[box(.11,.1,.01,.83,.4,.578),0,2],[box(.075,.05,.01,1.08,.44,.578),0,2],[box(.1,.1,.01,.88,.12,.578),0,2],[box(.08,.09,.01,1.1,.12,.578),0,2],...A([box(.06,.05,.05,.97,.17,.59)],sh),...A([box(.12,.1,.01,.0,.3,0).rotateY(Pi/2).translate(1.233,.1,.35),box(.12,.1,.01,.0,.3,0).rotateY(Pi/2).translate(1.233,.1,.05)],0,2),
    // المنارة
    [sq(.185,.23,.86,0),st1,0],...[0,1,2,3].map(i=>[sq(.225+i*.028,.2+i*.028,.026,.86+i*.026),i%2?st2:st1,0]),[sq(.325,.325,.045,.964),st1,0],
    ...Q.flatMap(t=>[[slit(.026,.5,.1,.2,t),0,2],[dia(.022,.103,.765,t),0,2]]),
    [oct(.092,.106,.5,1),st1,0],...Q.flatMap(t=>[[slit(.02,.33,.092,1.06,t),0,2]]),...E8.map(t=>[dia(.022,.089,1.44,t),w2,0]),
    ...[0,1,2].map(i=>[oct(.116+i*.017,.1+i*.017,.026,1.49+i*.026),i%2?st2:st1,0]),[oct(.153,.153,.045,1.568),st1,0],
    [oct(.09,.094,.17,1.61),st1,0],...E8.flatMap(t=>[[slit(.024,.075,.083,1.63,t),0,2],[dia(.017,.086,1.737,t),0,2]]),[oct(.128,.09,.05,1.76),st2,0],[oct(.13,.13,.028,1.81),st1,0],[oct(.05,.1,.035,1.838),st2,0],
    [oct(.012,.04,.24,1.87),st2,0],...A(fin(MX,2.1,MZ,.8),bz)
    ].map(([g,c,b])=>[g.translate(0,.02,0),c,b])],m:[],o:[0,0]}},
  // جامع الأمير متعب بالرياض (طريق علي بن أبي طالب) كما في صوره: حجر رياض ذهبي بمداميك وقاعدة رخامية، وكتلة أمامية أعلى وبرج في الركن، ومدخل جانبي برواق مدبب، ونوافذ مزدوجة، ومنارة مربعة بفتحات مثلثة وتاج هرمي. لون التصنيف على القاعدة
  v=>{const fq=v===12,s1=fq?'#d39c70':'#dea266',s2=fq?'#c08a5e':'#cd9253',jn=fq?'#ab774e':'#b67e46',mb='#f1e9da',rf='#e3d6bd',br='#6a4023',dk='#4a3626',bz='#4c4032',F=.7,L0=-1,MX=.92,MZ=-1,
   blk=(x0,x1,z0,z1,h)=>{const W=x1-x0,D=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2,L=[[box(W,h,D,x,0,z),s1,0],[box(W+.012,.075,D+.012,x,0,z),mb,0],[box(W+.014,.02,D+.014,x,h-.012,z),s2,0],[box(W-.05,.004,D-.05,x,h+.008,z),rf,0]];for(let y=.13;y<h-.04;y+=.055)L.push([box(W+.004,.0045,D+.004,x,y,z),jn,0]);for(const y of[h-.11,h-.075])L.push([box(W+.008,.006,D+.008,x,y,z),'#f0c988',0]);return L},
   // نافذة مدببة بإطار رخامي، r اتجاه الجدار: 0 الأمام و-1 الجانب الأيسر و1 الأيمن
   win=(u,y,ww,hh,r=0)=>{const P=(g)=>r?g.rotateY(r*Pi/2).translate(r<0?L0:1.1,0,u):g.translate(u,0,F);return[[P(arch(ww+.026,hh+.03,0,y-.012,0,0,.01)),mb,0],[P(arch(ww,hh,0,y,.004,0,.01)),0,2]]},
   two=(u,y,ww,hh,r)=>[-1,1].flatMap(s=>win(u+s*(ww*.5+.022),y,ww,hh,r)),
   hole=(R,y,t)=>tri(.032,.032,0,0,0).rotateY(t).translate(MX+Math.sin(t)*R,y,MZ+Math.cos(t)*R),Q=[0,1,2,3].map(i=>i*Pi/2);
   return{gl:'#2c5c49',b:[...A([box(2.62,.06,2.2,.03,-.06,-.12)],0,1),...A([box(2.5,.02,2.08,.03,0,-.12)],'#dcd3c3'),...[
    ...blk(L0,1.1,-.92,.12,.6),...blk(fq?-.25:.2,1.1,.06,F-.012,.6),...blk(-.7,fq?-.18:.28,.02,F,.82),...blk(-1.13,-.66,.1,.58,.84),
    // الواجهة الطويلة: صفان من النوافذ المزدوجة وبابان
    ...(fq?[.12,.5,.82]:[-.52,-.12,.5,.86]).flatMap(u=>two(u,.36,.05,.115)),...(fq?[.12,.5,.82]:[-.12,.5,.86]).flatMap(u=>two(u,.12,.05,.1)),
    // مظلتا البابين في الفاروق
    ...(fq?[-.45,1.02].flatMap(x=>[...A([box(.28,.11,.14,x,.27,F+.05),box(.035,.27,.035,x-.115,0,F+.095),box(.035,.27,.035,x+.115,0,F+.095)],s1),[box(.292,.016,.15,x,.375,F+.05),s2,0]]):[]),...A([box(.15,.2,.012,fq?-.45:-.52,.02,F+.002)],mb),...A([box(.125,.185,.014,fq?-.45:-.52,.02,F+.004)],br),...A([box(.17,.025,.05,fq?-.45:-.52,0,F+.02)],'#6f6d66'),...A([box(.075,.16,.012,1.03,.03,F-.006)],br),
    ...A(fq?[]:[box(.22,.012,.006,.19,.43,F+.004),box(.13,.01,.006,.19,.4,F+.004)],'#8a6a3c'),
    // نافذتا البرج
    ...[[.55,.12],[.25,.09]].flatMap(([y,hh])=>[[box(.012,hh+.03,.12,-1.132,y-.015,.34),mb,0],[box(.014,hh,.09,-1.134,y,.34),0,2]]),
    // نوافذ الجانب الأيسر الطويلة، والرواق بعقديه وأبوابه
    ...[-.82,-.62].flatMap(u=>two(u,.12,.045,.24,-1)),...[-.7,-.4,-.1,.2].flatMap(u=>two(u,.12,.045,.24,1)),
    ...A([box(.27,.13,.46,-1.125,.4,-.2)],s1),...A([box(.285,.018,.475,-1.125,.525,-.2)],s2),...A([box(.24,.004,.42,-1.125,.545,-.2)],rf),...A([box(.05,.4,.05,-1.235,0,.005),box(.05,.4,.05,-1.235,0,-.405)],s1),...A([box(.056,.075,.056,-1.235,0,.005),box(.056,.075,.056,-1.235,0,-.405)],mb),
    ...(()=>{const a=g=>g.rotateY(-Pi/2).translate(-1.255,.24,-.2),b=g=>g.translate(-1.125,.24,.025);
     return[[a(pan(.46,.18,.36,.17,.02).translate(0,0,-.02)),s1,0],[a(rim(.35,.165,.018)),mb,0],[b(pan(.27,.18,.2,.15,.02).translate(0,0,-.02)),s1,0],[b(rim(.19,.145,.018)),mb,0]]})(),
    ...[-.32,-.2,-.08].map(z=>[arch(.075,.24,-1.002,.04,z,-Pi/2,.01),dk,0]),...A([box(.34,.02,.56,-1.17,0,-.2),box(.3,.036,.5,-1.15,0,-.2)],'#6f6d66'),
    // المنارة
    [fr(.225,.225,.185,.185,1.6,MX,0,MZ),s1,0],[box(.235,.075,.235,MX,0,MZ),mb,0],...Array.from({length:26},(_,i)=>.13+i*.055).map(y=>[box(.2285-y*.025,.0045,.2285-y*.025,MX,y,MZ),jn,0]),...(fq?[]:[.66,1.12]).map(y=>[box(.2305-y*.025,.022,.2305-y*.025,MX,y,MZ),'#f0c988',0]),
    ...(fq?Q.flatMap(t=>[.2,.43,.66,.89,1.12,1.35].flatMap(y=>[[box(.07,.185,.01,0,0,0).rotateY(t).translate(MX+Math.sin(t)*(.1115-y*.0125),y-.01,MZ+Math.cos(t)*(.1115-y*.0125)),mb,0],[box(.05,.165,.014,0,0,0).rotateY(t).translate(MX+Math.sin(t)*(.1125-y*.0125),y,MZ+Math.cos(t)*(.1125-y*.0125)),0,2]])):[]),
    ...Q.flatMap(t=>(fq?[]:[.3,.37,.44,.51,.58,.74,.81,.88,.95,1.02,1.2,1.27,1.34,1.41,1.48]).map(y=>[hole(.1105-y*.0125-.022,y,t),0,2])),
    [box(.205,.02,.205,MX,1.59,MZ),s2,0],[fr(.18,.18,.235,.235,.15,MX,1.61,MZ),s1,0],...Q.map(t=>[box(.07,.05,.012,0,0,0).rotateY(t).translate(MX+Math.sin(t)*.108,1.68,MZ+Math.cos(t)*.108),0,2]),[box(.285,.022,.285,MX,1.76,MZ),s2,0],[fr(.275,.275,.03,.03,.13,MX,1.782,MZ),'#e2bd84',0],...A(fin(MX,1.9,MZ,.85),bz)
    ].map(([g,c,b])=>[g.translate(0,.02,0),c,b])],m:[],o:[0,0]}},
  // جامع الأمير متعب بالملز الشرقي كما في صورتيه: مبنى حجري فاتح بحافة مائلة للخارج، ورواق من رخام أخضر بمظلة مائلة وأعمدة وعقود فوق درج، ومنارة مربعة بفتحات مثلثة ورأس صندوقي تحمله دعامات، وسقف معدني مرتفع في الوسط. لون التصنيف على القاعدة
  ()=>{const w='#e9ddc4',w2='#d2c3a5',br='#b99a74',mt='#d9dcd6',g1='#2f5e4c',g2='#234a3c',g3='#4d7c69',dk='#2f2b26',bz='#7a6640',F=.4,h=.5,MX=.66,MZ=.56,PX=.06,
   hole=(R,y,t)=>tri(.036,.036,0,0,0).rotateY(t).translate(MX+Math.sin(t)*R,y,MZ+Math.cos(t)*R),Q=[0,1,2,3].map(i=>i*Pi/2),
   win=(u,y,ww,hh,r)=>{const P=g=>r?g.rotateY(Pi/2).translate(.85,0,u):g.translate(u,0,F);return[[P(arch(ww+.02,hh+.022,0,y-.009,0,0,.007)),w2,0],[P(arch(ww,hh,0,y,.002,0,.008)),0,2]]};
   return{gl:'#3d5b63',b:[...A([box(2.5,.06,1.95,-.12,-.06,.02)],0,1),...A([box(2.38,.02,1.83,-.12,0,.02)],'#d9d2c4'),...[
    ...A([box(1.8,.42,1.2,-.05,0,-.2),box(.22,h-.02,1.05,-1.06,0,-.25)],w),[fr(1.8,1.2,1.94,1.34,.1,-.05,.37,-.2),br,0],...A([box(1.94,.045,1.34,-.05,.465,-.2)],w),...A([box(1.88,.005,1.28,-.05,.508,-.2),box(.18,.005,1,-1.06,h-.02,-.25)],'#e4ddcd'),...A([box(1.806,.02,1.206,-.05,.355,-.2)],g2),...Array.from({length:5},(_,i)=>[box(1.804,.004,1.204,-.05,.06+i*.06,-.2),'#dccfb8',0]),
    // السقف المعدني المرتفع بأضلاعه وهلاله
    ...A([box(1,.12,.62,-.1,.5,-.3)],mt),...Array.from({length:17},(_,i)=>[box(.008,.115,.63,-.58+i*.06,.5,-.3),'#c4c8c2',0]),[fr(1.06,.68,.9,.04,.1,-.1,.62,-.3),'#cfd3cd',0],...A([new T.TorusGeometry(.05,.008,5,14).rotateX(Pi/2).translate(-.1,.75,-.3),...fin(-.1,.71,-.3,.8)],'#b8923f'),
    // الواجهة: باب غائر في الطرف ونافذتان
    ...A([box(.13,.3,.012,-1.06,.02,.272)],dk),...win(-.62,.09,.055,.2),...win(-.5,.09,.065,.23),
    // الجدار الأيمن: نافذتان مزدوجتان ونافذة مربعة وباب بمظلة
    ...[.18,.24,-.0,.06].flatMap(u=>win(u,.1,.042,.18,1)),...A([box(.05,.36,.42,.86,0,-.33)],w),[box(.012,.09,.09,.886,.17,-.24),0,2],...A([box(.09,.34,.2,.87,0,-.62)],w2),...A([box(.012,.25,.14,.916,.02,-.62)],'#e9d9a8'),...A([box(.2,.05,.3,.93,.33,-.62)],w),
    // الرواق الأخضر
    ...A([box(.74,.016,.5,PX,0,F+.17),box(.7,.032,.44,PX,0,F+.16),box(.66,.048,.38,PX,0,F+.15)],g3),...A([box(.6,.27,.01,PX,.04,F+.004)],br),...A([box(.12,.24,.012,PX-.1,.04,F+.006),box(.14,.26,.012,PX+.08,.04,F+.006)],dk),
    ...A([[-.17,.14,.09],[0,.24,.19],[.17,.14,.09]].map(([x,W,o])=>pan(W===.24?.2:.17,.15,o===.19?.16:.1,.125,.03).translate(PX+x+(x?Math.sign(x)*.015:0),.18,F+.27)),g1),...A([-1,1].map(s=>pan(.3,.15,.2,.12,.03).rotateY(Pi/2).translate(PX+s*.27-.015,.18,F+.15)),g1),
    ...[-.255,-.1,.1,.255].flatMap(x=>[[cyl(.017,.019,.14,PX+x,.045,F+.285,10),g1,0],[box(.05,.018,.05,PX+x,.175,F+.285),g3,0]]),
    [fr(.58,.34,.76,.46,.11,PX,.325,F+.15),g2,0],[box(.77,.04,.47,PX,.43,F+.15),g3,0],[box(.73,.005,.43,PX,.468,F+.15),'#5f8a79',0],
    // المنارة
    [fr(.225,.225,.21,.21,1.46,MX,0,MZ),w,0],...Array.from({length:17},(_,i)=>[box(.2275-(.08+i*.08)*.0103,.004,.2275-(.08+i*.08)*.0103,MX,.08+i*.08,MZ),'#dccfb8',0]),
    ...Q.flatMap(t=>[.33,.39,.45,.74,.8,.86,.92,1.16,1.22,1.28].map(y=>[hole(.1125-y*.0052-.026,y,t),0,2])),
    [box(.18,.05,.18,MX,1.46,MZ),w2,0],[fr(.18,.18,.3,.3,.09,MX,1.51,MZ),w,0],[box(.33,.17,.33,MX,1.6,MZ),'#b9b793',0],...Q.flatMap(t=>[[box(.03,.32,.03,0,0,0).rotateY(t).translate(MX+Math.sin(t)*.17,1.44,MZ+Math.cos(t)*.17),w,0],[fr(.03,.03,.03,.03,.09,0,0,0).rotateX(.75).translate(0,-.04,-.03).rotateY(t).translate(MX+Math.sin(t)*.17,1.42,MZ+Math.cos(t)*.17),w,0],...[-.08,.08].map(o=>[new T.CylinderGeometry(.024,.024,.012,10).rotateX(Pi/2).translate(o,1.69,.168).rotateY(t).translate(MX,0,MZ),dk,0])]),
    [fr(.33,.33,.05,.05,.1,MX,1.77,MZ),w2,0],...A(fin(MX,1.86,MZ,.95),bz)
    ].map(([g,c,b])=>[g.translate(0,.02,0),c,b])],m:[],o:[0,0]}},
  // جامع الأمير متعب بالبديع كما في صوره: مبنى حجري طويل منخفض بركن أعلى، ومجموعات من ثلاث نوافذ خضراء بإطارات رخامية، ومنارتان مربعتان بحزامين وقبيبة خضراء، وغرفة خدمات عند قاعدة اليمنى. لون التصنيف على القاعدة
  ()=>{const s1='#dca66f',s2='#c9925b',jn='#b5804c',mb='#ece2d2',rf='#e3d6bd',gr='#256b4c',bz='#4c4032',dk='#3a2d22',F=.66,L=-1.2,MX=1.02,MZ=-.9,
   blk=(x0,x1,z0,z1,h)=>{const W=x1-x0,D=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2,o=[[box(W,h,D,x,0,z),s1,0],[box(W+.012,.07,D+.012,x,0,z),mb,0],[box(W+.02,.035,D+.02,x,h-.02,z),s2,0],[box(W-.05,.004,D-.05,x,h+.016,z),rf,0]];for(let y=.12;y<h-.04;y+=.05)o.push([box(W+.004,.0045,D+.004,x,y,z),jn,0]);return o},
   // ثلاث نوافذ: عقد علوي ونافذة سفلية داخل إطار رخامي واحد
   tw=(u,z,side)=>[-.07,0,.07].flatMap(o=>{const P=g=>side?g.rotateY(-Pi/2).translate(z,0,u+o):g.translate(u+o,0,z);return[[P(arch(.062,.255,0,.09,0,0,.008)),mb,0],[P(arch(.042,.075,0,.253,.004,0,.008)),0,2],[P(box(.042,.12,.012,0,.105,.006)),0,2]]}),Q=[0,1,2,3].map(i=>i*Pi/2),
   // منارتان متماثلتان عند طرفي الجهة الخلفية
   mn=MX=>[[box(.225,.62,.225,MX,0,MZ),s1,0],[fr(.225,.225,.275,.275,.03,MX,.6,MZ),s2,0],[box(.275,.016,.275,MX,.63,MZ),mb,0],[box(.205,.72,.205,MX,.64,MZ),s1,0],...Array.from({length:11},(_,i)=>[box(.2285,.0045,.2285,MX,.08+i*.05,MZ),jn,0]),...Array.from({length:13},(_,i)=>[box(.2085,.0045,.2085,MX,.69+i*.05,MZ),jn,0]),
    ...Q.flatMap(t=>[.7,.86,1.02,1.18].map(y=>[box(.022,.1,.01,0,0,0).rotateY(t).translate(MX+Math.sin(t)*.1015,y,MZ+Math.cos(t)*.1015),0,2])),
    [fr(.205,.205,.285,.285,.055,MX,1.35,MZ),s2,0],[box(.29,.02,.29,MX,1.405,MZ),'#ecc795',0],[box(.17,.21,.17,MX,1.42,MZ),s1,0],...Q.map(t=>[box(.028,.07,.01,0,0,0).rotateY(t).translate(MX+Math.sin(t)*.084,1.51,MZ+Math.cos(t)*.084),0,2]),[box(.182,.018,.182,MX,1.625,MZ),s2,0],[half(.07,.08,MX,1.643,MZ,20),gr,0],...A(fin(MX,1.71,MZ,.85),'#b8923f')];
   return{gl:'#1f5a42',b:[...A([box(2.72,.06,2.15,.03,-.06,-.13)],0,1),...A([box(2.6,.02,2.03,.03,0,-.13)],'#dcd3c3'),...[
    ...blk(-.65,1.18,-.78,F,.5),...blk(L,-.62,-.12,F+.05,.55),...blk(-1.12,-.6,-.78,-.1,.47),
    ...[-.2,.32,.84].flatMap(u=>tw(u,F,0)),...tw(.34,L,1),[box(.012,.06,.06,L-.003,.27,.06),0,2],
    // اسم الجامع فوق النوافذ
    ...A([box(.3,.022,.006,-.2,.4,F+.002),box(.09,.01,.006,-.2,.378,F+.002)],dk),
    // المدخل الجانبي بعقده
    [arch(.25,.34,-1.12,.02,-.45,-Pi/2,.012),mb,0],[arch(.2,.3,-1.124,.02,-.45,-Pi/2,.014),dk,0],...A([box(.12,.02,.34,-1.17,0,-.45)],'#b9ab95'),
    ...[-.72,-.3,.2].map(z=>[box(.05,.035,.09,1.12,.52,z),'#d2cfc6',0]),
    // المنارة وغرفة الخدمات
    ...mn(MX),...mn(-1),...A([box(.42,.4,.2,-.93,0,-.86)],s2),[box(.44,.018,.22,-.93,.4,-.86),'#b86f4d',0],...[.12,.25].map(y=>[box(.012,.08,.05,-1.142,y,-.86),0,2]),
    ...A([box(.3,.27,.24,1.17,0,-1.02)],'#cf9468'),...A([box(.31,.02,.25,1.17,.26,-1.02)],'#b86f4d')
    ].map(([g,c,b])=>[g.translate(0,.02,0),c,b])],m:[],o:[0,0]}},
  // مسجد الأمير متعب بالربيعية كما في صورتيه: طراز نجدي طيني بشرفات بيضاء متدرجة وشريط مثلثات، ونوافذ خضراء مشطوفة، وباب خشبي بمظلة، وكتلة بارزة بخطوط بيضاء، ومنارة مائلة بشرفة ومخروط. لون التصنيف على القاعدة
  ()=>{const s1='#bd916b',s2='#a87d59',wh='#fdfaf2',rf='#cfb193',wd='#b5743a',bz='#c39a55',F=.6,L=-1,h=.5,MX=.8,MZ=.42,Q=[0,1,2,3].map(i=>i*Pi/2),
   ext=(P,d)=>{const s=new T.Shape();P.forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false})},
   cr=(x,y,z,r=0,k=1)=>ext([[-.038,0],[.038,0],[.038,.022],[.026,.022],[.026,.042],[.013,.042],[.013,.058],[0,.07],[-.013,.058],[-.013,.042],[-.026,.042],[-.026,.022],[-.038,.022]].map(([a,b])=>[a*k,b*k]),.02).translate(0,0,-.01).rotateY(r).translate(x,y,z),
   dn=(x,y,z,r=0)=>ext([[-.02,0],[.02,0],[0,-.03]],.006).rotateY(r).translate(x,y,z),
   // شرفات ومثلثات على ضلع بين نقطتين
   row=(x0,z0,x1,z1,y,r,k=1,t=1)=>{const l=Math.hypot(x1-x0,z1-z0),o=[],n=Math.max(2,Math.round(l/(.084*k))),m=Math.round(l/.042),f=i=>[x0+(x1-x0)*i,z0+(z1-z0)*i];for(let i=0;i<n;i++){const[a,b]=f((i+.5)/n);o.push([cr(a,y,b,r,k),wh,0])}if(t)for(let i=0;i<m;i++){const[a,b]=f((i+.5)/m);o.push([dn(a+Math.sin(r)*.012,y-.022,b+Math.cos(r)*.012,r),wh,0])}o.push([box(Math.abs(Math.cos(r))>.5?l:.03,.014,Math.abs(Math.cos(r))>.5?.03:l,(x0+x1)/2,y-.012,(z0+z1)/2),wh,0]);return o},
   oct=(a,b,hh,y)=>new T.CylinderGeometry(a,b,hh,8).rotateY(Pi/8).translate(MX,y+hh/2,MZ),
   wn=(u,y)=>{const p=(a,b)=>[[-a,0],[a,0],[a,b*.8],[a*.45,b],[-a*.45,b],[-a,b*.8]];return[[ext(p(.068,.19),.008).translate(u,y-.014,F),wh,0],[ext(p(.048,.158),.01).translate(u,y,F+.003),0,2],[box(.005,.11,.004,u,y,F+.013),wh,0],[box(.096,.005,.004,u,y+.11,F+.013),wh,0]]};
   return{gl:'#1f7357',b:[...A([box(2.4,.06,2.05,0,-.06,-.17)],0,1),...A([box(2.28,.02,1.93,0,0,-.17)],'#d9d0c0'),...[
    [box(1.4,h,1.65,-.3,0,-.225),s1,0],[box(1.34,.005,1.59,-.3,h,-.225),rf,0],[box(.5,.39,1.38,.62,0,-.33),s1,0],[box(.46,.005,1.34,.62,.39,-.33),rf,0],
    ...row(L,F-.012,.4,F-.012,h,0),...row(L+.012,-1.05,L+.012,F,h,-Pi/2),...row(.388,-1.05,.388,F,h,Pi/2),...row(L,-1.038,.4,-1.038,h,Pi),...row(.4,.35,.68,.35,.39,0),...row(.858,-1.02,.858,.3,.39,Pi/2),...row(.4,-1.008,.87,-1.008,.39,Pi),
    ...wn(-.83,.14),...wn(-.5,.14),...wn(-.25,.14),
    // الباب الخشبي ومظلته ودرجه
    ...A([box(.2,.31,.012,.05,.05,F)],wh),...A([box(.165,.285,.016,.05,.05,F)],wd),...A([.1,.16,.22,.28].map(y=>box(.165,.007,.004,.05,y,F+.009)),'#7d4a22'),...A([box(.006,.285,.004,.05,.05,F+.009)],'#7d4a22'),...A([box(.32,.012,.12,0,0,0).rotateX(.22).translate(.05,.385,F+.05)],'#d3a273'),...A([box(.32,.02,.004,.05,.355,F+.108)],'#c18e5e'),
    ...[0,1,2].map(i=>[box(.24+i*.04,.05-i*.016,.05+i*.035,.05,0,F+.03+i*.016),i%2?'#d8d8d4':'#efefec',0]),...A([box(.05,.035,.006,.21,.21,F+.002)],wh),
    // كتلة المحراب البارزة بخطوطها البيضاء
    [box(.16,.42,.46,L-.05,0,-.1),s1,0],[box(.14,.005,.42,L-.04,.42,-.1),rf,0],...row(L-.12,-.33,L-.12,.13,.42,-Pi/2,.9,0),...row(L-.13,.12,L+.01,.12,.42,0,.9,0),
    ...Array.from({length:8},(_,i)=>-.1+(i-3.5)*.048).flatMap(z=>[[box(.008,.28,.009,L-.131,.05,z),wh,0],[tri(.018,.022,0,0,0).rotateY(-Pi/2).translate(L-.128,.338,z),wh,0]]),
    // المنارة
    [fr(.33,.33,.235,.235,.88,MX,0,MZ),s1,0],[fr(.235,.235,.36,.36,.13,MX,.88,MZ),s1,0],[box(.37,.1,.37,MX,1.01,MZ),s1,0],[box(.376,.012,.376,MX,1.005,MZ),s2,0],
    ...Q.flatMap(t=>row(-.185,.175,.185,.175,1.112,0,.88,0).map(([g,c,b])=>[g.rotateY(t).translate(MX,0,MZ),c,b])),
    ...Q.flatMap(t=>{const sl=(y0,y1)=>{const r=y=>.165-.0475*y/.88,H=y1-y0,a=Math.atan((r(y0)-r(y1))/H),mv=g=>g.rotateX(-a).translate(0,y0,r(y0)).rotateY(t).translate(MX,0,MZ);return[[mv(box(.034,H,.008,0,0,0)),wh,0],...Array.from({length:Math.floor(H/.028)},(_,i)=>[mv(new T.BoxGeometry(.01,.01,.004).rotateZ(Pi/4).translate(0,.014+i*.028,.005)),0,2])]};return[...sl(.34,.72),[box(.04,.03,.03,0,0,0).rotateY(t).translate(MX+Math.sin(t)*.128,.725,MZ+Math.cos(t)*.128),s2,0],...sl(.76,.86),[ext([[-.017,0],[.017,0],[0,.075]],.008).rotateX(.35).translate(0,.86,.119).rotateY(t).translate(MX,0,MZ),wh,0]]}),
    [box(.19,.17,.19,MX,1.11,MZ),s1,0],...Q.map(t=>[tri(.07,.13,0,0,0).rotateY(t).translate(MX+Math.sin(t)*.074,1.125,MZ+Math.cos(t)*.074),0,2]),
    [oct(.128,.08,.09,1.27),s1,0],[oct(.13,.13,.022,1.36),s2,0],[oct(.09,.12,.03,1.382),s1,0],[oct(.09,.09,.02,1.412),s2,0],[oct(.058,.082,.17,1.432),s1,0],[oct(.012,.058,.2,1.602),s1,0],...A(fin(MX,1.79,MZ,.95),bz)
    ].map(([g,c,b])=>[g.translate(0,.02,0),c,b])],m:[],o:[0,0]}},
  // مسجد الأمير متعب بهجرة الفرايد كما في صوره: مبنى رملي بسيط بمدخل بارز وباب أسود مزخرف، ونافذتان مزدوجتان مدببتان داخل إطار غائر، وساحة مبلطة، ومنارة مربعة مستقلة بنوافذ طولية. لون التصنيف على القاعدة
  ()=>{const s1='#dcc08e',s2='#c9ab77',s3='#e7d0a4',rf='#e6dac0',wh='#fbf8f0',dk='#26241f',br='#8e4f3c',F=.42,X=.5,h=.44,MX=.98,MZ=-.42,Q=[0,1,2,3].map(i=>i*Pi/2),
   sd=g=>g.rotateY(Pi/2);
   return{gl:'#2f5f55',b:[...A([box(2.5,.06,2,.08,-.06,-.12)],0,1),...A([box(2.38,.02,1.88,.08,0,-.12)],'#cfc8bb'),...[
    ...A([box(1.45,h,1.2,X-.725,0,F-.6)],s1),...A([box(1.4,.005,1.15,X-.725,h,F-.6)],rf),...A([box(1.462,.02,1.212,X-.725,h-.018,F-.6)],s2),
    // المدخل البارز وبابه المزخرف ولوحة الاسم
    ...A([box(.74,.15,.2,-.25,.38,F+.09),box(.06,.39,.06,-.59,0,F+.16),box(.06,.39,.06,.09,0,F+.16)],s3),...A([box(.7,.005,.16,-.25,.53,F+.09)],rf),...A([box(.74,.03,.24,-.25,0,F+.11)],'#e8e3d8'),...A([box(.6,.33,.006,-.25,.03,F+.002)],s2),
    ...A([box(.2,.25,.012,-.36,.03,F+.006)],dk),...A([new T.TorusGeometry(.06,.006,5,24).scale(1.15,1.45,1).translate(-.36,.155,F+.014),new T.TorusGeometry(.035,.004,5,20).scale(1.15,1.45,1).translate(-.36,.155,F+.014)],'#d9c79a'),...A([box(.004,.25,.004,-.36,.03,F+.014)],'#8b8574'),...A([box(.1,.055,.006,-.13,.17,F+.006)],wh),...A([.18,.193].map(y=>box(.07,.005,.004,-.13,y,F+.01)),dk),
    ...A([box(.13,.018,.02,-.25,.46,F+.195)],wh),
    // الجدار الأيمن: إطار غائر ونافذتان مزدوجتان
    ...A([box(.012,.03,.42,X+.004,.33,.1),box(.012,.32,.022,X+.004,.02,.3),box(.012,.03,.42,X+.004,.3,-.42),box(.012,.3,.022,X+.004,.02,-.62)],s2),...[.17,.03,-.36,-.48].flatMap(z=>[[sd(arch(.085,.235,0,.062,0,0,.01)).translate(X,0,z),wh,0],[sd(arch(.062,.205,0,.075,0,0,.014)).translate(X,0,z),0,2],[box(.004,.006,.062,X+.017,.175,z),wh,0]]),
    ...A([box(.09,.06,.06,-.6,h,-.3),box(.09,.06,.06,-.1,h,-.5)],'#cfcabf'),
    // الساحة المبلطة
    ...A([box(.62,.006,1.02,.85,.02,-.02)],'#dcc28a'),...Array.from({length:10},(_,i)=>Array.from({length:17},(_,j)=>[i,j])).flat().filter(([i,j])=>(i+j)%2).map(([i,j])=>[box(.06,.002,.06,.57+i*.062,.026,.46-j*.06),'#a86a58',0]),
    // غرفة الخدمات خلف المنارة
    ...A([box(.62,.33,.3,.84,0,-.82)],s1),...A([box(.63,.02,.31,.84,.315,-.82)],s2),...A([box(.625,.07,.305,.84,.02,-.82)],br),...A([box(.09,.06,.05,.7,.17,-.65)],wh),[box(.06,.05,.01,.98,.2,-.668),0,2],
    // المنارة
    [box(.21,1.42,.21,MX,0,MZ),s1,0],[box(.222,.03,.222,MX,1.4,MZ),s2,0],[box(.216,.05,.216,MX,0,MZ),br,0],...Q.flatMap(t=>[.2,.44,.68,.92,1.16].flatMap(y=>[[box(.062,.16,.008,0,0,0).rotateY(t).translate(MX+Math.sin(t)*.104,y,MZ+Math.cos(t)*.104),wh,0],[box(.042,.14,.012,0,0,0).rotateY(t).translate(MX+Math.sin(t)*.105,y+.01,MZ+Math.cos(t)*.105),0,2],[box(.044,.005,.004,0,0,0).rotateY(t).translate(MX+Math.sin(t)*.113,y+.075,MZ+Math.cos(t)*.113),wh,0]])),
    ...Q.map(t=>[new T.CylinderGeometry(.03,.012,.05,12).rotateX(Pi/2).translate(0,1.46,.1).rotateY(t+Pi/4).translate(MX,0,MZ),wh,0]),...A(fin(MX,1.43,MZ,.7),dk)
    ].map(([g,c,b])=>[g.translate(0,.02,0),c,b])],m:[],o:[0,0]}},
  // مسجد الأمير متعب بهجرة الراشدية كما في صوره: مبنى بلون أصفر ترابي بنوافذ طولية بين أكتاف ورؤوس مدببة، وسور ساحة ببوابة سوداء مشبكة، ومنارة مربعة في ركن السور برأس مفتوح وأركان متدرجة. لون التصنيف على القاعدة
  ()=>{const s1='#dc9e49',s2='#c58638',s3='#e4ac5a',rf='#e6d2a4',wh='#f6f1e4',dk='#26241f',F=.6,L=-1.12,E=.02,MX=.78,MZ=.56,h=.52,Q=[0,1,2,3].map(i=>i*Pi/2),
   // نافذة طولية بين كتفين ورأس مدبب، r اتجاه الجدار
   wn=(P)=>[...[-.072,.072].map(o=>[P(box(.024,.42,.035,o,0,.012)),s3,0]),[P((()=>{const s=new T.Shape();[[-.072,.3],[-.045,.345],[0,.375],[.045,.345],[.072,.3],[.05,.3],[.032,.325],[0,.345],[-.032,.325],[-.05,.3]].forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));return new T.ExtrudeGeometry(s,{depth:.028,bevelEnabled:false})})()),s3,0],[P(box(.064,.235,.008,0,.07,.002)),wh,0],[P(box(.048,.22,.012,0,.078,.002)),0,2],[P(box(.05,.006,.004,0,.18,.01)),wh,0]],
   fr0=u=>g=>g.translate(u,0,F),lf=u=>g=>g.rotateY(-Pi/2).translate(L,0,u),rt=u=>g=>g.rotateY(Pi/2).translate(E,0,u);
   return{gl:'#33434a',b:[...A([box(2.35,.06,1.95,-.1,-.06,-.13)],0,1),...A([box(2.23,.02,1.83,-.1,0,-.13)],'#cdc2b0'),...[
    ...A([box(E-L,h,1.45,(E+L)/2,0,F-.725)],s1),...A([box(E-L+.012,.018,1.462,(E+L)/2,h-.016,F-.725)],s2),...A([box(E-L-.05,.005,1.4,(E+L)/2,h,F-.725)],rf),
    ...[-.93,-.68,-.43,-.18].flatMap(u=>wn(fr0(u))),...[.4,.1,-.2,-.5].flatMap(u=>wn(lf(u))),...[.05,-.25,-.55].flatMap(u=>wn(rt(u))),
    // سور الساحة وباب جانبي بدرج
    ...A([box(.7,.3,.05,.36,0,F-.03),box(.05,.3,.55,.82,0,.27),box(.05,.3,.18,.82,0,-.3)],s1),...A([box(.7,.014,.056,.36,.29,F-.03),box(.056,.014,.55,.82,.29,.27),box(.056,.014,.18,.82,.29,-.3)],s2),...A([box(.11,.22,.01,.12,.03,F-.002)],dk),...A([box(.15,.025,.08,.12,0,F+.03),box(.13,.045,.045,.12,0,F+.015)],wh),...A([.3,.48].map(x=>box(.022,.034,.02,x,.19,F)),dk),
    ...A([box(.78,.004,1.1,.42,.018,-.08)],'#b8705c'),
    // البوابة المشبكة
    ...A([box(.07,.36,.03,.82,0,.01),box(.07,.36,.03,.82,0,-.225),box(.07,.03,.26,.82,.35,-.107)],s3),...A([box(.018,.3,.1,.83,.03,-.05)],dk),...A(Array.from({length:4},(_,j)=>[-.072,-.03].map(z=>new T.RingGeometry(.013,.02,8).rotateY(Pi/2).translate(.842,.07+j*.07,z))).flat(),wh),...A([box(.12,.02,.26,.87,0,-.107)],wh),
    // غرفة الخدمات
    ...A([box(.62,.38,.42,.52,0,-.62)],s1),...A([box(.632,.016,.432,.52,.368,-.62)],s2),...A([box(.58,.005,.38,.52,.38,-.62)],rf),[box(.01,.07,.12,.834,.2,-.6),0,2],
    // المنارة: أوجه غائرة بشقوق مضيئة، ورأس مفتوح
    [box(.21,1.3,.21,MX,0,MZ),s1,0],...[-1,1].flatMap(a=>[-1,1].map(b=>[box(.06,1.3,.06,MX+a*.095,0,MZ+b*.095),s3,0])),[box(.252,.05,.252,MX,1.27,MZ),s3,0],
    ...Q.flatMap(t=>[[.45,.32],[.86,.32]].flatMap(([y,H])=>[[box(.024,H,.006,0,0,0).rotateY(t).translate(MX+Math.sin(t)*.105,y,MZ+Math.cos(t)*.105),wh,0],[box(.012,H-.02,.01,0,0,0).rotateY(t).translate(MX+Math.sin(t)*.106,y+.01,MZ+Math.cos(t)*.106),0,2]])),
    ...[-1,1].flatMap(a=>[-1,1].flatMap(b=>[[box(.062,.24,.062,MX+a*.095,1.32,MZ+b*.095),s1,0],[box(.066,.05,.066,MX+a*.095,1.6,MZ+b*.095),s3,0],[box(.036,.035,.036,MX+a*.108,1.645,MZ+b*.108),s3,0]])),[box(.13,.2,.13,MX,1.32,MZ),s2,0],[box(.252,.055,.252,MX,1.55,MZ),s1,0],
    ...Q.flatMap(t=>[-1,1].map(o=>[box(.035,.03,.05,0,0,0).rotateY(t).translate(MX+Math.sin(t)*.095+Math.cos(t)*o*.05,1.52,MZ+Math.cos(t)*.095-Math.sin(t)*o*.05),s1,0])),...Q.map(t=>[new T.CylinderGeometry(.034,.012,.06,12).rotateX(Pi/2).translate(0,1.38,.13).rotateY(t).translate(MX,0,MZ),wh,0])
    ].map(([g,c,b])=>[g.translate(0,.02,0),c,b])],m:[],o:[0,0]}}]})();
 kShape[12]=kShape[6]; // الفاروق بتصميم علي بن أبي طالب مع فروقه
 // تجميع الأجزاء في هندسة واحدة لكل خامة، وعدد المآذن من بيانات المسجد
 function kMini(B,k,pts,ix){const S1=kShape[k](k),mg=a=>{const P=[],N=[],Q=[];for(const[g0,c]of a){const g=g0.index?g0.toNonIndexed():g0,q=new T.Color(c||'#ffffff');P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=g.attributes.position.count;i--;)Q.push(q.r,q.g,q.b)}const g=new T.BufferGeometry();for(const[t,v]of[['position',P],['normal',N],['color',Q]])g.setAttribute(t,new T.Float32BufferAttribute(v,3));return g},
  two=ix.filter(i=>pts[i].mn===2),own=[...ix.map(i=>[i,1]),...two.map(i=>[i,-1])],wm=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.6,side:T.DoubleSide,emissive:'#ffb458',emissiveIntensity:0}),cm=new T.MeshStandardMaterial({color:'#ffffff',roughness:.38,envMapIntensity:.5,side:T.DoubleSide,emissive:'#ffb458',emissiveIntensity:0}),gm=new T.MeshStandardMaterial({color:S1.gl||'#35544c',roughness:.3,envMapIntensity:1,emissive:'#ffc36a',emissiveIntensity:0}),I=[];
  for(const[L,ow]of[[S1.b,ix.map(i=>[i,0])],[S1.m,own]])[wm,cm,gm].forEach((M,b)=>{if(!L.some(e=>e[2]===b))return;const o=new T.InstancedMesh(mg(L.filter(e=>e[2]===b)),M,ow.length);o.frustumCulled=false;o.castShadow=b<2;o.receiveShadow=true;o.userData.ow=ow;if(b===1)ow.forEach(([i],j)=>o.setColorAt(j,new T.Color(pts[i].c)));B.add(o);I.push(o)});return{I,wm,cm,gm,o:S1.o,k}}
 // ---- خارطة المملكة المجسمة: تُبنى عند أول طلب. وحدة الخريطة 10 لكل متر في المشهد
 const v=new T.Vector3();
 const A=new T.Group();S.add(A);[...S.children].forEach(o=>{if(o!==A&&(o===G||o===sh||o===spark||waves.includes(o)||birds.includes(o)||lamps.some(l=>l.includes(o))))A.add(o)});
 let K=null,kOn=0,kM=0,kSp=null,kSel=-1,kReg='';const kP=(x,y)=>[(x-500)/10,(y-413)/10],kEase=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
 function kBuild({path,pts}){
  const L=path.split('Z').map(s=>(s.match(/-?[\d.]+,-?[\d.]+/g)||[]).map(p=>{const[x,y]=kP(...p.split(',').map(Number));return new T.Vector2(x,-y)})).filter(a=>a.length>5),shp=L.map(a=>new T.Shape(a)),B=new T.Group(),mats=[];
  const lay=(y,h,bev,top,side,ao)=>{const g=new T.ExtrudeGeometry(shp,{depth:h,bevelEnabled:true,bevelThickness:.18,bevelSize:bev,bevelSegments:2,curveSegments:1}),m=[top,side].map(c=>new T.MeshStandardMaterial({color:c,roughness:.62,metalness:0,envMapIntensity:.55})),o=new T.Mesh(g,m);o.rotation.x=-Math.PI/2;o.position.y=y;o.castShadow=o.receiveShadow=true;o.userData.y=y;B.add(o);mats.push(...m);return o};
  const lays=[lay(-4.6,1.1,1.5,'#1f7f67','#17614f'),lay(-3,1,.75,'#7cc4ad','#4fa58b'),lay(-1.5,1.3,.1,'#f3e3c0','#dcc79a')];
  // ظل ناعم تحت الطبقات
  const st=new T.Mesh(new T.PlaneGeometry(128,128),new T.MeshBasicMaterial({map:tex((c,w)=>{const q=w/128;c.shadowColor='rgba(10,50,40,.55)';c.shadowBlur=q*7;c.shadowOffsetX=w*2;c.fillStyle='#000';L.forEach(a=>{c.beginPath();a.forEach((p,i)=>c[i?'lineTo':'moveTo']((p.x+64)*q-w*2,(-p.y+64)*q));c.fill()})},512),transparent:true,depthWrite:false}));st.rotation.x=-Math.PI/2;st.position.set(3,-6.4,3.5);B.add(st);
  const n=pts.length,O=new T.InstancedMesh(new T.PlaneGeometry(5,5).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:gl,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}),n);O.frustumCulled=false;B.add(O);
  const ring=(c,k)=>{const r=new T.Mesh(new T.RingGeometry(k,1,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:c,transparent:true,opacity:0,depthWrite:false}));B.add(r);return r},al=pts.map((p,i)=>p.al?[i,ring('#e0604c',.86)]:null).filter(Boolean),sl=ring('#1f7f67',.95);
  // الأقرب إلى الرياض يظهر أولًا، كأن الموجة تخرج من مكان المسجد
  const xz=pts.map(p=>kP(p.x,p.y)),o0=kP(565,381),D0=xz.map(([x,z])=>Math.hypot(x-o0[0],z-o0[1]));S.add(B);return{B,lays,mats,O,st,al,sl,xz,D0,o0,pts,s:pts.map(()=>1)}}
 const kMx=new T.Matrix4(),kNt=new T.Color('#4a6355');
 // كل إطار: المسجد يصغر حتى يصير نقطة في الرياض، والطبقات ترتفع واحدة بعد أخرى
 function kStep(dt,t){if(!K)return;const was=kM;kM=still?kOn:kM+Math.sign(kOn-kM)*Math.min(Math.abs(kOn-kM),dt/1.9);const a=1-kEase(kM*2.1),mv=was!==kM;
  A.visible=a>.004;A.scale.setScalar(Math.max(.004,a));A.position.set(K.o0[0]*(1-a),(1-a)*.4,K.o0[1]*(1-a));K.B.visible=kM>.02;if(!K.B.visible)return;
  K.lays.forEach((l,i)=>{const e=kEase((kM-.12-i*.09)/.42);l.position.y=l.userData.y-(1-e)*(9-i*2);l.scale.setScalar(.35+.65*e)});K.st.material.opacity=kEase((kM-.3)/.5)*(1-n*.4);
  let ch=mv;K.pts.forEach((p,i)=>{const w=still?1:kEase((kM-.42-K.D0[i]*.0075)/.22),dim=kReg&&p.r!==kReg?.62:1,g=w*p.s*dim*(i===kSel?1.55:kSel>=0?(q=>q<2.9?0:q<9?.3:.8)(Math.hypot(K.xz[i][0]-K.xz[kSel][0],K.xz[i][1]-K.xz[kSel][1])/K.pts[kSel].s):1),q=K.s[i],v=still?g:mix(q,g,1-Math.exp(-dt*9));if(Math.abs(v-q)>.002||mv)ch=true;K.s[i]=v;kMx.makeScale(v||.001,v||.001,v||.001).setPosition(K.xz[i][0],.02,K.xz[i][1]);kMx.setPosition(K.xz[i][0],.1,K.xz[i][1]);K.O.setMatrixAt(i,kMx)});
  K.O.instanceMatrix.needsUpdate=true;K.N.forEach(N=>N.I.forEach(o=>{o.userData.ow.forEach(([i,d],j)=>{const v=K.s[i]||.001;kMx.makeScale(v,v,v).setPosition(K.xz[i][0]+d*N.o[0]*v,.02,K.xz[i][1]+(d?N.o[1]*v:0));o.setMatrixAt(j,kMx)});o.instanceMatrix.needsUpdate=true}));if(ch)R.shadowMap.needsUpdate=true;
  K.O.material.opacity=n*.8;K.N.forEach(N=>{N.cm.emissiveIntensity=n*.05;N.wm.emissiveIntensity=n*.1;N.gm.emissiveIntensity=n*1.6});K.lays[2].material[0].color.set('#f3e3c0').lerp(kNt,n);const k0=kEase((kM-.8)/.2);
  K.al.forEach(([i,r],j)=>{const q=still?.45:(t*.5+j*.17)%1;r.position.set(K.xz[i][0],.24,K.xz[i][1]);r.scale.setScalar((1+q*1.2)*Math.max(.3,K.s[i]/K.pts[i].s));r.material.opacity=i===kSel||K.s[i]<.05?0:(1-q)*.85*k0});
  if(kSel>=0){K.sl.position.set(K.xz[kSel][0],.26,K.xz[kSel][1]);K.sl.scale.setScalar(K.pts[kSel].s*2.8+(still?0:Math.sin(t*2.6)*.12))}K.sl.material.opacity=kSel>=0?k0:0}
 const kAt=(x,y,h=0)=>{const[a,b]=kP(x,y);v.set(a,h,b).project(C);return[(v.x+1)/2*W,(1-v.y)/2*H]};
 function kSkin(k){if(!K||K.sk===k)return;K.sk=k;K.N?.forEach(N=>N.I.forEach(o=>{K.B.remove(o);o.geometry.dispose();o.dispose()}));const G={};K.pts.forEach((p,i)=>(G[p.rl??k]??=[]).push(i));K.N=Object.entries(G).map(([s,ix])=>kMini(K.B,+s,K.pts,ix));if(!still)K.s.fill(.001)}
 const quick=!still&&skip?.();if(quick)U.uG.value.fill(1);let tGo=performance.now(),cur='hero',goal={...SPOT.hero},cam=null,mid=null,n=night?1:0,nT=n,t0=performance.now(),last=t0,intro=still||quick?9:0,raf=0,on=false,drag=0,dv=0,px=0,py=0,dive=1,W=0,H=0,acc=0,cnt=0,dirty=true;
 const num=(s,z=s.w<30?zoom?.()||1:1)=>({x:s.t[0],y:s.t[1],z:s.t[2],az:s.az,el:s.el,w:s.w*z,h:s.h*z*(phone?.74:1),rx:0,ry:0,rw:1,rh:1});
 const size=()=>{W=innerWidth;H=cv.clientHeight||innerHeight;R.setPixelRatio(ratio);R.setSize(W,H,false);C.aspect=W/H;dirty=true};
 const reg=()=>{const r=region();return r&&r.width>20&&r.height>20?{rx:(r.left+r.width/2)/W,ry:(r.top+r.height/2)/H,rw:r.width/W,rh:r.height/H}:{rx:.5,ry:.4,rw:.9,rh:.6}};
 
 function step(now){raf=0;
  // الجوال: 30 لقطة في الثانية حين لا تتحرك الكاميرا، توفيرًا للبطارية
  if(phone&&!still&&intro>4&&!held&&now-tGo>2600&&now-last<30){raf=requestAnimationFrame(step);return}
  const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;U.uT.value=still?0:t;
  Object.assign(goal,kOn&&kSp?{x:kP(...kSp.c)[0],y:kSp.y||0,z:kP(...kSp.c)[1],az:kSp.az,el:kSp.el,w:kSp.w,h:kSp.h}:num(SPOT[cur]),reg());if(!mid){mid={...goal};cam={...goal};if(!still&&!quick){cam.az+=70;cam.el+=16;mid.az+=30}}
  const k1=still?1:1-Math.exp(-dt*4.2),k2=still?1:1-Math.exp(-dt*3.6);for(const k in goal){mid[k]=mix(mid[k],goal[k],k1);cam[k]=mix(cam[k],mid[k],k2)}
  drag+=dv*dt;dv*=Math.exp(-dt*3);if(!held)drag*=Math.exp(-dt*(Math.abs(dv)<4?.5:0));
  if(intro<3.2){intro+=dt;for(let i=0;i<16;i++){const x=Math.min(1,Math.max(0,(intro-DLY[i]-.15)/1.15)),c=1.25,y=x-1;U.uG.value[i]=i<2?1:Math.max(.001,1+(c+1)*y*y*y+c*y*y)}R.shadowMap.needsUpdate=true}
  if(Math.abs(nT-n)>.002){n=mix(n,nT,still?1:1-Math.exp(-dt*3.4));dirty=true}
  sun.intensity=mix(3.1,.55,n);sun.color.set('#fff0dc').lerp(new T.Color('#8fb6d8'),n);sky.intensity=mix(.8,.28,n);S.environmentIntensity=mix(.8,.16,n);R.toneMappingExposure=mix(.92,1.12,n);lit.forEach(m=>m.emissiveIntensity=m.userData.e*n);warm.forEach(l=>l.intensity=l.userData.p*n*(1-Math.min(1,kM*3)));lamps.forEach(([s,p])=>{s.material.opacity=n*.95;p.material.opacity=n*.42});sh.material.opacity=mix(.8,1,n);
  const sway=still?0:Math.sin(t*.16)*(kOn?2.5:7),az=(cam.az+sway+drag+px*5)*rad,el=Math.max(3,Math.min(80,cam.el+(still?0:Math.sin(t*.21)*1.2)+py*3))*rad,tn=Math.tan(C.fov*rad/2),d=Math.max(cam.w/(2*tn*cam.rw*C.aspect),cam.h/(2*tn*cam.rh));
  C.position.set(cam.x+d*Math.sin(az)*Math.cos(el),cam.y+d*Math.sin(el),cam.z+d*Math.cos(az)*Math.cos(el));C.lookAt(cam.x,cam.y,cam.z);C.setViewOffset(W,H,W*(.5-cam.rx),H*(.5-cam.ry),W,H);C.updateMatrixWorld();
  kStep(dt,t);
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
 return{go(k){tGo=performance.now();cur=k;dv=0;if(still)drag=0;kick()},at:kAt,land(d,sp,r,i,sk=0){tGo=performance.now();kOn=d?1:0;if(d&&!K)K=kBuild(d);kSkin(sk);kSp=sp;kReg=r;kSel=i;if(d||!r)drag*=.3;dv=0;intro=Math.max(intro,d?9:0);if(d)U.uG.value.fill(1);R.shadowMap.needsUpdate=true;kick()},night(b){nT=b?1:0;kick()},run(b){on=b;if(b)kick();else{cancelAnimationFrame(raf);raf=0}},resize(){size();kick()},hold(b){held=b},spin(dx,vel){tGo=performance.now();drag+=dx;dv=vel;kick()},look(x,y){px=x;py=y},replay(){if(!still){intro=0;kick()}},info:()=>({tri:R.info.render.triangles,calls:R.info.render.calls,ratio,cur})}}
