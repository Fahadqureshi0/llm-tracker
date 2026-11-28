import { NavLink, Outlet } from "react-router-dom";
import { Gauge, KeyRound, LayoutDashboard, LogOut, ScrollText, Split } from "lucide-react";
import { supabase } from "../supabase";
import { useAuth } from "../AuthContext";
import { ProfileProvider, useProfile } from "../ProfileContext";
import ThemeToggle from "./ThemeToggle";

const links = [
  { to: "/", label: "Dashboard", Icon: LayoutDashboard },
  { to: "/playground", label: "Playground", Icon: Gauge },
  { to: "/benchmark", label: "Benchmark", Icon: Split },
  { to: "/calls", label: "Call log", Icon: ScrollText },
  { to: "/keys", label: "API keys", Icon: KeyRound },
];

function Shell() {
  const { session } = useAuth();
  const { profile, changeTheme } = useProfile();
  const email = session.user.email;
  const name = profile?.full_name || email;

  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-panel border-b md:border-b-0 md:border-r border-line md:w-64 md:min-h-screen md:sticky md:top-0 md:h-screen flex md:flex-col gap-3 p-4 overflow-x-auto">
        <div className="flex items-center gap-2 font-semibold text-lg md:mb-4 pr-4">
          <span className="w-7 h-7 rounded-lg bg-accent text-accent-ink grid place-items-center text-sm">M</span>
          LLM Meter
        </div>

        <nav className="flex md:flex-col gap-1 md:flex-1">
          {links.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm whitespace-nowrap " +
                (isActive ? "bg-soft text-ink font-semibold" : "text-muted hover:bg-soft hover:text-ink")
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex md:flex-col gap-3 md:border-t border-line md:pt-4 items-center md:items-stretch">
          <ThemeToggle onChange={changeTheme} />
          <NavLink
            to="/profile"
            className="flex items-center gap-2.5 rounded-lg p-2 hover:bg-soft min-w-0"
          >
            <span className="w-8 h-8 shrink-0 rounded-full bg-accent text-accent-ink grid place-items-center text-sm font-semibold">
              {name[0].toUpperCase()}
            </span>
            <span className="hidden md:block min-w-0">
              <span className="block text-sm font-medium truncate">{name}</span>
              <span className="block text-xs text-muted">Profile and settings</span>
            </span>
          </NavLink>
          <button
            onClick={() => supabase.auth.signOut()}
            className="flex items-center gap-2 text-sm text-muted hover:text-ink px-2 whitespace-nowrap"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-5 md:p-8 min-w-0">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default function Layout() {
  return (
    <ProfileProvider>
      <Shell />
    </ProfileProvider>
  );
}