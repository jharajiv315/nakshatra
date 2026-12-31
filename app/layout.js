import "./globals.css";
import {Fraunces,Inter} from "next/font/google";
// Self-hosted at build time (no Google Fonts @import waterfall), swap = no invisible text.
const serif=Fraunces({subsets:["latin"],display:"swap",variable:"--font-serif",axes:["opsz"]});
const sans=Inter({subsets:["latin"],display:"swap",variable:"--font-sans"});
const title="Nakshatra — Astrology that shows its reasoning";
const description="Explainable Vedic astrology demo. Every answer traced Graha → Nakshatra → House → Rule → Verse.";
const url="https://nakshatraastrology.vercel.app";
const image=url+"/og-image.png";
export const metadata={
  metadataBase:new URL(url),
  title,description,
  openGraph:{title,description,url,siteName:"Nakshatra",type:"website",images:[{url:image,width:1200,height:630,alt:"Nakshatra — Astrology that shows its reasoning"}]},
  twitter:{card:"summary_large_image",title,description,images:[image]}
};
export const viewport={themeColor:"#070a24",width:"device-width",initialScale:1};
export default function RootLayout({children}){return <html lang="en" className={serif.variable+" "+sans.variable}><body>{children}</body></html>}
