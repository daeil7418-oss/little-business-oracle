import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export async function isOperator(client: SupabaseClient<Database>, userId: string) {
  const { data, error } = await client.rpc("has_role", { _user_id: userId, _role: "admin" });
  return !error && data === true;
}
export async function assertOperator(client: SupabaseClient<Database>, userId: string) {
  if (!(await isOperator(client, userId))) throw new Error("운영자만 이용할 수 있습니다.");
}
