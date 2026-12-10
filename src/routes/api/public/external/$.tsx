import { createFileRoute } from "@tanstack/react-router";

async function handle({ request }: { request: Request }) {
  const { proxyExternalAuth } = await import("@/lib/external-proxy.server");
  return proxyExternalAuth(request, {
    url: process.env["SUPABASEURL"],
    key: process.env["SUPABASEPUBLISHABLE_KEY"],
    jwks: process.env["SUPABASEJWKS_URL"],
  });
}

export const Route = createFileRoute("/api/public/external/$")({
  server: { handlers: { GET: handle, POST: handle, PUT: handle } },
});