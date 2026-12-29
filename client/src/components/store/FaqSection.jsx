/**
 * Epic-style FAQ card container used on Holiday Sale and GCARTZ Extras pages.
 */
function FaqSection({ title, items = [] }) {
  if (!items.length) return null;

  return (
    <section className="mt-14">
      <h2 className="gz-display mb-5 text-xl font-bold text-white sm:text-2xl">
        {title}
      </h2>

      <div className="space-y-8 rounded-2xl bg-gz-card p-6 ring-1 ring-white/[0.06] sm:p-8">
        {items.map((item) => (
          <div key={item.question}>
            <h3 className="!text-[16px] font-bold leading-6 text-white sm:!text-[17px]">
              {item.question}
            </h3>
            <p className="mt-2 !text-[14px] leading-6 text-slate-400">
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default FaqSection;
