import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/lectures")({
  beforeLoad: () => {
    throw redirect({ to: "/consulting-apply", replace: true });
  },
});
