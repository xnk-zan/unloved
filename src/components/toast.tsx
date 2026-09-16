"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

type Tone = "ok" | "error";
type Toast = { id: number; tone: Tone; message: string };

const ToastContext = createContext<(message: string, tone?: Tone) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const show = useCallback((message: string, tone: Tone = "ok") => {
    const id = nextId.current++;
    setToasts((prev) => [...prev, { id, tone, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Above the tab bar, and announced without stealing focus. */}
      <div
        role="status"
        aria-live="polite"
        className="fixed left-0 right-0 bottom-0 z-[80] pb-tabbar sm:pb-4 px-4 pointer-events-none
                   flex flex-col items-center gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-toast-in pointer-events-auto max-w-sm w-full rounded-card px-4 py-3 shadow-lift text-sm font-medium
              ${
                t.tone === "error"
                  ? "bg-warning text-white"
                  : "bg-surface-raised border border-border text-text-primary"
              }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
