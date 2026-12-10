import { createRemoteJWKSet, jwtVerify } from "jose";
import { externalAuthPath, validWriteOrigin, validReturnAddress } from "./external-proxy-policy";

type Settings = { url: string | undefined; key: string | undefined; jwks: string | undefined };

export async function proxyExternalAuth(request: Request, settings: Settings) {
  const incoming = new URL(request.url);
  const prefix = "/api/public/external/";
  const path = incoming.pathname.slice(prefix.length);
  const reply = (status: number, msg: string) => Response.json(
    { message: msg, msg }, { status, headers: { "Cache-Control": "no-store" } },
  );
  if (!externalAuthPath(path, request.method)) return reply(404, "Not found.");
  if (!validWriteOrigin(request.url, request.headers.get("origin"), request.method)) {
    return reply(403, "Request not permitted.");
  }
  if (!settings.url || !settings.key || !settings.jwks) return reply(503, "Account service is not configured.");
  try {
    const base = new URL(settings.url);
    const jwks = new URL(settings.jwks);
    if (base.protocol !== "https:" || jwks.protocol !== "https:" || base.origin !== jwks.origin) {
      return reply(503, "Account service settings need attention.");
    }
    const bearer = request.headers.get("authorization");
    const needsSession = path === "auth/v1/user" || path === "auth/v1/logout";
    if (needsSession) {
      if (!bearer?.startsWith("Bearer ")) return reply(401, "Please sign in again.");
      try {
        await jwtVerify(bearer.slice(7), createRemoteJWKSet(jwks), {
          issuer: `${base.origin}/auth/v1`, audience: "authenticated",
        });
      } catch {
        return reply(401, "Please sign in again.");
      }
    }
    const headers = new Headers({ apikey: settings.key });
    if (needsSession && bearer) headers.set("authorization", bearer);
    const contentType = request.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);
    const target = new URL(`/${path}`, base);
    // Forward only supported authentication parameters, never a caller-selected host/path.
    for (const key of ["grant_type", "redirect_to", "scope"]) {
      const value = incoming.searchParams.get(key);
      if (value !== null) {
        if (key === "redirect_to" && !validReturnAddress(value, request.url)) {
          return reply(400, "Invalid return address.");
        }
        target.searchParams.set(key, value);
      }
    }
    const body = request.method === "GET" ? undefined : await request.arrayBuffer();
    if (body && body.byteLength > 32_768) return reply(413, "Request too large.");
    const upstream = await fetch(target, {
      method: request.method, headers, ...(body ? { body } : {}), redirect: "manual",
    });
    if (!upstream.ok) {
      // Do not relay provider error text that might contain configured values.
      if (upstream.status === 400 && path === "auth/v1/token") return reply(400, "Unable to sign in. Check your email, password, and email confirmation.");
      if (upstream.status === 429) return reply(429, "Too many attempts. Please try again later.");
      return reply(upstream.status >= 500 ? 503 : 400, "Account request could not be completed. Please try again.");
    }
    return new Response(upstream.status === 204 ? null : await upstream.arrayBuffer(), {
      status: upstream.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch {
    return reply(503, "Account service is temporarily unavailable.");
  }
}