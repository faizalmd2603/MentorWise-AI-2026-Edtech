import { useRouterState } from "@tanstack/react-router";

/** A thin line across the top while the next page loads, so a tap always gets an instant response. */
export function NavProgress() {
  const busy = useRouterState({ select: (s) => s.status === "pending" });
  return <div aria-hidden="true" className="nav-progress" data-active={busy} />;
}
