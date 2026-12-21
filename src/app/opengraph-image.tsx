import { ImageResponse } from "next/og";

export const alt = "Abuja Connect Spot — verified dating, real dates";
export const size = { width: 1200, height: 630 } as const;
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFF9F6",
          color: "#2A1620",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              width: "18px",
              height: "18px",
              borderRadius: "999px",
              backgroundColor: "#A8325F",
            }}
          />
          <div style={{ fontSize: "26px", fontWeight: 700, letterSpacing: "-0.02em" }}>
            Abuja Connect Spot
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ display: "flex", fontSize: "78px", fontWeight: 800, letterSpacing: "-0.05em" }}>
            Meet someone real.
          </div>
          <div style={{ display: "flex", fontSize: "78px", color: "#A8325F", fontStyle: "italic" }}>
            Go on a real date.
          </div>
          <div style={{ display: "flex", fontSize: "30px", color: "#6B5660", marginTop: "10px" }}>
            Verification-first dating in Abuja and beyond.
          </div>
        </div>

        <div style={{ display: "flex", gap: "14px" }}>
          {["Selfie-verified", "Human-reviewed", "Private by default"].map((label) => (
            <div
              key={label}
              style={{
                display: "flex",
                padding: "12px 22px",
                borderRadius: "999px",
                border: "1px solid rgba(168,50,95,0.24)",
                backgroundColor: "#FFFFFF",
                color: "#8E2A51",
                fontSize: "22px",
                fontWeight: 600,
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
