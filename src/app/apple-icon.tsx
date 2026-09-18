import { ImageResponse } from "next/og";
import { OtterOgSvg } from "@/lib/otter-og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS crops home-screen icons to its own rounded shape and never adds padding,
// so this keeps the otter clear of the corners itself.
export default function AppleIcon() {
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
        <OtterOgSvg size={140} />
      </div>
    ),
    size
  );
}
