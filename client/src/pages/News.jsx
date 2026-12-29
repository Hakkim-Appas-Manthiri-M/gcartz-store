import { ChevronDown, Newspaper } from "lucide-react";
import { useMemo, useState } from "react";

import InfoPage from "../components/info/InfoPage";
import { newsArticles, newsCategories } from "../data/newsArticles";

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ArticleArt({ hue, large = false }) {
  return (
    <div
      className={[
        "relative flex items-center justify-center overflow-hidden",
        large ? "aspect-[16/9] lg:aspect-auto lg:min-h-[320px]" : "aspect-[16/9]",
      ].join(" ")}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 70% 32%), hsl(${(hue + 50) % 360} 70% 12%))`,
      }}
    >
      <div
        aria-hidden="true"
        className="absolute -right-10 -top-10 size-56 rounded-full opacity-20"
        style={{ background: `hsl(${hue} 85% 65%)` }}
      />
      <Newspaper className="relative size-14 text-white/80" strokeWidth={1.2} />
    </div>
  );
}

function Article({ article, open, onToggle, featured = false }) {
  return (
    <article
      className={[
        "overflow-hidden rounded-2xl bg-gz-card ring-1 ring-white/[0.06]",
        featured ? "lg:grid lg:grid-cols-2" : "flex flex-col",
      ].join(" ")}
    >
      <ArticleArt hue={article.hue} large={featured} />

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="flex items-center gap-2 !text-[12px] font-semibold text-slate-400">
          <span className="rounded-md bg-brand-600/20 px-2 py-0.5 font-bold uppercase tracking-[0.06em] text-brand-300">
            {article.category}
          </span>
          {formatDate(article.date)}
        </p>

        <h2
          className={[
            "gz-display mt-3 font-bold leading-tight text-white",
            featured ? "text-2xl sm:text-3xl" : "text-xl",
          ].join(" ")}
        >
          {article.title}
        </h2>

        <p className="mt-2 !text-[14px] leading-6 text-slate-400">
          {article.summary}
        </p>

        <div
          className={[
            "grid transition-all duration-300 ease-out",
            open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          ].join(" ")}
        >
          <div className="overflow-hidden">
            <div className="space-y-3 pt-4">
              {article.body.map((paragraph) => (
                <p
                  key={paragraph}
                  className="!text-[14px] leading-7 text-slate-300"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="mt-auto inline-flex items-center gap-1.5 pt-5 !text-[14px] font-semibold text-brand-400 transition-colors hover:text-brand-300"
        >
          {open ? "Show less" : "Read more"}
          <ChevronDown
            className={[
              "size-4 transition-transform",
              open ? "rotate-180" : "",
            ].join(" ")}
          />
        </button>
      </div>
    </article>
  );
}

function News() {
  const [category, setCategory] = useState("All");
  const [openId, setOpenId] = useState("");

  const articles = useMemo(
    () =>
      [...newsArticles]
        .filter((item) => category === "All" || item.category === category)
        .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [category],
  );

  const [featured, ...rest] = articles;

  const toggle = (id) => setOpenId((current) => (current === id ? "" : id));

  return (
    <InfoPage
      eyebrow="News"
      title="News & Updates"
      description="What's new on GCARTZ: store updates, new features and guides."
    >
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        {newsCategories.map((item) => {
          const active = category === item;

          return (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={active}
              className={[
                "shrink-0 rounded-full px-4 py-2 !text-[13px] font-semibold transition-colors",
                active
                  ? "bg-white text-black"
                  : "bg-white/[0.08] text-slate-200 hover:bg-white/[0.14]",
              ].join(" ")}
            >
              {item}
            </button>
          );
        })}
      </div>

      {!featured ? (
        <p className="mt-10 !text-[15px] text-slate-400">
          No articles in this category yet.
        </p>
      ) : (
        <div className="mt-6 space-y-6">
          <Article
            article={featured}
            featured
            open={openId === featured.id}
            onToggle={() => toggle(featured.id)}
          />

          {rest.length > 0 && (
            <div className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
              {rest.map((article) => (
                <Article
                  key={article.id}
                  article={article}
                  open={openId === article.id}
                  onToggle={() => toggle(article.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </InfoPage>
  );
}

export default News;
