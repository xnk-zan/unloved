import type { InputHTMLAttributes, ReactNode } from "react";

export const authInputClass =
  "w-full border border-border rounded-btn px-3.5 py-3 text-sm bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 min-h-[44px]";

export const authButtonClass =
  "bg-primary hover:bg-primary-dark text-text-primary font-semibold py-3 px-5 rounded-btn transition-colors disabled:opacity-60 min-h-[44px]";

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
    <div className="max-w-sm mx-auto w-full px-4 py-12 sm:py-16">
      <h1 className="font-heading text-2xl font-semibold text-center mb-1">{title}</h1>
      {subtitle && <p className="text-text-secondary text-sm text-center mb-8">{subtitle}</p>}
      {children}
      {footer && <div className="mt-6 text-center text-sm text-text-secondary">{footer}</div>}
    </div>
  );
}

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export function AuthField({ id, label, hint, error, ...inputProps }: AuthFieldProps) {
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-text-secondary">
        {label}
      </label>
      <input
        id={id}
        className={authInputClass}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...inputProps}
      />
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
