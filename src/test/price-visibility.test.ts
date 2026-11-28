import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

const url = process.env["SUPABASE_URL"];
const key = process.env["SUPABASE_PUBLISHABLE_KEY"];

describe.skipIf(!url || !key)("public price access", () => {
  function anonymousClient() {
    if (!url || !key) throw new Error("Missing integration configuration");
    return createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      } },
    });
  }

  it("keeps the four existing public services available", async () => {
    const result = await anonymousClient().from("service_price_proposals").select("key,is_published");
    expect(result.error).toBeNull();
    expect(result.data?.map(row => row.key).sort()).toEqual(["basic", "comprehensive", "custom", "ongoing"]);
    expect(result.data?.every(row => row.is_published === true)).toBe(true);
  });

  it("denies public reads of unpublished prices", async () => {
    const result = await anonymousClient().from("service_price_proposals").select("key").eq("is_published", false);
    expect(result.error).toBeNull();
    expect(result.data).toEqual([]);
  });
});