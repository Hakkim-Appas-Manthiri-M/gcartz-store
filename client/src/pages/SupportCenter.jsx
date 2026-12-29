import { ChevronDown, Search, Send } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useLocation, useSearchParams } from "react-router-dom";

import InfoPage from "../components/info/InfoPage";
import {
  contactTopics,
  faqs,
  supportTopics,
} from "../data/supportContent";

const emptyForm = {
  name: "",
  email: "",
  topic: contactTopics[0],
  order: "",
  message: "",
};

const fieldClass =
  "h-12 w-full rounded-lg border border-white/[0.08] bg-gz-surface px-4 !text-[14px] text-white outline-none transition placeholder:text-slate-500 focus:border-brand-500/60";

function SupportCenter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { hash } = useLocation();

  const activeTopic = searchParams.get("topic") || "all";

  const [query, setQuery] = useState("");
  const [openQuestion, setOpenQuestion] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  // Jump to the contact form when linked with #contact
  useEffect(() => {
    if (hash === "#contact") {
      document
        .getElementById("contact")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [hash]);

  const needle = query.trim().toLowerCase();

  const visibleFaqs = useMemo(
    () =>
      faqs.filter((item) => {
        const matchesTopic = activeTopic === "all" || item.topic === activeTopic;
        const matchesText =
          !needle ||
          item.question.toLowerCase().includes(needle) ||
          item.answer.toLowerCase().includes(needle);

        return matchesTopic && matchesText;
      }),
    [activeTopic, needle],
  );

  const selectTopic = (topic) => {
    const next = new URLSearchParams(searchParams);

    if (topic === "all") next.delete("topic");
    else next.set("topic", topic);

    setSearchParams(next, { replace: true });
    setOpenQuestion("");
  };

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = "Please enter your name.";

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (form.message.trim().length < 10) {
      nextErrors.message = "Please tell us a little more (at least 10 characters).";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    // No support inbox is connected yet. Hook your API or email service in here.
    toast.success(`Request received. We'll reply to ${form.email.trim()}.`);
    setForm(emptyForm);
  };

  return (
    <InfoPage
      eyebrow="Support Center"
      title="Support Center"
      description="Search answers to common questions or send a request to our team."
    >
      {/* Search */}
      <label className="relative block max-w-2xl">
        <span className="sr-only">Search help articles</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search help articles"
          className="h-14 w-full rounded-xl border border-white/[0.08] bg-gz-card pl-12 pr-4 !text-[15px] text-white outline-none transition placeholder:text-slate-500 focus:border-brand-500/60"
        />
      </label>

      {/* Topic chips */}
      <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        {[{ id: "all", title: "All topics" }, ...supportTopics].map((topic) => {
          const active = activeTopic === topic.id;

          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => selectTopic(topic.id)}
              aria-pressed={active}
              className={[
                "shrink-0 rounded-full px-4 py-2 !text-[13px] font-semibold transition-colors",
                active
                  ? "bg-white text-black"
                  : "bg-white/[0.08] text-slate-200 hover:bg-white/[0.14]",
              ].join(" ")}
            >
              {topic.title}
            </button>
          );
        })}
      </div>

      {/* FAQ */}
      <section className="mt-8">
        {visibleFaqs.length === 0 ? (
          <div className="rounded-xl bg-gz-card p-8 text-center ring-1 ring-white/[0.06]">
            <p className="!text-[16px] font-semibold text-white">
              No answers found
            </p>
            <p className="mt-1 !text-[14px] text-slate-400">
              Try another search, or send us a request below.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-white/[0.08] overflow-hidden rounded-xl bg-gz-card ring-1 ring-white/[0.06]">
            {visibleFaqs.map((item) => {
              const open = openQuestion === item.question;

              return (
                <li key={item.question}>
                  <button
                    type="button"
                    onClick={() => setOpenQuestion(open ? "" : item.question)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/[0.05]"
                  >
                    <span className="!text-[15px] font-semibold text-white">
                      {item.question}
                    </span>

                    <ChevronDown
                      className={[
                        "size-5 shrink-0 text-slate-400 transition-transform duration-200",
                        open ? "rotate-180" : "",
                      ].join(" ")}
                    />
                  </button>

                  <div
                    className={[
                      "grid transition-all duration-300 ease-out",
                      open
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0",
                    ].join(" ")}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 !text-[14px] leading-7 text-slate-300">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Contact */}
      <section id="contact" className="mt-14 scroll-mt-24">
        <h2 className="gz-display text-xl font-bold text-white sm:text-2xl">
          Contact us
        </h2>
        <p className="mt-1.5 !text-[14px] text-slate-400">
          Can&apos;t find your answer? Send us a request.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 grid max-w-3xl gap-5 rounded-2xl bg-gz-card p-5 ring-1 ring-white/[0.06] sm:grid-cols-2 sm:p-7"
        >
          <label className="block">
            <span className="mb-2 block !text-[13px] font-semibold text-slate-300">
              Name
            </span>
            <input
              value={form.name}
              onChange={updateField("name")}
              autoComplete="name"
              className={fieldClass}
            />
            {errors.name && (
              <span className="mt-1.5 block !text-[12px] text-red-400">
                {errors.name}
              </span>
            )}
          </label>

          <label className="block">
            <span className="mb-2 block !text-[13px] font-semibold text-slate-300">
              Email
            </span>
            <input
              type="email"
              value={form.email}
              onChange={updateField("email")}
              autoComplete="email"
              className={fieldClass}
            />
            {errors.email && (
              <span className="mt-1.5 block !text-[12px] text-red-400">
                {errors.email}
              </span>
            )}
          </label>

          <label className="block">
            <span className="mb-2 block !text-[13px] font-semibold text-slate-300">
              Topic
            </span>
            <select
              value={form.topic}
              onChange={updateField("topic")}
              className={fieldClass}
            >
              {contactTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block !text-[13px] font-semibold text-slate-300">
              Order number <span className="text-slate-500">(optional)</span>
            </span>
            <input
              value={form.order}
              onChange={updateField("order")}
              className={fieldClass}
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-2 block !text-[13px] font-semibold text-slate-300">
              How can we help?
            </span>
            <textarea
              value={form.message}
              onChange={updateField("message")}
              rows={5}
              className="w-full rounded-lg border border-white/[0.08] bg-gz-surface p-4 !text-[14px] text-white outline-none transition placeholder:text-slate-500 focus:border-brand-500/60"
            />
            {errors.message && (
              <span className="mt-1.5 block !text-[12px] text-red-400">
                {errors.message}
              </span>
            )}
          </label>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-600 px-7 !text-[14px] font-extrabold uppercase tracking-[0.04em] text-white transition hover:bg-brand-500"
            >
              <Send className="size-4" />
              Send request
            </button>
          </div>
        </form>
      </section>
    </InfoPage>
  );
}

export default SupportCenter;
