import { describe, expect, it } from "vitest";
import type { User } from "@supabase/supabase-js";
import { cloudRecordOwner } from "@/lib/account-access";

describe("external account isolation", () => {
  it("does not authorize Cloud records for an external account", () => {
    const user: User = {
      id: "ca52a440-1d09-4aaa-b88b-52e4a4de92ea",
      app_metadata: { provider: "email" },
      user_metadata: { display_name: "Test account" },
      aud: "authenticated",
      created_at: "2026-12-10T12:01:00Z",
    };
    expect(cloudRecordOwner(user)).toBeNull();
  });
});