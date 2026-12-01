import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("platform workspace set contains the supported channels", async () => {
  const page = await readFile(new URL("../app/dashboard/page.tsx", import.meta.url), "utf8");
  for (const platform of ["instagram","facebook","x","linkedin","youtube","threads","whatsapp"]) {
    assert.ok(page.includes(platform), `missing platform: ${platform}`);
  }
});

test("AI credentials are read only by the server route", async () => {
  const route = await readFile(new URL("../app/api/generate/route.ts", import.meta.url), "utf8");
  const client = await readFile(new URL("../app/dashboard/workspace-dashboard.tsx", import.meta.url), "utf8");
  assert.match(route, /process\.env\.AI_API_KEY/);
  assert.doesNotMatch(client, /process\\.env\\.(?:AI_API_KEY|OPENAI_API_KEY)/);
});

test("generation endpoint enforces quota before provider call", async () => {
  const route = await readFile(new URL("../app/api/generate/route.ts", import.meta.url), "utf8");
  assert.ok(route.indexOf('supabase.rpc("consume_usage"') < route.indexOf('fetch(`${baseUrl}/chat/completions`,'));
});

test("database migrations enable row-level security", async () => {
  const migration = await readFile(new URL("../supabase/migrations/20261201203838_socialhelp_core_schema.sql", import.meta.url), "utf8");
  for (const table of ["profiles","workspaces","generated_content","content_templates","calendar_items","usage_events"]) {
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security`, "i"));
  }
});
