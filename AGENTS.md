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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Publication app
- The article and ledger use the scholarly paper grammar defined in src/styles.css (`.ar-*` classes, ported from the flagship ft-nemotron publication): pure #FFFFFF paper, #141414 ink, Newsreader serif prose at a 720px measure with a 240px right-margin sidenote, a 48px top bar, and booktabs tables. Do not reintroduce hero cards, KPI strips, dials, pill buttons or rounded panels.
- Charts are hand-built SVG in src/components/article/figures.tsx (not Recharts) with fixed per-checkpoint label offsets, so callouts never overlap.
- All publication numbers live in src/components/article/data.ts; both routes read from it so / and /details never disagree.
- Follow the figure and table markup in src/components/article/article.tsx for new exhibits, and use the CopyButton primitive in src/components/article/primitives.tsx for anything copyable, without altering data or SVG geometry.
