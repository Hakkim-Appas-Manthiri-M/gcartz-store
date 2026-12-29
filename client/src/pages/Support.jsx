import {
  ArrowRight,
  CreditCard,
  Download,
  Gift,
  Library,
  LifeBuoy,
  Search,
  ShieldCheck,
  UserRound,
  Wrench,
  Undo2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import InfoPage from "../components/info/InfoPage";
import { faqs, supportTopics } from "../data/supportContent";

const topicIcons = {
  orders: CreditCard,
  downloads: Download,
  account: UserRound,
  refunds: Undo2,
  gifting: Gift,
  library: Library,
  technical: Wrench,
  safety: ShieldCheck,
};

const topicLinks = {
  refunds: "/refund-policy",
  safety: "/safety-security",
};

function Support() {
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();

  const matchingTopics = useMemo(
    () =>
      supportTopics.filter(
        (topic) =>
          !needle ||
          topic.title.toLowerCase().includes(needle) ||
          topic.text.toLowerCase().includes(needle),
      ),
    [needle],
  );

  const popular = faqs.filter((item) =>
    ["orders", "refunds", "downloads", "library"].includes(item.topic),
  ).slice(0, 5);

  return (
    <InfoPage
      eyebrow="Support"
      title="How can we help?"
      description="Find quick answers, read our policies, or get in touch with the GCARTZ team."
    >
      {/* Search */}
      <label className="relative block max-w-2xl">
        <span className="sr-only">Search help topics</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search help topics"
          className="h-14 w-full rounded-xl border border-white/[0.08] bg-gz-card pl-12 pr-4 !text-[15px] text-white outline-none transition placeholder:text-slate-500 focus:border-brand-500/60"
        />
      </label>

      {/* Topics */}
      <section className="mt-10">
        <h2 className="gz-display text-xl font-bold text-white sm:text-2xl">
          Browse by topic
        </h2>

        {matchingTopics.length === 0 ? (
          <p className="mt-5 !text-[15px] text-slate-400">
            No topics match &quot;{query}&quot;. Try a different word or{" "}
            <Link
              to="/support/center"
              className="font-semibold !text-brand-400 hover:underline"
            >
              contact us
            </Link>
            .
          </p>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {matchingTopics.map((topic) => {
              const Icon = topicIcons[topic.id] || LifeBuoy;

              return (
                <Link
                  key={topic.id}
                  to={topicLinks[topic.id] || `/support/center?topic=${topic.id}`}
                  className="group flex flex-col rounded-xl bg-gz-card p-5 ring-1 ring-white/[0.06] transition hover:bg-gz-card-hover"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-brand-600/15 text-brand-400">
                    <Icon className="size-5" />
                  </span>

                  <h3 className="mt-4 !text-[16px] font-bold text-white">
                    {topic.title}
                  </h3>

                  <p className="mt-1.5 !text-[13px] leading-5 text-slate-400">
                    {topic.text}
                  </p>

                  <span className="mt-4 inline-flex items-center gap-1.5 !text-[13px] font-semibold text-brand-400">
                    Open
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Popular questions */}
      <section className="mt-12">
        <h2 className="gz-display text-xl font-bold text-white sm:text-2xl">
          Popular questions
        </h2>

        <ul className="mt-5 divide-y divide-white/[0.08] overflow-hidden rounded-xl bg-gz-card ring-1 ring-white/[0.06]">
          {popular.map((item) => (
            <li key={item.question}>
              <Link
                to={`/support/center?topic=${item.topic}`}
                className="flex items-center justify-between gap-4 px-5 py-4 !text-[15px] font-medium !text-white transition-colors hover:bg-white/[0.06]"
              >
                {item.question}
                <ArrowRight className="size-4 shrink-0 text-slate-500" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Contact CTA */}
      <section className="mt-12 flex flex-col items-start justify-between gap-5 rounded-2xl bg-gradient-to-r from-brand-900/60 to-brand-950/40 p-6 ring-1 ring-brand-500/20 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="gz-display text-xl font-bold text-white sm:text-2xl">
            Still need help?
          </h2>
          <p className="mt-1.5 !text-[15px] text-slate-300">
            Send us a request and we&apos;ll get back to you by email.
          </p>
        </div>

        <Link
          to="/support/center#contact"
          className="inline-flex h-12 shrink-0 items-center rounded-lg bg-white px-6 !text-[14px] font-extrabold uppercase tracking-[0.04em] !text-black transition hover:bg-slate-200"
        >
          Contact support
        </Link>
      </section>
    </InfoPage>
  );
}

export default Support;
