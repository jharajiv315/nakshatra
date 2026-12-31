import "./globals.css";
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
export default function RootLayout({children}){return <html lang="en"><body>{children}</body></html>}
