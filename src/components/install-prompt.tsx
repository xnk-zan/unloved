"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * Chrome/Android only fires beforeinstallprompt if we call preventDefault()
 * and hold onto the event — otherwise the browser shows its own mini-infobar
 * instead of our button, or nothing at all on a second visit.
 */
export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) {
    return (
      <p className="rounded-btn bg-secondary/20 text-success font-medium px-4 py-3 text-sm">
        Sudah terpasang di perangkatmu.
      </p>
    );
  }

  if (!deferredPrompt) return null;

  return (
    <button
      onClick={async () => {
        await deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        setDeferredPrompt(null);
      }}
      className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-on-primary font-semibold text-sm px-5 py-3 rounded-btn shadow-soft transition-colors duration-200 min-h-[44px]"
    >
      Pasang UnLoved Sekarang
    </button>
  );
}
