import InfoPage from "./InfoPage";

/**
 * Long-form policy page: sticky contents list on desktop, anchored sections.
 *
 * sections = [{ id, title, body: [ "paragraph" | { list: ["item", ...] } ] }]
 */
function LegalPage({ eyebrow = "Legal", title, description, updated, sections }) {
  return (
    <InfoPage eyebrow={eyebrow} title={title} description={description}>
      <div className="grid gap-10 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-16">
        {/* Contents */}
        <nav aria-label="Contents" className="lg:sticky lg:top-24 lg:self-start">
          <p className="!text-[12px] font-bold uppercase tracking-[0.16em] text-slate-500">
            On this page
          </p>

          <ul className="mt-4 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] lg:block lg:space-y-1 lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden">
            {sections.map((section) => (
              <li key={section.id} className="shrink-0">
                <a
                  href={`#${section.id}`}
                  className="block rounded-lg px-3 py-2 !text-[13px] font-medium !text-slate-300 transition-colors hover:bg-white/[0.08] hover:!text-white"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Body */}
        <article className="min-w-0 max-w-3xl">
          {updated && (
            <p className="mb-8 !text-[13px] text-slate-500">
              Last updated {updated}
            </p>
          )}

          <div className="space-y-12">
            {sections.map((section, index) => (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="gz-display text-2xl font-bold text-white">
                  <span className="mr-3 text-brand-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {section.title}
                </h2>

                <div className="mt-4 space-y-4">
                  {section.body.map((block, blockIndex) =>
                    typeof block === "string" ? (
                      <p
                        key={blockIndex}
                        className="!text-[15px] leading-7 text-slate-300"
                      >
                        {block}
                      </p>
                    ) : (
                      <ul
                        key={blockIndex}
                        className="space-y-2.5 !text-[15px] leading-7 text-slate-300"
                      >
                        {block.list.map((item) => (
                          <li key={item} className="flex gap-3">
                            <span className="mt-[11px] size-1.5 shrink-0 rounded-full bg-brand-400" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ),
                  )}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </InfoPage>
  );
}

export default LegalPage;
