import { createFileRoute, redirect } from "@tanstack/react-router";

// This page was merged into the LinkedIn mentor's page; the old address forwards there permanently.
export const Route = createFileRoute("/mentorlink")({
  beforeLoad: () => {
    throw redirect({ to: "/agents/$agentId", params: { agentId: "linkedin" }, statusCode: 301 });
  },
});
