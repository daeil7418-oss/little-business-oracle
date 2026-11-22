import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BusinessProvider } from "@/components/business-state";
import { useBusinessState } from "@/components/business-context";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/sales.functions", () => ({ getLatestSales: vi.fn(), saveSalesUpload: vi.fn() }));
vi.mock("@/lib/inventory.functions", () => ({
  getLatestInventory: vi.fn(),
  saveInventoryUpload: vi.fn(),
}));
vi.mock("@/lib/clients.functions", () => ({
  getClientData: vi.fn(),
  saveClientInventory: vi.fn(),
  saveClientSales: vi.fn(),
}));
vi.mock("@/lib/preferences.functions", () => ({
  getAnalysisPreferences: vi.fn(),
  saveAnalysisPreferences: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
      getSession: async () => ({ data: { session: null }, error: null }),
    },
  },
}));

afterEach(cleanup);

describe("business provider connection", () => {
  it("shares provider state with the separately imported consumer hook across rerenders", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    function Wrapper({ children }: { children: ReactNode }) {
      return (
        <QueryClientProvider client={queryClient}>
          <BusinessProvider>{children}</BusinessProvider>
        </QueryClientProvider>
      );
    }
    const { result, rerender } = renderHook(useBusinessState, { wrapper: Wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.user).toBeNull();
    expect(result.current.isOperator).toBe(false);
    act(() => result.current.setPeriod("30"));
    rerender();
    expect(result.current.period).toBe("30");
    queryClient.clear();
  });

  it("still rejects a consumer genuinely outside the provider", () => {
    expect(() => renderHook(useBusinessState)).toThrow("BusinessProvider is required");
  });
});
