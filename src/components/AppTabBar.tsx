import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarDays, FileText, Home, Sparkles, User } from "lucide-react";

const TABS = [
  { key: "home", label: "Home", icon: Home, match: (p: string) => p === "/" },
  { key: "mentors", label: "Mentors", icon: Sparkles, match: (p: string) => p.startsWith("/agents") && p !== "/agents/resume" },
  { key: "resume", label: "Resume", icon: FileText, match: (p: string) => p === "/agents/resume" || p === "/free/resume-builder" },
  { key: "events", label: "Events", icon: CalendarDays, match: (p: string) => p.startsWith("/events") },
  { key: "account", label: "Account", icon: User, match: (p: string) => p.startsWith("/account") || p.startsWith("/auth") },
] as const;

const itemClass = "app-tab flex min-w-0 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground";

/**
 * Bottom tabs shown only when the site runs from a phone's home screen icon.
 * Visibility is decided in CSS (display-mode: standalone), so the server and browser render the same markup.
 */
export function AppTabBar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav aria-label="App" className="app-tabbar">
      {TABS.map((tab) => {
        const active = tab.match(path);
        const body = (
          <>
            <tab.icon className="h-5 w-5" aria-hidden="true" />
            <span className="truncate">{tab.label}</span>
          </>
        );
        const props = { className: itemClass, "data-active": active, "aria-current": active ? ("page" as const) : undefined };
        if (tab.key === "home") return <Link key={tab.key} to="/" {...props}>{body}</Link>;
        if (tab.key === "mentors") return <Link key={tab.key} to="/agents" {...props}>{body}</Link>;
        if (tab.key === "resume") return <Link key={tab.key} to="/agents/$agentId" params={{ agentId: "resume" }} {...props}>{body}</Link>;
        if (tab.key === "events") return <Link key={tab.key} to="/events" {...props}>{body}</Link>;
        return <Link key={tab.key} to="/account" {...props}>{body}</Link>;
      })}
    </nav>
  );
}
