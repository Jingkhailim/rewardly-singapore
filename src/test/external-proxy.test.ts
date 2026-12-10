import { afterEach, describe, expect, it, vi } from "vitest";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { proxyExternalAuth } from "@/lib/external-proxy.server";

afterEach(() => vi.unstubAllGlobals());

describe("external proxy session validation", () => {
  it("forwards signup with the public preview return address through the internal proxy", async () => {
    const preview = "https://90278f22-3806-484e-b272-293f8bd041a4.lovableproject.com";
    const upstream = vi.fn(async () => Response.json({ user: { id: "signup-test" }, session: null }));
    vi.stubGlobal("fetch", upstream);
    const response = await proxyExternalAuth(new Request(`http://localhost:8080/api/public/external/auth/v1/signup?redirect_to=${encodeURIComponent(preview)}`, {
      method: "POST", headers: { origin: preview, "content-type": "application/json" },
      body: JSON.stringify({ email: "test@example.invalid", password: "test-only-password" }),
    }), { url: "https://accounts.example", key: "test-configuration", jwks: "https://accounts.example/jwks" });
    expect(response.status).toBe(200);
    expect(upstream).toHaveBeenCalledOnce();
  });
  it("verifies a signed account token against the configured signing keys", async () => {
    const pair = await generateKeyPair("ES256");
    const jwk = await exportJWK(pair.publicKey);
    const token = await new SignJWT({ role: "authenticated" })
      .setProtectedHeader({ alg: "ES256", kid: "test-key" })
      .setSubject("ca52a440-1d09-4aaa-b88b-52e4a4de92ea")
      .setIssuer("https://accounts.example/auth/v1")
      .setAudience("authenticated").setExpirationTime("5m").sign(pair.privateKey);
    const upstream = vi.fn(async (input: URL | RequestInfo) => {
      const url = String(input);
      if (url.endsWith("/jwks")) return Response.json({ keys: [{ ...jwk, kid: "test-key", alg: "ES256" }] });
      return Response.json({ id: "ca52a440-1d09-4aaa-b88b-52e4a4de92ea" });
    });
    vi.stubGlobal("fetch", upstream);
    const response = await proxyExternalAuth(new Request("https://app.example/api/public/external/auth/v1/user", {
      headers: { authorization: `Bearer ${token}` },
    }), { url: "https://accounts.example", key: "test-configuration", jwks: "https://accounts.example/jwks" });
    expect(response.status).toBe(200);
    expect(upstream).toHaveBeenCalledTimes(2);
  });

  it("does not forward requests with invalid session tokens", async () => {
    const upstream = vi.fn();
    vi.stubGlobal("fetch", upstream);
    const response = await proxyExternalAuth(new Request("https://app.example/api/public/external/auth/v1/user", {
      headers: { authorization: "Bearer invalid-test-token" },
    }), { url: "https://accounts.example", key: "test-configuration", jwks: "https://accounts.example/jwks" });
    expect(response.status).toBe(401);
    expect(upstream).not.toHaveBeenCalled();
  });
});