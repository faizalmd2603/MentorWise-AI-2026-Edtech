import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { takeReturnPath } from "@/lib/after-signin";

/** After Google sends the visitor back to the site, take them to their account once the session exists. */
export function AuthReturn() {
  const router = useRouter();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "INITIAL_SESSION") return;
      if (!session?.user) return;
      const path = takeReturnPath();
      if (path && window.location.pathname !== path) router.history.replace(path);
    });
    return () => data.subscription.unsubscribe();
  }, [router]);
  return null;
}
