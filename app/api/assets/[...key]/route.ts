import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ key: string[] }> };

async function ownedKey(context: RouteContext) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { response: NextResponse.json({ error: "Authentication required." }, { status: 401 }) };
  const { key: parts } = await context.params;
  const key = parts.join("/");
  if (!key.startsWith(`users/${user.id}/`) || parts.includes("..") || key.includes("\\")) {
    return { response: NextResponse.json({ error: "Image not found." }, { status: 404 }) };
  }
  return { user, key };
}

export async function GET(_request: Request, context: RouteContext) {
  const owned = await ownedKey(context);
  if ("response" in owned) return owned.response;
  const { env } = getCloudflareContext();
  const object = await env.SOCIALHELP_ASSETS.get(owned.key);
  if (!object || object.customMetadata?.ownerId !== owned.user.id) {
    return NextResponse.json({ error: "Image not found." }, { status: 404 });
  }
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "private, max-age=300");
  headers.set("x-content-type-options", "nosniff");
  return new Response(object.body, { headers });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const owned = await ownedKey(context);
  if ("response" in owned) return owned.response;
  const { env } = getCloudflareContext();
  const object = await env.SOCIALHELP_ASSETS.get(owned.key);
  if (!object || object.customMetadata?.ownerId !== owned.user.id) {
    return NextResponse.json({ error: "Image not found." }, { status: 404 });
  }
  await env.SOCIALHELP_ASSETS.delete(owned.key);
  return new Response(null, { status: 204 });
}
