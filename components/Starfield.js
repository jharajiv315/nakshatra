"use client";
import {useEffect,useRef} from "react";
import {WebGLRenderer,Scene,PerspectiveCamera,BufferGeometry,BufferAttribute,Color,Points,PointsMaterial,Mesh,TorusGeometry,MeshBasicMaterial,MeshStandardMaterial,LineSegments,LineBasicMaterial,Group,AmbientLight,DirectionalLight,PointLight,SphereGeometry,RingGeometry,DoubleSide,Sprite,SpriteMaterial,CanvasTexture,AdditiveBlending} from "three";
import {planetTexture,ringTexture,atmosphereShell} from "./planetTextures";
/* Hero sky — the right side is a living sky, not empty black: realistic
   graha planets (same procedural surfaces as the orbit section) arranged
   along a tilted ecliptic ring, lit from Surya at the corner so every body
   has a real terminator. Slow drift + pointer parallax; pauses off-screen. */
const PLANETS=[
 // name, x, y, z, size, label, atmosphere
 ["Guru",   0.4, -0.5, 0.6, 1.55, "Guru · Jupiter", null],
 ["Shani",  3.6,  2.5, -0.6, 1.0, "Shani · Saturn", null],
 ["Chandra",-3.7, -2.6, 0.4, 0.82, "Chandra · Moon", null],
 ["Shukra", -3.4,  2.7, -0.4, 0.78, "Shukra · Venus", "#e8d9b0"],
 ["Mangala", 3.9, -2.8, 0.2, 0.66, "Mangala · Mars", "#d98a5f"],
 ["Budha",  -0.9,  3.3, -1.0, 0.46, "Budha · Mercury", null],
];
function labelSprite(text){
 const c=document.createElement("canvas");c.width=512;c.height=80;
 const ctx=c.getContext("2d");ctx.font="600 34px 'Instrument Sans',system-ui,sans-serif";
 ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.shadowColor="rgba(250,245,234,.95)";ctx.shadowBlur=8;ctx.fillStyle="#4c4438";
 ctx.fillText(text,256,42);
 const sp=new Sprite(new SpriteMaterial({map:new CanvasTexture(c),transparent:true,opacity:.9,depthWrite:false}));
 sp.scale.set(2.1,.33,1);return sp;
}
export default function Starfield(){
 const ref=useRef(null);
 useEffect(()=>{
  const el=ref.current; if(!el) return;
  const renderer=new WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  el.appendChild(renderer.domElement);
  const scene=new Scene();
  const cam=new PerspectiveCamera(50,1,.1,120); cam.position.set(0,0,13.5);
  scene.add(new AmbientLight(new Color("#fff4dd"),.55));
  // Surya light from top-left corner — carves terminators like real sunlight.
  const sun=new PointLight(new Color("#fff1d6"),260,0,1.55); sun.position.set(-8,6.5,7); scene.add(sun);
  const fill=new DirectionalLight(new Color("#7a8296"),.35); fill.position.set(6,-4,8); scene.add(fill);

  // Stars, three magnitude layers.
  const starGroup=new Group(); scene.add(starGroup);
  const white=new Color("#b4551f"),dim=new Color("#146660"),brass=new Color("#d9a441"),cool=new Color("#c05b2e");
  for(const layer of [{n:innerWidth<640?650:1100,size:.035,op:.55},{n:240,size:.06,op:.85},{n:64,size:.1,op:1}]){
   const pos=new Float32Array(layer.n*3),col=new Float32Array(layer.n*3);
   for(let i=0;i<layer.n;i++){const r=13+Math.random()*20,t=Math.random()*Math.PI*2,p=Math.acos(2*Math.random()-1);
    pos[i*3]=r*Math.sin(p)*Math.cos(t);pos[i*3+1]=r*Math.sin(p)*Math.sin(t)*.66;pos[i*3+2]=r*Math.cos(p)-8;
    const c=Math.random()<.09?brass:Math.random()<.3?cool:Math.random()<.5?dim:white;
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
   const g=new BufferGeometry();
   g.setAttribute("position",new BufferAttribute(pos,3));
   g.setAttribute("color",new BufferAttribute(col,3));
   starGroup.add(new Points(g,new PointsMaterial({size:layer.size*1.5,vertexColors:true,transparent:true,opacity:layer.op*.55,depthWrite:false})));
  }
  // Ecliptic ring behind the planets: hairline + 12 sign / 27 nakshatra ticks.
  const ringGroup=new Group(); ringGroup.rotation.set(1.08,0,-.32); ringGroup.position.z=-2.2; scene.add(ringGroup);
  const ring=new Mesh(new TorusGeometry(5.6,.01,6,260),new MeshBasicMaterial({color:0xd9a441,transparent:true,opacity:.45}));
  const ring2=new Mesh(new TorusGeometry(4.7,.006,6,260),new MeshBasicMaterial({color:0x146660,transparent:true,opacity:.28}));
  ringGroup.add(ring,ring2);
  const tickPos=[];
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;tickPos.push(Math.cos(a)*5.32,Math.sin(a)*5.32,0,Math.cos(a)*5.88,Math.sin(a)*5.88,0);}
  for(let i=0;i<27;i++){const a=i/27*Math.PI*2;tickPos.push(Math.cos(a)*4.56,Math.sin(a)*4.56,0,Math.cos(a)*4.84,Math.sin(a)*4.84,0);}
  const tickGeo=new BufferGeometry();
  tickGeo.setAttribute("position",new BufferAttribute(new Float32Array(tickPos),3));
  ringGroup.add(new LineSegments(tickGeo,new LineBasicMaterial({color:0xd9a441,transparent:true,opacity:.5})));

  // Surya glowing at the corner the light comes from.
  const sky=new Group(); scene.add(sky);
  const surya=new Mesh(new SphereGeometry(1.05,48,48),new MeshBasicMaterial({map:planetTexture("Surya")}));
  surya.position.set(-5.6,4.3,-1.5); sky.add(surya);
  const corona=new Mesh(new SphereGeometry(1.24,32,32),new MeshBasicMaterial({color:new Color("#d9a441"),transparent:true,opacity:.09,blending:AdditiveBlending,depthWrite:false}));
  corona.position.copy(surya.position); sky.add(corona);
  const suryaLabel=labelSprite("Surya · Sun"); suryaLabel.position.set(-5.6,2.95,-1.5); sky.add(suryaLabel);

  const bodies=[];
  for(const [name,x,y,z,size,label,atmo] of PLANETS){
   const group=new Group(); group.position.set(x,y,z);
   const mesh=new Mesh(new SphereGeometry(size,48,48),
    new MeshStandardMaterial({map:planetTexture(name),roughness:.95,metalness:0}));
   mesh.rotation.z=name==="Shani"?.42:name==="Mangala"?.44:.12;
   group.add(mesh);
   if(atmo)group.add(atmosphereShell(size,atmo));
   if(name==="Shani"){
    const inner=size*1.4,outer=size*2.45;
    const rg=new RingGeometry(inner,outer,128,1);
    const pa=rg.attributes.position,ua=rg.attributes.uv;
    for(let i=0;i<pa.count;i++){const r=Math.hypot(pa.getX(i),pa.getY(i));ua.setXY(i,(r-inner)/(outer-inner),.5);}
    const satRing=new Mesh(rg,new MeshStandardMaterial({map:ringTexture(),transparent:true,side:DoubleSide,roughness:.9,metalness:0,depthWrite:false}));
    satRing.rotation.x=Math.PI/2-.42; group.add(satRing);
   }
   const lab=labelSprite(label); lab.position.set(0,-size-.42,0); group.add(lab);
   sky.add(group);
   bodies.push({group,mesh,baseY:y,phase:Math.random()*6.28,speed:.14+Math.random()*.12});
  }

  let mx=0,my=0;
  const onMove=e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5};
  addEventListener("pointermove",onMove);
  const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
   renderer.setSize(w,h);cam.aspect=w/h;
   // Keep the whole planet composition in frame on portrait/narrow panels.
   cam.position.z=cam.aspect>=1.05?13.5:cam.aspect>=.8?16:19.5;
   cam.updateProjectionMatrix()};
  resize(); addEventListener("resize",resize);
  const ro=typeof ResizeObserver!=="undefined"?new ResizeObserver(resize):null; ro?.observe(el);

  let raf=null,visible=true,last=performance.now(),elapsed=0;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const frame=now=>{
   const dt=Math.min((now-last)/1000,.05); last=now; elapsed+=dt;
   starGroup.rotation.y=elapsed*.008;
   ringGroup.rotation.z=elapsed*.03;
   surya.rotation.y+=dt*.05;
   corona.material.opacity=.08+Math.sin(elapsed*1.5)*.02;
   for(const b of bodies){
    b.mesh.rotation.y+=dt*b.speed;
    b.group.position.y=b.baseY+Math.sin(elapsed*.45+b.phase)*.13;
   }
   const sp=Math.min(scrollY/Math.max(innerHeight,1),1);
   cam.position.x+=(mx*1.4-cam.position.x)*.04;
   cam.position.y+=(-my*1+sp*1.3-cam.position.y)*.05;
   cam.lookAt(0,0,0);
   renderer.render(scene,cam);
  };
  const loop=now=>{raf=requestAnimationFrame(loop);frame(now)};
  const start=()=>{if(raf===null&&visible&&!document.hidden){last=performance.now();raf=requestAnimationFrame(loop)}};
  const stop=()=>{if(raf!==null)cancelAnimationFrame(raf);raf=null};
  if(reduced)frame(performance.now()); else start();
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;visible?start():stop()});
  io.observe(el);
  const onVis=()=>document.hidden?stop():start();
  document.addEventListener("visibilitychange",onVis);
  return ()=>{stop();io.disconnect();ro?.disconnect();document.removeEventListener("visibilitychange",onVis);
   removeEventListener("resize",resize);removeEventListener("pointermove",onMove);
   scene.traverse(o=>{o.geometry?.dispose?.();const ms=Array.isArray(o.material)?o.material:o.material?[o.material]:[];
    for(const m of ms){m.map?.dispose?.();m.dispose?.()}});
   renderer.dispose();el.removeChild(renderer.domElement)};
 },[]);
 return <div ref={ref} className="starfield" aria-hidden="true"/>;
}
