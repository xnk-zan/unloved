import Image from "next/image";

const POSES = {
  face: "/Logo-no-text.webp",
  phone: "/mascot/phone.png",
  box: "/mascot/box.png",
  wave: "/mascot/wave.png",
  search: "/mascot/search.png",
  megaphone: "/mascot/megaphone.png",
  study: "/mascot/study.png",
  sign: "/mascot/sign.png",
  lying: "/mascot/lying.png",
} as const;

export type OtterPose = keyof typeof POSES;

export default function OtterMascot({
  size = 32,
  pose = "face",
  className = "",
}: {
  size?: number;
  pose?: OtterPose;
  className?: string;
}) {
  return (
    <Image
      src={POSES[pose]}
      alt=""
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    />
  );
}
