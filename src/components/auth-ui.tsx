import OtterMascot from "@/components/otter-mascot";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";

export const authInputClass =
  "w-full border border-border rounded-btn px-3.5 py-3 text-sm bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 min-h-[44px]";

export const authButtonClass =
  "bg-primary hover:bg-primary-hover text-on-primary font-semibold py-3 px-5 rounded-btn transition-colors disabled:opacity-60 min-h-[44px]";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="lg:grid lg:grid-cols-2 lg:min-h-[calc(100vh-10rem)]">
      <aside
        aria-hidden="true"
        className="hidden lg:flex flex-col justify-center gap-8 bg-secondary/40 border-r border-border px-16 py-12"
      >
        <OtterMascot pose="wave" size={140} />
        <div>
          <p className="font-heading text-3xl font-semibold text-text-primary max-w-sm">
            Barang bekas kakak tingkat, rezeki adik tingkat.
          </p>
          <ul className="mt-6 flex flex-col gap-3 text-text-primary/80">
            <li>Khusus civitas akademika Unsoed</li>
            <li>Deal langsung lewat WhatsApp</li>
            <li>Tanpa biaya admin</li>
          </ul>
        </div>
      </aside>
      <div className="max-w-sm mx-auto w-full px-4 py-12 sm:py-16 lg:flex lg:flex-col lg:justify-center">
        <h1 className="font-heading text-2xl font-semibold text-center mb-1">{title}</h1>
        {subtitle && <p className="text-text-secondary text-sm text-center mb-8">{subtitle}</p>}
        {children}
        {footer && <div className="mt-6 text-center text-sm text-text-secondary">{footer}</div>}
      </div>
    </div>
  );
}

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export function AuthField({ id, label, hint, error, type, ...inputProps }: AuthFieldProps) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";

  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-text-secondary">
        {label}
      </label>
      <div className={isPassword ? "relative" : undefined}>
        <input
          id={id}
          type={isPassword && revealed ? "text" : type}
          className={isPassword ? `${authInputClass} pr-12` : authInputClass}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          {...inputProps}
        />
        {isPassword && (
          /* The label carries the state, so no aria-pressed: announcing both
             "ditekan" and "sembunyikan" says the same thing twice. */
          <button
            type="button"
            onClick={() => setRevealed((shown) => !shown)}
            aria-label={revealed ? "Sembunyikan password" : "Tampilkan password"}
            className="absolute right-0 top-0 h-full w-11 flex items-center justify-center text-text-secondary"
          >
            <PasswordEye revealed={revealed} />
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-text-secondary">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-warning text-xs">
          {error}
        </p>
      )}
    </div>
  );
}

function PasswordEye({ revealed }: { revealed: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {revealed ? (
        <>
          <path d="M3 3l18 18" />
          <path d="M10.6 10.6a3 3 0 0 0 4.24 4.24" />
          <path d="M9.9 5.2A9.9 9.9 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.22 4.04" />
          <path d="M6.24 6.24A17.3 17.3 0 0 0 2 12s3.6 7 10 7a9.9 9.9 0 0 0 4.02-.83" />
        </>
      ) : (
        <>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}

/**
 * A native select, matching AuthField's shape. The option list is painted by the
 * browser, so it follows the theme through `color-scheme` in globals.css rather
 * than through classes here.
 */
export function SelectField<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  labels,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly T[];
  labels?: Record<T, string>;
  placeholder: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-text-secondary">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={authInputClass}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {labels ? `${option} — ${labels[option]}` : option}
          </option>
        ))}
      </select>
    </div>
  );
}

export function AuthAlert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-warning text-sm">
      {children}
    </p>
  );
}

export function AuthNotice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-secondary/30 border border-border rounded-card p-4 text-center">
      <p className="text-text-primary font-medium">{title}</p>
      <div className="text-text-secondary text-sm mt-1">{children}</div>
    </div>
  );
}
