import { ImageResponse } from "next/og";
import { site } from "@/lib/site";
import { clash } from "./_og/font";

export const alt = "Anuj Maurya, web developer. Websites people remember.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// the hero, as a poster: warm black, paper and lilac type
export default async function Image() {
  const font = await clash();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "radial-gradient(ellipse 90% 60% at 50% 115%, #3a2a66 0%, #0e0e0d 70%)",
          color: "#eceae4",
          fontFamily: "Clash",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 30 }}>
          <div style={{ display: "flex" }}>
            anuj<span style={{ color: "#c4a8ff" }}>builds</span>
            <span style={{ color: "#9c9890" }}>.dev</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 128, lineHeight: 0.92, letterSpacing: -2 }}>
          <span>WEBSITES</span>
          <span style={{ alignSelf: "flex-end" }}>PEOPLE</span>
          <span style={{ color: "#c4a8ff" }}>REMEMBER.</span>
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#bebab2" }}>{site.title}</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Clash", data: await font, weight: 600, style: "normal" }] },
  );
}
