"use client";
import {useEffect,useRef} from "react";
import {planetTexture,ringTexture,atmosphereShell} from "./planetTextures";
import {AdditiveBlending,AmbientLight,BufferAttribute,BufferGeometry,CanvasTexture,Color,DirectionalLight,Group,Line,LineBasicMaterial,BufferGeometry as BG,Mesh,MeshBasicMaterial,MeshStandardMaterial,OctahedronGeometry,PerspectiveCamera,PointLight,Points,PointsMaterial,Raycaster,RingGeometry,Scene,SphereGeometry,Sprite,SpriteMaterial,TorusGeometry,Vector2,Vector3,WebGLRenderer,DoubleSide} from "three";

/* Planet scroll journey (AstroSky-quality scroll storytelling, original code):
   The nine grahas sit along a gentle arc in space. As you scroll the section,
   the camera glides from graha to graha — each one arrives large in frame,
   lit with a real terminator, while neighbours drift past smaller and dimmer.
   Scroll progress is eased (lerped) every frame, so motion is buttery and
   never snaps. Tap a planet / chip to select; selection rings it in brass. */

const ORDER=[
 {name:"Surya",size:1.55,atmo:null},
 {name:"Chandra",size:1.05,atmo:null},
 {name:"Mangala",size:.95,atmo:"#d98a5f"},
 {name:"Budha",size:.82,atmo:null},
 {name:"Guru",size:1.7,atmo:null},
 {name:"Shukra",size:1.1,atmo:"#e8d9b0"},
 {name:"Shani",size:1.35,atmo:null,ring:true},
 {name:"Rahu",size:.8,node:true},
 {name:"Ketu",size:.8,node:true},
];
const GAP=7.2;
const posOf=i=>new Vector3(i*GAP,Math.sin(i*1.15)*.85,-Math.abs(Math.sin(i*.9))*1.6);

function label(text){
 const c=document.createElement("canvas");c.width=512;c.height=96;
 const x=c.getContext("2d");x.font="600 58px 'Instrument Sans',system-ui,sans-serif";
 x.textAlign="center";x.textBaseline="middle";
 x.shadowColor="rgba(5,6,10,.95)";x.shadowBlur=14;x.fillStyle="#eef0f5";
 x.fillText(text,256,50);
 const s=new Sprite(new SpriteMaterial({map:new CanvasTexture(c),transparent:true,opacity:0,depthWrite:false}));
 s.scale.set(3.4,.64,1);return s;
}

export default function GrahaOrbit({selected=null,onSelect}){
 const hostRef=useRef(null),selRef=useRef(selected),cbRef=useRef(onSelect),staticRef=useRef(null);
 selRef.current=selected;cbRef.current=onSelect;
 useEffect(()=>{staticRef.current?.()},[selected]);

 useEffect(()=>{
  const host=hostRef.current;if(!host)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer=new WebGLRenderer({alpha:true,antialias:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
  renderer.setClearColor(new Color("#07080d"),0);
  host.appendChild(renderer.domElement);
  const scene=new Scene();
  const camera=new PerspectiveCamera(42,1,.1,200);

  scene.add(new AmbientLight(new Color("#eef0f5"),.24));
  const sunLight=new PointLight(new Color("#fff1d6"),320,0,1.5);
  scene.add(sunLight);
  const rim=new DirectionalLight(new Color("#9fb4d8"),.5);rim.position.set(6,4,-8);scene.add(rim);

  // stars spread along the whole journey path
  const starGroup=new Group();scene.add(starGroup);
  for(const layer of [{n:900,size:.05,op:.6},{n:320,size:.09,op:.9},{n:90,size:.14,op:1}]){
   const pos=new Float32Array(layer.n*3),col=new Float32Array(layer.n*3);
   const pal=[new Color("#eef0f5"),new Color("#c7cede"),new Color("#d9a441")];
   for(let i=0;i<layer.n;i++){
    pos[i*3]=-8+Math.random()*(ORDER.length*GAP+16);
    pos[i*3+1]=(Math.random()-.5)*22;
    pos[i*3+2]=-6-Math.random()*26;
    const c=pal[Math.random()<.78?0:Math.random()<.82?1:2];
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
   }
   const g=new BufferGeometry();
   g.setAttribute("position",new BufferAttribute(pos,3));
   g.setAttribute("color",new BufferAttribute(col,3));
   starGroup.add(new Points(g,new PointsMaterial({size:layer.size,vertexColors:true,transparent:true,opacity:layer.op,depthWrite:false})));
  }

  // ecliptic path line threading every graha
  const pathPts=[];for(let i=0;i<=240;i++){const t=i/240*(ORDER.length-1);
   const a=posOf(Math.floor(t)),b=posOf(Math.min(Math.floor(t)+1,ORDER.length-1)),f=t-Math.floor(t);
   pathPts.push(new Vector3(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f-1.9,a.z+(b.z-a.z)*f));}
  const path=new Line(new BG().setFromPoints(pathPts),
   new LineBasicMaterial({color:new Color("#d9a441"),transparent:true,opacity:.28}));
  scene.add(path);

  const bodies=[],hits=[];
  ORDER.forEach((cfg,i)=>{
   const group=new Group();group.position.copy(posOf(i));scene.add(group);
   let mesh;
   if(cfg.node){
    mesh=new Mesh(new OctahedronGeometry(cfg.size,0),
     new MeshBasicMaterial({color:new Color("#d9a441"),wireframe:true,transparent:true,opacity:.95}));
    const shell=new Mesh(new OctahedronGeometry(cfg.size*1.55,0),
     new MeshBasicMaterial({color:new Color("#7a8296"),wireframe:true,transparent:true,opacity:.4}));
    group.add(shell);group.userData.shell=shell;
    const core=new Mesh(new SphereGeometry(.09,20,20),new MeshBasicMaterial({color:new Color("#eef0f5")}));
    group.add(core);
   }else if(cfg.name==="Surya"){
    mesh=new Mesh(new SphereGeometry(cfg.size,64,64),new MeshBasicMaterial({map:planetTexture("Surya")}));
    const corona=new Mesh(new SphereGeometry(cfg.size*1.22,40,40),
     new MeshBasicMaterial({color:new Color("#d9a441"),transparent:true,opacity:.1,blending:AdditiveBlending,depthWrite:false}));
    group.add(corona);group.userData.corona=corona;
   }else{
    mesh=new Mesh(new SphereGeometry(cfg.size,56,56),
     new MeshStandardMaterial({map:planetTexture(cfg.name),roughness:.95,metalness:0}));
    mesh.rotation.z=cfg.name==="Shani"?.42:cfg.name==="Mangala"?.44:.12;
    if(cfg.atmo)group.add(atmosphereShell(cfg.size,cfg.atmo));
    if(cfg.ring){
     const inner=cfg.size*1.4,outer=cfg.size*2.45;
     const rg=new RingGeometry(inner,outer,128,1);
     const pa=rg.attributes.position,ua=rg.attributes.uv;
     for(let k=0;k<pa.count;k++){const r=Math.hypot(pa.getX(k),pa.getY(k));ua.setXY(k,(r-inner)/(outer-inner),.5);}
     const ring=new Mesh(rg,new MeshStandardMaterial({map:ringTexture(),transparent:true,side:DoubleSide,roughness:.9,depthWrite:false}));
     ring.rotation.x=Math.PI/2-.42;group.add(ring);
    }
   }
   group.add(mesh);
   const lab=label(cfg.name);lab.position.set(0,cfg.size+1.05,0);group.add(lab);
   const glow=new Mesh(new TorusGeometry(cfg.size*1.5,.02,8,90),
    new MeshBasicMaterial({color:new Color("#d9a441"),transparent:true,opacity:0,depthWrite:false}));
   glow.position.copy(group.position);scene.add(glow);
   const hit=new Mesh(new SphereGeometry(Math.max(cfg.size*1.7,1.1),12,12),
    new MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));
   hit.userData.graha=cfg.name;group.add(hit);hits.push(hit);
   bodies.push({cfg,i,group,mesh,lab,glow,baseY:group.position.y,phase:i*1.7});
  });

  // interaction: tap select + pointer parallax
  const ray=new Raycaster(),ptr=new Vector2();
  let parTX=0,parTY=0,parX=0,parY=0,downX=0,downY=0,downT=0;
  const pick=(cx,cy)=>{const r=renderer.domElement.getBoundingClientRect();if(!r.width)return null;
   ptr.x=((cx-r.left)/r.width)*2-1;ptr.y=-((cy-r.top)/r.height)*2+1;
   ray.setFromCamera(ptr,camera);
   const h=ray.intersectObjects(hits,false)[0];return h?h.object.userData.graha:null;};
  const onMove=e=>{const r=host.getBoundingClientRect();
   parTX=(e.clientX-r.left)/Math.max(r.width,1)-.5;parTY=(e.clientY-r.top)/Math.max(r.height,1)-.5;
   if(e.pointerType==="mouse")host.style.cursor=pick(e.clientX,e.clientY)?"pointer":"";};
  const onLeave=()=>{parTX=0;parTY=0;host.style.cursor="";};
  const onDown=e=>{downX=e.clientX;downY=e.clientY;downT=performance.now();};
  const onUp=e=>{if(Math.hypot(e.clientX-downX,e.clientY-downY)>7||performance.now()-downT>600)return;
   const n=pick(e.clientX,e.clientY);if(n)cbRef.current?.(n);};
  host.addEventListener("pointermove",onMove);
  host.addEventListener("pointerleave",onLeave);
  host.addEventListener("pointerdown",onDown);
  host.addEventListener("pointerup",onUp);

  let distScale=1;
  const resize=()=>{const w=host.clientWidth||1,h=host.clientHeight||1;
   renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
   distScale=camera.aspect>=1.2?1:camera.aspect>=.85?1.3:1.62;
   if(reduced)staticRef.current?.();};
  const ro=typeof ResizeObserver!=="undefined"?new ResizeObserver(resize):null;ro?.observe(host);
  addEventListener("resize",resize);

  /* Scroll progress -> continuous graha index. The journey section is tall;
     progress 0 at its first step centre, 1 at its last. Eased every frame. */
  /* Scroll progress -> continuous graha index, from the SAME locked-stage
     geometry the page uses for its overlay text, so planet and text can
     never disagree: progress 0 = Surya locked, 1 = Ketu locked. */
  const journey=host.closest(".journey");
  const targetIndex=()=>{
   if(!journey)return 0;
   const r=journey.getBoundingClientRect();
   const dist=Math.max(r.height-innerHeight+62,1);
   const pr=Math.max(0,Math.min(1,(62-r.top)/dist));
   return pr*(ORDER.length-1);
  };

  let cur=targetIndex(),elapsed=0;
  const camPos=new Vector3(),look=new Vector3(),tmp=new Vector3();
  const frame=(dt,snap=false)=>{
   elapsed+=dt;
   const tgt=targetIndex();
   // buttery: frame-rate independent exponential ease toward scroll target
   cur+=(tgt-cur)*(snap?1:1-Math.pow(.0012,dt));
   if(Math.abs(tgt-cur)<.0004)cur=tgt;
   parX+=(parTX-parX)*(snap?1:.04);parY+=(parTY-parY)*(snap?1:.04);

   const i0=Math.floor(cur),i1=Math.min(i0+1,ORDER.length-1),f=cur-i0;
   const ease=f*f*(3-2*f); // smoothstep between grahas
   const focus=posOf(i0).lerp(posOf(i1),ease);
   const focusSize=ORDER[i0].size+(ORDER[i1].size-ORDER[i0].size)*ease;

   bodies.forEach(b=>{
    const d=Math.abs(b.i-cur);
    const near=Math.max(0,1-d/1.6);
    b.mesh.rotation.y+=dt*(b.cfg.node?.5:.16);
    if(b.group.userData.shell){b.group.userData.shell.rotation.y-=dt*.35;b.group.userData.shell.rotation.x+=dt*.2;}
    if(b.group.userData.corona)b.group.userData.corona.material.opacity=.09+Math.sin(elapsed*1.5)*.025;
    b.group.position.y=b.baseY+Math.sin(elapsed*.5+b.phase)*.09;
    const s=.82+near*.34;
    b.group.scale.setScalar(b.group.scale.x+(s-b.group.scale.x)*(snap?1:.08));
    b.lab.material.opacity+=(((d<.55)?.98:0)-b.lab.material.opacity)*(snap?1:.08);
    const isSel=selRef.current===b.cfg.name;
    b.glow.position.copy(b.group.position);
    b.glow.quaternion.copy(camera.quaternion);
    const gT=isSel?.8+Math.sin(elapsed*3)*.18:0;
    b.glow.material.opacity+=(gT-b.glow.material.opacity)*(snap?1:.08);
    b.glow.scale.setScalar(b.group.scale.x);
   });

   // sunlight travels with the camera focus so the hero planet is always lit
   sunLight.position.set(focus.x-7,focus.y+5.5,7);
   const dist=(8.6+focusSize*1.15)*distScale;
   camPos.set(focus.x+parX*1.5+Math.sin(cur*.7)*.6,
              focus.y+1.15-parY*1.1,
              focus.z+dist);
   if(snap)camera.position.copy(camPos);
   else camera.position.lerp(camPos,1-Math.pow(.0009,dt));
   look.set(focus.x,focus.y-.85,focus.z); // planet sits upper-centre, overlay text below
   camera.lookAt(look);
   renderer.render(scene,camera);
  };

  let raf=null,last=performance.now(),visible=true;
  const loop=now=>{raf=requestAnimationFrame(loop);
   const dt=Math.min((now-last)/1000,.05);last=now;frame(dt);};
  const start=()=>{if(raf!==null||reduced||!visible||document.hidden)return;
   last=performance.now();raf=requestAnimationFrame(loop);};
  const stop=()=>{if(raf!==null)cancelAnimationFrame(raf);raf=null;};
  staticRef.current=()=>frame(0,true);
  resize();
  const onScrollReduced=()=>frame(0,true);
  if(reduced){frame(0,true);addEventListener("scroll",onScrollReduced,{passive:true});}else start();
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;visible?start():stop();},{threshold:.02});
  io.observe(host);
  const onVis=()=>document.hidden?stop():start();
  document.addEventListener("visibilitychange",onVis);
  return ()=>{stop();io.disconnect();ro?.disconnect();
   document.removeEventListener("visibilitychange",onVis);
   removeEventListener("resize",resize);removeEventListener("scroll",onScrollReduced);
   host.removeEventListener("pointermove",onMove);host.removeEventListener("pointerleave",onLeave);
   host.removeEventListener("pointerdown",onDown);host.removeEventListener("pointerup",onUp);
   staticRef.current=null;
   scene.traverse(o=>{o.geometry?.dispose?.();
    const ms=Array.isArray(o.material)?o.material:o.material?[o.material]:[];
    for(const m of ms){m.map?.dispose?.();m.dispose?.();}});
   renderer.dispose();renderer.domElement.remove();};
 },[]);

 return <div ref={hostRef} role="img"
  aria-label="Scroll journey through the nine grahas — each planet arrives in turn as you scroll. Tap a planet to select it."
  style={{position:"relative",width:"100%",height:"100%",minHeight:340,touchAction:"pan-y"}}/>;
}
