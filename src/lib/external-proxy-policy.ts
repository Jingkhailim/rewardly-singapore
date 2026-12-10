const authPaths = new Set(["token", "signup", "user", "logout", "recover", "verify"]);
// Exact app addresses only: never trust a forwarded host or an arbitrary Lovable subdomain.
const appOrigins = new Set([
  "https://90278f22-3806-484e-b272-293f8bd041a4.lovableproject.com",
  "https://id-preview--90278f22-3806-484e-b272-293f8bd041a4.lovable.app",
  "https://singapore-rewards-compass.lovable.app",
]);

export function validReturnAddress(value: string, requestUrl: string) {
  try {
    const target = new URL(value);
    if (target.username || target.password) return false;
    return target.origin === new URL(requestUrl).origin || appOrigins.has(target.origin);
  } catch {
    return false;
  }
}

export function externalAuthPath(path: string, method: string) {
  if (!path.startsWith("auth/v1/")) return false;
  const action = path.slice("auth/v1/".length);
  if (!authPaths.has(action)) return false;
  if (action === "user") return method === "GET" || method === "PUT";
  return method === "POST";
}

export function validWriteOrigin(requestUrl: string, origin: string | null, method: string) {
  return method === "GET" || (origin !== null && validReturnAddress(origin, requestUrl));
}