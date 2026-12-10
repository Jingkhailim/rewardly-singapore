import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
const AccountContext = createContext<{ user: User | null; ready: boolean }>({
  user: null,
  ready: false,
});
export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const queryClient = useQueryClient();
  useEffect(() => {
    let live = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (live) {
        setUser(session?.user ?? null);
        setReady(true);
      }
      if (event === "SIGNED_OUT") queryClient.clear();
      else if (event === "SIGNED_IN" || event === "USER_UPDATED")
        void queryClient.invalidateQueries();
    });
    void supabase.auth.getUser().then(({ data }) => {
      if (live) {
        setUser(data.user);
        setReady(true);
      }
    });
    return () => {
      live = false;
      subscription.unsubscribe();
    };
  }, [queryClient]);
  return <AccountContext.Provider value={{ user, ready }}>{children}</AccountContext.Provider>;
}
export const useAccount = () => useContext(AccountContext);
