import { ImageResponse } from "next/og";

// Chrome wants both a 192 and a 512 icon before it will offer to install.
export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#E8B4B8",
          color: "#2D2A26",
          fontSize: 128,
          fontWeight: 700,
          fontFamily: "serif",
        }}
      >
        U
      </div>
    ),
    { width: 192, height: 192 }
  );
}
