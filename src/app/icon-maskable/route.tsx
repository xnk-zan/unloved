import { ImageResponse } from "next/og";

// Android may crop a maskable icon to a circle, so the monogram sits inside the
// safe zone (80% of the canvas) and the tint runs edge to edge behind it.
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
          fontSize: 240,
          fontWeight: 700,
          fontFamily: "serif",
        }}
      >
        U
      </div>
    ),
    { width: 512, height: 512 }
  );
}
