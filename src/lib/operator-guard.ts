import { redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export async function isSignedInOperator(): Promise<{ signedIn: boolean; operator: boolean }> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { signedIn: false, operator: false };
  const { data: ok } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
  return { signedIn: true, operator: ok === true };
}

/** Route guard for operator-only pages. Server functions check the role again. */
export async function requireOperator() {
  const { signedIn, operator } = await isSignedInOperator();
  if (!signedIn) throw redirect({ to: "/auth" });
  if (!operator) throw redirect({ to: "/consulting-apply" });
}
