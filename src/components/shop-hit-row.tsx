import Link from "next/link";
import Image from "next/image";
import { sellerLabel } from "@/lib/format";
import { shopStatus } from "@/lib/shop-hours";
import ShopStatusBadge from "@/components/shop-status-badge";
import VerifiedBadge from "@/components/verified-badge";
import type { Profile } from "@/lib/types";

export type ShopHit = Pick<
  Profile,
  "id" | "nama" | "slug" | "shop_name" | "avatar_url" | "email_verified_at"
> &
  Partial<Pick<Profile, "opening_hours" | "vacation_until">>;

export default function ShopHitRow({ shop }: { shop: ShopHit }) {
  const title = sellerLabel(shop);

  return (
    <Link
      href={`/toko/${shop.slug}`}
      className="pressable flex items-center gap-3 p-3 rounded-card border border-border bg-surface hover:shadow-soft transition-shadow min-h-[44px]"
    >
      <span className="relative w-11 h-11 rounded-full overflow-hidden bg-border/40 shrink-0">
        {shop.avatar_url ? (
          <Image src={shop.avatar_url} alt="" fill sizes="44px" className="object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-heading text-lg text-text-secondary">
            {title.charAt(0).toUpperCase()}
          </span>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 min-w-0">
          <span className="truncate font-medium text-text-primary">{title}</span>
          {shop.email_verified_at && <VerifiedBadge />}
        </span>
        {shop.shop_name?.trim() && (
          <span className="block truncate text-xs text-text-secondary">oleh {shop.nama}</span>
        )}
      </span>

      <ShopStatusBadge status={shopStatus(shop)} />
    </Link>
  );
}
