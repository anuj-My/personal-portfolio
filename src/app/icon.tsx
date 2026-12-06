import { ImageResponse } from "next/og";
import { MarkSvg } from "./_og/mark";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

// the monoline A from the logo, lilac on warm black
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0e0e0d", borderRadius: 14 }}>
        <MarkSvg size={36} />
      </div>
    ),
    size,
  );
}
