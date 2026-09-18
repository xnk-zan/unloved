import { ImageResponse } from "next/og";
import { OtterOgSvg } from "@/lib/otter-og";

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
        }}
      >
        <OtterOgSvg size={150} />
      </div>
    ),
    { width: 192, height: 192 }
  );
}
