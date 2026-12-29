/** Small building blocks shared by the admin pages. */

export const inputClass =
  "h-11 w-full rounded-lg border border-white/[0.1] bg-gz-surface px-3.5 !text-[14px] text-white outline-none transition placeholder:text-slate-600 focus:border-brand-500/70 focus:ring-2 focus:ring-brand-500/20";

export const textareaClass =
  "w-full rounded-lg border border-white/[0.1] bg-gz-surface p-3.5 !text-[14px] leading-6 text-white outline-none transition placeholder:text-slate-600 focus:border-brand-500/70 focus:ring-2 focus:ring-brand-500/20";

export function Section({ title, description, children, id }) {
  return (
    <section
      id={id}
      className="scroll-mt-24 rounded-2xl bg-gz-card p-5 ring-1 ring-white/[0.06] sm:p-7"
    >
      <h2 className="gz-display text-xl font-bold text-white">{title}</h2>

      {description && (
        <p className="mt-1.5 !text-[13px] leading-6 text-slate-400">
          {description}
        </p>
      )}

      <div className="mt-6">{children}</div>
    </section>
  );
}

export function Field({ label, hint, error, required, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 flex items-center gap-1 !text-[13px] font-semibold text-slate-200">
        {label}
        {required && <span className="text-brand-400">*</span>}
      </span>

      {children}

      {hint && !error && (
        <span className="mt-1.5 block !text-[12px] leading-5 text-slate-500">
          {hint}
        </span>
      )}

      {error && (
        <span className="mt-1.5 block !text-[12px] text-red-400">{error}</span>
      )}
    </label>
  );
}

export function Toggle({ label, hint, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-white/[0.03] p-3.5 ring-1 ring-white/[0.06] transition hover:bg-white/[0.06]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 size-4 shrink-0 accent-[#0074e4]"
      />

      <span className="min-w-0">
        <span className="block !text-[13px] font-semibold text-white">
          {label}
        </span>

        {hint && (
          <span className="mt-0.5 block !text-[12px] leading-5 text-slate-500">
            {hint}
          </span>
        )}
      </span>
    </label>
  );
}

export function AdminButton({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  const styles = {
    primary: "bg-brand-600 text-white hover:bg-brand-500",
    ghost: "bg-white/[0.08] text-white hover:bg-white/[0.14]",
    danger: "bg-red-600/90 text-white hover:bg-red-500",
    outline:
      "border border-white/[0.18] text-slate-200 hover:border-white/40 hover:bg-white/[0.05]",
  };

  return (
    <button
      type="button"
      {...props}
      className={[
        "inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 !text-[13px] font-bold transition disabled:cursor-not-allowed disabled:opacity-60",
        styles[variant],
        className,
      ].join(" ")}
    >
      {children}
    </button>
  );
}
