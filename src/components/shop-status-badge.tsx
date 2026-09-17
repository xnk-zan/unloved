import type { ShopStatus } from "@/lib/shop-hours";

const TONE: Record<
  Exclude<ShopStatus, "tidak-diatur">,
  { label: string; tint: string; ink: string; dot: string }
> = {
  buka: { label: "Buka", tint: "bg-success/15", ink: "text-success", dot: "bg-success" },
  tutup: {
    label: "Tutup",
    tint: "bg-border/50",
    ink: "text-text-secondary",
    dot: "bg-text-secondary",
  },
  libur: { label: "Libur", tint: "bg-warning/15", ink: "text-warning", dot: "bg-warning" },
};

/**
 * Renders nothing when the seller never set a schedule, which is the common
 * case — see shopStatus(). `onPhoto` swaps the tint for a near-opaque surface,
 * because a 15% tint over a product photo is unreadable.
 */
export default function ShopStatusBadge({
  status,
  onPhoto,
}: {
  status: ShopStatus;
  onPhoto?: boolean;
}) {
  if (status === "tidak-diatur") return null;

  const { label, tint, ink, dot } = TONE[status];
  const background = onPhoto ? "bg-surface/90 backdrop-blur-sm" : tint;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${background} ${ink}`}
    >
      <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
