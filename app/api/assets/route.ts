import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const MAX_BYTES = 8 * 1024 * 1024;
const extensions: Record<string,string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif"
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to upload an image." }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
  const extension = extensions[file.type];
  if (!extension) return NextResponse.json({ error: "Supported formats: JPEG, PNG, WebP, GIF and AVIF." }, { status: 415 });
  if (file.size <= 0 || file.size > MAX_BYTES) return NextResponse.json({ error: "Images must be smaller than 8 MB." }, { status: 413 });

  const key = `users/${user.id}/${crypto.randomUUID()}.${extension}`;
  const { env } = getCloudflareContext();
  await env.SOCIALHELP_ASSETS.put(key, file.stream(), {
    httpMetadata: { contentType: file.type, cacheControl: "private, max-age=300" },
    customMetadata: { ownerId: user.id }
  });
  return NextResponse.json({ key, url: `/api/assets/${key.split("/").map(encodeURIComponent).join("/")}` }, { status: 201 });
}
