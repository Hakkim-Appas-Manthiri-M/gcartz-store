/**
 * Epic-style age rating card shown inside the right purchase sidebar.
 * - 18+ / PEGI 18: Red tile with white number and black PEGI bar
 * - Below 18+ (3+, 7+, 12+, 16+): Crisp white & black poster badge
 */
function AgeRatingCard({ rating }) {
  const rawCode = String(rating?.code || "16+").trim();
  const numeric = Number.parseInt(rawCode.replace(/\D/g, ""), 10);
  const isMature = Number.isFinite(numeric) ? numeric >= 18 : rawCode.includes("18");
  const displayNum = Number.isFinite(numeric)
    ? isMature
      ? String(numeric)
      : `${numeric}+`
    : rawCode;

  const label =
    rating?.label?.trim() ||
    (isMature ? `PEGI ${numeric || 18}` : rawCode.endsWith("+") ? rawCode : `${rawCode}+`);
  const descriptors =
    rating?.descriptors?.trim() || "In-Game Purchases, Online Interaction";

  return (
    <div className="rounded-xl border border-white/[0.12] bg-gz-card p-3.5">
      <div className="flex items-center gap-3.5">
        {isMature ? (
          <div className="flex h-[52px] w-[42px] shrink-0 flex-col overflow-hidden rounded-[3px] border border-white/80 bg-[#d92027] text-center shadow">
            <span className="flex flex-1 items-center justify-center font-black !text-[20px] leading-none text-white">
              {displayNum}
            </span>
            <span className="bg-black py-[3px] !text-[8px] font-extrabold uppercase tracking-[0.08em] text-white">
              PEGI
            </span>
          </div>
        ) : (
          <div className="flex h-[52px] w-[42px] shrink-0 flex-col overflow-hidden rounded-[3px] border border-white bg-white text-center shadow">
            <span className="bg-black py-[3px] !text-[7px] font-extrabold uppercase tracking-[0.1em] text-white">
              PEGI
            </span>
            <span className="flex flex-1 items-center justify-center font-black !text-[17px] leading-none text-black">
              {displayNum}
            </span>
          </div>
        )}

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
