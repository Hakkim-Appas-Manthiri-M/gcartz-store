import { Globe, MessageSquare, PlayCircle, Share2, Tv } from "lucide-react";

const SOCIALS = [
  { label: "Website", icon: Globe, href: "#" },
  { label: "Community", icon: MessageSquare, href: "/community" },
  { label: "Stream", icon: Tv, href: "#" },
  { label: "Videos", icon: PlayCircle, href: "#" },
  { label: "Share", icon: Share2, href: "#" },
];

function FollowUsBar({ title = "Follow Us" }) {
  return (
    <section>
      <h2 className="gz-display mb-4 text-lg font-bold text-white sm:text-xl">
        {title}
      </h2>

      <div className="flex flex-wrap items-center justify-center gap-6 rounded-xl bg-gz-card px-6 py-5 ring-1 ring-white/[0.06] sm:gap-10">
        {SOCIALS.map(({ label, icon: Icon }) => (
          <a
            key={label}
            href="#top"
            onClick={(event) => event.preventDefault()}
            aria-label={label}
            title={label}
            className="text-slate-300 transition hover:scale-110 hover:text-white"
          >
            <Icon className="size-5" />
          </a>
        ))}
      </div>
    </section>
  );
}

export default FollowUsBar;
