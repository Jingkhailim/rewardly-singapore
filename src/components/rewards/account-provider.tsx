import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { getExternalAuth } from "@/integrations/external-auth";
import { cloudRecordOwner } from "@/lib/account-access";
const AccountContext = createContext<{ user: User | null; recordsUser: User | null; ready: boolean }>({
  user: null,
  recordsUser: null,
  ready: false,
});
export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const queryClient = useQueryClient();
  useEffect(() => {
    let live = true;
    const supabase = getExternalAuth();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (live && (event === "SIGNED_OUT" || event === "INITIAL_SESSION" || event === "SIGNED_IN" || event === "USER_UPDATED")) {
        // Validate the external identity with its issuer before exposing account state.
        if (event !== "SIGNED_OUT") {
          void supabase.auth.getUser().then(({ data }) => {
            if (live) {
              setUser(data.user);
              setReady(true);
            }
          });
        } else {
          setUser(null);
          setReady(true);
        }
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
  return <AccountContext.Provider value={{ user, recordsUser: cloudRecordOwner(user), ready }}>{children}</AccountContext.Provider>;
}
export const useAccount = () => useContext(AccountContext);
