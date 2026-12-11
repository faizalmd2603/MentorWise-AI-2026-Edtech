import { createFileRoute, redirect } from "@tanstack/react-router";

// This page was merged into its fuller "Free" page; the old address forwards there permanently.
export const Route = createFileRoute("/interview")({
  beforeLoad: () => {
    throw redirect({ to: "/free/mock-interview-practice", statusCode: 301 });
  },
});
