export const DAYS = [
  { id: "sen", label: "Senin" },
  { id: "sel", label: "Selasa" },
  { id: "rab", label: "Rabu" },
  { id: "kam", label: "Kamis" },
  { id: "jum", label: "Jumat" },
  { id: "sab", label: "Sabtu" },
  { id: "min", label: "Minggu" },
] as const;

export type DayId = (typeof DAYS)[number]["id"];
export type OpeningHours = Partial<Record<DayId, [string, string]>>;

const EN_TO_ID: Record<string, DayId> = {
  Mon: "sen",
  Tue: "sel",
  Wed: "rab",
  Thu: "kam",
  Fri: "jum",
  Sat: "sab",
  Sun: "min",
};

// Purwokerto is WIB. Reading the clock in a fixed zone keeps the badge correct
// whether it renders on a server in Virginia or a phone set to another zone.
const ZONE = "Asia/Jakarta";

function jakartaNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const day = EN_TO_ID[get("weekday")];
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));
  return { day, minutes };
}

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** null when the seller never filled the schedule in. */
export function isOpenNow(hours: OpeningHours | null | undefined): boolean | null {
  if (!hours || Object.keys(hours).length === 0) return null;

  const { day, minutes } = jakartaNow();
  if (!day) return null;

  const today = hours[day];
  if (!today) return false;

  const [open, close] = [toMinutes(today[0]), toMinutes(today[1])];
  // a close time at or before the open time means the shop runs past midnight
  return close <= open ? minutes >= open || minutes < close : minutes >= open && minutes < close;
}

/** YYYY-MM-DD in WIB, which is what a `date` column compares against. */
export function jakartaToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(new Date());
}

/** YYYY-MM-DD, `days` before today in WIB. */
export function jakartaDaysAgo(days: number) {
  const then = new Date(Date.now() - days * 86400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(then);
}

export function isOnVacation(vacationUntil: string | null | undefined): boolean {
  if (!vacationUntil) return false;
  return vacationUntil >= jakartaToday();
}

export function formatHours(hours: OpeningHours | null | undefined) {
  if (!hours) return [];
  return DAYS.filter((d) => hours[d.id]).map((d) => ({
    label: d.label,
    range: `${hours[d.id]![0]} - ${hours[d.id]![1]}`,
  }));
}

export type ShopStatus = "buka" | "tutup" | "libur" | "tidak-diatur";

/**
 * The single answer to "can I reach this seller right now", derived from the
 * schedule rather than stored. A stored flag goes stale — a seller who marks
 * the shop closed tonight and forgets leaves it dark all week — while a
 * schedule cannot.
 *
 * "tidak-diatur" is not a failure state. Most sellers here are students with
 * one jacket to sell, not shops with opening hours, and calling them closed
 * because they left the schedule blank would be wrong. Callers render nothing
 * for it.
 */
export function shopStatus(shop: {
  opening_hours?: OpeningHours | null;
  vacation_until?: string | null;
}): ShopStatus {
  if (isOnVacation(shop.vacation_until)) return "libur";

  const open = isOpenNow(shop.opening_hours);
  if (open === null) return "tidak-diatur";
  return open ? "buka" : "tutup";
}

/** Today's range in WIB, or null when the seller does not open today. */
export function hoursToday(hours: OpeningHours | null | undefined): [string, string] | null {
  if (!hours) return null;

  const { day } = jakartaNow();
  return (day && hours[day]) || null;
}
