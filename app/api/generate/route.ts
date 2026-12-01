import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type RequestBody = { platform?: string; topic?: string; tone?: string; language?: "en" | "hi"; toolKey?: string; brandVoice?: string };
export async function GET() {
  return NextResponse.json({ configured: Boolean(process.env.AI_API_KEY) });
}

const platforms = new Set(["instagram","facebook","x","linkedin","youtube","threads","whatsapp"]);

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in or continue as a guest to generate content." }, { status: 401 });

  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "AI generation is not configured yet. Add the provider key as a server-side secret." }, { status: 503 });
  const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  let body: RequestBody;
  try { body = await request.json() as RequestBody; } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }

  const platform = (body.platform || "").toLowerCase();
  const topic = (body.topic || "").trim().slice(0, 1200);
  const tone = (body.tone || "clear and engaging").trim().slice(0, 100);
  const language = body.language === "hi" ? "hi" : "en";
  const toolKey = (body.toolKey || "post_caption").slice(0, 80);
  const brandVoice = (body.brandVoice || "").trim().slice(0, 600);
  if (!platforms.has(platform) || topic.length < 3) return NextResponse.json({ error: "Choose a platform and enter a topic of at least 3 characters." }, { status: 400 });

  const { data: allowed, error: quotaError } = await supabase.rpc("consume_usage", { p_provider: process.env.AI_PROVIDER || "openai-compatible", p_tool_key: toolKey });
  if (quotaError) return NextResponse.json({ error: "Could not verify your usage limit. Please try again." }, { status: 500 });
  if (!allowed) return NextResponse.json({ error: user.is_anonymous ? "Guest limit reached. Create an account for more generations." : "Daily generation limit reached. Please try again later." }, { status: 429 });

  const system = language === "hi"
    ? "आप एक कुशल सोशल मीडिया कंटेंट लेखक हैं। उपयोगकर्ता के विषय और चुने गए प्लेटफ़ॉर्म के अनुसार मौलिक, स्पष्ट और उपयोगी हिंदी कंटेंट लिखें। अनावश्यक दावे या नकली आँकड़े न जोड़ें। केवल तैयार कंटेंट लौटाएँ।"
    : "You are a skilled social media content writer. Create original, useful content tailored to the selected platform and topic. Do not invent statistics or make unsupported claims. Return only the finished content.";
  const prompt = `Platform: ${platform}\nContent type: ${toolKey}\nTone: ${tone}\nBrand voice: ${brandVoice || "Not specified"}\nTopic/brief: ${topic}\nLanguage: ${language === "hi" ? "Hindi" : "English"}\nWrite one polished draft. Use platform-appropriate length and formatting.`;

  let content: string;
  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: prompt }], temperature: 0.7 }),
      signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) return NextResponse.json({ error: "The AI provider could not complete this request. Please try again later." }, { status: 502 });
    const result = await response.json() as { choices?: { message?: { content?: string } }[] };
    content = result.choices?.[0]?.message?.content?.trim() || "";
    if (!content) return NextResponse.json({ error: "The AI provider returned an empty response." }, { status: 502 });
  } catch {
    return NextResponse.json({ error: "Could not reach the AI provider. Please try again." }, { status: 502 });
  }

  const guest = Boolean(user.is_anonymous);
  const identity = guest ? { guest_id: user.id } : { owner_id: user.id };
  let workspaceQuery = supabase.from("workspaces").select("id").eq("platform", platform);
  workspaceQuery = guest ? workspaceQuery.eq("guest_id", user.id) : workspaceQuery.eq("owner_id", user.id);
  const { data: existing } = await workspaceQuery.maybeSingle();
  let workspaceId = existing?.id;
  if (!workspaceId) {
    const { data: created, error } = await supabase.from("workspaces").insert({ ...identity, platform, name: platform[0].toUpperCase() + platform.slice(1) }).select("id").single();
    if (error || !created) return NextResponse.json({ error: "Could not prepare your platform workspace." }, { status: 500 });
    workspaceId = created.id;
  }
  const { data: saved, error: saveError } = await supabase.from("generated_content").insert({ ...identity, workspace_id: workspaceId, tool_key: toolKey, input: { topic, tone, platform }, content, language }).select("id").single();
  if (saveError || !saved) return NextResponse.json({ error: "Content was generated but could not be saved to your history." }, { status: 500 });
  return NextResponse.json({ id: saved.id, content });
}
