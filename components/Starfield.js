"use client";
import {useEffect,useRef} from "react";
import {WebGLRenderer,Scene,PerspectiveCamera,BufferGeometry,BufferAttribute,Color,Points,PointsMaterial,Mesh,TorusGeometry,MeshBasicMaterial,LineSegments,LineBasicMaterial,Group} from "three";
/* Hero sky: stars at varied magnitudes (three point layers), one hairline
   zodiac ring with sign ticks, pointer + scroll parallax. Ink and brass only. */
export default function Starfield(){
 const ref=useRef(null);
 useEffect(()=>{
  const el=ref.current; if(!el) return;
  const renderer=new WebGLRenderer({alpha:true,antialias:false,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  el.appendChild(renderer.domElement);
  const scene=new Scene();
  const cam=new PerspectiveCamera(58,1,.1,100); cam.position.z=14;
  const disposables=[];
  const layers=[{n:innerWidth<640?700:1200,size:.035,op:.55},{n:260,size:.06,op:.8},{n:70,size:.1,op:1}];
  const starGroup=new Group(); scene.add(starGroup);
  const white=new Color("#eef0f5"),dim=new Color("#a3a9b8"),brass=new Color("#d9a441"),cool=new Color("#c7cede");
  for(const layer of layers){
   const pos=new Float32Array(layer.n*3),col=new Float32Array(layer.n*3);
   for(let i=0;i<layer.n;i++){const r=9+Math.random()*16,t=Math.random()*Math.PI*2,p=Math.acos(2*Math.random()-1);
    pos[i*3]=r*Math.sin(p)*Math.cos(t);pos[i*3+1]=r*Math.sin(p)*Math.sin(t)*.62;pos[i*3+2]=r*Math.cos(p)-6;
    const c=Math.random()<.1?brass:Math.random()<.3?cool:Math.random()<.5?dim:white;
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
   const g=new BufferGeometry();
   g.setAttribute("position",new BufferAttribute(pos,3));
   g.setAttribute("color",new BufferAttribute(col,3));
   const m=new PointsMaterial({size:layer.size,vertexColors:true,transparent:true,opacity:layer.op,depthWrite:false});
   starGroup.add(new Points(g,m)); disposables.push(g,m);
  }
  // Zodiac ring: hairline circle + 12 sign ticks + 27 nakshatra ticks, tilted like the ecliptic.
  const ringGroup=new Group(); ringGroup.rotation.x=1.12; ringGroup.rotation.y=-.18; scene.add(ringGroup);
  const ringGeo=new TorusGeometry(5.2,.008,6,240);
  const ringMat=new MeshBasicMaterial({color:0xd9a441,transparent:true,opacity:.5});
  ringGroup.add(new Mesh(ringGeo,ringMat)); disposables.push(ringGeo,ringMat);
  const ring2Geo=new TorusGeometry(4.35,.005,6,240);
  const ring2Mat=new MeshBasicMaterial({color:0xeef0f5,transparent:true,opacity:.16});
  ringGroup.add(new Mesh(ring2Geo,ring2Mat)); disposables.push(ring2Geo,ring2Mat);
  const tickPos=[];
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;
   tickPos.push(Math.cos(a)*4.95,Math.sin(a)*4.95,0,Math.cos(a)*5.45,Math.sin(a)*5.45,0);}
  for(let i=0;i<27;i++){const a=i/27*Math.PI*2;
   tickPos.push(Math.cos(a)*4.22,Math.sin(a)*4.22,0,Math.cos(a)*4.48,Math.sin(a)*4.48,0);}
  const tickGeo=new BufferGeometry();
  tickGeo.setAttribute("position",new BufferAttribute(new Float32Array(tickPos),3));
  const tickMat=new LineBasicMaterial({color:0xd9a441,transparent:true,opacity:.55});
  ringGroup.add(new LineSegments(tickGeo,tickMat)); disposables.push(tickGeo,tickMat);
  // A few graha points sitting on the ring.
  const grahaPos=new Float32Array([5.2,0,0, Math.cos(2.2)*5.2,Math.sin(2.2)*5.2,0, Math.cos(4.1)*5.2,Math.sin(4.1)*5.2,0, Math.cos(5.4)*5.2,Math.sin(5.4)*5.2,0]);
  const grahaGeo=new BufferGeometry();
  grahaGeo.setAttribute("position",new BufferAttribute(grahaPos,3));
  const grahaMat=new PointsMaterial({size:.16,color:0xd9a441,transparent:true,opacity:.95,depthWrite:false});
  ringGroup.add(new Points(grahaGeo,grahaMat)); disposables.push(grahaGeo,grahaMat);

  let mx=0,my=0;
  const onMove=e=>{mx=(e.clientX/innerWidth-.5);my=(e.clientY/innerHeight-.5)};
  addEventListener("pointermove",onMove);
  const resize=()=>{const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};
  resize(); addEventListener("resize",resize);
  let raf=null,t=0,visible=true; const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loop=()=>{raf=requestAnimationFrame(loop);t+=.0011;
   starGroup.rotation.y=t; ringGroup.rotation.z=t*.55;
   // Scroll parallax: sky drifts up and eases back slightly as the hero leaves.
   const sp=Math.min(scrollY/Math.max(innerHeight,1),1);
   cam.position.x+=(mx*1.2-cam.position.x)*.04;
   cam.position.y+=(-my*.9+sp*1.6-cam.position.y)*.05;
   cam.position.z=14+sp*1.4;
   cam.lookAt(0,0,0);
   renderer.render(scene,cam); if(reduced){cancelAnimationFrame(raf);raf=null}};
  loop();
  const setRunning=on=>{if(on&&raf===null&&!reduced)loop();else if(!on&&raf!==null){cancelAnimationFrame(raf);raf=null}};
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;setRunning(visible&&!document.hidden)});
  io.observe(el);
  const onVis=()=>setRunning(visible&&!document.hidden);
  document.addEventListener("visibilitychange",onVis);
  return ()=>{io.disconnect();document.removeEventListener("visibilitychange",onVis);if(raf)cancelAnimationFrame(raf);
   disposables.forEach(d=>d.dispose());removeEventListener("resize",resize);removeEventListener("pointermove",onMove);renderer.dispose();el.removeChild(renderer.domElement)};
 },[]);
 return <div ref={ref} className="starfield" aria-hidden="true"/>;
}
