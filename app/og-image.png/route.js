import { ImageResponse } from "next/og";
export const runtime = "edge";
export function GET() {
  const ticks = Array.from({length:27},(_,i)=>i*(360/27));
  return new ImageResponse(
    (<div style={{width:"100%",height:"100%",display:"flex",position:"relative",background:"#faf5ea",color:"#221c14",fontFamily:"serif",overflow:"hidden"}}>
      {/* marigold / teal / terracotta colour fields, light like the site */}
      <div style={{position:"absolute",right:-180,top:-220,width:640,height:640,borderRadius:"50%",background:"radial-gradient(circle,rgba(232,163,61,.75),rgba(232,163,61,0) 70%)",display:"flex"}}/>
      <div style={{position:"absolute",left:-220,bottom:-280,width:560,height:560,borderRadius:"50%",background:"radial-gradient(circle,rgba(20,102,96,.4),rgba(20,102,96,0) 70%)",display:"flex"}}/>
      <div style={{position:"absolute",right:120,bottom:-200,width:420,height:420,borderRadius:"50%",background:"radial-gradient(circle,rgba(192,91,46,.45),rgba(192,91,46,0) 70%)",display:"flex"}}/>
      {/* halo disc + kundli diamond + nakshatra ring */}
      <div style={{position:"absolute",right:118,top:99,width:432,height:432,borderRadius:"50%",background:"radial-gradient(circle,#f3c26b 0%,#e8a33d 58%,rgba(232,163,61,0) 72%)",display:"flex"}}/>
      <div style={{position:"absolute",right:154,top:135,width:360,height:360,border:"2px solid rgba(34,28,20,.55)",display:"flex",transform:"rotate(45deg) scale(0.707)"}}/>
      <div style={{position:"absolute",right:154,top:135,width:360,height:360,border:"2px solid rgba(34,28,20,.4)",display:"flex"}}/>
      <div style={{position:"absolute",right:196,top:177,width:276,height:276,borderRadius:"50%",border:"2px solid rgba(20,102,96,.55)",display:"flex"}}/>
      {ticks.map((a,i)=>(<div key={i} style={{position:"absolute",right:333,top:314,width:3,height:16,background:"#9e2b25",display:"flex",transform:`rotate(${a}deg) translateY(-150px)`,transformOrigin:"center"}}/>))}
      <div style={{position:"absolute",right:326,top:307,width:16,height:16,borderRadius:"50%",background:"#9e2b25",display:"flex"}}/>
      <div style={{display:"flex",flexDirection:"column",padding:"84px 80px",zIndex:2,maxWidth:720}}>
        <div style={{display:"flex",fontFamily:"sans-serif",fontSize:23,fontWeight:600,letterSpacing:3,color:"#146660"}}>VEDIC ASTROLOGY, EXPLAINED</div>
        <div style={{display:"flex",fontSize:104,fontWeight:600,marginTop:24,letterSpacing:-2}}>Nakshatra</div>
        <div style={{display:"flex",width:72,height:4,background:"#c05b2e",marginTop:28,marginBottom:28}}/>
        <div style={{display:"flex",fontSize:46,fontWeight:400,lineHeight:1.18}}>Your birth sky, read out loud.</div>
        <div style={{display:"flex",fontFamily:"sans-serif",fontSize:24,color:"#4c4438",marginTop:36}}>Graha → Nakshatra → House → Rule → Verse</div>
        <div style={{display:"flex",fontFamily:"sans-serif",fontSize:21,color:"#6d6353",marginTop:56}}>nakshatraastrology.vercel.app</div>
      </div>
    </div>),
    {width:1200,height:630}
  );
}
