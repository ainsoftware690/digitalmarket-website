# Digital Market Mart launch setup

Use Node.js 24. Open the extracted folder containing package.json. Run `npm ci`.

## Private configuration

For local development only, copy .env.example to .env.local if it does not already exist. In PowerShell use `if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }`. Merge missing settings into any existing file. Keep the file private. Never put API keys in NEXT_PUBLIC variables, screenshots or source control.

| Setting | Value |
|---|---|
| CHAT_PROVIDER | xai for Grok |
| XAI_API_KEY | Server key from your xAI account |
| XAI_MODEL | grok-4.3 by default. Choose a Responses-compatible model enabled for your account |
| RESEND_API_KEY | Resend server key with sending access |
| RESEND_FROM_EMAIL | contact@digitalmarketmart.com or a sender on your verified Resend domain |
| RESEND_TO_EMAIL | helpdesk@digitalmarketmart.com or a monitored inbox |

Use plain email addresses. Verify the exact sending domain in Resend and confirm that the destination mailbox receives messages. For the existing Groq service instead, use CHAT_PROVIDER=groq and GROQ_API_KEY. With automatic selection an xAI key takes priority. There is no automatic switch on failure.

## Local checks

Run these from the project root.

```sh
npm run check:config
npm run test:providers
npm run lint
npm run build
npm start
```

The config check looks for missing values and common configuration errors. Provider tests simulate network responses, including expected errors. Neither verifies account access. Open http://localhost:3000 for the production build. For editing, stop the server and use `npm run dev`.

## Hosting and live checks

1. Add the same settings in Vercel for Preview and Production separately. Use test inboxes for preview. Restart locally or redeploy after changes.
2. Set both NEXT_PUBLIC_RECAPTCHA_SITE_KEY and RECAPTCHA_SECRET_KEY for reCAPTCHA v3 on the correct domains. Without the secret the server skips verification. Apply hosting rate limits to /api/contact and /api/chat and enable provider usage alerts before public launch. Preserve existing GTM and booking settings if used.
3. On a private preview ask the chatbot about a local service and an example project. Check the reply and the Work, Free Audit and Contact links. Chat does not send email.
4. Using an address you control, submit Contact and Free Audit once each. Confirm the inbox message, city where applicable, customer receipt and both reply targets. Check delivery in Resend. Acceptance alone cannot guarantee inbox delivery.
5. Submit feedback. Only the inbox should receive it. Review permission and accuracy manually before publishing any testimonial. Follow CLIENT-FEEDBACK.md and LAUNCH.md.
6. Promote after checks pass. Repeat the smoke tests on production.
