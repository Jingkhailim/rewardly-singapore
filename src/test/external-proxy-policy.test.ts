import { describe, expect, it } from "vitest";
import { externalAuthPath, validWriteOrigin } from "@/lib/external-proxy-policy";

describe("external authentication boundary", () => {
  it("allows email authentication only on supported endpoints", () => {
    expect(externalAuthPath("auth/v1/token", "POST")).toBe(true);
    expect(externalAuthPath("auth/v1/admin/users", "POST")).toBe(false);
    expect(externalAuthPath("rest/v1/profiles", "GET")).toBe(false);
  });
  it("rejects cross-origin credential submissions", () => {
    expect(validWriteOrigin("https://app.example/api/public/external/auth/v1/token", "https://other.example", "POST")).toBe(false);
    expect(validWriteOrigin("https://app.example/api/public/external/auth/v1/token", "https://app.example", "POST")).toBe(true);
  });
});