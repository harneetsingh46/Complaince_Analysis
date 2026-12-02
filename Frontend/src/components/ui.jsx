import { useEffect } from "react";
import { AlertCircleIcon, CheckCircleIcon, XIcon } from "./Icons";

export const inputClass =
  "w-full rounded-xs border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-950 placeholder:text-neutral-400 transition-colors focus:border-neutral-950 focus:outline-none disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500 dark:border-neutral-800 dark:bg-black dark:text-neutral-100 dark:placeholder:text-neutral-600 dark:focus:border-neutral-300 dark:disabled:bg-neutral-950";

export const labelClass =
  "mb-1.5 block text-xs font-medium text-neutral-700 dark:text-neutral-400";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xs bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-black dark:hover:bg-neutral-200";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xs border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:bg-neutral-900";

export const Spinner = ({ size = "md", className = "" }) => {
  const sizes = {
    sm: "h-4 w-4 border-2",
    md: "h-6 w-6 border-2",
    lg: "h-8 w-8 border-2",
  };
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-current border-t-transparent ${sizes[size]} ${className}`}
    />
  );
};

export const PageLoader = ({ label }) => (
  <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 p-6 text-neutral-600 dark:text-neutral-400">
    <Spinner size="lg" />
    {label && <p className="text-xs tracking-wide">{label}</p>}
  </div>
);

const ALERT_STYLES = {
  error:
    "border-neutral-300 bg-white text-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100",
  success:
    "border-neutral-300 bg-white text-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100",
  info:
    "border-neutral-300 bg-white text-neutral-800 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200",
  warning:
    "border-neutral-300 bg-white text-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100",
};

const ALERT_ACCENT = {
  error: "border-l-2 border-l-neutral-950 dark:border-l-white",
  success: "border-l-2 border-l-neutral-700 dark:border-l-neutral-300",
  info: "border-l-2 border-l-neutral-400 dark:border-l-neutral-600",
  warning: "border-l-2 border-l-neutral-600 dark:border-l-neutral-400",
};

export const Alert = ({ variant = "error", children, action, className = "" }) => (
  <div
    role="alert"
    className={`flex flex-wrap items-center justify-between gap-3 rounded-xs border px-4 py-3 text-sm ${ALERT_STYLES[variant]} ${ALERT_ACCENT[variant]} ${className}`}
  >
    <div className="flex items-start gap-2.5">
      {variant === "success" ? (
        <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-neutral-600 dark:text-neutral-400" />
      ) : (
        <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-neutral-600 dark:text-neutral-400" />
      )}
      <span>{children}</span>
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

const BADGE_TONES = {
  neutral:
    "border-neutral-200 bg-neutral-100 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300",
  strong:
    "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-black",
  outline:
    "border-neutral-300 bg-transparent text-neutral-700 dark:border-neutral-700 dark:text-neutral-300",
};

export const Badge = ({ tone = "neutral", children, className = "" }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-xs border px-2 py-0.5 text-xs font-medium ${BADGE_TONES[tone] || BADGE_TONES.neutral} ${className}`}
  >
    {children}
  </span>
);

export const EmptyState = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-xs border border-dashed border-neutral-300 bg-white px-6 py-14 text-center dark:border-neutral-800 dark:bg-neutral-950">
    {icon && (
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xs border border-neutral-200 bg-neutral-50 text-neutral-500 dark:border-neutral-800 dark:bg-black dark:text-neutral-400">
        {icon}
      </div>
    )}
    <h3 className="text-sm font-semibold text-neutral-950 dark:text-neutral-100">{title}</h3>
    {description && (
      <p className="mt-1 max-w-sm text-sm text-neutral-500 dark:text-neutral-400">{description}</p>
    )}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const Modal = ({ open, onClose, title, subtitle, children, footer }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="fixed inset-0 bg-black/75" onClick={onClose} />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xs border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
          <div>
            <h2 id="modal-title" className="text-base font-semibold text-neutral-950 dark:text-neutral-100">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xs p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-3 border-t border-neutral-200 bg-neutral-50 px-6 py-3.5 dark:border-neutral-800 dark:bg-black">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
