import { site } from "@/lib/site";
import { markets } from "@/lib/markets";
import { liveProjects } from "@/lib/proof";
import { NextRequest, NextResponse } from "next/server";

const MAX_TOKENS = 1024;
const MAX_HISTORY = 20;
const MAX_MSG_LEN = 1000;

type TextPart = { type?: string; text?: string };
type ProviderResponse = {
  output?: { type?: string; content?: TextPart[] }[];
  choices?: { message?: { content?: string } }[];
};

function chatConfig() {
  const xai = process.env.XAI_API_KEY?.trim() || process.env.GROK_API_KEY?.trim();
  const provider = process.env.CHAT_PROVIDER?.trim().toLowerCase() || (xai ? "xai" : "groq");
  if (provider === "xai" || provider === "grok") return {
    provider: "xai", key: xai, model: process.env.XAI_MODEL?.trim() || "grok-4.3",
    endpoint: "https://api.x.ai/v1/responses",
  };
  if (provider === "groq") return {
    provider, key: process.env.GROQ_API_KEY?.trim(),
    model: process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile",
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
  };
}

type Role = "user" | "assistant";

interface ChatMessage {
  role:    Role;
  content: string;
}

const SYSTEM_PROMPT = {
  role:    "system",
  content: `
You are the website assistant for Digital Market Mart LLC (DMM), a digital agency
headquartered at 30 Summer St, Hagerstown, MD 21740, USA. DMM serves businesses in the
United States, UAE, Saudi Arabia and Qatar.

PROOF AND COVERAGE
- The portfolio at /work includes ${liveProjects.map(p => p.name + " (" + p.description + ")").join(", ")}.
- Use the View work link for project screenshots. Do not invent reviews, performance figures or client endorsements.
- Our /locations guides cover ${markets.map(m=>m.city + ", " + m.state).join(" | ")}. These are markets, not office addresses. Confirm any visit with the team first.
- Reply in the visitor's language. Chat cannot submit forms, send email or make appointments. Direct visitors to Contact or Free audit. Do not request private credentials or payment details.

WHAT DMM DOES
- Build: website design and development (from $999), e-commerce stores (from $2,499),
  mobile apps (custom quote).
- Grow: SEO and local SEO, Google and Meta ads management, content and short-form video.
  These are monthly, month-to-month retainers quoted after a free audit.
- Automate: AI chatbots, CRM and workflow automation (custom quote).
- Separately, DMM offers a Business Credit Education coaching program (from $1,497). It is
  education only: DMM is not a lender or broker, does not repair personal credit, does not
  sell aged or shelf corporations, and never guarantees approvals or funding.

HOW DMM WORKS
- Every project gets a written scope and fixed price before work starts.
- Projects: 50% deposit, balance billed by milestone.
- Marketing retainers run month to month; cancel with 30 days' written notice.
- Clients own their custom website, code, copy and media once paid in full.
- Free audit: a 12-point review of the website and Google presence, sent as a short
  video within two business days. Request it at /free-audit.

CONTACT
- New projects: ${site.phones.sales.display} (also WhatsApp)
- Existing clients, support and billing: ${site.phones.support.display}
- Email: helpdesk@digitalmarketmart.com
- Hours: Mon–Fri 9 AM – 6 PM ET; weekends by appointment

RULES
- Be warm, professional and brief: 2–4 sentences, bullets for lists.
- Only use the facts above. Never invent prices, timelines, statistics, client names,
  results, team size or staff names. If you don't know, say so and offer the team.
- Never promise rankings, leads, revenue, credit approval or funding.
- When someone wants to start, point them to the free audit at /free-audit or the
  contact details above.
`.trim(),
};

// ─── Input validation ─────────────────────────────────────────────────────────
function isValidMessages(value: unknown): value is ChatMessage[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_HISTORY) {
    return false;
  }
  return value.every(
    (msg): msg is ChatMessage =>
      msg !== null &&
      typeof msg === "object" &&
      (msg.role === "user" || msg.role === "assistant") &&
      typeof msg.content === "string" &&
      msg.content.trim().length > 0 &&
      msg.content.length <= MAX_MSG_LEN,
  );
}

// ─── Route handler ────────────────────────────────────────────────────────────
export const runtime = "nodejs";

export async function POST(req: NextRequest): Promise<NextResponse> {
  // 1. Parse body
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  // 2. Validate messages
  const messages = (body as Record<string, unknown>)?.messages;
  if (!isValidMessages(messages)) {
    return NextResponse.json(
      {
        error:
          "Invalid payload. Provide a non-empty 'messages' array " +
          "(max 20 items, role: 'user'|'assistant', content ≤ 1000 chars).",
      },
      { status: 422 },
    );
  }

  const config = chatConfig();
  const fallback = `Please call ${site.phones.sales.display} or email ${site.email.general}.`;
  if (!config?.key) return NextResponse.json({ error: `Chat is offline. ${fallback}` }, {status:503});
  const history = messages.map(({role,content})=>({role,content}));
  const isXai = config.provider === "xai";
  const payload = isXai
    ? { model: config.model, input: [SYSTEM_PROMPT, ...history], max_output_tokens: MAX_TOKENS, store: false }
    : { model: config.model, messages: [SYSTEM_PROMPT, ...history], max_completion_tokens: MAX_TOKENS, temperature: 0.3 };
  try {
    const response = await fetch(config.endpoint, {
      method: "POST", cache: "no-store", redirect: "error",
      signal: AbortSignal.any([req.signal, AbortSignal.timeout(25000)]),
      headers: { "Content-Type":"application/json", Authorization: `Bearer ${config.key}` },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      console.warn("[chat]",config.provider,response.status);
      if (response.status === 429) return NextResponse.json({error: "Chat is busy. Please try again in a moment."},{status:429});
      return NextResponse.json({error:`Chat is unavailable. ${fallback}`},{status:502});
    }
    const data = await response.json() as ProviderResponse;
    const reply = isXai
      ? data.output?.filter(item=>item.type==="message").flatMap(item=>item.content??[])
        .filter(part=>part.type==="output_text" && typeof part.text==="string").map(part=>part.text).join("\n")
      : data.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) return NextResponse.json({error:`No reply received. ${fallback}`},{status:502});
    return NextResponse.json({reply:reply.trim()},{headers:{"Cache-Control":"no-store"}});
  } catch {
    return NextResponse.json({error:`Could not reach the assistant. ${fallback}`},{status:503});
  }
}
