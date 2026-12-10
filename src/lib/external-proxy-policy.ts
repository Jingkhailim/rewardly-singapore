const authPaths = new Set(["token", "signup", "user", "logout", "recover", "verify"]);

export function externalAuthPath(path: string, method: string) {
  if (!path.startsWith("auth/v1/")) return false;
  const action = path.slice("auth/v1/".length);
  if (!authPaths.has(action)) return false;
  if (action === "user") return method === "GET" || method === "PUT";
  return method === "POST";
}

export function validWriteOrigin(requestUrl: string, origin: string | null, method: string) {
  return method === "GET" || origin === new URL(requestUrl).origin;
}