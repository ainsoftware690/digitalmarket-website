// Node 24. Offline, no service calls. Never print secrets.
import { existsSync } from "node:fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const env = process.env;
const present = key => Boolean(env[key]?.trim());
const xai = present("XAI_API_KEY") || present("GROK_API_KEY");
const provider = env.CHAT_PROVIDER?.trim().toLowerCase() || (xai ? "xai" : "groq");
function check(ok,label) {
  console.log(ok ? "OK" : "CHECK", label);
  if (!ok) process.exitCode = 1;
}
check(provider === "groq" ? present("GROQ_API_KEY") : ["grok","xai"].includes(provider) && xai, "Selected chat provider and server key");
check(present("RESEND_API_KEY"),"Resend server key");
for (const field of ["RESEND_TO_EMAIL","RESEND_FROM_EMAIL"]) {
  check(!present(field) || /^[^<>\s@,]+@[^<>\s@,]+\.[^<>\s@,]+$/.test(env[field].trim()), field+" address or built-in default");
}
check(!Object.keys(env).some(k=>/^NEXT_PUBLIC_.*(API_KEY|SECRET|TOKEN)/i.test(k) && present(k)), "No private credentials in public variables");
check(present("NEXT_PUBLIC_RECAPTCHA_SITE_KEY") === present("RECAPTCHA_SECRET_KEY"),"Matching CAPTCHA settings");
if (!present("RECAPTCHA_SECRET_KEY")) console.warn("CAPTCHA disabled. Configure both v3 keys before public launch.");
console.log("Presence checks only. Test delivery and provider access on staging.");
