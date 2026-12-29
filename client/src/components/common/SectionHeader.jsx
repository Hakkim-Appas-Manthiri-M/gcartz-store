import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Epic-style section header: bold title with a chevron link,
 * optional muted description underneath.
 */
function SectionHeader({ eyebrow, title, description, link }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 !text-[11px] font-bold uppercase tracking-[0.2em] text-brand-400">
            {eyebrow}
          </p>
        )}

        {link ? (
          <Link
            to={link.to}
            className="group inline-flex items-center gap-1 text-white"
          >
            <h2 className="gz-display text-[19px] font-bold tracking-tight sm:text-2xl">
              {title}
            </h2>
            <ChevronRight className="mt-0.5 size-5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
          </Link>
        ) : (
          <h2 className="gz-display text-xl font-bold tracking-tight text-white sm:text-2xl">
            {title}
          </h2>
        )}

        {description && (
          <p className="mt-1 hidden max-w-xl !text-[13px] leading-5 text-slate-500 sm:block">
            {description}
          </p>
        )}
      </div>

      {link && (
        <Link
          to={link.to}
          className="hidden shrink-0 rounded-lg border border-white/15 px-4 py-2 sm:block !text-[12px] font-bold text-slate-200 transition hover:border-white/40 hover:bg-white/[0.06] hover:text-white"
        >
          {link.label}
        </Link>
      )}
    </div>
  );
}

export default SectionHeader;
