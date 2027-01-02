"use client";
export default function Error({reset}){return <div style={{minHeight:"100svh",display:"grid",placeItems:"center",background:"#0b0d14",color:"#eef0f5",fontFamily:"system-ui",padding:24,textAlign:"center"}}>
<div><h1 style={{fontFamily:"Georgia,serif",fontWeight:400}}>Something broke.</h1>
<p style={{color:"#a3a9b8",margin:"14px 0 24px"}}>Not your chart — our code. Try again.</p>
<button onClick={reset} style={{background:"#d9a441",color:"#07080d",border:0,padding:"12px 24px",borderRadius:9,fontWeight:600,cursor:"pointer"}}>Try again</button></div></div>}
