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

- Keep business calculations in a browser-safe pure module with concrete tests so financial labels reflect available data.
- Use leaf routes for each business workspace view and a shared presentation shell to keep navigation and design consistent.
- Keep AI inference in a validated server function, importing the Gateway SDK inside its handler so credentials never enter browser code.
- Persist normalized uploads, analysis preferences, and a single consultation transcript per authenticated owner via RLS-protected tables; share cached reads in the root provider and keep demo data distinct.
- Aggregate categories and calendar trends through pure calculation helpers; use latest inventory snapshots and never combine unlike quantity units.
- Derive missing sales costs from the latest inventory cost on or before each sale, matching product, category and unit; preserve explicit costs and unknown margins to avoid inventing historical profit.
- Use AI Elements for the consultation UI and a caller-verified streaming server route; save completed answers separately so failed saves can retry without regenerating inference.

- Keep email login, signup, and password recovery requests on the public /auth page using the shared member form; keep password updates on /reset-password so recovery links remain usable.
- Define business context and its consumer hook separately from the provider component so hot updates preserve the shared context identity.
- Gate reused dashboard panels through the pure client-dashboard availability helper and retain client selection in dashboard search and shared state so missing data never falls back to unrelated rows.
- Use shared semantic brand tokens across the public homepage, login, and workspace, and reuse the member form so visual renewal never changes authentication behavior.
- All intake uses three shared customer types (legacy values display mapped). Quick forms preserve purpose and preferences without guessed areas; diagnosis links atomically to applications, which own workflow and schedules.
- Customer-site pages (/, /services, /diagnosis, /analysis-example, /checklist, /admin/diagnostics) share SiteShell; diagnosis rules and summaries live in pure src/lib/diagnosis.ts so the result restates answers and never judges startup success.
- Diagnosis requests insert only through a public server function (admin client) and are readable/updatable only by operators via has_role RLS; service products are publicly readable and operator-edited; checklists are per-owner rows.
- Homepage additions reuse the existing shell and tokens; each benefit image has an independent asset pointer so replacing one does not affect the others.
- Public product pages share loader-primed query options and a timeout-bounded publishable read with explicit error results so SSR renders product data or retry guidance, never an indefinite loading label.
- Keep consultation charging boundaries in a browser-safe pure module with concrete tests, so presentation and future service consumers share the same charging rules.
- Keep launch price proposals separate from confirmed charges and use the shared proposal module in public pricing views, so suggestions never become checkout amounts implicitly.
- Public guidance pages use the shared contextual-image component with an illustrative-image caption, so generated imagery is not presented as verified client or staff photography.
- Customer reviews use a dedicated RLS-protected table; public reads project only consented published content with a publishable client, while management verifies the operator role and shares invalidated query caches.

- Diagnosis requests have their own application number and use the existing caller-verified status lookup without exposing answer or contact data.
- Public price guidance reads only explicitly published operator-managed rows; new prices default to private and operators retain draft access, so publication never enables checkout.
- Checklist reads never seed rows; members explicitly create audience-specific owner rows, while guest checks persist only in browser storage.

- Reports include all six selected areas; four calculated workspaces stay separate from manual startup/bookkeeping opinions. Exports use saved snapshots; revised PDFs stay separate.
- Revised report storage uses operator-verified signed uploads in the existing private bucket; metadata lives on each report or diagnosis and public lookup never selects it.
- Institution guest routes use a separate browser-only synthetic-data provider, exclude the production business provider, and never call private read/write functions; this enables anonymous demonstrations without granting operator permissions.
- Share consent terms and validation in a browser-safe module; save versioned consent with server timestamps on existing private applications, never infer marketing consent for legacy rows or expose it through public lookup.
- Public, member, operator and guest menus are defined as data (src/lib/site-navigation.ts, OPERATOR_MENU in business-app, src/components/guest/guest-nav.ts); the guest menu and entry link stay separate so the temporary demo can be removed without touching operator menus.
- Public header shows the full menu with hover submenus above 768px; operators see '관리자 모드' instead of the consultation CTA, and the operator top bar has '고객 화면 보기', so mode switching never changes permissions.
- Client AI reads selected-client aggregates server-side after operator verification; customer chat has a separate topic without business context to prevent cross-mode disclosure.
- Store per-application appointments in the existing private application row; verified public lookup projects appointments only and excludes internal notes.
- Derive schedule urgency in the shared pure KST helper and reuse it for operator reminders and calendar colors; retain distinct legacy appointments to avoid data loss.
- /support is operator-only; customer 컨설팅 신청 and 사장님 AI 비서 have no submenus, so customers go straight to form or chat.
- Reuse private applications for the operations overview to avoid parallel state.

- Customer views (consulting-apply, lectures-apply, assistant) render inside SiteShell even for operators, so customer pages never show the operator sidebar.
- SiteShell adds the shared back bar, next-step link and back-to-top button (src/components/page-nav.tsx) so every customer page navigates the same way.
