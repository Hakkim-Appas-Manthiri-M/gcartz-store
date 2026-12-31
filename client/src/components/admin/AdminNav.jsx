import { Gift, LayoutGrid, Zap } from "lucide-react";
import { NavLink } from "react-router-dom";

const ADMIN_TABS = [
  { to: "/admin", label: "Games", icon: LayoutGrid, end: true },
  { to: "/admin/flash-sales", label: "Flash Sales", icon: Zap },
  { to: "/admin/free-games", label: "Free Games", icon: Gift },
];

function AdminNav() {
  return (
    <nav
      aria-label="Admin sections"
      className="mt-6 flex flex-wrap gap-2 border-b border-white/[0.08] pb-3"
    >
      {ADMIN_TABS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            [
              "inline-flex h-10 items-center gap-2 rounded-lg px-4 !text-[13px] font-bold transition",
              isActive
                ? "bg-brand-600 text-white shadow-lg shadow-brand-950/30"
                : "bg-white/[0.05] text-slate-300 hover:bg-white/[0.1] hover:text-white",
            ].join(" ")
          }
        >
          <Icon className="size-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default AdminNav;
