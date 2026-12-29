/**
 * Epic-style age rating card shown inside the right purchase sidebar.
 */
function AgeRatingCard({ rating }) {
  const code = rating?.code || "16+";
  const label = rating?.label || `PEGI ${code.replace("+", "")}`;
  const descriptors =
    rating?.descriptors || "In-Game Purchases, Online Interaction";

  const badgeTone =
    code === "18+"
      ? "bg-red-600 text-white"
      : code === "16+"
        ? "bg-orange-500 text-white"
        : code === "12+"
          ? "bg-amber-400 text-black"
          : "bg-emerald-500 text-black";

  return (
    <div className="rounded-xl border border-white/[0.12] bg-gz-card p-3.5">
      <div className="flex items-start gap-3">
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-md font-black !text-[15px] leading-none shadow ${badgeTone}`}
        >
          {code}
        </span>

        <div className="min-w-0">
          <p className="!text-[13px] font-bold leading-4 text-white">{label}</p>
          <p className="mt-1 !text-[11px] leading-4 text-slate-400">
            {descriptors}
          </p>
        </div>
      </div>
    </div>
  );
}

export default AgeRatingCard;
