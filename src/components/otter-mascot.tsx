// One shape set reused everywhere the brand mark appears (header, favicons,
// OG image, empty states) — kept simple enough to still read at a 16px tab
// favicon, not just at header/OG sizes.
export default function OtterMascot({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
    >
      <circle cx="50" cy="55" r="38" fill="#A5714C" />
      <circle cx="22" cy="24" r="12" fill="#8B5A34" />
      <circle cx="78" cy="24" r="12" fill="#8B5A34" />
      <circle cx="22" cy="24" r="6" fill="#D9A876" />
      <circle cx="78" cy="24" r="6" fill="#D9A876" />
      <ellipse cx="50" cy="62" rx="26" ry="22" fill="#F1DCC3" />
      <circle cx="38" cy="52" r="5.5" fill="#2A1D14" />
      <circle cx="62" cy="52" r="5.5" fill="#2A1D14" />
      <circle cx="39.5" cy="50" r="1.6" fill="#FFFFFF" />
      <circle cx="63.5" cy="50" r="1.6" fill="#FFFFFF" />
      <ellipse cx="50" cy="64" rx="6" ry="4.5" fill="#2A1D14" />
      <path
        d="M50 68 Q42 76 34 70"
        stroke="#2A1D14"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M50 68 Q58 76 66 70"
        stroke="#2A1D14"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="26" cy="62" rx="6" ry="4" fill="#E8A98C" opacity="0.6" />
      <ellipse cx="74" cy="62" rx="6" ry="4" fill="#E8A98C" opacity="0.6" />
    </svg>
  );
}
