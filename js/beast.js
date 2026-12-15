/* BEAST16 hero: living guardian, pointer and touch aware */
(function(){
'use strict';
const cv=document.getElementById('beastCanvas');if(!cv||!window.THREE)return;
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x04120b);
scene.fog=new THREE.Fog(0x04120b,24,52);
const cam=new THREE.PerspectiveCamera(36,1.6,.1,120);
cam.position.set(0,3.1,19.5);cam.lookAt(.9,2.9,0);

scene.add(new THREE.AmbientLight(0x35543f,1.0));
const key=new THREE.DirectionalLight(0xfff0d0,2.6);
key.position.set(-9,15,11);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);
key.shadow.camera.left=-14;key.shadow.camera.right=14;
key.shadow.camera.top=14;key.shadow.camera.bottom=-6;
scene.add(key);
const rim=new THREE.DirectionalLight(0xc8ff1e,1.7);
rim.position.set(15,8,-7);scene.add(rim);
const fill=new THREE.PointLight(0xbfe8a8,.75,42);fill.position.set(2,4,13);scene.add(fill);

function M(c,r=.82){return new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:.03});}
const fur=M(0x245c3a),furL=M(0x31754a),furD=M(0x153d25),furDD=M(0x0b2816),
  cream=M(0xe7d9b4,.62),tan=M(0xcbb586,.78),noseM=M(0x0a1f12,.42),
  mouthM=M(0x45121a,.68),tongueM=M(0x9c3542,.58),
  limeM=new THREE.MeshStandardMaterial({color:0xc8ff1e,emissive:0x9ede0a,emissiveIntensity:2.4,roughness:.3});
function mesh(geo,mat,x=0,y=0,z=0,parent){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);
  m.castShadow=true;m.receiveShadow=true;(parent||scene).add(m);return m;}
function ball(r,mat,x,y,z,sx=1,sy=1,sz=1,parent){
  const m=mesh(new THREE.SphereGeometry(r,28,20),mat,x,y,z,parent);m.scale.set(sx,sy,sz);return m;}
function cone(r,h,mat,x,y,z,parent,seg=14){return mesh(new THREE.ConeGeometry(r,h,seg),mat,x,y,z,parent);}
function limb(a,b,r1,r2,mat,parent){
  const A=new THREE.Vector3(...a),Bp=new THREE.Vector3(...b);
  const dir=Bp.clone().sub(A),len=dir.length();
  const m=mesh(new THREE.CylinderGeometry(r2,r1,len,18),mat,0,0,0,parent);
  m.position.copy(A).add(Bp).multiplyScalar(.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
  return m;}
function tuft(x,y,z,len,wid,mat,parent,rz=0,rx=0){
  const t=cone(wid,len,mat,x,y,z,parent,10);t.scale.z=.42;
  t.rotation.z=rz;t.rotation.x=rx;return t;}

/* moon behind head */
mesh(new THREE.CircleGeometry(3.35,56),new THREE.MeshBasicMaterial({color:0xe2d3ac}),7.55,6.85,-15);
mesh(new THREE.CircleGeometry(4.15,56),
  new THREE.MeshBasicMaterial({color:0xc8ff1e,transparent:true,opacity:.07}),7.55,6.85,-15.2);

/* ground */
const ground=mesh(new THREE.PlaneGeometry(90,50),M(0x081e11,1),0,-2.72,-4);
ground.rotation.x=-Math.PI/2;ground.castShadow=false;

/* pine forest, clean layers */
function pine(x,z,s,mat){
  const g=new THREE.Group();g.position.set(x,-2.72,z);scene.add(g);
  mesh(new THREE.CylinderGeometry(.13*s,.19*s,1.3*s,8),furDD,0,.65*s,0,g);
  cone(1.2*s,3.6*s,mat,0,2.6*s,0,g,10);
  cone(.88*s,2.8*s,mat,0,4.25*s,0,g,10);
  cone(.54*s,2.1*s,mat,0,5.7*s,0,g,10);
}
for(let i=0;i<15;i++){const x=-19+i*2.9+((i*37)%10)/7;pine(x,-13-((i*53)%5),1.55+((i*29)%10)/9,M(0x0c2c18,1));}
for(let i=0;i<11;i++){const x=-18+i*3.7+((i*41)%10)/8;pine(x,-8.5-((i*31)%4),1.08+((i*17)%10)/11,M(0x0a2414,1));}
pine(-13.8,-2.5,1.75,furDD);pine(15.6,-3,1.95,furDD);pine(17.6,-1,1.45,furDD);

/* ================= BEAST, standing, facing viewer ================= */
const B=new THREE.Group();B.position.set(5.35,-2.72,0);B.scale.setScalar(1.07);scene.add(B);

/* tail: curves from right hip around to front, tufted tip */
const tailPts=[[1.05,2.75,-.55],[2.15,2.25,-.75],[2.95,1.55,-.35],[3.25,.85,.35],[3.05,.38,1.05]];
for(let i=0;i<tailPts.length-1;i++)
  limb(tailPts[i],tailPts[i+1],.34-i*.045,.30-i*.045,furD,B);
ball(.30,furDD,3.02,.40,1.18,.8,1.1,.8,B);
tuft(3.02,.95,1.18,.95,.30,furDD,B,.15);
tuft(2.82,.82,1.22,.8,.24,furD,B,.55);
tuft(3.24,.82,1.22,.8,.24,furD,B,-.4);

/* legs: thigh, knee, shin, foot, toes, claws */
[-1,1].forEach(sd=>{
  limb([sd*.78,2.95,.05],[sd*1.02,1.78,.28],.62,.46,fur,B);          /* thigh */
  ball(.48,fur,sd*1.02,1.78,.32,1,1,1,B);                             /* knee */
  limb([sd*1.02,1.78,.28],[sd*.98,.62,.02],.42,.30,furD,B);           /* shin */
  tuft(sd*1.28,1.15,-.18,.85,.26,furDD,B,sd*.5,.5);                   /* calf fur */
  ball(.52,furD,sd*.98,.34,.42,.92,.52,1.55,B);                       /* foot */
  [-.34,0,.34].forEach(dx=>{                                          /* toes */
    ball(.21,fur,sd*.98+dx,.26,1.12,1,.78,1.25,B);
    const cl=cone(.10,.52,cream,sd*.98+dx,.20,1.52,B,10);
    cl.rotation.x=Math.PI/2+.28;
  });
});

/* pelvis + torso */
ball(1.18,fur,0,3.05,-.05,1.12,.82,.88,B);                            /* pelvis */
ball(1.32,fur,0,3.95,.05,1.08,1.12,.86,B);                            /* belly mass */
ball(1.45,fur,0,4.95,.02,1.22,.98,.88,B);                             /* chest mass */
ball(.72,furL,-.68,5.18,.92,1.05,.82,.55,B);                          /* left pec */
ball(.72,furL,.68,5.18,.92,1.05,.82,.55,B);                           /* right pec */
ball(1.02,tan,0,4.24,.80,.68,1.22,.46,B);                             /* pale belly */
for(let i=0;i<5;i++)                                                  /* chest fur fringe */
  tuft(-.60+i*.30,4.96-Math.abs(i-2)*.06,1.18,.42,.17,furL,B,(i-2)*.18,Math.PI);
[-.30,0,.30].forEach(dx=>{                                            /* lime claw scars */
  const s=mesh(new THREE.BoxGeometry(.075,.62,.05),limeM,.72+dx,5.32,1.42,B);
  s.rotation.z=.45;});

/* arms: deltoid, upper arm, elbow, forearm, hand, fingers, claws */
[-1,1].forEach(sd=>{
  ball(.78,fur,sd*1.78,5.42,.02,1,1.08,1,B);                          /* deltoid */
  tuft(sd*2.28,5.95,-.1,.8,.28,furDD,B,-sd*.7);                       /* shoulder fur */
  limb([sd*1.88,5.25,.05],[sd*2.42,4.12,.28],.52,.40,fur,B);          /* upper arm */
  ball(.42,fur,sd*2.42,4.12,.30,1,1,1,B);                             /* elbow */
  limb([sd*2.42,4.12,.28],[sd*2.58,2.98,.62],.44,.34,furD,B);         /* forearm */
  tuft(sd*2.86,3.55,.28,.9,.28,furDD,B,-sd*.55);                      /* forearm fur */
  ball(.46,furD,sd*2.60,2.82,.78,.92,1.05,.62,B);                     /* palm */
  [-.33,-.11,.11,.33].forEach((dx,i)=>{                               /* fingers */
    limb([sd*2.60+dx,2.52,.92],[sd*2.60+dx*1.25,2.06,1.08],.115,.09,furD,B);
    const cl=cone(.075,.42,cream,sd*2.60+dx*1.25,1.86,1.14,B,10);
    cl.rotation.x=Math.PI-.35;
  });
  const th=limb([sd*2.28,2.78,.95],[sd*2.05,2.42,1.12],.12,.095,furD,B); /* thumb */
  const tc=cone(.07,.36,cream,sd*2.0,2.26,1.16,B,10);tc.rotation.x=Math.PI-.3;
});

/* neck + trapezius */
limb([0,5.55,-.05],[0,6.25,.05],.78,.62,fur,B);
ball(.95,furD,0,5.72,-.42,1.45,.72,.8,B);

/* mane ruff: two layered rings framing head, pointing out and down */
const mane=new THREE.Group();mane.position.set(0,6.78,-.42);B.add(mane);
for(let ring=0;ring<2;ring++){
  const n=ring?13:15, rad=ring?1.10:1.30, len=ring?.85:1.18;
  for(let i=0;i<n;i++){
    const a=(i/(n-1))*Math.PI*1.72+Math.PI*.64;   /* sides + bottom + top-back */
    const x=Math.cos(a)*rad, y=Math.sin(a)*rad*1.06;
    if(y>1.25&&Math.abs(x)<.75)continue;          /* keep crown clear */
    tuft(x,y,-ring*.16,len,.42-ring*.08,ring?furD:furDD,mane,a+Math.PI/2);
  }
}

/* head */
const H=new THREE.Group();H.position.set(0,6.86,.18);B.add(H);
ball(1.02,fur,0,.28,-.18,.96,1.0,1.0,H);                              /* cranium */
ball(.78,fur,0,.62,.28,.92,.72,.82,H);                                /* forehead */
ball(.62,fur,-.62,-.18,.18,.82,1.0,.92,H);                            /* left cheek */
ball(.62,fur,.62,-.18,.18,.82,1.0,.92,H);                             /* right cheek */
tuft(-.98,-.55,.05,.95,.30,furD,H,.65);                               /* cheek fur */
tuft(.98,-.55,.05,.95,.30,furD,H,-.65);
tuft(0,1.28,-.25,.72,.26,furDD,H,0,-.3);                              /* crown tuft */

/* ears: upright triangles with inner ear, clear of horns */
[-1,1].forEach(sd=>{
  const ear=cone(.36,1.05,furD,sd*1.02,1.22,-.10,H,12);
  ear.scale.z=.48;ear.rotation.z=-sd*.28;
  const inner=cone(.19,.66,tan,sd*1.06,1.16,.10,H,12);
  inner.scale.z=.34;inner.rotation.z=-sd*.28;
});

/* horns: curved, tapered, ringed, sweeping up and out */
[-1,1].forEach(sd=>{
  const pts=[];
  for(let i=0;i<=6;i++){const t=i/6;
    pts.push(new THREE.Vector3(sd*(.62+Math.sin(t*1.35)*1.05),.92+t*1.72-Math.pow(t,2)*.42,-.42-t*.34));}
  for(let i=0;i<6;i++){
    const a=pts[i],b=pts[i+1],dir=b.clone().sub(a),len=dir.length();
    const seg=mesh(new THREE.CylinderGeometry(.20-i*.026,.235-i*.026,len*1.12,14),
      i%2?tan:cream,0,0,0,H);
    seg.position.copy(a).add(b).multiplyScalar(.5);
    seg.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
  }
  const tip=cone(.075,.5,cream,pts[6].x+.10*sd,pts[6].y+.20,pts[6].z,H,12);
  tip.rotation.z=-sd*.45;
});

/* brow ridges, subtle and angled */
[-1,1].forEach(sd=>{
  const b=ball(.34,furD,sd*.42,.62,.86,1.55,.42,.62,H);b.rotation.z=-sd*.30;
});
/* eyes: almond lime, vertical pupil, upper lid */
[-1,1].forEach(sd=>{
  const e=ball(.165,limeM,sd*.42,.40,.98,1.5,.82,.55,H);e.rotation.z=-sd*.16;
  ball(.062,noseM,sd*.42,.40,1.10,.55,1.35,.4,H);
  const lid=ball(.185,furD,sd*.42,.52,.96,1.55,.5,.55,H);lid.rotation.z=-sd*.16;
});
const eyeGlow=new THREE.PointLight(0xc8ff1e,.85,6.5);eyeGlow.position.set(0,.45,1.9);H.add(eyeGlow);

/* muzzle: bridge, snout, nose, nostrils, mouth, jaw, fangs */
const bridge=ball(.46,furL,0,.02,.92,.78,1.05,.95,H);bridge.rotation.x=.35;
ball(.58,tan,0,-.34,1.02,1.02,.74,.95,H);                             /* snout */
ball(.34,noseM,0,-.10,1.52,1.28,.78,.66,H);                           /* nose leather */
[-1,1].forEach(sd=>ball(.085,furDD,sd*.20,-.16,1.78,1,.82,.5,H));     /* nostrils */
mesh(new THREE.BoxGeometry(.05,.30,.05),noseM,0,-.48,1.56,H);         /* philtrum */
const mouthLine=mesh(new THREE.BoxGeometry(.78,.055,.05),noseM,0,-.66,1.42,H);
mouthLine.rotation.x=.18;
const J=new THREE.Group();J.position.set(0,-.72,.35);J.rotation.x=.30;H.add(J);
ball(.56,tan,0,-.16,.62,1.0,.52,1.18,J);                              /* lower jaw */
ball(.44,mouthM,0,.06,.68,.92,.40,1.05,J);                            /* mouth cavity */
ball(.32,tongueM,0,-.04,.92,.78,.30,1.05,J);                          /* tongue */
tuft(0,-.52,.72,.62,.22,furD,J,0,Math.PI);                            /* chin tuft */
[-1,1].forEach(sd=>{                                                  /* upper fangs */
  const f=cone(.105,.72,cream,sd*.40,-.92,1.30,H,12);f.rotation.x=Math.PI;
  const f2=cone(.07,.40,cream,sd*.17,-.84,1.44,H,12);f2.rotation.x=Math.PI;
  cone(.085,.52,cream,sd*.34,.16,1.05,J,12);                          /* lower fangs */
});
[-.16,0,.16].forEach(dx=>cone(.05,.26,cream,dx,.08,1.20,J,10));       /* lower teeth */

/* sparse spores */
const sp=new THREE.BufferGeometry();const pos=[];
for(let i=0;i<70;i++)pos.push(-16+Math.random()*34,-2+Math.random()*11,-6+Math.random()*9);
sp.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
scene.add(new THREE.Points(sp,new THREE.PointsMaterial({color:0xc8ff1e,size:.085,transparent:true,opacity:.7})));

/* 16 dens along bottom */
for(let i=0;i<16;i++){
  const x=-8.7+i*1.16, lit=(i===11);
  const g=new THREE.Group();g.position.set(x,-2.74,1.1);g.scale.setScalar(.88);scene.add(g);
  ball(.60,lit?M(0x256b42):M(0x0d2c19),0,.16,-.18,1,.95,.75,g);
  mesh(new THREE.CircleGeometry(.34,24,0,Math.PI),
    new THREE.MeshBasicMaterial({color:0x010805}),0,.02,.34,g);
  mesh(new THREE.PlaneGeometry(.68,.34),new THREE.MeshBasicMaterial({color:0x010805}),0,-.15,.34,g);
  [-.13,.13].forEach(dx=>ball(.05,limeM,dx,.10,.42,1,1,.5,g));
  if(lit)mesh(new THREE.TorusGeometry(.40,.03,8,32,Math.PI),limeM,0,.02,.40,g);
}


/* responsive framing, breathing, gaze, roar on tap */
var wrapEl=cv.parentElement,tx=0,ty=0,cx=0,cy=0,roar=0,visible=true,raf=0;
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){
  var w=wrapEl.clientWidth,h=wrapEl.clientHeight;
  renderer.setSize(w,h,false);
  cam.aspect=w/h;
  var narrow=w<560;
  cam.fov=narrow?46:36;
  B.position.x=narrow?0.4:4.35;
  B.scale.setScalar(narrow?0.92:1.14);
  cam.position.z=narrow?23:18.2;
  cam.updateProjectionMatrix();
}
resize();addEventListener('resize',resize);
function frame(t){
  raf=requestAnimationFrame(frame);
  if(!visible)return;
  cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;
  var s=t*.001;
  B.position.y=-2.72+Math.sin(s*1.4)*.045;
  B.rotation.y=cx*.16;
  H.rotation.y=cx*.34;H.rotation.x=cy*.16-roar*.22;
  J.rotation.x=.30+roar*.5+Math.sin(s*1.4)*.02;
  eyeGlow.intensity=.85+Math.sin(s*2.2)*.25+roar*2.2;
  if(roar>0)roar=Math.max(0,roar-.012);
  cam.position.x=cx*1.1;cam.position.y=3.1-cy*.7;
  cam.lookAt(B.position.x*.55,2.9,0);
  renderer.render(scene,cam);
}
if(reduced){renderer.render(scene,cam);}
else raf=requestAnimationFrame(frame);
cv.classList.add('ready');
var fb=document.getElementById('beastFallback');if(fb)fb.classList.add('hide');
function aim(e){
  var r=wrapEl.getBoundingClientRect();
  var px=(e.touches?e.touches[0].clientX:e.clientX),py=(e.touches?e.touches[0].clientY:e.clientY);
  tx=((px-r.left)/r.width-.5)*2;ty=((py-r.top)/r.height-.5)*2;
}
wrapEl.addEventListener('pointermove',aim,{passive:true});
wrapEl.addEventListener('touchmove',aim,{passive:true});
wrapEl.addEventListener('pointerdown',function(e){aim(e);roar=1;});
if('IntersectionObserver' in window){
  new IntersectionObserver(function(en){visible=en[0].isIntersecting;}).observe(wrapEl);
}
})();
