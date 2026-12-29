import { site } from "@/lib/site";
import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";

// Created on first request so a missing key never breaks the build.
let resendClient: Resend | null = null;
function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return null;
  resendClient ??= new Resend(key);
  return resendClient;
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface ContactPayload {
  name: string;
  email: string;
  company?: string;
  service?: string;
  website?: string;
  budget?: string;
  message: string;
}

// ─── HTML escaping (user input goes into email HTML) ─────────────────────────
function esc(v: string): string {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapePayload(p: ContactPayload): ContactPayload {
  return {
    name: esc(p.name),
    email: esc(p.email),
    company: p.company ? esc(p.company) : undefined,
    service: p.service ? esc(p.service) : undefined,
    website: p.website ? esc(p.website) : undefined,
    budget: p.budget ? esc(p.budget) : undefined,
    message: esc(p.message),
  };
}

const optional = (v: unknown, max: number): string | undefined =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;

// ─── reCAPTCHA Verification ──────────────────────────────────────────────────
interface RecaptchaResponse {
  success: boolean;
  score?: number;
  action?: string;
  "error-codes"?: string[];
}

async function verifyRecaptcha(
  token: string, expectedAction: string
): Promise<{ ok: boolean; score: number }> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;

  // Agar key set hi nahi hai toh skip (dev/local fail-safe)
  if (!secret) {
    console.warn(
      "[contact/route] RECAPTCHA_SECRET_KEY not set — skipping verification"
    );
    return { ok: true, score: 1 };
  }

  if (!token) return { ok: false, score: 0 };

  try {
    const res = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token }),
        signal: AbortSignal.timeout(8000),
      }
    );

    const data: RecaptchaResponse = await res.json();
    const score = data.score ?? 0;

    // 0.5 standard threshold. Bot = low score.
    return { ok: data.success && data.action === expectedAction && score >= 0.5, score };
  } catch (err) {
    console.error("[contact/route] reCAPTCHA verify error:", err);
    return { ok: false, score: 0 };
  }
}

// ─── Validation ───────────────────────────────────────────────────────────────
function validatePayload(data: unknown): {
  valid: boolean;
  errors: string[];
  payload?: ContactPayload;
} {
  const errors: string[] = [];

  if (!data || typeof data !== "object") {
    return { valid: false, errors: ["Invalid request body"] };
  }

  const d = data as Record<string, unknown>;

  if (!d.name || typeof d.name !== "string" || d.name.trim().length < 2) {
    errors.push("Name must be at least 2 characters");
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!d.email || typeof d.email !== "string" || d.email.length > 254 || !emailRegex.test(d.email)) {
    errors.push("Valid email is required");
  }

  if (
    !d.message ||
    typeof d.message !== "string" ||
    d.message.trim().length < 10
  ) {
    errors.push("Message must be at least 10 characters");
  } else if (d.message.length > 5000) {
    errors.push("Message must be under 5,000 characters");
  }

  if (typeof d.name === "string" && d.name.length > 120) {
    errors.push("Name must be under 120 characters");
  }

  if ([d.name, d.service].some(value => typeof value === "string" && /[\r\n]/.test(value))) {
    errors.push("Use a single line for name and service.");
  }
  if (errors.length > 0) return { valid: false, errors };

  return {
    valid: true,
    errors: [],
    payload: {
      name: (d.name as string).trim(),
      email: (d.email as string).trim().toLowerCase(),
      company: optional(d.company, 160),
      service: optional(d.service, 120),
      website: optional(d.website, 300),
      budget: optional(d.budget, 80),
      message: (d.message as string).trim(),
    },
  };
}

// ─── Email Templates ──────────────────────────────────────────────────────────
function adminEmailHtml(p: ContactPayload): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Inquiry – Digital Market Mart</title>
</head>
<body style="margin:0;padding:0;background:#0f172a;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#6366f1,#14b8a6);border-radius:16px 16px 0 0;padding:32px 40px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:700;letter-spacing:-0.5px;">
                📬 New Contact Inquiry
              </h1>
              <p style="margin:8px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">
                Digital Market Mart — Contact Form
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background:#1e293b;padding:40px;border-left:1px solid #334155;border-right:1px solid #334155;">

              <!-- Info rows -->
              ${[
                { label: "👤 Name", value: p.name },
                { label: "📧 Email", value: p.email },
                ...(p.company ? [{ label: "🏢 Company", value: p.company }] : []),
                ...(p.service ? [{ label: "🛠 Service", value: p.service }] : []),
                ...(p.website ? [{ label: "🌐 Website", value: p.website }] : []),
                ...(p.budget ? [{ label: "💵 Monthly budget", value: p.budget }] : []),
              ]
                .map(
                  (row) => `
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
                <tr>
                  <td style="background:#0f172a;border:1px solid #334155;border-radius:10px;padding:14px 18px;">
                    <p style="margin:0 0 4px;color:#94a3b8;font-size:11px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">${row.label}</p>
                    <p style="margin:0;color:#f1f5f9;font-size:15px;font-weight:500;">${row.value}</p>
                  </td>
                </tr>
              </table>`
                )
                .join("")}

              <!-- Message -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:#0f172a;border:1px solid #6366f1;border-radius:10px;padding:18px;">
                    <p style="margin:0 0 8px;color:#94a3b8;font-size:11px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">💬 Message</p>
                    <p style="margin:0;color:#f1f5f9;font-size:15px;line-height:1.7;white-space:pre-wrap;">${p.message}</p>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:32px;">
                <tr>
                  <td align="center">
                    <a href="mailto:${p.email}" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#14b8a6);color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:10px;font-size:15px;font-weight:600;">
                      Reply to ${p.name}
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#0f172a;border:1px solid #334155;border-top:none;border-radius:0 0 16px 16px;padding:20px 40px;text-align:center;">
              <p style="margin:0;color:#475569;font-size:12px;">
                Digital Market Mart &nbsp;·&nbsp; 30 Summer St, Hagerstown MD 21740 &nbsp;·&nbsp; helpdesk@digitalmarketmart.com
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function userConfirmationHtml(p: ContactPayload): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>We received your message – Digital Market Mart</title>
</head>
<body style="margin:0;padding:0;background:#0f172a;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#6366f1,#14b8a6);border-radius:16px 16px 0 0;padding:40px;text-align:center;">
              <div style="width:64px;height:64px;background:rgba(255,255,255,0.2);border-radius:50%;margin:0 auto 20px;display:flex;align-items:center;justify-content:center;font-size:28px;line-height:64px;">✅</div>
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:700;">Message Received!</h1>
              <p style="margin:10px 0 0;color:rgba(255,255,255,0.85);font-size:15px;">Thank you, ${p.name}. ${p.service === 'Free audit' ? 'Expect your audit within two business days.' : 'We will reply within one business day.'}</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background:#1e293b;padding:40px;border-left:1px solid #334155;border-right:1px solid #334155;">
              <p style="margin:0 0 24px;color:#cbd5e1;font-size:15px;line-height:1.7;">
                Hi <strong style="color:#f1f5f9;">${p.name}</strong>, we've received your inquiry and our team is reviewing it. Here's a summary of what you sent:
              </p>

              <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;border:1px solid #334155;border-radius:12px;padding:20px;margin-bottom:28px;">
                <tr><td>
                  ${p.service ? `<p style="margin:0 0 12px;color:#94a3b8;font-size:13px;"><span style="color:#6366f1;font-weight:600;">Service:</span> ${p.service}</p>` : ""}
                  <p style="margin:0;color:#94a3b8;font-size:13px;line-height:1.7;"><span style="color:#6366f1;font-weight:600;">Your message:</span><br/><span style="color:#cbd5e1;">${p.message}</span></p>
                </td></tr>
              </table>

              <p style="margin:0 0 8px;color:#cbd5e1;font-size:15px;">In the meantime, you can:</p>
              <ul style="margin:0 0 28px;padding-left:20px;color:#94a3b8;font-size:14px;line-height:2;">
                <li>Browse our <a href="${site.url}/work" style="color:#14b8a6;text-decoration:none;">portfolio</a></li>
                <li>Call us directly at <strong style="color:#f1f5f9;">${site.phones.sales.display}</strong></li>
                <li>Reply to this email for urgent matters</li>
              </ul>

              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${site.url}" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#14b8a6);color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:10px;font-size:15px;font-weight:600;">
                      Visit Our Website
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#0f172a;border:1px solid #334155;border-top:none;border-radius:0 0 16px 16px;padding:20px 40px;text-align:center;">
              <p style="margin:0 0 6px;color:#475569;font-size:12px;">
                Digital Market Mart &nbsp;·&nbsp; 30 Summer St, Hagerstown MD 21740
              </p>
              <p style="margin:0;color:#334155;font-size:11px;">
                You're receiving this because you submitted our contact form. Please do not reply if this was a mistake.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── Route Handler ────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    // 1. Parse body
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    // 2. Validate payload
    const { valid, errors, payload } = validatePayload(body);
    if (!valid || !payload) {
      return NextResponse.json(
        { success: false, message: "Validation failed", errors },
        { status: 422 }
      );
    }

    const input = body as Record<string, unknown>;
    const feedback = input.kind === "feedback";
    const project = optional(input.project,120);
    if (feedback && (!project || !payload.company || typeof input.publish !== "boolean" || payload.message.length > 2000)) {
      return NextResponse.json({ success: false, message: "Check feedback fields." }, {status: 422});
    }
    // 3. reCAPTCHA check
    const token =
      body && typeof body === "object" && "token" in body
        ? String((body as Record<string, unknown>).token ?? "")
        : "";

    const recaptcha = await verifyRecaptcha(token, feedback ? "feedback" : payload.service === "Free audit" ? "free_audit" : "contact");
    if (!recaptcha.ok) {
      console.warn(
        `[contact/route] Bot blocked. Score: ${recaptcha.score}`
      );
      return NextResponse.json(
        { success: false, message: "Verification failed. Please try again." },
        { status: 403 }
      );
    }

    const resend = getResend();
    if (!resend) {
      console.error("[contact/route] RESEND_API_KEY is not set");
      return NextResponse.json(
        { success: false, message: `Our form is temporarily unavailable. Please email helpdesk@digitalmarketmart.com or call ${site.phones.sales.display}.` },
        { status: 503 }
      );
    }

    const fromAddress = process.env.RESEND_FROM_EMAIL?.trim() || "contact@digitalmarketmart.com";
    const inbox = process.env.RESEND_TO_EMAIL?.trim() || site.email.general;
    const from = `${site.name} <${fromAddress}>`;

    // Send only to our team. A submission can never publish a review or trigger a sales reply.
    if (feedback) {
      const consent = input.publish === true ? "Requested publication. Verify identity and obtain final written approval." : "Private only. Do not publish.";
      const result = await resend.emails.send({
        from,
        to: [inbox],
        replyTo: payload.email,
        subject: input.publish === true ? "Project feedback · approval pending" : "Private project feedback",
        text: [
          consent, new Date().toISOString(), "Feedback form v1",
          JSON.stringify({name: payload.name, company: payload.company, project, email: payload.email}),
          "Client message", payload.message
        ].join("\n")
      });
      const sent = Boolean(!result.error && result.data?.id);
      return NextResponse.json({success: sent}, {status: sent ? 200 : 502});
    }

    // 4. Escape user input before it is placed into email HTML
    const safe = escapePayload(payload);

    // Send a receipt only after Resend has accepted the helpdesk message.
    const admin = await resend.emails.send({
      from, to: [inbox], replyTo: payload.email,
      subject: `New Inquiry – ${payload.service ?? "General"} from ${payload.name}`,
      html: adminEmailHtml(safe),
    });
    if (admin.error || !admin.data?.id) {
      console.error("[contact] Helpdesk delivery request failed");
      return NextResponse.json({success:false, message:`We could not submit your request. Please email ${site.email.general}.`},{status:502});
    }
    try {
      const receipt = await resend.emails.send({
        from, to: [payload.email], replyTo: inbox,
        subject: payload.service === "Free audit" ? "Your website audit request – Digital Market Mart" : "We received your message – Digital Market Mart",
        html: userConfirmationHtml(safe),
      });
      if (receipt.error || !receipt.data?.id) console.warn("[contact] Receipt not accepted");
    } catch {
      console.warn("[contact] Receipt unavailable");
    }
    return NextResponse.json({success:true, message:"Message submitted."});
  } catch {
    console.error("[contact] Submission failed");
    return NextResponse.json({success:false, message:"Unable to send message. Please try again later."},{status:500});
  }
}

// Block other HTTP methods
export async function GET() {
  return NextResponse.json({ message: "Method not allowed" }, { status: 405 });
}