import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000",
          borderRadius: 14,
        }}
      >
        <div
          style={{
            fontSize: 56,
            fontWeight: 700,
            lineHeight: 1,
            marginTop: -8,
            backgroundImage:
              "linear-gradient(90deg, #db2777, #6366f1, #5eead4)",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          s
        </div>
      </div>
    ),
    size,
  );
}
