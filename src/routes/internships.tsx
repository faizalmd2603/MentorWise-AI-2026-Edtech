import { createFileRoute, redirect } from "@tanstack/react-router";

// This page was merged into its fuller "Free" page; the old address forwards there permanently.
export const Route = createFileRoute("/internships")({
  beforeLoad: () => {
    throw redirect({ to: "/free/internships-for-students", statusCode: 301 });
  },
});
