import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("keeps the business dashboard available at /dashboard", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/dashboard").at(-1)?.routeId).toBe("/dashboard");
  });

  it("has operator pages and the lectures page", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    for (const path of ["/admin/applications", "/admin/consulting", "/consulting-apply", "/lectures-apply"])
      expect(router.matchRoutes(path).at(-1)?.routeId).toBe(path);
  });
});

describe("client detail page", () => {
  it("opens a client's own detail page instead of the list", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/admin/applications/abc").at(-1)?.routeId).toBe("/admin/applications_/$id");
  });
});
