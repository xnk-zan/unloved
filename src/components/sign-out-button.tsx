"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function SignOutButton({
  className = "hidden sm:inline-flex items-center px-3 py-2.5 rounded-btn text-sm text-warning hover:bg-border/30 transition-colors min-h-[44px]",
}: {
  className?: string;
}) {
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <button onClick={handleSignOut} className={className} type="button">
      Keluar
    </button>
  );
}
