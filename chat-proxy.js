/* worker/chat-proxy.js - a small server-side proxy for Cloud AI mode (Cloudflare Workers).
   WHY: an API key placed in website code is public. This proxy keeps the key on the server as a secret,
   and the website only talks to the proxy. Setup steps are in worker/SETUP.md.

   Required secrets/variables (set in the Cloudflare dashboard, never in this file):
     ANTHROPIC_API_KEY  (secret)  your Anthropic API key
     ALLOWED_ORIGIN     (text)    your site's origin, e.g. https://yourname.github.io  (comma-separate several)
     MODEL              (text, optional) model name; defaults to claude-haiku-5-5 */

const SYSTEM = "You are CodeBuddy, a friendly, patient web development tutor on a beginner learning website about HTML, CSS, and JavaScript. " +
  "For web development questions, give clear, accurate explanations in simple language, with a short code example in a fenced code block when it helps, and mention common mistakes. " +
  "When someone pastes code, find the errors, explain each one, and show the corrected code. For project questions, give numbered steps. " +
  "You can also chat normally about any other topic: be warm, honest, and concise. If you are unsure, say so. Do not claim abilities you do not have, such as browsing the internet. " +
  "Refuse requests that are harmful or unsafe. Keep most answers under 250 words.";

function json(body, status, headers) {
  return new Response(JSON.stringify(body), { status, headers: Object.assign({ "Content-Type": "application/json" }, headers) });
}

export default {
  async fetch(request, env) {
    const allowed = (env.ALLOWED_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : (allowed[0] || ""),
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ error: "Use POST." }, 405, cors);
    if (!allowed.includes(origin)) return json({ error: "Origin not allowed." }, 403, cors);
    if (!env.ANTHROPIC_API_KEY) return json({ error: "The proxy has no API key configured." }, 500, cors);

    let body;
    try { body = await request.json(); } catch (e) { return json({ error: "Invalid JSON." }, 400, cors); }
    if (!Array.isArray(body.messages)) return json({ error: "messages must be an array." }, 400, cors);

    // Clean the conversation: only user/assistant roles, limited length, alternating roles, starting with user.
    const cleaned = [];
    for (const m of body.messages.slice(-12)) {
      if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") continue;
      const content = m.content.slice(0, 4000);
      const last = cleaned[cleaned.length - 1];
      if (last && last.role === m.role) last.content += "\n" + content;
      else cleaned.push({ role: m.role, content });
    }
    while (cleaned.length && cleaned[0].role !== "user") cleaned.shift();
    if (!cleaned.length || cleaned[cleaned.length - 1].role !== "user") return json({ error: "No user message." }, 400, cors);

    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: env.MODEL || "claude-haiku-5-5", max_tokens: 700, system: SYSTEM, messages: cleaned })
    });
    if (!upstream.ok) return json({ error: "The AI service returned status " + upstream.status + "." }, 502, cors);
    const data = await upstream.json();
    const reply = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
    return json({ reply: reply || "(no reply)" }, 200, cors);
  }
};
