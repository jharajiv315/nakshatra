"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import dynamic from "next/dynamic";
// Three.js is decorative: load it after first paint, never in First Load JS.
const Starfield=dynamic(()=>import("../components/Starfield"),{ssr:false,loading:()=><div className="starfield starfallback" aria-hidden="true"/>});
const GrahaOrbit=dynamic(()=>import("../components/GrahaOrbit"),{ssr:false,loading:()=><div className="orbitfallback" aria-hidden="true"/>});
import RULES from "./rules.json";

const SIGNS=["Mesha · Aries","Vrishabha · Taurus","Mithuna · Gemini","Karka · Cancer","Simha · Leo","Kanya · Virgo","Tula · Libra","Vrishchika · Scorpio","Dhanu · Sagittarius","Makara · Capricorn","Kumbha · Aquarius","Meena · Pisces"];
const SHORT=["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const NAK=["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"];
const LORDS=["Mangala","Shukra","Budha","Chandra","Surya","Budha","Shukra","Mangala","Guru","Shani","Shani","Guru"];
const OWN={Surya:[4],Chandra:[3],Mangala:[0,7],Budha:[2,5],Guru:[8,11],Shukra:[1,6],Shani:[9,10],Rahu:[],Ketu:[]};
const EXALT={Surya:0,Chandra:1,Mangala:9,Budha:5,Guru:3,Shukra:11,Shani:6};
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
 [intro,setIntro]=useState(0),[openSec,setOpenSec]=useState(""); const progressRef=useRef(null);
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
  const jio=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)setGraha(en.target.dataset.graha)}),{rootMargin:"-46% 0px -46% 0px"});
  document.querySelectorAll(".jstep").forEach(el=>jio.observe(el));
  return()=>{destroyed=true;document.removeEventListener("click",onAnchorClick);io.disconnect();jio.disconnect();if(raf)cancelAnimationFrame(raf);lenis?.destroy()}},[]);
 // Intro: mounted only by JS (content is SSR-visible without it), draws the
 // kundli in hairlines for ~1.4s, lifts away, click skips. Reduced motion: never shown.
 useEffect(()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  setIntro(1);const t1=setTimeout(()=>setIntro(2),3000),t2=setTimeout(()=>setIntro(0),3950);
  return()=>{clearTimeout(t1);clearTimeout(t2)}},[]);
 // Scroll progress hairline + hero sky parallax (subtle, rAF-throttled).
 useEffect(()=>{let raf=null;const onScroll=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=null;
   const max=document.documentElement.scrollHeight-innerHeight;
   if(progressRef.current)progressRef.current.style.transform=`scaleX(${max>0?Math.min(scrollY/max,1):0})`;
   document.documentElement.style.setProperty("--sy",String(Math.min(scrollY,900)))})};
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
 const nav=[["#demo","Kundli demo"],["#rules","110 rules"],["#grahas","Grahas"],["#trust","Trust"],["#build","How it's built"],["#roadmap","Roadmap"]];

 return <>
 <div className="progressbar" aria-hidden="true"><i ref={progressRef}/></div>
 {intro>0&&<div className={"intro"+(intro===2?" lift":"")} aria-hidden="true" onClick={()=>{setIntro(2);setTimeout(()=>setIntro(0),900)}}>
  <div className="irays" aria-hidden="true"/><div className="ihalo" aria-hidden="true"/><div className="istars"><i className="istar" style={{left:"8%",top:"14%",animationDelay:"0.1s"}}/><i className="istar" style={{left:"18%",top:"72%",animationDelay:"0.5s"}}/><i className="istar" style={{left:"28%",top:"26%",animationDelay:"0.9s"}}/><i className="istar" style={{left:"38%",top:"84%",animationDelay:"0.3s"}}/><i className="istar" style={{left:"46%",top:"10%",animationDelay:"0.7s"}}/><i className="istar" style={{left:"58%",top:"88%",animationDelay:"0.2s"}}/><i className="istar" style={{left:"66%",top:"18%",animationDelay:"1.1s"}}/><i className="istar" style={{left:"76%",top:"76%",animationDelay:"0.6s"}}/><i className="istar" style={{left:"86%",top:"30%",animationDelay:"0.4s"}}/><i className="istar" style={{left:"92%",top:"62%",animationDelay:"0.8s"}}/><i className="istar" style={{left:"12%",top:"44%",animationDelay:"1.3s"}}/><i className="istar" style={{left:"88%",top:"88%",animationDelay:"0.15s"}}/><i className="istar" style={{left:"52%",top:"60%",animationDelay:"1.5s"}}/><i className="istar" style={{left:"70%",top:"46%",animationDelay:"0.95s"}}/><i className="istar" style={{left:"24%",top:"52%",animationDelay:"0.35s"}}/><i className="istar" style={{left:"96%",top:"12%",animationDelay:"0.55s"}}/></div>
  <div className="iorbit io1"/><div className="iorbit io2"/>
  <span className="iplanet ip-surya"/><span className="iplanet ip-guru"/><span className="iplanet ip-shani"><i/></span><span className="iplanet ip-chandra"/><span className="iplanet ip-mangala"/><span className="iplanet ip-shukra"/>
  <svg viewBox="0 0 200 200">
   <rect className="draw" pathLength="1" x="14" y="14" width="172" height="172"/>
   <path className="draw d2" pathLength="1" d="M14 14 L186 186 M186 14 L14 186"/>
   <path className="draw d3" pathLength="1" d="M100 14 L186 100 L100 186 L14 100 Z"/>
   <circle className="draw brass d4" pathLength="1" cx="100" cy="100" r="34"/>
   <circle className="icore" cx="100" cy="100" r="2.4" fill="#d9a441"/>
  </svg>
  <div className="ilotus" aria-hidden="true"><i/><i/><i/><i/><i/></div><p className="iname">Nakshatra</p><small className="iskip">tap to skip</small>
 </div>}
 <nav className="topnav"><div className="wrap navin"><a className="logo" href="#top">Nakshatra<b>.</b></a>
  <div className="links">{nav.map(([h,t])=><a key={h} href={h}>{t}</a>)}</div>
  <div style={{display:"flex",gap:10,alignItems:"center"}}>
   <a className="btn navcta" href="#demo">Try the demo</a>
   <button className="burger" aria-label="Menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?"Close":"Menu"}</button>
  </div></div>
  {menu&&<div className="mobilemenu">{nav.map(([h,t])=><a key={h} href={h} onClick={()=>setMenu(false)}>{t}</a>)}</div>}
 </nav>

 <header className="hero" id="top"><div className="wrap">
  <div className="herogrid">
   <div>
    <p className="herokicker rise">Nakshatra — <b>Vedic astrology, explained</b></p>
    <h1 className="rise" style={{animationDelay:".08s"}}>The sky at your first breath, <em>with its working shown.</em></h1>
    <p className="lede rise" style={{animationDelay:".18s"}}>Your kundli is a map of that exact minute — the sky, folded flat. Nakshatra computes it, then traces every answer: graha, nakshatra, house, rule, verse. You can check the reasoning, not just believe it.</p>
    <div className="cta rise" style={{animationDelay:".28s"}}>
     <a className="btn" href="#demo">Make my kundli</a><a className="btn ghost" href="#grahas">Meet the nine grahas</a></div>
   </div>
   <figure className="skyframe rise" style={{animationDelay:".16s"}}>
    <Starfield/>
    <figcaption className="skycaption"><span><b>The nine grahas</b> · live sky</span><span>27 nakshatras · 12 signs</span></figcaption>
   </figure>
  </div>
  <div className="herostats rise" style={{animationDelay:".4s"}}>
   <div><b>9</b><span>grahas, computed live from your birth details</span></div>
   <div><b>27</b><span>nakshatras, pada by pada</span></div>
   <div><b>110</b><span>classical rules, each cited to its verse</span></div>
   <div><b>₹0</b><span>surprise bills — price first, cap set by you</span></div>
  </div>
 </div></header>

 <section id="demo" className="lightdemo"><div className="wrap">
  <p className="chapter reveal"><b>01</b> Explainable kundli — working demo</p>
  <h2 className="reveal">Your chart. <em>Every step shown.</em></h2>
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
     <p className="note" style={{marginTop:10}}>Diary + consistency check is a gap existing astrology apps do not fill — your past answers stay visible, so the AI cannot quietly contradict itself.</p></div>}
   </div>
  </div>
 </div></section>

 <section id="rules"><div className="wrap">
  <p className="chapter reveal"><b>02</b> Rule engine</p>
  <h2 className="reveal">All 110 rules. <em>Search them.</em></h2>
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
  <p className="chapter reveal"><b>03</b> The nine grahas — scroll through the sky</p>
  <h2 className="reveal">Nine movers.<br/><em>One sky, turning.</em></h2>
  <p className="lede reveal">Keep scrolling — each graha arrives one by one, and the orbit follows. Seven you can see, two you cannot: Rahu and Ketu, where the Moon's path crosses the Sun's.</p>
  <div className="journey">
   <div className="jsticky">
    <div className="orbitwrap"><GrahaOrbit selected={graha} onSelect={setGraha}/><div className="orbitcaption"><span>Scroll — each graha arrives in turn</span><span>{graha} · tap to select</span></div></div>
    <div className="chips">{GRAHA.map(g=><button key={g[0]} className={"chip"+(graha===g[0]?" on":"")} onClick={()=>setGraha(g[0])}>{g[0]}</button>)}</div>
   </div>
   <div className="jsteps">
    {GRAHA.map((g,i)=>{const pos=chart?.planets.find(x=>x.name===g[0]);return (
     <article key={g[0]} data-graha={g[0]} className={"jstep"+(graha===g[0]?" on":"")}>
      <span className="jnum">{String(i+1).padStart(2,"0")} / 09 · {g[1]}</span>
      <h3>{g[0]}</h3>
      <p>Signifies {g[3].toLowerCase()}. Own sign: {g[4]}. Exalted in: {g[5]}.</p>
      {pos&&<div className="jpos"><small>In your chart</small><b>{SIGNS[pos.sign]}</b>
       <span>{pos.degInSign.toFixed(1)}° · house {pos.house} · {NAK[pos.nak]} · pada {pos.pada}</span></div>}
     </article>)})}
   </div>
  </div>
 </div></section>

 <section id="trust"><div className="wrap">
  <p className="chapter reveal"><b>04</b> Trust, as a feature</p>
  <h2 className="reveal">Price first. <em>Cap set by you.</em></h2>
  <div className="trustgrid">
   <div className="reveal"><table><tbody>
    {[["Bill grows per minute","Full price first + your cap"],["AI contradicts itself","Checked against saved diary"],["Refund pages disagree","One plain refund rule"],["“Most accurate” claims","Guidance, never guaranteed"],["No source for a claim","Graha → rule → verse, always"]].map(([a,b])=><tr key={a}><td>{a}</td><td><b>{b}</b></td></tr>)}
   </tbody></table></div>
   <div className="card pricecard reveal"><h3>Try the price cap</h3>
    <label>Questions: <span className="pricetotal">{questions} × ₹{pricePerQ}</span></label>
    <input type="range" min="1" max="20" value={questions} onChange={e=>setQuestions(+e.target.value)} aria-label="Number of questions"/>
    <label>Your monthly cap: <span className="pricetotal">₹{cap}</span></label>
    <input type="range" min="99" max="2000" step="1" value={cap} onChange={e=>setCap(+e.target.value)} aria-label="Monthly spending cap"/>
    <p style={{marginTop:16,fontSize:16}}>You pay <b className="pricetotal">₹{total}</b>{questions*pricePerQ>cap?` — capped. The other ₹${questions*pricePerQ-cap} is never charged.`:" — no surprises after."}</p>
    <p style={{marginTop:8}}>Price first, cap set by you — never a surprise bill.</p>
   </div>
  </div>
 </div></section>

 <section id="build"><div className="wrap">
  <button className={"accord reveal"+(openSec==="build"?" on":"")} onClick={()=>toggleSec("build")} aria-expanded={openSec==="build"}>
   <span><small>05 · How it's built</small><b>Code calculates. <em>AI only explains.</em></b></span><span className="achev" aria-hidden="true">›</span></button>
  {openSec==="build"&&<div className="buildlist accordbody">
   {[["Ephemeris","Swiss Ephemeris, sidereal, Lahiri ayanamsha — precise planetary positions for every chart."],
     ["Our engine","Nakshatra/pada, D9/D10, Vimshottari dasha, Ashtakoota matching, yogas and drishti."],
     ["Backend","FastAPI + PostgreSQL/pgvector. Chart JSON in, approved rules retrieved, LLM explains, verifier rejects invented planets/dates."],
     ["Frontend","Next.js + React, SVG kundli, 3D graha orbit, smooth scroll — this page."],
     ["Safety","Spending caps set by you, consent and deletion controls, private by design."],
     ["Reasoning","Every answer shows its chain — graha, nakshatra, house, rule and verse."]].map(([t,p],i)=>
   <div className="buildrow" key={t}><h3><span>{String(i+1).padStart(2,"0")}</span>{t}</h3><p>{p}</p></div>)}
  </div>}
 </div></section>

 <section id="roadmap"><div className="wrap">
  <button className={"accord reveal"+(openSec==="roadmap"?" on":"")} onClick={()=>toggleSec("roadmap")} aria-expanded={openSec==="roadmap"}>
   <span><small>06 · Roadmap</small><b>Demo → proof → <em>MVP.</em></b></span><span className="achev" aria-hidden="true">›</span></button>
  {openSec==="roadmap"&&<div className="road accordbody">
   {[["01","Demo","Explainable kundli, cited rules and prediction diary."],
     ["02","Proof","Precise ephemeris, verified charts and reviewed rules."],
     ["03","MVP","Accounts, family charts, D1/D9, dasha, matching, cited AI chat, PDF, price-first payments."],
     ["04","Trust","Human astrologers, prediction diary, Hindi first, sharing-led growth, diaspora."]].map(([n,t,p])=><div key={t}><h3><span>{n}</span>{t}</h3><p>{p}</p></div>)}
  </div>}
  <div className="closing">
   <h2 className="reveal">Ask at 1 am. <em>See why</em> it answered.</h2>
   <a className="btn reveal" href="#demo" style={{marginTop:10}}>Try the demo</a>
  </div>
 </div></section>

 <footer><div className="wrap">
  <p className="logo" style={{marginBottom:14}}>Nakshatra<b>.</b></p>
  <nav aria-label="Footer" style={{display:"flex",gap:22,flexWrap:"wrap"}}>{nav.map(([h,t])=><a key={h} href={h}>{t}</a>)}</nav>
  <p className="footmeta">nakshatraastrology.vercel.app · graha → nakshatra → house → rule → verse</p>
 </div></footer>
 </>;
}
