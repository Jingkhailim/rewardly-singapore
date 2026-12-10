import { describe, expect, it } from "vitest";
import { externalAuthPath, validWriteOrigin, validReturnAddress } from "@/lib/external-proxy-policy";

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
  it("accepts this app's public preview behind an internal proxy address", () => {
    const preview = "https://90278f22-3806-484e-b272-293f8bd041a4.lovableproject.com";
    expect(validReturnAddress(preview, "http://localhost:8080/api/public/external/auth/v1/signup")).toBe(true);
    expect(validWriteOrigin("http://localhost:8080/api/public/external/auth/v1/signup", preview, "POST")).toBe(true);
  });
  it("does not accept another project's preview or a malformed return address", () => {
    expect(validReturnAddress("https://other-project.lovableproject.com", "http://localhost:8080")).toBe(false);
    expect(validReturnAddress("not-an-address", "http://localhost:8080")).toBe(false);
    expect(validReturnAddress("https://singapore-rewards-compass.lovable.app.evil.example", "http://localhost:8080")).toBe(false);
  });
});