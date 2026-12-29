import {
  ArrowUpCircle,
  ChevronDown,
  Globe,
  MessageCircle,
  Play,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import GcartzLogo from "./GcartzLogo";

const footerGroups = [
  {
    title: "Store",
    links: [
      { label: "Discover", to: "/" },
      { label: "All Games", to: "/games" },
      { label: "Categories", to: "/categories" },
      { label: "New Releases", to: "/new-releases" },
      { label: "Trending", to: "/trending" },
      { label: "Most Popular", to: "/most-popular" },
      { label: "Deals", to: "/deals" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Library", to: "/library" },
      { label: "Wishlist", to: "/wishlist" },
      { label: "Cart", to: "/cart" },
      { label: "Orders", to: "/orders" },
      { label: "Downloads", to: "/downloads" },
      { label: "Settings", to: "/settings" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Community", to: "/community" },
      { label: "News", to: "/news" },
      { label: "Support", to: "/support" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Support", to: "/support" },
      { label: "Support Center", to: "/support/center" },
      { label: "Store Refund Policy", to: "/refund-policy" },
      { label: "Safety & Security", to: "/safety-security" },
    ],
  },
];

const legalLinks = [
  { label: "Terms of service", to: "/terms" },
  { label: "Privacy policy", to: "/privacy" },
  { label: "Safety & security", to: "/safety-security" },
  { label: "Store refund policy", to: "/refund-policy" },
];

const socialLinks = [
  { label: "Community", icon: MessageCircle, href: "/community" },
  { label: "Videos", icon: Play, href: "/news" },
  { label: "Explore", icon: Globe, href: "/games" },
  { label: "GCARTZ", icon: Sparkles, href: "/" },
];

const linkClass =
  "!text-[15px] !text-slate-300 transition-colors hover:!text-white";

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function SocialIcons({ className = "" }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {socialLinks.map(({ label, icon: Icon, href }) => (
        <Link
          key={label}
          to={href}
          aria-label={label}
          className="flex size-11 items-center justify-center rounded-full !text-slate-300 transition-colors hover:bg-white/[0.08] hover:!text-white"
        >
          <Icon className="size-[22px]" />
        </Link>
      ))}
    </div>
  );
}

function BackToTop() {
  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="inline-flex h-12 items-center gap-3 rounded-xl bg-white/[0.08] px-6 !text-[15px] font-semibold text-white transition-colors hover:bg-white/[0.14]"
    >
      Back to top
      <ArrowUpCircle className="size-5" />
    </button>
  );
}

function Footer() {
  // Phones: one accordion section open at a time
  const [openGroup, setOpenGroup] = useState("");

  return (
    <footer className="mt-10 bg-[#18181c]">
      {/* =========================================================
          DESKTOP / TABLET
          ========================================================= */}
      <div className="mx-auto hidden w-full max-w-[1600px] px-6 pb-10 pt-12 md:block lg:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="GCARTZ home">
            <GcartzLogo />
          </Link>

          <SocialIcons />
        </div>

        <div className="my-8 h-px bg-white/[0.09]" />

        <div className="grid grid-cols-4 gap-8">
          {footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="gz-display text-[22px] font-bold text-white">
                {group.title}
              </h3>

              <ul className="mt-6 space-y-4">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="my-10 h-px bg-white/[0.09]" />

        <div className="flex items-end justify-between gap-10">
          <p className="max-w-4xl !text-[14px] leading-6 text-slate-300">
            © 2026 GCARTZ. All rights reserved. GCARTZ and the GCARTZ logo are
            trademarks of GCARTZ. Game titles, logos and artwork are the
            property of their respective owners. Our website may contain links
            to other sites and resources provided by third parties. These links
            are provided for your convenience only.
          </p>

          <BackToTop />
        </div>

        <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-2">
          {legalLinks.map((link) => (
            <li key={link.label}>
              <Link to={link.to} className="!text-[13px] !text-slate-400 hover:!text-white">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* =========================================================
          PHONES
          ========================================================= */}
      <div className="px-5 pb-10 pt-10 md:hidden">
        <div className="flex flex-col items-center gap-5">
          <Link to="/" aria-label="GCARTZ home">
            <GcartzLogo />
          </Link>

          <SocialIcons />
        </div>

        <div className="mt-8 border-t border-white/[0.09]">
          {footerGroups.map((group) => {
            const open = openGroup === group.title;

            return (
              <div key={group.title} className="border-b border-white/[0.09]">
                <button
                  type="button"
                  onClick={() => setOpenGroup(open ? "" : group.title)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between py-5 text-left"
                >
                  <span className="gz-display text-[21px] font-bold text-white">
                    {group.title}
                  </span>

                  <ChevronDown
                    className={[
                      "size-6 text-white transition-transform duration-200",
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
                    <ul className="space-y-4 pb-6">
                      {group.links.map((link) => (
                        <li key={link.label}>
                          <Link to={link.to} className={linkClass}>
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-center !text-[14px] leading-6 text-slate-300">
          © 2026 GCARTZ. All rights reserved. GCARTZ and the GCARTZ logo are
          trademarks of GCARTZ. Game titles, logos and artwork are the property
          of their respective owners. Our website may contain links to other
          sites and resources provided by third parties. These links are
          provided for your convenience only.
        </p>

        <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-3">
          {legalLinks.map((link) => (
            <li key={link.label}>
              <Link to={link.to} className="!text-[15px] !text-slate-300 hover:!text-white">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-9 flex justify-center">
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}

export default Footer;
