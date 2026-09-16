const SIZES = {
  sm: { wrapper: "text-[11px] px-1.5 py-0.5 gap-0.5", icon: 10 },
  md: { wrapper: "text-xs px-2 py-1 gap-1", icon: 12 },
} as const;

export default function VerifiedBadge({
  size = "sm",
  label = "Terverifikasi",
}: {
  size?: keyof typeof SIZES;
  label?: string;
}) {
  const { wrapper, icon } = SIZES[size];

  return (
    <span
      title={`Email kampus ${label.toLowerCase()}`}
      className={`inline-flex items-center rounded-full bg-secondary/50 text-primary-dark font-semibold whitespace-nowrap ${wrapper}`}
    >
      <svg width={icon} height={icon} viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
        <path d="M8 0.8l1.9 1.4 2.3-.2.7 2.2 1.9 1.3-1 2.1 1 2.1-1.9 1.3-.7 2.2-2.3-.2L8 15.2l-1.9-1.4-2.3.2-.7-2.2L1.2 10.5l1-2.1-1-2.1 1.9-1.3.7-2.2 2.3.2L8 .8zm3.1 5.2l-1-1-2.9 2.9-1.3-1.3-1 1L6.2 10l4.9-4z" />
      </svg>
      {label}
    </span>
  );
}
