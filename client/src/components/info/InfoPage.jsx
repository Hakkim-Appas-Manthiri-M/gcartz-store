import PageContainer from "../common/PageContainer";

/**
 * Shared shell for the informational pages (Support, News, Community ...):
 * a tinted header band followed by the page content.
 */
function InfoPage({ eyebrow, title, description, children }) {
  return (
    <div className="min-h-screen pb-20">
      <header className="border-b border-white/[0.06] bg-gradient-to-b from-brand-900/30 via-brand-950/10 to-transparent">
        <PageContainer className="py-10 sm:py-14">
          {eyebrow && (
            <p className="!text-[12px] font-bold uppercase tracking-[0.22em] text-brand-400">
              {eyebrow}
            </p>
          )}

          <h1 className="gz-display mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl">
            {title}
          </h1>

          {description && (
            <p className="mt-3 max-w-2xl !text-[15px] leading-7 text-slate-300 sm:!text-[16px]">
              {description}
            </p>
          )}
        </PageContainer>
      </header>

      <PageContainer className="pt-8 sm:pt-12">{children}</PageContainer>
    </div>
  );
}

export default InfoPage;
