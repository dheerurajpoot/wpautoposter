import { ImageResponse } from "next/og";

export const alt = "WPAutoPoster – Autonomous WordPress SEO & 6-Agent Publishing Engine";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #162033 0%, #0d1526 65%, #162033 100%)",
          color: "#ffffff",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
          position: "relative",
        }}
      >
        {/* Top Row: Brand Pill & Verified Badge */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "14px",
                background: "linear-gradient(135deg, #facc15 0%, #f97316 55%, #ef4444 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: 900,
                color: "#162033",
              }}
            >
              WP
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "28px", fontWeight: 800, letterSpacing: "-0.02em" }}>
                WPAutoPoster
              </span>
              <span style={{ fontSize: "14px", color: "#93a6c0" }}>wpautoposter.com</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 20px",
              borderRadius: "9999px",
              background: "rgba(22, 163, 74, 0.18)",
              border: "1px solid rgba(110, 231, 183, 0.35)",
              color: "#6ee7b7",
              fontSize: "16px",
              fontWeight: 700,
            }}
          >
            <span>RankMath 85+ Guaranteed</span>
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "980px" }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "7px 16px",
              borderRadius: "9999px",
              background: "rgba(242, 122, 46, 0.18)",
              border: "1px solid rgba(242, 122, 46, 0.45)",
              color: "#ffba8c",
              fontSize: "15px",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            6-Agent Autonomous WordPress Publishing
          </div>

          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#ffffff",
              display: "flex",
              flexWrap: "wrap",
            }}
          >
            <span>Publish 100+ Rank-Ready Articles on&nbsp;</span>
            <span style={{ color: "#f27a2e" }}>Autopilot</span>
          </div>

          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#c5d1e3",
              maxWidth: "880px",
              display: "flex",
            }}
          >
            Turn keywords into fact-checked long-form WordPress articles with AI WebP visuals, FAQ schema, and drip scheduling — zero plugins needed.
          </div>
        </div>

        {/* Bottom Feature Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "22px",
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
            fontSize: "17px",
            color: "#d8e1ee",
            fontWeight: 600,
          }}
        >
          <div style={{ display: "flex", gap: "28px" }}>
            <span>1. SERP &amp; Intent</span>
            <span>2. Fact Research</span>
            <span>3. Long-Form Draft</span>
            <span>4. WebP Art</span>
            <span>5. 8 QA Gates</span>
            <span>6. WP REST Dispatch</span>
          </div>
          <span style={{ color: "#93c5fd" }}>3 Free Articles Trial →</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
