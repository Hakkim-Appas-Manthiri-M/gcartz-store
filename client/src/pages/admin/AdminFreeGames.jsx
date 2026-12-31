import { Clock, Gift, Pencil, Trash2 } from "lucide-react";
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
import { getAdminPromotions, updateFreeSchedule } from "../../services/gameApi";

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
  ended: "bg-red-500/15 text-red-300 ring-1 ring-red-500/25",
};

function AdminFreeGames() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [selectedId, setSelectedId] = useState("");
  const [freeFrom, setFreeFrom] = useState(() => toLocalInputValue(Date.now()));
  const [freeUntil, setFreeUntil] = useState(() =>
    toLocalInputValue(Date.now() + 7 * 24 * 60 * 60 * 1000)
  );
  const [saving, setSaving] = useState(false);

  const loadPromotions = useCallback(async () => {
    try {
      setError("");
      const data = await getAdminPromotions();
      setGames(data.games || []);
    } catch (err) {
      setError(err.message || "Couldn't load free games schedule.");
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
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Couldn't load free games schedule.");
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

  const scheduledFreeGames = useMemo(() => {
    const order = { live: 0, scheduled: 1, ended: 2 };
    return games
      .filter((game) => game.freeNow)
      .sort(
        (a, b) =>
          (order[a.freeStatus] ?? 9) - (order[b.freeStatus] ?? 9) ||
          new Date(a.freeUntil || 0).getTime() - new Date(b.freeUntil || 0).getTime()
      );
  }, [games]);

  const applyDurationPreset = (days) => {
    const startDate = freeFrom ? new Date(freeFrom) : new Date(nowMs);
    const baseMs = Number.isNaN(startDate.getTime()) ? nowMs : startDate.getTime();
    setFreeFrom(toLocalInputValue(baseMs));
    setFreeUntil(toLocalInputValue(baseMs + days * 24 * 60 * 60 * 1000));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedId) {
      toast.error("Please select a game first.");
      return;
    }

    try {
      setSaving(true);
      const data = await updateFreeSchedule(selectedId, {
        freeNow: true,
        freeFrom: freeFrom ? new Date(freeFrom).toISOString() : new Date().toISOString(),
        freeUntil: new Date(freeUntil).toISOString(),
      });
      toast.success(data.message || "Free game scheduled.");
      await loadPromotions();
    } catch (err) {
      toast.error(err.message || "Couldn't schedule free game.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (game) => {
    setSelectedId(game._id);
    setFreeFrom(toLocalInputValue(game.freeFrom || nowMs));
    setFreeUntil(
      toLocalInputValue(game.freeUntil || nowMs + 7 * 24 * 60 * 60 * 1000)
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRemove = async (game) => {
    try {
      await updateFreeSchedule(game._id, { freeNow: false });
      toast.success(`${game.title} removed from Free Games.`);
      await loadPromotions();
    } catch (err) {
      toast.error(err.message || "Couldn't remove free game.");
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
            Free Games Schedule
          </h1>
          <p className="mt-2 !text-[14px] text-slate-400">
            Schedule limited-time weekly free giveaways. When the window expires, the game automatically returns to its normal price.
          </p>
        </div>

        <AdminNav />

        {error && (
          <p className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 !text-[14px] text-red-200">
            {error}
          </p>
        )}

        <div className="mt-6 space-y-6">
          <Section
            title="Schedule Free Game"
            description="Choose when a game becomes free to claim and when it reverts back to its regular price."
          >
            <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
              <Field label="Select Game" required className="md:col-span-2">
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className={inputClass}
                  required
                >
                  <option value="">Choose a game...</option>
                  {games.map((game) => {
                    const base = Math.max(
                      Number(game.originalPrice) || 0,
                      Number(game.price) || 0
                    );
                    return (
                      <option key={game._id} value={game._id}>
                        {game.title} ({game.contentType || "Base Game"}) —{" "}
                        {base > 0 ? formatPrice(base) : "Free-to-Play"}
                      </option>
                    );
                  })}
                </select>
              </Field>

              <Field label="Free From" required>
                <input
                  type="datetime-local"
                  value={freeFrom}
                  onChange={(e) => setFreeFrom(e.target.value)}
                  className={inputClass}
                  required
                />
              </Field>

              <Field label="Free Until" required>
                <input
                  type="datetime-local"
                  value={freeUntil}
                  onChange={(e) => setFreeUntil(e.target.value)}
                  className={inputClass}
                  required
                />
              </Field>

              <div className="flex flex-wrap items-center gap-2 md:col-span-2">
                <span className="!text-[12px] font-semibold text-slate-400">
                  Quick duration:
                </span>
                {[
                  { label: "+2 Days", days: 2 },
                  { label: "+7 Days", days: 7 },
                  { label: "+14 Days", days: 14 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyDurationPreset(preset.days)}
                    className="rounded-lg bg-white/[0.06] px-3 py-1.5 !text-[12px] font-semibold text-slate-200 transition hover:bg-white/[0.12]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="md:col-span-2">
                <AdminButton type="submit" disabled={saving || !selectedId}>
                  <Gift className="size-4" />
                  {saving ? "Saving..." : "Save Free Schedule"}
                </AdminButton>
              </div>
            </form>
          </Section>

          <Section
            title="Active & Scheduled Free Games"
            description="Only live giveaways appear in the Free Now spotlight on the Home and Free Games pages."
          >
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="h-20 animate-pulse rounded-xl bg-white/[0.04]" />
                ))}
              </div>
            ) : scheduledFreeGames.length === 0 ? (
              <p className="rounded-xl bg-white/[0.02] p-8 text-center !text-[14px] text-slate-400">
                No free games scheduled yet.
              </p>
            ) : (
              <ul className="divide-y divide-white/[0.07] rounded-xl bg-gz-surface ring-1 ring-white/[0.06]">
                {scheduledFreeGames.map((game) => {
                  const status = game.freeStatus || "inactive";
                  const countdownTarget =
                    status === "scheduled" ? game.freeFrom : game.freeUntil;
                  const base = Math.max(
                    Number(game.originalPrice) || 0,
                    Number(game.price) || 0
                  );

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
                            {status === "live" ? "free now" : status}
                          </span>
                        </div>

                        <p className="mt-1 !text-[12px] text-slate-400">
                          {game.contentType || "Base Game"}
                          {base > 0 && ` · Normal price ${formatPrice(base)}`}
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

export default AdminFreeGames;
