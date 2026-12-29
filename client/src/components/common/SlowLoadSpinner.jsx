import { useEffect, useState } from "react";

/**
 * Epic-Games-style "Loading" indicator shown over skeletons only when a
 * request takes longer than `delayMs` (default 1.2s). Fast loads show only
 * the clean aligned skeleton without flashing a spinner.
 */
function SlowLoadSpinner({ delayMs = 1200, label = "Loading" }) {
  const [visible, setVisible] = useState(delayMs <= 0);

  useEffect(() => {
    if (delayMs <= 0) return undefined;

    const timer = window.setTimeout(() => setVisible(true), delayMs);

    return () => window.clearTimeout(timer);
  }, [delayMs]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-4"
    >
      <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-[#131317]/92 px-5 py-2.5 shadow-[0_14px_40px_-8px_rgba(0,0,0,0.85)] backdrop-blur-md">
        <span
          aria-hidden="true"
          className="size-4 shrink-0 animate-spin rounded-full border-2 border-white/15 border-t-brand-400"
        />
        <span className="!text-[12px] font-semibold tracking-[0.06em] text-slate-100">
          {label}
        </span>
      </div>
    </div>
  );
}

export default SlowLoadSpinner;
