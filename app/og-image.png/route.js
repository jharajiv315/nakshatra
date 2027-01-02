import { ImageResponse } from "next/og";
export const runtime = "edge";
export function GET() {
  const stars = Array.from({length:170},(_,i)=>({x:(i*173+41)%1200,y:(i*97+23)%630,s:i%11===0?3:(i%3)+1,o:0.25+(i%6)/11}));
  const ticks = Array.from({length:12},(_,i)=>i*30);
  return new ImageResponse(
    (<div style={{width:"100%",height:"100%",display:"flex",position:"relative",background:"#0b0d14",color:"#eef0f5",fontFamily:"serif",overflow:"hidden"}}>
      {stars.map((st,i)=>(<div key={i} style={{position:"absolute",left:st.x,top:st.y,width:st.s,height:st.s,borderRadius:"50%",background:i%9===0?"#d9a441":"#eef0f5",opacity:st.o,display:"flex"}}/>))}
      {/* line-drawn kundli motif: square, diagonals, diamond, zodiac circle */}
      <div style={{position:"absolute",right:64,top:79,width:472,height:472,border:"1px solid rgba(217,164,65,.75)",display:"flex"}}/>
      <div style={{position:"absolute",right:64,top:79,width:472,height:472,display:"flex",transform:"rotate(45deg) scale(0.707)",border:"1px solid rgba(238,240,245,.35)"}}/>
      <div style={{position:"absolute",right:118,top:133,width:364,height:364,borderRadius:"50%",border:"1px solid rgba(238,240,245,.28)",display:"flex"}}/>
      <div style={{position:"absolute",right:196,top:211,width:208,height:208,borderRadius:"50%",border:"1px solid rgba(217,164,65,.45)",display:"flex"}}/>
      {ticks.map((a,i)=>(<div key={i} style={{position:"absolute",right:296,top:311,width:2,height:14,background:"rgba(217,164,65,.8)",display:"flex",transform:`rotate(${a}deg) translateY(-182px)`,transformOrigin:"center"}}/>))}
      <div style={{position:"absolute",right:290,top:305,width:14,height:14,borderRadius:"50%",background:"#d9a441",display:"flex"}}/>
      <div style={{display:"flex",flexDirection:"column",padding:"84px 80px",zIndex:2,maxWidth:760}}>
        <div style={{display:"flex",fontFamily:"sans-serif",fontSize:23,color:"#a3a9b8"}}>Vedic astrology, explained</div>
        <div style={{display:"flex",fontSize:104,fontWeight:500,marginTop:26,letterSpacing:-2}}>Nakshatra</div>
        <div style={{display:"flex",width:72,height:2,background:"#d9a441",marginTop:30,marginBottom:30}}/>
        <div style={{display:"flex",fontSize:46,fontWeight:400,lineHeight:1.18}}>Astrology that shows its reasoning.</div>
        <div style={{display:"flex",fontFamily:"monospace",fontSize:24,color:"#a3a9b8",marginTop:40}}>Graha → Nakshatra → House → Rule → Verse</div>
        <div style={{display:"flex",fontFamily:"monospace",fontSize:21,color:"#7a8296",marginTop:64}}>nakshatraastrology.vercel.app</div>
      </div>
    </div>),
    {width:1200,height:630}
  );
}
