import { ImageResponse } from "next/og";
import { clash } from "./_og/font";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// placeholder mark until the logo is chosen: a lowercase "a" on a lilac tile
export default async function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#c4a8ff", borderRadius: 0, color: "#0e0e0d", fontSize: 150, fontFamily: "Clash", paddingBottom: 22 }}>
        a
      </div>
    ),
    { ...size, fonts: [{ name: "Clash", data: await clash(), weight: 600, style: "normal" }] },
  );
}
