"use client";
import {useEffect,useRef} from "react";
import * as THREE from "three";
export default function Starfield(){
 const ref=useRef(null);
 useEffect(()=>{
  const el=ref.current; if(!el) return;
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  el.appendChild(renderer.domElement);
  const scene=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(60,1,.1,100); cam.position.z=14;
  const N=1600,pos=new Float32Array(N*3),col=new Float32Array(N*3);
  const gold=new THREE.Color("#e8c987"),white=new THREE.Color("#f4ecd8"),violet=new THREE.Color("#9a8cff");
  for(let i=0;i<N;i++){const r=9+Math.random()*16,t=Math.random()*Math.PI*2,p=Math.acos(2*Math.random()-1);
   pos[i*3]=r*Math.sin(p)*Math.cos(t);pos[i*3+1]=r*Math.sin(p)*Math.sin(t)*.62;pos[i*3+2]=r*Math.cos(p)-6;
   const c=Math.random()<.22?gold:Math.random()<.18?violet:white;col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  const stars=new THREE.Points(g,new THREE.PointsMaterial({size:.055,vertexColors:true,transparent:true,opacity:.95}));
  scene.add(stars);
  // zodiac ring
  const ring=new THREE.Mesh(new THREE.TorusGeometry(5.4,.012,8,220),new THREE.MeshBasicMaterial({color:0xc9a35c,transparent:true,opacity:.55}));
  ring.rotation.x=1.15; scene.add(ring);
  const ring2=new THREE.Mesh(new THREE.TorusGeometry(6.3,.008,8,220),new THREE.MeshBasicMaterial({color:0x9a8cff,transparent:true,opacity:.3}));
  ring2.rotation.x=1.35;ring2.rotation.y=.4; scene.add(ring2);
  let mx=0,my=0;
  const onMove=e=>{mx=(e.clientX/innerWidth-.5);my=(e.clientY/innerHeight-.5)};
  addEventListener("pointermove",onMove);
  const resize=()=>{const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};
  resize(); addEventListener("resize",resize);
  let raf,t=0; const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loop=()=>{raf=requestAnimationFrame(loop);t+=.0016;
   stars.rotation.y=t; ring.rotation.z=t*.7; ring2.rotation.z=-t*.5;
   cam.position.x+=(mx*1.4-cam.position.x)*.04; cam.position.y+=(-my*1-cam.position.y)*.04; cam.lookAt(0,0,0);
   renderer.render(scene,cam); if(reduced) cancelAnimationFrame(raf);};
  loop();
  return ()=>{cancelAnimationFrame(raf);removeEventListener("resize",resize);removeEventListener("pointermove",onMove);renderer.dispose();el.removeChild(renderer.domElement)};
 },[]);
 return <div ref={ref} className="starfield" aria-hidden="true"/>;
}
