import { ImageResponse } from "next/og";

export const alt =
  "Sebastian Andersson, full-stack developer in Östersund, Sweden";
export const size = { width: 1200, height: 630 };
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
          justifyContent: "flex-end",
          alignItems: "flex-end",
          padding: 80,
          background: "#000",
        }}
      >
        <div
          style={{
            fontSize: 200,
            fontWeight: 700,
            lineHeight: 1,
            backgroundImage:
              "linear-gradient(90deg, #db2777, #6366f1, #5eead4)",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          sebastian
        </div>
        <div style={{ fontSize: 44, color: "#a3a3a3", marginTop: 24 }}>
          Full-stack developer · Östersund, Sweden
        </div>
      </div>
    ),
    size,
  );
}
