import { CalendarDays, Gamepad2, MessageSquare, Sparkles, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import InfoPage from "../components/info/InfoPage";
import SectionHeader from "../components/common/SectionHeader";
import GameCollection from "../components/games/GameCollection";
import { getAllGames } from "../services/gameApi";

const hubs = [
  {
    icon: MessageSquare,
    title: "Discussions",
    text: "Talk about the games you love, share tips and ask for advice.",
    to: "/games",
    cta: "Find a game",
  },
  {
    icon: Users,
    title: "Player groups",
    text: "Meet players who enjoy the same genres and find people to play with.",
    to: "/categories",
    cta: "Browse genres",
  },
  {
    icon: CalendarDays,
    title: "Events",
    text: "Weekly free games, seasonal sales and launch days happen all year.",
    to: "/news",
    cta: "See what's new",
  },
  {
    icon: Sparkles,
    title: "Creators",
    text: "Follow reviews, guides and showcases from the people who play.",
    to: "/news",
    cta: "Read the news",
  },
];

const events = [
  { day: "Every Thursday", title: "New free game", text: "A fresh title unlocks in the Free Games section." },
  { day: "All month", title: "Deals of the Week", text: "The biggest discounts are refreshed regularly." },
  { day: "Ongoing", title: "First Run picks", text: "Discover new indie games from the First Run lineup." },
];

const guidelines = [
  "Be respectful. Treat other players the way you'd like to be treated.",
  "No harassment, hate speech or threats.",
  "Keep spoilers behind a warning so everyone can enjoy the story.",
  "Don't share personal information, account details or payment details.",
  "No cheating, scams or sharing of pirated games.",
  "Report problems to Support instead of retaliating.",
];

function Community() {
  const [games, setGames] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await getAllGames({ trending: true });

        if (!cancelled) {
          setGames(
            (data.games || []).map((game) => ({ ...game, id: game._id })),
          );
        }
      } catch {
        // The rest of the page works without the games row.
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <InfoPage
      eyebrow="Community"
      title="GCARTZ Community"
      description="Find players, follow what's happening and share your love of games."
    >
      {/* Hubs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {hubs.map(({ icon: Icon, title, text, to, cta }) => (
          <div
            key={title}
            className="flex flex-col rounded-2xl bg-gz-card p-6 ring-1 ring-white/[0.06]"
          >
            <span className="flex size-12 items-center justify-center rounded-xl bg-brand-600/15 text-brand-400">
              <Icon className="size-6" />
            </span>

            <h2 className="gz-display mt-5 text-xl font-bold text-white">
              {title}
            </h2>

            <p className="mt-2 !text-[14px] leading-6 text-slate-400">{text}</p>

            <Link
              to={to}
              className="mt-6 inline-flex h-11 w-fit items-center rounded-lg bg-white/[0.1] px-5 !text-[14px] font-bold !text-white transition hover:bg-white/[0.16]"
            >
              {cta}
            </Link>
          </div>
        ))}
      </div>

      {/* Trending */}
      {games.length > 0 && (
        <section className="mt-14">
          <SectionHeader
            title="Players are talking about"
            link={{ to: "/trending", label: "View All" }}
          />
          <GameCollection games={games} />
        </section>
      )}

      {/* Events + guidelines */}
      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="gz-display flex items-center gap-2.5 text-xl font-bold text-white sm:text-2xl">
            <Gamepad2 className="size-5 text-brand-400" />
            What&apos;s happening
          </h2>

          <ul className="mt-5 space-y-3">
            {events.map((event) => (
              <li
                key={event.title}
                className="rounded-xl bg-gz-card p-5 ring-1 ring-white/[0.06]"
              >
                <p className="!text-[12px] font-bold uppercase tracking-[0.1em] text-brand-400">
                  {event.day}
                </p>
                <h3 className="mt-1 !text-[16px] font-bold text-white">
                  {event.title}
                </h3>
                <p className="mt-1 !text-[14px] text-slate-400">{event.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="gz-display text-xl font-bold text-white sm:text-2xl">
            Community guidelines
          </h2>

          <ol className="mt-5 space-y-3">
            {guidelines.map((rule, index) => (
              <li
                key={rule}
                className="flex gap-4 rounded-xl bg-gz-card p-4 ring-1 ring-white/[0.06]"
              >
                <span className="gz-display flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-600/15 !text-[14px] font-bold text-brand-400">
                  {index + 1}
                </span>
                <span className="!text-[14px] leading-6 text-slate-300">
                  {rule}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </InfoPage>
  );
}

export default Community;
