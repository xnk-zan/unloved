"use client";

import { useEffect } from "react";

/**
 * Chrome will not offer to install a PWA without a service worker that handles
 * fetch, so this is what makes the install prompt appear at all — the offline
 * fallback is the bonus, not the point.
 */
export default function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    // Registering after load keeps it off the critical path for first paint.
    const register = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);

  return null;
}
