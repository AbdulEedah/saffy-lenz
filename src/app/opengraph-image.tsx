import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/config/site";

export const alt = SITE_CONFIG.fullTitle;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#141413", color: "#f3f1ec", fontFamily: "serif", border: "1px solid #3a3835" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 6, color: "#a8a49c", textTransform: "uppercase" }}>
          <span>Monochrome Atelier</span>
          <span>Lagos / London</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 210, lineHeight: 1, letterSpacing: 18 }}>SAFFY</div>
          <div style={{ marginTop: 24, fontSize: 34, color: "#a8a49c", maxWidth: 900 }}>{SITE_CONFIG.tagline}</div>
        </div>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, color: "#a8a49c", textTransform: "uppercase" }}>
          Portrait · Wedding · Editorial
        </div>
      </div>
    ),
    size,
  );
}
