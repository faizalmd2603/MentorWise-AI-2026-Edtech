import { Link, useRouterState } from "@tanstack/react-router";
import logo from "@/assets/mw-logo-small.webp.asset.json";
import { Menu, X, LogIn, Sparkles, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuthReady } from "@/hooks/use-auth-ready";

const links = [
  { to: "/" as const, label: "Home" },
  { to: "/agents" as const, label: "AI Studio" },
  { to: "/events" as const, label: "Live Events" },
  { to: "/feed" as const, label: "Feed" },
  { to: "/about" as const, label: "About" },
  { to: "/founders" as const, label: "Elite Team" },
  { to: "/hall-of-fame" as const, label: "Hall of Fame" },
  { to: "/resources/job-search-sites" as const, label: "Resources" },
  { to: "/blog" as const, label: "Blog" },
  { to: "/contact" as const, label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { isReady, user, isAdmin } = useAuthReady();
  const authed = isReady && !!user;

  return (
    <header className="site-header sticky top-0 z-50 w-full">
      <div className="safe-top glass-strong border-b border-border/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="group flex shrink-0 items-center gap-3">
            <div className="relative h-10 w-10 overflow-hidden rounded-xl ring-1 ring-border">
              <img src={logo.url} alt="MentorWise AI" width={160} height={160} className="h-full w-full object-cover" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-display text-base font-bold tracking-tight text-foreground">
                MentorWise <span className="text-gradient">AI</span>
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">EdTech · Career OS</span>
            </div>
          </Link>

          <nav className="hidden items-center gap-0 xl:flex">
            {links.map((l) => {
              const active = l.to === "/" ? path === "/" : path.startsWith(l.to);
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`relative whitespace-nowrap rounded-full px-2 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/agents"
              className="hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-primary transition hover:bg-accent lg:inline-flex xl:hidden"
            >
              <Sparkles className="h-4 w-4" /> AI Studio
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className="hidden items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground hover:bg-secondary xl:inline-flex"
              >
                <ShieldCheck className="h-3.5 w-3.5" /> Admin
              </Link>
            )}

            {/* Bold, force-pinned auth CTA */}
            {!isReady ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-2 text-sm font-semibold text-muted-foreground shadow-sm">
                Account
              </span>
            ) : authed ? (
              <Link
                to="/account"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-110 active:scale-[0.98]"
              >
                <span className="hidden sm:inline">My Account</span>
                <span className="sm:hidden">Account</span>
              </Link>
            ) : (
              <Link
                to="/account"
                className="group relative inline-flex items-center gap-2 overflow-hidden whitespace-nowrap rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-[0_8px_22px_-10px_color-mix(in_oklab,var(--color-primary)_75%,transparent)] transition hover:brightness-110 active:scale-[0.98] sm:px-5"
                aria-label="Sign in or Sign up"
              >
                <LogIn className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                <span>Sign in</span>
                <span className="hidden h-4 w-px bg-primary-foreground/40 sm:block" />
                <span className="hidden sm:inline">Sign up</span>
              </Link>
            )}

            <Button variant="ghost" size="icon"
              aria-label="Toggle menu"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary xl:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Logo-gold accent bar under nav */}
        <div className="google-bar" />


        {open && (
          <nav className="flex max-h-[80vh] flex-col gap-1 overflow-y-auto border-t border-border/60 bg-card px-4 py-3 xl:hidden">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="rounded-full px-3.5 py-2.5 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground"
              >
                <ShieldCheck className="h-4 w-4" /> Admin Console
              </Link>
            )}
            {isReady && !authed && (
              <Link
                to="/auth"
                onClick={() => setOpen(false)}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm"
              >
                <LogIn className="h-4 w-4" /> Sign in / Sign up
              </Link>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
