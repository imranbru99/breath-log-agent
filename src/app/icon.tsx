import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 16,
          border: "2px solid #1b6f9e",
        }}
      >
        <div style={{ width: 10, height: 10, background: "#3aa0d8", borderRadius: 99, display: "flex" }} />
      </div>
    ),
    size,
  );
}
