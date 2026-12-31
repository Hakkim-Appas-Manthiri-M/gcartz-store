import { CalendarClock, Clock, Pencil, Trash2, Zap } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import AdminNav from "../../components/admin/AdminNav";
import {
  AdminButton,
  Field,
  Section,
  inputClass,
} from "../../components/admin/AdminUi";
import PageContainer from "../../components/common/PageContainer";
import {
  getAdminPromotions,
  updateFlashSaleSchedule,
  updateGlobalSaleExpiry,
} from "../../services/gameApi";

function toLocalInputValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function formatCountdown(targetIso, nowMs) {
  if (!targetIso) return "";
  const diff = new Date(targetIso).getTime() - nowMs;
  if (diff <= 0) return "Ended";
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return days > 0
    ? `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`
    : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const STATUS_BADGE = {
  live: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/25",
  scheduled: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/25",
  expired: "bg-red-500/15 text-red-300 ring-1 ring-red-500/25",
};

function AdminFlashSales() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [globalExpiry, setGlobalExpiry] = useState("");
  const [savingExpiry, setSavingExpiry] = useState(false);

  const [selectedId, setSelectedId] = useState("");
  const [discount, setDiscount] = useState("85");
  const [startsAt, setStartsAt] = useState(() => toLocalInputValue(Date.now()));
  const [endsAt, setEndsAt] = useState(() =>
    toLocalInputValue(Date.now() + 2 * 24 * 60 * 60 * 1000)
  );
  const [saving, setSaving] = useState(false);

  const loadPromotions = useCallback(async () => {
    try {
      setError("");
      const data = await getAdminPromotions();
      setGames(data.games || []);
      if (data.defaultSaleEndsAt) {
        setGlobalExpiry(toLocalInputValue(data.defaultSaleEndsAt));
      }
    } catch (err) {
      setError(err.message || "Couldn't load flash sale data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchInitial = async () => {
      try {
        const data = await getAdminPromotions();
        if (cancelled) return;
        setGames(data.games || []);
        if (data.defaultSaleEndsAt) {
          setGlobalExpiry(toLocalInputValue(data.defaultSaleEndsAt));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Couldn't load flash sale data.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const paidGames = useMemo(
    () =>
      games.filter((game) => {
        const base = Math.max(Number(game.originalPrice) || 0, Number(game.price) || 0);
        return !game.comingSoon && base > 0;
      }),
    [games]
  );

  const scheduledFlashSales = useMemo(() => {
    const order = { live: 0, scheduled: 1, expired: 2 };
    return games
      .filter((game) => game.flashSale?.active)
      .sort(
        (a, b) =>
          (order[a.flashSaleStatus] ?? 9) - (order[b.flashSaleStatus] ?? 9) ||
          new Date(a.flashSale?.endsAt || 0).getTime() -
            new Date(b.flashSale?.endsAt || 0).getTime()
      );
  }, [games]);

  const selectedGame = useMemo(
    () => paidGames.find((g) => g._id === selectedId) || null,
    [paidGames, selectedId]
  );

  const basePrice = selectedGame
    ? Math.max(Number(selectedGame.originalPrice) || 0, Number(selectedGame.price) || 0)
    : 0;
  const parsedDiscount = Math.max(0, Math.min(99, Math.round(Number(discount) || 0)));
  const previewFlashPrice =
    basePrice > 0 && parsedDiscount > 0
      ? Math.round(basePrice * (1 - parsedDiscount / 100))
      : basePrice;

  const applyDurationPreset = (hours) => {
    const startDate = startsAt ? new Date(startsAt) : new Date(nowMs);
    const baseMs = Number.isNaN(startDate.getTime()) ? nowMs : startDate.getTime();
    setStartsAt(toLocalInputValue(baseMs));
    setEndsAt(toLocalInputValue(baseMs + hours * 60 * 60 * 1000));
  };

  const handleSaveGlobalExpiry = async (clear = false) => {
    try {
      setSavingExpiry(true);
      const iso = clear ? null : new Date(globalExpiry).toISOString();
      const data = await updateGlobalSaleExpiry(iso);
      toast.success(data.message || "Sale expiration updated.");
      window.dispatchEvent(new Event("gcartz:flash-sale-updated"));
      await loadPromotions();
    } catch (err) {
      toast.error(err.message || "Couldn't update sale expiration.");
    } finally {
      setSavingExpiry(false);
    }
  };

  const handleScheduleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedId) {
      toast.error("Please select a paid game first.");
      return;
    }

    try {
      setSaving(true);
      const data = await updateFlashSaleSchedule(selectedId, {
        active: true,
        discount: parsedDiscount,
        startsAt: startsAt ? new Date(startsAt).toISOString() : new Date().toISOString(),
        endsAt: new Date(endsAt).toISOString(),
      });
      toast.success(data.message || "Flash sale scheduled.");
      window.dispatchEvent(new Event("gcartz:flash-sale-updated"));
      await loadPromotions();
    } catch (err) {
      toast.error(err.message || "Couldn't schedule flash sale.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (game) => {
    setSelectedId(game._id);
    setDiscount(String(game.flashSale?.discount || 85));
    setStartsAt(toLocalInputValue(game.flashSale?.startsAt || nowMs));
    setEndsAt(
      toLocalInputValue(game.flashSale?.endsAt || nowMs + 2 * 24 * 60 * 60 * 1000)
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRemove = async (game) => {
    try {
      await updateFlashSaleSchedule(game._id, { active: false });
      toast.success(`Removed ${game.title} from flash sales.`);
      window.dispatchEvent(new Event("gcartz:flash-sale-updated"));
      await loadPromotions();
    } catch (err) {
      toast.error(err.message || "Couldn't remove flash sale.");
    }
  };

  return (
    <div className="pb-20">
      <PageContainer className="pt-8 sm:pt-12">
        <div>
          <p className="!text-[12px] font-bold uppercase tracking-[0.22em] text-brand-400">
            Admin
          </p>
          <h1 className="gz-display mt-1 text-3xl font-black text-white sm:text-4xl">
            Flash Sales
          </h1>
          <p className="mt-2 !text-[14px] text-slate-400">
            Schedule exclusive limited-time discounts (for example, 85% off for 2 days even when the regular sale is 70% off). The live sidebar card updates automatically.
          </p>
        </div>

        <AdminNav />

        {error && (
          <p className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 !text-[14px] text-red-200">
            {error}
          </p>
        )}

        <div className="mt-6 space-y-6">
          {/* Global regular sale expiration */}
          <Section
            title="Regular Sale Expiration"
            description="When this date passes, all regular discounted paid games automatically revert to their full normal price."
          >
            <div className="flex flex-wrap items-end gap-3">
              <Field label="All normal discounts expire on" className="w-full max-w-xs">
                <input
                  type="datetime-local"
                  value={globalExpiry}
                  onChange={(e) => setGlobalExpiry(e.target.value)}
                  className={inputClass}
                />
              </Field>

              <AdminButton
                onClick={() => handleSaveGlobalExpiry(false)}
                disabled={savingExpiry || !globalExpiry}
              >
                <CalendarClock className="size-4" />
                {savingExpiry ? "Applying..." : "Apply to discounted games"}
              </AdminButton>

              <AdminButton
                variant="outline"
                onClick={() => handleSaveGlobalExpiry(true)}
                disabled={savingExpiry}
              >
                Clear expiry
              </AdminButton>
            </div>
          </Section>

          {/* Schedule flash sale */}
          <Section
            title="Schedule Exclusive Flash Sale"
            description="Flash sale pricing overrides the game's normal sale price only during the selected window — without changing its saved regular discount."
          >
            <form onSubmit={handleScheduleSubmit} className="grid gap-5 md:grid-cols-2">
              <Field label="Select Game" required className="md:col-span-2">
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className={inputClass}
                  required
                >
                  <option value="">Choose a paid game...</option>
                  {paidGames.map((game) => (
                    <option key={game._id} value={game._id}>
                      {game.title} ({game.contentType || "Base Game"}) — Normal{" "}
                      {game.discount > 0
                        ? `${formatPrice(game.price)} (-${game.discount}%)`
                        : formatPrice(game.price)}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Exclusive Flash Sale Discount (%)"
                hint="Example: enter 85 for -85% off even if normal sale is -70%."
                required
              >
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className={inputClass}
                  required
                />
              </Field>

              <div className="flex flex-col justify-center rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]">
                <p className="!text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Price Preview
                </p>
                {selectedGame ? (
                  <div className="mt-2 flex flex-wrap items-center gap-3 !text-[13px]">
                    <span className="text-slate-400">
                      Base: <strong className="text-slate-200">{formatPrice(basePrice)}</strong>
                    </span>
                    <span className="text-slate-400">
                      Normal Sale:{" "}
                      <strong className="text-slate-200">
                        {formatPrice(selectedGame.price)}
                        {selectedGame.discount > 0 ? ` (-${selectedGame.discount}%)` : ""}
                      </strong>
                    </span>
                    <span className="rounded-md bg-brand-600/20 px-2 py-0.5 font-bold text-brand-300">
                      Flash: {formatPrice(previewFlashPrice)} (-{parsedDiscount}%)
                    </span>
                  </div>
                ) : (
                  <p className="mt-1 !text-[12px] text-slate-500">
                    Select a game to compare base, normal sale, and flash sale prices.
                  </p>
                )}
              </div>

              <Field label="Start Date & Time" required>
                <input
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  className={inputClass}
                  required
                />
              </Field>

              <Field label="End Date & Time" required>
                <input
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                  className={inputClass}
                  required
                />
              </Field>

              <div className="flex flex-wrap items-center gap-2 md:col-span-2">
                <span className="!text-[12px] font-semibold text-slate-400">
                  Quick duration:
                </span>
                {[
                  { label: "+12 Hours", hours: 12 },
                  { label: "+24 Hours", hours: 24 },
                  { label: "+2 Days", hours: 48 },
                  { label: "+7 Days", hours: 168 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyDurationPreset(preset.hours)}
                    className="rounded-lg bg-white/[0.06] px-3 py-1.5 !text-[12px] font-semibold text-slate-200 transition hover:bg-white/[0.12]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="md:col-span-2">
                <AdminButton type="submit" disabled={saving || !selectedId}>
                  <Zap className="size-4" />
                  {saving ? "Saving..." : "Save Flash Sale"}
                </AdminButton>
              </div>
            </form>
          </Section>

          {/* Active & Scheduled list */}
          <Section
            title="Scheduled Flash Sales"
            description="Only live flash sales appear in the sidebar. When the timer reaches zero, the game automatically returns to its normal sale price."
          >
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="h-20 animate-pulse rounded-xl bg-white/[0.04]" />
                ))}
              </div>
            ) : scheduledFlashSales.length === 0 ? (
              <p className="rounded-xl bg-white/[0.02] p-8 text-center !text-[14px] text-slate-400">
                No flash sales scheduled yet. Pick a game above to launch one.
              </p>
            ) : (
              <ul className="divide-y divide-white/[0.07] rounded-xl bg-gz-surface ring-1 ring-white/[0.06]">
                {scheduledFlashSales.map((game) => {
                  const base = Math.max(
                    Number(game.originalPrice) || 0,
                    Number(game.price) || 0
                  );
                  const fsDisc = Number(game.flashSale?.discount) || 0;
                  const fsPrice = Math.round(base * (1 - fsDisc / 100));
                  const status = game.flashSaleStatus || "inactive";
                  const countdownTarget =
                    status === "scheduled"
                      ? game.flashSale?.startsAt
                      : game.flashSale?.endsAt;

                  return (
                    <li
                      key={game._id}
                      className="flex flex-wrap items-center gap-4 p-4"
                    >
                      <img
                        src={game.portraitImage || game.image}
                        alt=""
                        className="h-[72px] w-[54px] shrink-0 rounded-lg bg-gz-card object-cover ring-1 ring-white/[0.08]"
                      />

                      <div className="min-w-0 flex-1 basis-60">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate !text-[15px] font-bold text-white">
                            {game.title}
                          </p>
                          <span
                            className={`rounded-md px-2 py-0.5 !text-[10px] font-bold uppercase tracking-[0.08em] ${STATUS_BADGE[status] || "bg-white/10 text-slate-300"}`}
                          >
                            {status}
                          </span>
                        </div>

                        <p className="mt-1 !text-[12px] text-slate-400">
                          {game.contentType || "Base Game"} · Normal{" "}
                          {formatPrice(game.price)}
                          {game.discount > 0 ? ` (-${game.discount}%)` : ""} →{" "}
                          <strong className="text-brand-300">
                            Flash {formatPrice(fsPrice)} (-{fsDisc}%)
                          </strong>
                        </p>

                        <p className="mt-1 flex items-center gap-1.5 font-mono !text-[11px] text-slate-400">
                          <Clock className="size-3.5 text-brand-400" />
                          {status === "scheduled" ? "Starts in " : "Ends in "}
                          {formatCountdown(countdownTarget, nowMs)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <AdminButton
                          variant="ghost"
                          className="!h-10 !px-4"
                          onClick={() => handleEdit(game)}
                        >
                          <Pencil className="size-3.5" />
                          Edit
                        </AdminButton>

                        <AdminButton
                          variant="danger"
                          className="!h-10 !px-4"
                          onClick={() => handleRemove(game)}
                        >
                          <Trash2 className="size-3.5" />
                          Remove
                        </AdminButton>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>
        </div>
      </PageContainer>
    </div>
  );
}

export default AdminFlashSales;
