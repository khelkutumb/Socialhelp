# Socialhelp

A practical social-media content workspace for creators and small teams.

## Stack
- Next.js App Router + TypeScript
- Supabase Auth and Postgres (authoritative user data, ownership, history and usage)
- Cloudflare Workers for server-side application/API execution
- Cloudflare R2 for user-uploaded assets and media delivery
- AI providers are called only from server-side code; provider secrets are never shipped to browsers.

## Local development
1. Copy `.env.example` to `.env.local`.
2. Add the Supabase project URL and publishable key.
3. Install dependencies with `npm install`.
4. Run `npm run dev`.

Never commit real credentials, service-role keys, provider API keys, or Cloudflare tokens.

## Status
Infrastructure bootstrap is in progress. Features are only marked complete after implementation and verification.
