# Socialhelp

A straightforward social-media content workspace for creators and small teams.

## Stack
- Next.js App Router + TypeScript
- Supabase Auth and Postgres for accounts, ownership, workspaces, history and quotas
- Cloudflare Workers for application hosting
- Cloudflare R2 for media storage and the OpenNext incremental cache
- Server-side OpenAI-compatible AI provider adapter; provider keys are never exposed to the browser

## Current implementation
- Email signup/sign-in and guest entry UI
- Separate Instagram, Facebook, X, LinkedIn, YouTube, Threads and WhatsApp workspaces
- AI draft endpoint with Hindi/English prompt modes, editable output, copy/save and per-user history
- Brand voice saved per workspace and included in generation prompts
- Basic content calendar and reusable templates
- About, help, privacy and terms pages, sitemap and robots routes
- RLS policies on all public application tables and atomic 24-hour generation quotas

Not yet complete: an AI provider key has not been configured; anonymous sign-in must be enabled in Supabase; account deletion, admin tools, full UI translation, further social publishing integrations, and production verification remain. Private R2 upload, owner-checked delivery and deletion API routes are implemented.

## Local development
1. Copy `.env.example` to `.env.local`.
2. Set the Supabase URL and publishable key shown in the Supabase project settings.
3. Enable anonymous sign-ins in Supabase Auth if you want guest entry locally.
4. Install dependencies with Node.js 22.12+ and `npm install`.
5. Run `npm run dev`.

## Supabase
Project: `socialhelp` (Mumbai / `ap-south-1`).

The SQL migrations in `supabase/migrations` are named to match the migrations already applied to the project. RLS is enabled on every application table. The `consume_usage` function runs as invoker and can only count/insert usage rows belonging to the current authenticated identity.

In Supabase Auth settings:
- Enable anonymous sign-ins to activate the guest flow.
- Add the production Worker URL and local development URL to the allowed redirect/site URL configuration.
- Keep email confirmation enabled for production accounts.

## Cloudflare
Provisioned R2 buckets:
- `socialhelp-assets` — private application media bucket (upload/delivery API is still pending).
- `socialhelp-next-cache` — OpenNext incremental cache.

The repository includes `wrangler.jsonc` and `open-next.config.ts`. Cloudflare Workers Builds is connected to the GitHub repository. The first build was blocked because the pre-existing build token belongs to a user who has left the organization. In the Cloudflare dashboard open Workers & Pages → `socialhelp` → Settings → Builds → API token, create/select a new token owned by the current account member, then update the build configuration to use that new token.

Configure:
- Build command: `npx @opennextjs/cloudflare build`
- Deploy command: `npx @opennextjs/cloudflare deploy`
- Node.js: 22.12+
- Public variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`
- Worker secrets: `AI_API_KEY` (never a `NEXT_PUBLIC_` variable)
- Worker variables: `AI_PROVIDER`, `AI_MODEL`, and optional `AI_BASE_URL`

The configured AI adapter expects an OpenAI-compatible `/chat/completions` endpoint. Do not set a provider key in GitHub source or commit it to this repository.

## Quality checks
`npm test`, `npm run lint`, `npm run typecheck`, and `npm run build` are wired into GitHub Actions. A green CI run and a production deployment have not yet been verified.
