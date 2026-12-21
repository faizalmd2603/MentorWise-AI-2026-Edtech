import { useRef, type ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { WhatsAppFab } from "./WhatsAppFab";
import { AppTabBar } from "./AppTabBar";
import { useAutoReveal } from "@/hooks/use-auto-reveal";
import { useRouterState } from "@tanstack/react-router";
import { PageMotion } from "./motion/PageMotion";
import { MentorRibbon } from "./motion/MentorRibbon";

/** Working screens (chat, admin, account, sign-in) keep reveals but skip the decorative entrance and closing band. */
const WORK_PAGES = /^\/(admin|account|auth|agents\/.+)/;

export function SiteLayout({ children }: { children: ReactNode }) {
  const main = useRef<HTMLElement>(null);
  useAutoReveal(main);
  const path = useRouterState({ select: (state) => state.location.pathname });
  const showcase = path !== "/" && !WORK_PAGES.test(path);
  return (
    // overflow-x-clip, not overflow-hidden: a hidden overflow here would stop pinned sections from sticking.
    <div className="relative min-h-screen overflow-x-clip grid-bg">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 mesh-grid opacity-[0.12]" />
        <div className="gold-rule absolute inset-x-0 top-0 h-px opacity-80" />
        <div className="absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-primary/10 to-transparent" />
      </div>
      <PageMotion main={main} key={path} />
      <SiteHeader />
      <main ref={main} className="page-transition" data-page={showcase ? "showcase" : path === "/" ? "home" : "work"}>{children}</main>
      {showcase && <MentorRibbon />}
      <SiteFooter />
      <WhatsAppFab />
      <AppTabBar />
    </div>
  );
}
