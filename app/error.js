"use client";
export default function Error({reset}){return <div style={{minHeight:"100svh",display:"grid",placeItems:"center",background:"#070a24",color:"#efeae2",fontFamily:"system-ui",padding:24,textAlign:"center"}}>
<div><h1 style={{fontFamily:"Georgia,serif",fontWeight:400}}>Something broke.</h1>
<p style={{color:"#b9b4c9",margin:"14px 0 24px"}}>Not your chart — our code. Try again.</p>
<button onClick={reset} style={{background:"#c9a35c",border:0,padding:"13px 26px",borderRadius:999,fontWeight:600,cursor:"pointer"}}>Try again</button></div></div>}
