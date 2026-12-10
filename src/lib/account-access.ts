import type { User } from "@supabase/supabase-js";

// External identities are not authenticated users of the existing Cloud database.
// Never identify an owner by matching email addresses across these services.
export function cloudRecordOwner(_externalUser: User | null): null {
  return null;
}

export const privateSavingNotice =
  "You’re signed in. Private saving is unavailable until your external database is connected; existing records have not been moved.";