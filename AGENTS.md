<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Initialize external authentication lazily against the same-origin allowlisted proxy; read external settings only in request handlers, validate sessions with the configured JWKS, never expose configured values or use the administrative key for routine access, and never authorize Cloud records with external identities or link owners by email.
- Validate authentication return addresses against the request origin or an exact list of this app's public origins; reverse-proxy internal origins must not reject legitimate preview signup, and other projects' hosts must remain blocked.
- Keep reward calculations in a browser-safe, independently tested module; all screens must share the same formulas.
- Keep the main app public with clearly labeled example data, and use authenticated owner-scoped access for saved profiles, transactions, and receipts; examples must never become a user's financial records automatically.
- Store profile fields in the owner-only profiles table and create profiles through the signup trigger; profile metadata must not confer permissions.

- Keep official bank product comparisons in a shared catalog with explicit fee uncertainty; identify saved cards by catalog product rather than payment credentials; application buttons must open issuer pages, not submit applications or collect card credentials.
- Compare individual purchases across banks with the shared product catalog and purchase calculator; keep miles as an explicit user-valued estimate and distinguish purchase rewards from annual fee comparisons.
