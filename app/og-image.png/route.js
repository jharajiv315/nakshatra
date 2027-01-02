import { ImageResponse } from "next/og";
export const runtime = "edge";
export function GET() {
  const stars = Array.from({length:140},(_,i)=>({x:(i*173)%1200,y:(i*97)%630,s:(i%3)+1,o:0.35+(i%6)/10}));
  return new ImageResponse(
    (<div style={{width:"100%",height:"100%",display:"flex",position:"relative",background:"linear-gradient(135deg,#0d0817,#241239 60%,#0d0817)",color:"#f3ead9",fontFamily:"serif",overflow:"hidden"}}>
      {stars.map((st,i)=>(<div key={i} style={{position:"absolute",left:st.x,top:st.y,width:st.s,height:st.s,borderRadius:"50%",background:"#ffeecf",opacity:st.o,display:"flex"}}/>))}
      <div style={{position:"absolute",right:-70,top:55,width:520,height:520,borderRadius:"50%",border:"2px solid rgba(201,163,92,.8)",display:"flex"}}/>
      <div style={{position:"absolute",right:0,top:125,width:380,height:380,borderRadius:"50%",border:"1px solid rgba(150,130,220,.7)",display:"flex"}}/>
      <div style={{position:"absolute",right:70,top:195,width:240,height:240,borderRadius:"50%",border:"1px solid rgba(201,163,92,.6)",display:"flex"}}/>
      <div style={{position:"absolute",right:176,top:301,width:28,height:28,borderRadius:"50%",background:"#e9a13b",display:"flex"}}/>
      <div style={{display:"flex",flexDirection:"column",padding:"80px",zIndex:2}}>
        <div style={{display:"flex",fontFamily:"sans-serif",fontSize:24,letterSpacing:3,fontWeight:700,color:"#e9a13b"}}>IT'S 1 AM. WHO DO YOU ASK?</div>
        <div style={{display:"flex",fontSize:96,fontWeight:700,marginTop:18}}>Nakshatra.</div>
        <div style={{display:"flex",width:140,height:4,background:"#e9a13b",marginTop:22,marginBottom:26}}/>
        <div style={{display:"flex",fontSize:54,fontWeight:700}}>Astrology that shows</div>
        <div style={{display:"flex",fontSize:54,fontWeight:700,color:"#e9a13b"}}>its reasoning.</div>
        <div style={{display:"flex",fontFamily:"sans-serif",fontSize:28,color:"#d8cbe8",marginTop:36}}>Graha → Nakshatra → House → Rule → Verse</div>
        <div style={{display:"flex",fontFamily:"sans-serif",fontSize:22,fontWeight:700,color:"#bdb0cc",marginTop:52}}>nakshatraastrology.vercel.app</div>
      </div>
    </div>),
    {width:1200,height:630}
  );
}
