import { createFileRoute, redirect } from "@tanstack/react-router";

// This page was merged into its fuller "Free" page; the old address forwards there permanently.
export const Route = createFileRoute("/resume")({
  beforeLoad: () => {
    throw redirect({ to: "/free/resume-builder", statusCode: 301 });
  },
});
