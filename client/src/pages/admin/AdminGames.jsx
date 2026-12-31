import { Image as ImageIcon, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import AdminNav from "../../components/admin/AdminNav";
import { AdminButton, inputClass } from "../../components/admin/AdminUi";
import PageContainer from "../../components/common/PageContainer";
import { deleteGame, getAllGames } from "../../services/gameApi";

const FLAG_LABELS = [
  ["featured", "Featured"],
  ["trending", "Trending"],
  ["newRelease", "New"],
  ["comingSoon", "Coming soon"],
  ["freeNow", "Free now"],
  ["spotlight", "Spotlight"],
];

function priceLabel(game) {
  if (game.comingSoon) return "Coming soon";

  const price = Number(game.price) || 0;

  return price > 0 ? `₹${price.toLocaleString("en-IN")}` : "Free";
}

function AdminGames() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [confirmId, setConfirmId] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await getAllGames();

        if (!cancelled) setGames(data.games || []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Couldn't load games.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const missingCount = games.filter((game) => game.artworkPending).length;

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return games
      .filter((game) => !onlyMissing || game.artworkPending)
      .filter(
        (game) =>
          !needle ||
          game.title.toLowerCase().includes(needle) ||
          (game.genre || "").toLowerCase().includes(needle)
      );
  }, [games, query, onlyMissing]);

  const handleDelete = async (game) => {
    if (confirmId !== game._id) {
      setConfirmId(game._id);
      return;
    }

    try {
      await deleteGame(game._id);
      setGames((current) => current.filter((item) => item._id !== game._id));
      toast.success(`${game.title} deleted`);
    } catch (err) {
      toast.error(err.message || "Couldn't delete the game.");
    } finally {
      setConfirmId("");
    }
  };

  return (
    <div className="pb-20">
      <PageContainer className="pt-8 sm:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="!text-[12px] font-bold uppercase tracking-[0.22em] text-brand-400">
              Admin
            </p>
            <h1 className="gz-display mt-1 text-3xl font-black text-white sm:text-4xl">
              Games
            </h1>
            <p className="mt-2 !text-[14px] text-slate-400">
              {games.length} games
              {missingCount > 0 && ` · ${missingCount} waiting for artwork`}
            </p>
          </div>

          <Link
            to="/admin/games/new"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-5 !text-[13px] font-bold !text-white transition hover:bg-brand-500"
          >
            <Plus className="size-4" />
            Add new game
          </Link>
        </div>

        <AdminNav />

        {/* Filters */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <label className="relative block w-full max-w-sm">
            <span className="sr-only">Search games</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search games"
              className={`${inputClass} pl-10`}
            />
          </label>

          <button
            type="button"
            onClick={() => setOnlyMissing((value) => !value)}
            aria-pressed={onlyMissing}
            className={[
              "inline-flex h-11 items-center gap-2 rounded-lg px-4 !text-[13px] font-semibold transition-colors",
              onlyMissing
                ? "bg-white text-black"
                : "bg-white/[0.08] text-slate-200 hover:bg-white/[0.14]",
            ].join(" ")}
          >
            <ImageIcon className="size-4" />
            Needs artwork
          </button>
        </div>

        {error && (
          <p className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 !text-[14px] text-red-200">
            {error}
          </p>
        )}

        {/* List */}
        <div className="mt-6 overflow-hidden rounded-2xl bg-gz-card ring-1 ring-white/[0.06]">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-xl bg-white/[0.04]" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <p className="p-10 text-center !text-[14px] text-slate-400">
              No games match.
            </p>
          ) : (
            <ul className="divide-y divide-white/[0.07]">
              {visible.map((game) => (
                <li key={game._id} className="flex flex-wrap items-center gap-4 p-4">
                  <img
                    src={game.portraitImage || game.image}
                    alt=""
                    className="h-[72px] w-[54px] shrink-0 rounded-lg bg-gz-surface object-cover ring-1 ring-white/[0.08]"
                  />

                  <div className="min-w-0 flex-1 basis-56">
                    <p className="truncate !text-[15px] font-bold text-white">
                      {game.title}
                    </p>

                    <p className="mt-0.5 !text-[12px] text-slate-400">
                      {game.genre} · {priceLabel(game)}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {game.artworkPending && (
                        <span className="rounded-md bg-amber-500/15 px-2 py-0.5 !text-[11px] font-bold text-amber-300">
                          Needs artwork
                        </span>
                      )}

                      {FLAG_LABELS.filter(([key]) => game[key]).map(([key, label]) => (
                        <span key={key} className="rounded-md bg-white/[0.08] px-2 py-0.5 !text-[11px] font-semibold text-slate-300">
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/admin/games/${game._id}/edit`}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-white/[0.08] px-4 !text-[13px] font-bold !text-white transition hover:bg-white/[0.14]"
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Link>

                    <AdminButton
                      variant={confirmId === game._id ? "danger" : "outline"}
                      className="!h-10 !px-4"
                      onClick={() => handleDelete(game)}
                      onBlur={() => setConfirmId("")}
                    >
                      <Trash2 className="size-3.5" />
                      {confirmId === game._id ? "Confirm delete" : "Delete"}
                    </AdminButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PageContainer>
    </div>
  );
}

export default AdminGames;
