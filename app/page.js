"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import dynamic from "next/dynamic";
// Three.js is decorative: load it after first paint, never in First Load JS.
const Starfield=dynamic(()=>import("../components/Starfield"),{ssr:false,loading:()=><div className="skyfallback" aria-hidden="true"/>});
const GrahaOrbit=dynamic(()=>import("../components/GrahaOrbit"),{ssr:false,loading:()=><div className="orbitfallback" aria-hidden="true"/>});
import RULES from "./rules.json";

const SIGNS=["Mesha · Aries","Vrishabha · Taurus","Mithuna · Gemini","Karka · Cancer","Simha · Leo","Kanya · Virgo","Tula · Libra","Vrishchika · Scorpio","Dhanu · Sagittarius","Makara · Capricorn","Kumbha · Aquarius","Meena · Pisces"];
const SHORT=["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const NAK=["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"];
const LORDS=["Mangala","Shukra","Budha","Chandra","Surya","Budha","Shukra","Mangala","Guru","Shani","Shani","Guru"];
const OWN={Surya:[4],Chandra:[3],Mangala:[0,7],Budha:[2,5],Guru:[8,11],Shukra:[1,6],Shani:[9,10],Rahu:[],Ketu:[]};
const EXALT={Surya:0,Chandra:1,Mangala:9,Budha:5,Guru:3,Shukra:11,Shani:6};
const GRAHA_COLOUR={Surya:"#e8a33d",Chandra:"#c9cdd6",Mangala:"#d97a4a",Budha:"#3fae9c",Guru:"#e3b959",Shukra:"#ecd9b8",Shani:"#93a3b8",Rahu:"#a89f92",Ketu:"#a89f92"};
const GRAHA=[
 ["Surya","Sun","☉","Soul, authority, father","Leo","Aries"],
 ["Chandra","Moon","☽","Mind, mother, emotion","Cancer","Taurus"],
 ["Mangala","Mars","♂","Energy, courage, siblings","Aries, Scorpio","Capricorn"],
 ["Budha","Mercury","☿","Speech, intellect, trade","Gemini, Virgo","Virgo"],
 ["Guru","Jupiter","♃","Wisdom, growth, children","Sagittarius, Pisces","Cancer"],
 ["Shukra","Venus","♀","Love, comfort, partner","Taurus, Libra","Pisces"],
 ["Shani","Saturn","♄","Discipline, delay, work","Capricorn, Aquarius","Libra"],
 ["Rahu","North node","☊","Ambition, the foreign","—","—"],
 ["Ketu","South node","☋","Detachment, the past","—","—"]];
const CITIES=[["Mumbai",19.08,72.88,5.5],["Delhi",28.61,77.21,5.5],["Bengaluru",12.97,77.59,5.5],["Chennai",13.08,80.27,5.5],["Kolkata",22.57,88.36,5.5],["Hyderabad",17.39,78.49,5.5],["Pune",18.52,73.86,5.5],["Ahmedabad",23.02,72.57,5.5],["Jaipur",26.91,75.79,5.5],["Lucknow",26.85,80.95,5.5],["Indore",22.72,75.86,5.5],["Patna",25.59,85.14,5.5],["Surat",21.17,72.83,5.5],["Nagpur",21.15,79.09,5.5],["Bhopal",23.26,77.41,5.5],["Visakhapatnam",17.69,83.22,5.5],["Kochi",9.93,76.27,5.5],["Coimbatore",11.02,76.96,5.5],["Vadodara",22.31,73.18,5.5],["Ludhiana",30.90,75.86,5.5],["Agra",27.18,78.01,5.5],["Nashik",20.01,73.79,5.5],["Rajkot",22.30,70.80,5.5],["Meerut",28.98,77.71,5.5],["Varanasi",25.32,82.99,5.5],["Srinagar",34.08,74.80,5.5],["Aurangabad",19.88,75.34,5.5],["Dhanbad",23.80,86.43,5.5],["Amritsar",31.63,74.87,5.5],["Allahabad (Prayagraj)",25.44,81.85,5.5],["Ranchi",23.34,85.31,5.5],["Howrah",22.60,88.31,5.5],["Guwahati",26.14,91.74,5.5],["Chandigarh",30.73,76.78,5.5],["Mysuru",12.30,76.64,5.5],["Thiruvananthapuram",8.52,76.94,5.5],["Bhubaneswar",20.30,85.82,5.5],["Dehradun",30.32,78.03,5.5],["Raipur",21.25,81.63,5.5],["Madurai",9.93,78.12,5.5],["Kanpur",26.45,80.33,5.5],["Thane",19.22,72.98,5.5],["Navi Mumbai",19.03,73.03,5.5],["Kalyan",19.24,73.13,5.5],["Vasai-Virar",19.39,72.82,5.5],["Mira Road",19.28,72.86,5.5],["Gorakhpur",26.76,83.37,5.5],["Jodhpur",26.24,73.02,5.5],["Udaipur",24.59,73.71,5.5],["Kota",25.21,75.86,5.5],["Haridwar",29.95,78.16,5.5],["Jabalpur",23.18,79.99,5.5],["Gwalior",26.22,78.18,5.5],["Vijayawada",16.51,80.65,5.5],["Tiruchirappalli",10.79,78.70,5.5],["Salem",11.66,78.15,5.5],["Warangal",17.97,79.59,5.5],["Hubballi",15.36,75.12,5.5],["Mangaluru",12.91,74.86,5.5],["Shimla",31.10,77.17,5.5],["Panaji (Goa)",15.49,73.83,5.5],["Dubai",25.2,55.27,4],["London",51.51,-0.13,0],["New York",40.71,-74.01,-5]];
const SHORT_NAME={Surya:"Sun",Chandra:"Moon",Mangala:"Mars",Budha:"Merc",Guru:"Jup",Shukra:"Ven",Shani:"Sat",Rahu:"Rahu",Ketu:"Ketu"};
const DASHA=[["Ketu",7],["Shukra",20],["Surya",6],["Chandra",10],["Mangala",7],["Rahu",18],["Guru",16],["Shani",19],["Budha",17]];
const norm=x=>((x%360)+360)%360, rad=x=>x*Math.PI/180, deg=x=>x*180/Math.PI;
function compute(date,time,city,unknown){
 const [y,m,d]=date.split("-").map(Number); const [hh,mm]=unknown?[12,0]:time.split(":").map(Number);
 if(!y||!m||!d) return null;
 const utc=Date.UTC(y,m-1,d,hh,mm)-city[3]*3600e3;
 const jd=utc/864e5+2440587.5, T=(jd-2451545)/36525, n=jd-2451545;
 const ayan=23.85+(y-2000)*0.01396;
 const sunM=norm(357.529+0.98560028*n), sunL=norm(280.466+0.98564736*n+1.915*Math.sin(rad(sunM))+0.02*Math.sin(rad(2*sunM)));
 const moonL=norm(218.316+13.17639648*n+6.289*Math.sin(rad(134.963+13.06499295*n)));
 const mean=(l0,r)=>norm(l0+r*n);
 // Geocentric longitudes from JPL approximate Keplerian elements (valid
 // 1800-2050): solve each orbit heliocentrically, then subtract Earth's
 // position. Mean longitude alone put Mercury/Venus opposite the Sun,
 // which is astronomically impossible (max elongation 28°/47°).
 const ELEMENTS={Budha:[.38709927,.20563593,7.00497902,252.25032350,77.45779628,48.33076593,.00000037,.00001906,-.00594749,149472.67411175,.16047689,-.12534081],
  Shukra:[.72333566,.00677672,3.39467605,181.97909950,131.60246718,76.67984255,.00000390,-.00004107,-.00078890,58517.81538729,.00268329,-.27769418],
  Earth:[1.00000261,.01671123,-.00001531,100.46457166,102.93768193,0,.00000562,-.00004392,-.01294668,35999.37244981,.32327364,0],
  Mangala:[1.52371034,.09339410,1.84969142,-4.55343205,-23.94362959,49.55953891,.00001847,.00007882,-.00813131,19140.30268499,.44441088,-.29257343],
  Guru:[5.20288700,.04838624,1.30439695,34.39644051,14.72847983,100.47390909,-.00011607,-.00013253,-.00183714,3034.74612775,.21252668,.20469106],
  Shani:[9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448,-.00125060,-.00050991,.00193609,1222.49362201,-.41897216,-.28867794]};
 const helio=el=>{const a=el[0]+el[6]*T,e=el[1]+el[7]*T,I=rad(el[2]+el[8]*T),L=el[3]+el[9]*T,peri=el[4]+el[10]*T,node=rad(el[5]+el[11]*T);
  const w=rad(peri-(el[5]+el[11]*T));let M=rad(norm(L-peri+180)-180),E=M+e*Math.sin(M);
  for(let i=0;i<8;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
  const xp=a*(Math.cos(E)-e),yp=a*Math.sqrt(1-e*e)*Math.sin(E);
  const cw=Math.cos(w),sw=Math.sin(w),cO=Math.cos(node),sO=Math.sin(node),cI=Math.cos(I),sI=Math.sin(I);
  return[(cw*cO-sw*sO*cI)*xp+(-sw*cO-cw*sO*cI)*yp,(cw*sO+sw*cO*cI)*xp+(-sw*sO+cw*cO*cI)*yp,(sw*sI)*xp+(cw*sI)*yp]};
 const earth=helio(ELEMENTS.Earth);
 const geo=name=>{const h=helio(ELEMENTS[name]);return norm(deg(Math.atan2(h[1]-earth[1],h[0]-earth[0])))};
 const trop={Surya:sunL,Chandra:moonL,Mangala:geo("Mangala"),Budha:geo("Budha"),Guru:geo("Guru"),Shukra:geo("Shukra"),Shani:geo("Shani"),Rahu:mean(125.045,-0.05295381)};
 trop.Ketu=norm(trop.Rahu+180);
 // Lagna from local sidereal time
 const gmst=norm(280.46061837+360.98564736629*n), lst=norm(gmst+city[2]), eps=23.439-0.00000036*n;
 const ascTrop=norm(deg(Math.atan2(Math.cos(rad(lst)),-(Math.sin(rad(lst))*Math.cos(rad(eps))+Math.tan(rad(city[1]))*Math.sin(rad(eps))))));
 const lagnaLon=norm(ascTrop-ayan), lagna=Math.floor(lagnaLon/30);
 const planets=GRAHA.map(([name,,sym])=>{const lon=norm(trop[name]-ayan),sign=Math.floor(lon/30);
   return{name,sym,lon,sign,degInSign:lon%30,house:((sign-lagna+12)%12)+1,nak:Math.floor(lon/(360/27)),pada:Math.floor((lon%(360/27))/(360/108))+1}});
 const moon=planets[1], nakFrac=(moon.lon%(360/27))/(360/27);
 const dasha=DASHA[moon.nak%9];
 return{lagna,lagnaLon,planets,moon,ayan,dashaLord:dasha[0],dashaYears:dasha[1],dashaBalance:((1-nakFrac)*dasha[1]).toFixed(1),utc:new Date(utc)};
}
const byId=id=>RULES.find(r=>r.id===id);

export default function Page(){
 const [name,setName]=useState("Aarav"),[date,setDate]=useState("1998-08-15"),[time,setTime]=useState("06:30"),
 [cityName,setCityName]=useState("Mumbai"),[placeQuery,setPlaceQuery]=useState("Mumbai"),[placeOpen,setPlaceOpen]=useState(false),[manualLat,setManualLat]=useState(""),[manualLon,setManualLon]=useState(""),[unknown,setUnknown]=useState(false),[question,setQuestion]=useState("Marriage"),
 [step,setStep]=useState(0),[menu,setMenu]=useState(false),[graha,setGraha]=useState("Chandra"),
 [area,setArea]=useState("All"),[result,setResult]=useState("All"),[useF,setUseF]=useState("All"),[book,setBook]=useState("All"),
 [query,setQuery]=useState(""),[shownCount,setShownCount]=useState(6),
 [questions,setQuestions]=useState(3),[cap,setCap]=useState(500),[diary,setDiary]=useState([]),[saved,setSaved]=useState(""),
 [intro,setIntro]=useState(0),[openSec,setOpenSec]=useState(""),[now,setNow]=useState(null),[jIdx,setJIdx]=useState(0); const progressRef=useRef(null),journeyRef=useRef(null),railFillRef=useRef(null);
 const exactCity=CITIES.find(c=>c[0].toLowerCase()===placeQuery.trim().toLowerCase());
 const manualValid=manualLat!==""&&manualLon!==""&&isFinite(+manualLat)&&isFinite(+manualLon)&&Math.abs(+manualLat)<=90&&Math.abs(+manualLon)<=180;
 const city=exactCity||(manualValid?[placeQuery.trim()||"Custom place",+manualLat,+manualLon,5.5]:CITIES.find(c=>c[0]===cityName)||CITIES[0]);
 const placeName=city[0];
 const suggestions=placeQuery.trim()?CITIES.filter(c=>c[0].toLowerCase().includes(placeQuery.trim().toLowerCase())).slice(0,8):CITIES.slice(0,8);
 const pickPlace=c=>{setCityName(c[0]);setPlaceQuery(c[0]);setPlaceOpen(false)};
 const chart=useMemo(()=>compute(date,time,city,unknown),[date,time,city[0],city[1],city[2],city[3],unknown]);
 useEffect(()=>{try{setDiary(JSON.parse(localStorage.getItem("nakshatra-diary")||"[]"))}catch(e){}
  let lenis=null,raf=null,destroyed=false;
  import("lenis").then(({default:Lenis})=>{if(destroyed)return;
   lenis=new Lenis({duration:1.35,smoothWheel:true,wheelMultiplier:.92,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t))});
   const loop=t=>{lenis.raf(t);raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);});
  // Lenis owns the scroll position: a native #anchor jump is overridden on the
  // next Lenis frame, so "Try the demo" appeared to do nothing. Route every
  // in-page anchor through lenis.scrollTo (native fallback until it loads).
  const onAnchorClick=e=>{
   const a=e.target.closest?.('a[href^="#"]');if(!a)return;
   const id=a.getAttribute("href").slice(1);if(!id)return;
   const target=document.getElementById(id);if(!target)return;
   e.preventDefault();history.pushState(null,"","#"+id);
   const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   if(lenis)lenis.scrollTo(target,{offset:id==="top"?0:-76,duration:reduce?0:1.1,immediate:reduce});
   else window.scrollTo({top:target.getBoundingClientRect().top+scrollY-(id==="top"?0:76),behavior:reduce?"auto":"smooth"});
  };
  document.addEventListener("click",onAnchorClick);
  // Reveal-on-scroll without GSAP: content is visible by default (no-JS safe),
  // .io-ready only hides elements the observer will reveal.
  document.documentElement.classList.add("io-ready");
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}}),{threshold:.08,rootMargin:"0px 0px -8% 0px"});
  document.querySelectorAll(".reveal").forEach(el=>io.observe(el));
  return()=>{destroyed=true;document.removeEventListener("click",onAnchorClick);io.disconnect();if(raf)cancelAnimationFrame(raf);lenis?.destroy()}},[]);
 // Intro: deity silhouette + planets settle, dissolves into the hero in
 // under 2.2s, once per session, tap or any key skips. Reduced motion: never.
 useEffect(()=>{setNow(new Date());const tick=setInterval(()=>setNow(new Date()),30000);
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return()=>clearInterval(tick);
  try{if(sessionStorage.getItem("nakshatra-intro"))return()=>clearInterval(tick);
   sessionStorage.setItem("nakshatra-intro","1")}catch(e){}
  setIntro(1);
  const skip=()=>{setIntro(2);setTimeout(()=>setIntro(0),560)};
  const t1=setTimeout(skip,1500);
  addEventListener("keydown",skip,{once:true});
  return()=>{clearTimeout(t1);removeEventListener("keydown",skip);clearInterval(tick)}},[]);
 // Scroll progress hairline + hero sky parallax (subtle, rAF-throttled).
 useEffect(()=>{let raf=null;const onScroll=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=null;
   const max=document.documentElement.scrollHeight-innerHeight;
   if(progressRef.current)progressRef.current.style.transform=`scaleX(${max>0?Math.min(scrollY/max,1):0})`;
   document.documentElement.style.setProperty("--sy",String(Math.min(scrollY,900)));
   const j=journeyRef.current;
   if(j){const r=j.getBoundingClientRect(),dist=Math.max(r.height-innerHeight+62,1);
    const pr=Math.max(0,Math.min(1,(62-r.top)/dist));
    if(railFillRef.current)railFillRef.current.style.height=(pr*100)+"%";
    setJIdx(Math.round(pr*(GRAHA.length-1)));}}) };
  onScroll();addEventListener("scroll",onScroll,{passive:true});
  return()=>{removeEventListener("scroll",onScroll);if(raf)cancelAnimationFrame(raf)}},[]);
 useEffect(()=>{setShownCount(6)},[area,result,useF,book,query]);

 const lordOf=house=>{const sign=(chart.lagna+house-1)%12;return{name:LORDS[sign],sign,planet:chart.planets.find(p=>p.name===LORDS[sign])}};
 const fired=useMemo(()=>{if(!chart)return[];
   const out=[];const house=question==="Marriage"?7:10;const lord=lordOf(house);
   const base=question==="Marriage"?"MAR-0":"CAR-0";
   const placement=byId(base+(12+lord.planet.house)); if(placement)out.push(placement);
   if(OWN[lord.name]?.includes(lord.planet.sign)||EXALT[lord.name]===lord.planet.sign)out.unshift(byId(question==="Marriage"?"MAR-001":"CAR-001"));
   if(question==="Marriage"&&lord.planet.house>=6&&[6,8,12].includes(lord.planet.house)&&!(OWN[lord.name]?.includes(lord.planet.sign)))out.push(byId("MAR-002"));
   return out.filter(Boolean)},[chart,question]);
 const lord=chart?lordOf(question==="Marriage"?7:10):null;
 const houseNo=question==="Marriage"?7:10, houseLabel=question==="Marriage"?"7th house (partner)":"10th house (career)";
 const ownHit=!!lord&&OWN[lord.name]?.includes(lord.planet.sign), exaltHit=!!lord&&EXALT[lord.name]===lord.planet.sign;
 const exceptionText=!lord?"No lord to test.":ownHit?`${lord.name} is in its own sign ${SIGNS[lord.planet.sign]}, so the own-sign exception ${question==="Marriage"?"MAR-001":"CAR-001"} fires and overrides a difficult placement reading.`
  :exaltHit?`${lord.name} is exalted in ${SIGNS[lord.planet.sign]}, so the exaltation exception ${question==="Marriage"?"MAR-001":"CAR-001"} fires and overrides a difficult placement reading.`
  :`${lord.name} in ${SIGNS[lord.planet.sign]} (house ${lord.planet.house}) is neither in its own sign nor exalted, so no own-sign/exaltation exception applies${question==="Marriage"&&[6,8,12].includes(lord.planet.house)?"; house "+lord.planet.house+" is a difficult house, so MAR-002 is also shown":""}.`;
 const steps=chart?[
  ["Calculation",`Birth ${date} ${unknown?"(time unknown — noon used, lagna unreliable)":time} ${placeName} → UTC ${chart.utc.toISOString().slice(0,16).replace("T"," ")}. Sidereal longitudes, Lahiri ayanamsha ≈ ${chart.ayan.toFixed(2)}°. AI never calculates.`],
  ["Lagna & houses",`Lagna ${SIGNS[chart.lagna]} at ${chart.lagnaLon.toFixed(1)}°. For this ${question.toLowerCase()} question: ${houseLabel} is ${SIGNS[(chart.lagna+houseNo-1)%12]}, ruled by ${lord.name}, who sits in house ${lord.planet.house} (${SIGNS[lord.planet.sign]}).`],
  ["Chandra & Nakshatra",`Moon in ${SIGNS[chart.moon.sign]}, ${NAK[chart.moon.nak]} · pada ${chart.moon.pada}. Vimshottari starts with ${chart.dashaLord} dasha, ≈ ${chart.dashaBalance} of ${chart.dashaYears} years remaining at birth.`],
  ["Rules that fired",fired.map(r=>`${r.id}: IF ${r.iff} THEN ${r.then}`).join(" · ")||"No placement rule fired."],
  ["Exceptions checked",`${exceptionText} Exception tested before any difficult result (Phaladeepika 10.6). Books disagree → BPHS followed, and we say so. “Careful” rules are never shown alone or as certain.`],
  ["Answer, with limits",fired.map(r=>`According to ${r.book} ${r.verse}: ${r.then}.`).join(" ")+" One rule is never a full prediction. Guidance, not certainty."],
 ]:[];
 const filtered=useMemo(()=>RULES.filter(r=>(area==="All"||r.area===area)&&(result==="All"||r.result===result)&&(useF==="All"||r.use===useF)&&(book==="All"||r.book===book)&&
   (query.trim()===""||(r.id+r.topic+r.iff+r.then+r.book).toLowerCase().includes(query.toLowerCase()))),[area,result,useF,book,query]);
 const books=useMemo(()=>["All",...new Set(RULES.map(r=>r.book))],[]);
 const pricePerQ=99,total=Math.min(questions*pricePerQ,cap);
 const gDetail=GRAHA.find(g=>g[0]===graha), gPos=chart?.planets.find(p=>p.name===graha);
 const cells=[[200,44],[112,44],[44,112],[44,200],[44,288],[112,356],[200,356],[288,356],[356,288],[356,200],[356,112],[288,44]];
 const saveDiary=()=>{if(!chart)return;const entry={id:Date.now(),name:name||"—",date,place:placeName,question,
   summary:`Lagna ${SHORT[chart.lagna]} · Moon ${NAK[chart.moon.nak]} · ${fired.map(r=>r.id).join(", ")}`,when:new Date().toLocaleDateString("en-IN")};
   const next=[entry,...diary].slice(0,20);setDiary(next);localStorage.setItem("nakshatra-diary",JSON.stringify(next));setSaved("Saved to your prediction diary on this device.")};
 const delDiary=id=>{const next=diary.filter(d=>d.id!==id);setDiary(next);localStorage.setItem("nakshatra-diary",JSON.stringify(next))};
 const toggleSec=k=>setOpenSec(openSec===k?"":k);
 const nav=[["#kundli","What a kundli is"],["#demo","Kundli demo"],["#rules","110 rules"],["#grahas","Grahas"],["#trust","Trust"]];

 return <>
 <div className="progressbar" aria-hidden="true"><i ref={progressRef}/></div>
 {intro>0&&<div className={"intro"+(intro===2?" lift":"")} aria-hidden="true" onClick={()=>{setIntro(2);setTimeout(()=>setIntro(0),560)}}>
  <div className="ihalo"/>
  <div className="isun" aria-hidden="true"><svg viewBox="0 0 200 200"><filter id="sungrain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 .82 0 0 0 0 .45 0 0 0 .55 0"/></filter><circle cx="100" cy="100" r="100" filter="url(#sungrain)"/></svg></div>
  <svg className="ideity" viewBox="0 0 200 210" role="img" aria-label="Surya, the Sun">
   <circle className="draw" pathLength="1" cx="100" cy="72" r="58"/>
   <circle className="draw d2" pathLength="1" cx="100" cy="72" r="47"/>
   <path className="sil" d="M100 30 L108 52 L124 40 L118 62 Q128 74 122 90 Q116 104 100 104 Q84 104 78 90 Q72 74 82 62 L76 40 L92 52 Z"/>
   <circle className="sil" cx="100" cy="80" r="17"/>
   <path className="sil" d="M100 98 Q76 108 66 132 L58 158 L142 158 L134 132 Q124 108 100 98 Z"/>
   <path className="draw d3" pathLength="1" d="M52 158 Q100 176 148 158 M66 172 Q100 186 134 172 M82 186 Q100 194 118 186"/>
   <path className="draw d3" pathLength="1" d="M100 158 L100 196 M76 164 L70 188 M124 164 L130 188"/>
  </svg>
  <p className="iname">Nakshatra</p><small className="iskip">tap to skip</small>
 </div>}
 <nav className="topnav"><div className="wrap navin"><a className="logo" href="#top">Nakshatra<b>.</b></a>
  <div className="links">{nav.map(([h,t])=><a key={h} href={h}>{t}</a>)}</div>
  <div style={{display:"flex",gap:10,alignItems:"center"}}>
   <a className="btn navcta" href="#demo">Try the demo</a>
   <button className="burger" aria-label="Menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?"Close":"Menu"}</button>
  </div></div>
  {menu&&<div className="mobilemenu">{nav.map(([h,t])=><a key={h} href={h} onClick={()=>setMenu(false)}>{t}</a>)}</div>}
 </nav>

 <header className="hero" id="top">
  <div className="blobs" aria-hidden="true"><i className="b1"/><i className="b2"/><i className="b3"/></div>
  <div className="wrap"><div className="herogrid">
   <div>
    <p className="herokicker rise">Nakshatra — Vedic astrology, explained</p>
    <h1 className="rise" style={{animationDelay:".08s"}}>Your birth sky, read <em>out loud.</em></h1>
    <p className="lede rise" style={{animationDelay:".18s"}}>A kundli is the sky at the minute you were born, drawn as a chart. Nakshatra computes yours, then shows its working for every answer — graha, nakshatra, house, rule, verse — so you can check the reasoning instead of just believing it.</p>
    <div className="cta rise" style={{animationDelay:".28s"}}>
     <a className="btn" href="#demo">Make my kundli</a><a className="btn ghost" href="#grahas">Meet the nine grahas</a></div>
    <p className="liveline rise" style={{animationDelay:".38s"}}><i aria-hidden="true"/><span><b>The nine grahas, right now</b>{now?` · ${now.toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"})}`:""} · 27 nakshatras, 12 signs</span></p>
   </div>
   <figure className="skyframe rise" style={{animationDelay:".16s"}} aria-label="The nine grahas in the sky">
    <Starfield/>
   </figure>
  </div></div>
 </header>

 <section id="kundli" className="beats"><div className="wrap">
  <p className="kicker reveal">What a kundli is</p>
  <h2 className="reveal">Three things to know. <em>That is all.</em></h2>
  <div className="beatgrid">
   <div className="beat marigold reveal"><small>One</small><h3>The sky at your first minute</h3>
    <p>Your birth date, time and place fix exactly where every graha stood. That snapshot is your kundli — nothing is guessed, it is computed.</p></div>
   <div className="beat teal reveal"><small>Two</small><h3>Nine grahas, twelve signs</h3>
    <p>Seven grahas you can see, plus Rahu and Ketu where the Moon's path crosses the Sun's. Each sits in one of twelve signs and one of 27 nakshatras.</p></div>
   <div className="beat terra reveal"><small>Three</small><h3>Rules you can read</h3>
    <p>Classical books state their rules plainly — if this lord sits here, then this. We quote the verse behind every answer, exceptions checked first.</p></div>
  </div>
 </div></section>

 <section id="demo" className="lightdemo"><div className="blobs" aria-hidden="true"><i className="b1"/><i className="b3"/></div><div className="wrap">
  <p className="kicker reveal">Your kundli</p>
  <h2 className="reveal">Make your chart, <em>step by step.</em></h2>
  <p className="lede reveal" style={{marginBottom:36}}>Positions are computed from your inputs. Change any input — chart, rules and answer update instantly.</p>
  {chart&&<div className="summary reveal" aria-label="Chart summary">
   <div><small>Lagna</small><b>{SIGNS[chart.lagna]}</b></div>
   <div><small>Moon nakshatra</small><b>{NAK[chart.moon.nak]} · pada {chart.moon.pada}</b></div>
   <div><small>Dasha at birth</small><b>{chart.dashaLord} · ≈{chart.dashaBalance} yrs</b></div>
   <div><small>{question} lord</small><b>{lord?`${lord.name} · house ${lord.planet.house}`:"—"}</b></div>
  </div>}
  <div className="demo">
   <div className="panel reveal">
    <div className="panelhead"><h3>Birth details</h3><span className="livebadge"><i/>Computed live</span></div>
    <label htmlFor="nm">Name</label><input id="nm" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/>
    <div className="formrow"><div><label htmlFor="dt">Date of birth</label><input id="dt" type="date" value={date} onChange={e=>setDate(e.target.value)}/></div>
    <div><label htmlFor="tm">Time of birth</label><input id="tm" type="time" value={time} disabled={unknown} onChange={e=>setTime(e.target.value)}/></div></div>
    <label style={{display:"flex",gap:10,alignItems:"center",fontSize:14}}>
     <input type="checkbox" checked={unknown} onChange={e=>setUnknown(e.target.checked)} style={{width:"auto"}}/> I don't know my birth time</label>
    <label htmlFor="pl">Place of birth</label>
    <div style={{position:"relative"}}>
     <input id="pl" value={placeQuery} autoComplete="off" placeholder="Type city name — e.g. Mira Road"
      onChange={e=>{setPlaceQuery(e.target.value);setPlaceOpen(true);const m=CITIES.find(c=>c[0].toLowerCase()===e.target.value.trim().toLowerCase());if(m)setCityName(m[0])}}
      onFocus={()=>setPlaceOpen(true)} onBlur={()=>setTimeout(()=>setPlaceOpen(false),150)}/>
     {placeOpen&&suggestions.length>0&&<div role="listbox" aria-label="City suggestions" style={{position:"absolute",left:0,right:0,top:"calc(100% + 6px)",zIndex:30,background:"#fdfbf7",border:"1px solid var(--line)",borderRadius:12,overflow:"hidden",boxShadow:"0 14px 30px rgba(31,27,22,.18)"}}>
      {suggestions.map(c=><button key={c[0]} type="button" role="option" aria-selected={c[0]===placeName} onMouseDown={e=>{e.preventDefault();pickPlace(c)}}
       style={{display:"flex",justifyContent:"space-between",width:"100%",textAlign:"left",background:c[0]===placeName?"rgba(217,164,65,.2)":"transparent",border:0,borderBottom:"1px solid var(--line)",color:"#1f1b16",padding:"11px 14px",font:"inherit",fontSize:14,cursor:"pointer"}}>
       <span>{c[0]}</span><small style={{color:"var(--mut)"}}>{c[1].toFixed(2)}°, {c[2].toFixed(2)}°</small></button>)}
     </div>}
    </div>
    {!exactCity&&placeQuery.trim()&&<><p className="note" style={{marginTop:8}}>No exact city match — pick a suggestion above, or enter coordinates manually (IST assumed):</p>
     <div className="formrow"><div><label htmlFor="mlat">Latitude</label><input id="mlat" inputMode="decimal" placeholder="19.28" value={manualLat} onChange={e=>setManualLat(e.target.value)}/></div>
     <div><label htmlFor="mlon">Longitude</label><input id="mlon" inputMode="decimal" placeholder="72.86" value={manualLon} onChange={e=>setManualLon(e.target.value)}/></div></div>
     {manualValid&&<p className="note" style={{marginTop:8,color:"#96690f"}}>Using manual coordinates for {placeQuery.trim()}.</p>}</>}
    <label>Question</label>
    <div className="seg" role="tablist" aria-label="Question">{["Marriage","Career"].map(q=><button key={q} role="tab" aria-selected={question===q} className={question===q?"on":""} onClick={()=>setQuestion(q)}>{q}</button>)}</div>
    {unknown&&<p className="note" style={{color:"#96690f"}}>Time unknown: lagna and houses are unreliable, so treat house-based rules as provisional. We never guess silently.</p>}
    {chart&&<><svg className="kundli" viewBox="0 0 400 400" style={{marginTop:20}} role="img" aria-label={`North Indian kundli, lagna ${SIGNS[chart.lagna]}`}>
     <rect x="8" y="8" width="384" height="384" fill="none" stroke="#96690f" strokeWidth="1.4"/>
     <path d="M8 8 L392 392 M392 8 L8 392 M200 8 L392 200 L200 392 L8 200 Z" fill="none" stroke="rgba(31,27,22,.3)"/>
     {cells.map(([x,y],i)=>{const sign=(chart.lagna+i)%12;const marks=chart.planets.filter(p=>p.sign===sign).map(p=>SHORT_NAME[p.name]||p.name);
      const focus=i===(question==="Marriage"?6:9);
      return <g key={i}>{(focus||i===0)&&<circle cx={x} cy={y+4} r="27" fill={focus?"rgba(217,164,65,.22)":"rgba(217,164,65,.1)"} stroke={focus?"rgba(150,105,15,.75)":"rgba(150,105,15,.4)"} strokeDasharray="3 4"/>}
      <text x={x} y={y-2} textAnchor="middle" fill={i===0||focus?"#96690f":"#7c7263"} fontSize="13" fontFamily="var(--font-serif),serif">{sign+1}</text>
      {marks.length>0&&<text x={x} y={y+16} textAnchor="middle" fill="#1f1b16" fontSize="11.5" fontWeight="600">{marks.slice(0,2).join(" · ")}</text>}
      {marks.length>2&&<text x={x} y={y+30} textAnchor="middle" fill="#1f1b16" fontSize="11.5" fontWeight="600">{marks.slice(2,4).join(" · ")}</text>}
      {marks.length>4&&<text x={x} y={y+44} textAnchor="middle" fill="#1f1b16" fontSize="11.5" fontWeight="600">{marks.slice(4).join(" · ")}</text>}</g>})}
     <text x="200" y="196" textAnchor="middle" fill="#96690f" fontSize="15" fontFamily="var(--font-serif),serif">{name||"—"}</text>
     <text x="200" y="218" textAnchor="middle" fill="#7c7263" fontSize="11.5">{SIGNS[chart.lagna]}</text>
    </svg>
    <div className="ptable"><div className="prow phead" aria-hidden="true"><span>Planet</span><span>Sign</span><span>Degree</span><span>House</span><span>Nakshatra</span></div>{chart.planets.map(p=><button key={p.name} className={"prow"+(graha===p.name?" on":"")} onClick={()=>setGraha(p.name)}>
      <span>{p.name}</span><span>{SHORT[p.sign]}</span><span>{p.degInSign.toFixed(1)}°</span><span>H{p.house}</span><span>{NAK[p.nak]} · pada {p.pada}</span></button>)}</div>
    <p className="note" style={{marginTop:14}}>Moon nakshatra {NAK[chart.moon.nak]} · pada {chart.moon.pada} → {chart.dashaLord} dasha, ≈{chart.dashaBalance} yrs balance at birth.</p></>}
   </div>
   <div className="reveal">
    {steps.map(([t,p],i)=><button key={t} className={"step"+(step===i?" on":"")} onClick={()=>setStep(i)} aria-expanded={step===i} style={{width:"100%",textAlign:"left",font:"inherit",color:"inherit"}}>
     <span className="n">{i+1}</span><span className="stepmain"><h4>{t}<span className="chev" aria-hidden="true">›</span></h4>{step===i&&<p className="stepbody">{p}</p>}</span></button>)}
    <div className="card answer" style={{marginTop:18}}><span className="tag">Answer · {question.toLowerCase()} · {lord?`${question==="Marriage"?"7th":"10th"} lord ${lord.name} in house ${lord.planet.house}`:""}</span>
     {fired.map(r=><p key={r.id} style={{color:"#1f1b16",fontSize:15.5,marginBottom:10}}>“According to {r.book} {r.verse}: {r.then}.” <span style={{color:"#96690f",fontSize:12.5}}>{r.id} · {r.result} · use: {r.use}</span></p>)}
     {unknown&&<p className="note" style={{color:"#96690f",marginBottom:10}}>Provisional answer: birth time unknown (noon used), so lagna and houses may shift — treat this house-based result as provisional, not final.</p>}
     <p className="note">Weighed with the full chart and current dasha.</p>
     <button className="btn" style={{marginTop:16}} onClick={saveDiary}>Save to prediction diary</button>
     {saved&&<p className="note" style={{marginTop:10,color:"#96690f"}}>{saved}</p>}
    </div>
    {diary.length>0&&<div className="card" style={{marginTop:16}}><span className="tag">Prediction diary · this device</span>
     {diary.map(d=><div key={d.id} className="diaryrow"><span><b>{d.name}</b> · {d.question} · {d.when}<br/><small>{d.summary}</small></span>
      <button className="chip" onClick={()=>delDiary(d.id)} aria-label="Delete diary entry">Delete</button></div>)}
     <p className="note" style={{marginTop:10}}>Your past answers stay visible here, so a new reading can be checked against them.</p></div>}
   </div>
  </div>
 </div></section>

 <section id="rules"><div className="blobs" aria-hidden="true"><i className="b2"/><i className="b1"/></div><div className="wrap">
  <p className="kicker reveal">The rule book</p>
  <h2 className="reveal">Every rule we use, <em>open to search.</em></h2>
  <p className="lede reveal">52 marriage + 58 career rules, from six classical books — every answer cited to its verse.</p>
  <div className="filters reveal">
   <input aria-label="Search rules" placeholder="Search: 7th lord, Venus, wealth, MAR-001…" value={query} onChange={e=>setQuery(e.target.value)}/>
   <select aria-label="Area" value={area} onChange={e=>setArea(e.target.value)}>{["All","Marriage","Career"].map(o=><option key={o}>{o}</option>)}</select>
   <select aria-label="Result" value={result} onChange={e=>setResult(e.target.value)}>{["All","Good","Neutral","Difficult","Mixed"].map(o=><option key={o}>{o}</option>)}</select>
   <select aria-label="Use in app" value={useF} onChange={e=>setUseF(e.target.value)}>{["All","Yes","Careful"].map(o=><option key={o}>{o}</option>)}</select>
   <select aria-label="Book" value={book} onChange={e=>setBook(e.target.value)}>{books.map(o=><option key={o}>{o}</option>)}</select>
  </div>
  <p className="note reveal" style={{margin:"14px 0 20px"}}>Showing {Math.min(shownCount,filtered.length)} of {filtered.length} matching rules (110 total).</p>
  {filtered.length===0?<p className="lede">No rule matches. Clear the search or filters.</p>:
  <div className="grid g2">{filtered.slice(0,shownCount).map(r=><div key={r.id} className="rule">
   <span className="tag">{r.id} · {r.area} · {r.topic}</span><p><b>IF</b> {r.iff}</p><p style={{marginTop:8}}><b>THEN</b> {r.then}</p>
   <p className="src">{r.book} {r.verse} · {r.result} · Use: {r.use} · Check: {r.check}</p></div>)}</div>}
  {shownCount<filtered.length&&<button className="btn ghost" style={{marginTop:26}} onClick={()=>setShownCount(shownCount+18)}>Show more rules ({filtered.length-shownCount} left)</button>}
 </div></section>

 <section id="grahas" className="grahasec"><div className="wrap">
  <p className="kicker reveal">The nine grahas</p>
  <h2 className="reveal">Scroll, and they arrive <em>one by one.</em></h2>
  <p className="lede reveal">Keep scrolling — each graha arrives one by one, and the orbit follows. Seven you can see, two you cannot: Rahu and Ketu, where the Moon's path crosses the Sun's.</p>
  <div className="journey" ref={journeyRef}>
   <div className="jsticky">
    <div className="orbitwrap"><GrahaOrbit selected={GRAHA[jIdx][0]} onSelect={n=>{const i=GRAHA.findIndex(g=>g[0]===n);const j=journeyRef.current;if(j&&i>=0){const dist=j.offsetHeight-innerHeight+62;window.scrollTo({top:j.getBoundingClientRect().top+scrollY-62+(i/(GRAHA.length-1))*dist,behavior:"smooth"})}}}/></div>
    {(()=>{const g=GRAHA[jIdx],pos=chart?.planets.find(x=>x.name===g[0]);return (
    <div className="joverlay" key={g[0]} style={{"--g":GRAHA_COLOUR[g[0]]}}>
     <span className="jnum">{String(jIdx+1).padStart(2,"0")} / 09 · {g[1]}</span>
     <p>Signifies {g[3].toLowerCase()}. Own sign: {g[4]}. Exalted in: {g[5]}.</p>
     {pos&&<div className="jpos"><small>In your chart</small><b>{SIGNS[pos.sign]}</b>
      <span>{pos.degInSign.toFixed(1)}° · house {pos.house} · {NAK[pos.nak]} · pada {pos.pada}</span></div>}
    </div>)})()}
    <div className="jrail" aria-hidden="false">
     <span className="jrail-track"><i ref={railFillRef}/></span>
     {GRAHA.map((g,i)=><button key={g[0]} type="button" aria-label={"Go to "+g[0]}
       className={"jdot"+(jIdx===i?" on":"")} style={{top:(i/(GRAHA.length-1)*100)+"%","--g":GRAHA_COLOUR[g[0]]}}
       onClick={()=>{const j=journeyRef.current;if(j){const dist=j.offsetHeight-innerHeight+62;window.scrollTo({top:j.getBoundingClientRect().top+scrollY-62+(i/(GRAHA.length-1))*dist,behavior:"smooth"})}}}/>)}
    </div>
    <p className="jhint">Scroll — each graha arrives in turn</p>
   </div>
   <div className="sr-only">{GRAHA.map(g=><article key={g[0]}><h3>{g[0]}</h3><p>Signifies {g[3].toLowerCase()}. Own sign: {g[4]}. Exalted in: {g[5]}.</p></article>)}</div>
  </div>
 </div></section>

 <section id="trust"><div className="wrap">
  <p className="kicker reveal">Trust</p>
  <h2 className="reveal">The price comes first, <em>never last.</em></h2>
  <div className="trustgrid">
   <div className="trustlines reveal">
    {[["Bills that grow by the minute","Full price shown first, with a cap you set"],["Answers that contradict themselves","Checked against your saved diary"],["Refund pages that disagree","One plain refund rule"],["“Most accurate” claims","Guidance with its limits stated"],["Claims with no source","Graha, rule and verse, every time"]].map(([a,b])=><div key={a}><span>{a}</span><b>{b}</b></div>)}
   </div>
   <div className="reveal">
    <button className={"accord"+(openSec==="price"?" on":"")} onClick={()=>toggleSec("price")} aria-expanded={openSec==="price"}>
     <span><small>Try it</small><b>Set your own <em>price cap</em></b></span><span className="achev" aria-hidden="true">›</span></button>
    {openSec==="price"&&<div className="card pricecard accordbody" style={{marginTop:16}}>
     <label>Questions: <span className="pricetotal">{questions} × ₹{pricePerQ}</span></label>
     <input type="range" min="1" max="20" value={questions} onChange={e=>setQuestions(+e.target.value)} aria-label="Number of questions"/>
     <label>Your monthly cap: <span className="pricetotal">₹{cap}</span></label>
     <input type="range" min="99" max="2000" step="1" value={cap} onChange={e=>setCap(+e.target.value)} aria-label="Monthly spending cap"/>
     <p style={{marginTop:16,fontSize:16}}>You pay <b className="pricetotal">₹{total}</b>{questions*pricePerQ>cap?` — capped. The other ₹${questions*pricePerQ-cap} is never charged.`:" — no surprises after."}</p>
    </div>}
   </div>
  </div>
 </div></section>

 <section className="closing"><div className="wrap">
  <h2 className="reveal">Ask at 1 am. <em>See why</em> it answered.</h2>
  <p className="lede reveal" style={{marginBottom:28}}>Your chart takes a minute to make, and every answer shows the rule and verse behind it.</p>
  <a className="btn reveal" href="#demo">Make my kundli</a>
 </div></section>


 <footer><div className="wrap">
  <p className="logo" style={{marginBottom:14}}>Nakshatra<b>.</b></p>
  <nav aria-label="Footer" style={{display:"flex",gap:22,flexWrap:"wrap"}}>{nav.map(([h,t])=><a key={h} href={h}>{t}</a>)}</nav>
  <p className="footmeta">nakshatraastrology.vercel.app · graha → nakshatra → house → rule → verse</p>
 </div></footer>
 </>;
}
