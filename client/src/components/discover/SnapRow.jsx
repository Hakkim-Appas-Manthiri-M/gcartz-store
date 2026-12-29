import { Children } from "react";

/**
 * Phones: horizontal swipe row with the next card peeking in.
 * md+   : equal-width grid.
 */
function SnapRow({ children, columns = 3 }) {
  const cols = columns === 2 ? "md:grid-cols-2" : "md:grid-cols-3";

  return (
    <div
      className={[
        "-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        "md:mx-0 md:grid md:gap-6 md:overflow-visible md:px-0 md:pb-0",
        cols,
      ].join(" ")}
    >
      {Children.toArray(children).map((child) => (
        <div
          key={child.key}
          className="w-[78vw] max-w-[360px] shrink-0 snap-start md:w-auto md:max-w-none"
        >
          {child}
        </div>
      ))}
    </div>
  );
}

export default SnapRow;
