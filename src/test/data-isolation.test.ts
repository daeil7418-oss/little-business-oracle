import { describe, it, expect, beforeAll } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
const configured = Boolean(
  process.env["TEST_ACCOUNT_A_EMAIL"] && process.env["TEST_ACCOUNT_B_EMAIL"],
);
describe.skipIf(!configured)("Private business data isolation", () => {
  let a: SupabaseClient;
  let b: SupabaseClient;
  let anonymous: SupabaseClient;
  let owner: string;
  beforeAll(async () => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("Missing integration configuration");
    const make = () =>
      createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: {
          fetch: (input, init) => {
            const h = new Headers(init?.headers);
            if (h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
            h.set("apikey", key);
            return fetch(input, { ...init, headers: h });
          },
        },
      });
    a = make();
    b = make();
    anonymous = make();
    const login = async (
      client: SupabaseClient,
      email: string | undefined,
      password: string | undefined,
    ) => {
      if (!email || !password) throw new Error("Missing test credentials");
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error || !data.user) throw new Error("Verification login failed");
      return data.user.id;
    };
    owner = await login(
      a,
      process.env["TEST_ACCOUNT_A_EMAIL"],
      process.env["TEST_ACCOUNT_A_PASSWORD"],
    );
    await login(b, process.env["TEST_ACCOUNT_B_EMAIL"], process.env["TEST_ACCOUNT_B_PASSWORD"]);
  });
  for (const table of [
    "sales_uploads",
    "inventory_uploads",
    "consultation_messages",
    "daily_briefings",
  ]) {
    it(`${table}: saved owner rows are invisible to another account`, async () => {
      const own = await a.from(table).select("id").eq("user_id", owner);
      expect(own.error).toBeNull();
      expect(own.data?.length).toBeGreaterThan(0);
      const other = await b.from(table).select("id").eq("user_id", owner);
      expect(other.error).toBeNull();
      expect(other.data).toEqual([]);
    });
    it(`${table}: anonymous visitors cannot read private records`, async () => {
      const result = await anonymous.from(table).select("id");
      expect(result.error !== null || result.data?.length === 0).toBe(true);
    });
  }
  it("rejects forged ownership on sales inserts", async () => {
    const result = await b
      .from("sales_uploads")
      .insert({ user_id: owner, file_name: "blocked.csv", sales: [] });
    expect(result.error).not.toBeNull();
  });
  it("rejects forged ownership on inventory inserts", async () => {
    const result = await b
      .from("inventory_uploads")
      .insert({ user_id: owner, file_name: "blocked.csv", inventory: [] });
    expect(result.error).not.toBeNull();
  });
  it("rejects forged ownership on consultation inserts", async () => {
    const result = await b
      .from("consultation_messages")
      .insert({ user_id: owner, role: "user", parts: [] });
    expect(result.error).not.toBeNull();
  });
  it("rejects forged ownership on daily briefing inserts", async () => {
    const result = await b
      .from("daily_briefings")
      .insert({ user_id: owner, briefing_date: "2026-11-21", content: "blocked" });
    expect(result.error).not.toBeNull();
  });
});
