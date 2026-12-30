# Digital Market Mart • Eight-market release

This is a new source package for review. The public domain, Google accounts, DNS and the original ZIP have not been changed. Keep the original ZIP private because it includes Git history. Do not copy .git, .next, node_modules, secrets or QA screenshots into the public folder.

## Open in VS Code

Extract the ZIP to a new folder and open digitalmarket-website in VS Code. Use Node 24 with the included lockfile. From Terminal, run the following commands individually.

```sh
npm ci
npm run lint
npm run build
npm run start -- -H 127.0.0.1 -p 4173
```

Browse http://127.0.0.1:4173/locations and http://127.0.0.1:4173/locations/hagerstown-md. For editing, stop the production server with Ctrl+C and use npm run dev. Run another production build after changes.

To repeat the tests in a second terminal with the local production server running, use Python 3 with Playwright. Use a test build without keys. The form tests intercept contact requests locally.

```sh
python -m pip install playwright
python -m playwright install chromium
python qa/check.py
```

## What changed

| Area | Before | This package |
|---|---|---|
| Local discovery | 37 sitemap entries | 46 entries with one directory and eight distinct city guides |
| Search metadata | Sitemap dates reset at every build | Dates omitted until reliable per-page timestamps exist. Each new guide has a title, description, canonical, breadcrumb and Service schema |
| Sales number | Four obsolete references in chatbot and contact error paths | Sales number comes from src/lib/site.ts. Support remains separate |
| Lead capture | GTM and Resend code already existed | City is included in the local audit request and generate_lead event. Clicks are tracked separately. The form checks the response success flag |
| Form reliability | Message length could include the appended SMS record | Trimmed contact text checked first. Added reCAPTCHA action checks, encoded verification request, timeouts and clearer failure handling |
| Mobile | Header exceeded a 320px viewport and phone wrapped on desktop | Adjusted menu, CTA, contact links, tables and narrow text styles |
| Performance | Remote font download at build and six hero frames mounted | Existing Latin font files bundled under their OFL licenses. Fewer initial slides, lower priority for inactive images and WebP preferred |
| Credibility | Sample inbox could be mistaken for live results | Clearly labeled illustration, sample plans and a calculator with editable assumptions |

## Markets and first experiments

Each guide has a distinct example, a local reference, an industry link, a measurement method and its own audit form. These are editorial choices. They imply no client relationship or extra offices. Edit src/lib/markets.ts to change them. Confirm that DMM can serve each market before publishing.

| Route under /locations | Pilot | Sales team measurement |
|---|---|---|
| /hagerstown-md | Contractor estimate requests | Confirmed estimates by job ZIP |
| /williamsport-md | Canal visitor accommodation | Direct booking share |
| /smithsburg-md | Orchard and retail pickup | Collected orders |
| /boonsboro-md | Guided trips | Bookings per itinerary visit |
| /frederick-md | Restaurant reservations | Cost per seated guest |
| /martinsburg-wv | Vehicle service | Completed repair orders |
| /chambersburg-pa | Event retail | Post-event order value |
| /waynesboro-pa | Weekly food sales | Preorder share |

Start with Hagerstown and one adjacent market where the team has genuine customers or active prospects. Use the calculator at /locations to set an initial cost-per-lead ceiling. For paid campaigns, use an industry-specific offer and avoid ads for the sample client's product. DMM is selling marketing services to business owners. Check actual query volume and cost estimates before committing money.

## Before public deployment

1. Use a separate branch and an access-controlled preview. Keep production secrets in hosting settings. Compare existing environment variables against README.md. The project uses the Resend and Grok or Groq integrations. There is no live CRM connector in the supplied project.
2. Verify control of +1 (240) 853-1909 and the support number. Confirm legal details and outstanding TODO(confirm) entries in src/lib/site.ts. The existing street address remains public in the website and structured data. Review privacy and visitor arrangements before publishing. A hidden Google profile address does not hide the website address.
3. Configure RESEND_API_KEY and the selected chat key per SETUP.md. Verify the contact sender domain and helpdesk inbox. Set NEXT_PUBLIC_RECAPTCHA_SITE_KEY and RECAPTCHA_SECRET_KEY as a pair for the correct domains. If the secret is absent, the inherited server behavior skips verification. Do not launch public forms with spam protection unconfigured. Configure request limiting on the host for both API routes.
4. Set NEXT_PUBLIC_GTM_ID for the actual container before building. In GTM, enable the correct Google tag for GA4 with appropriate consent settings. Use a custom event trigger for generate_lead and data layer variables form_name, service, market and page_path. Register market as an event-scoped dimension. Keep click_call, click_whatsapp, click_audit, click_email and click_booking as secondary intent events. Use either GA4 import or a direct Ads conversion for the same lead to avoid double counting. Avoid sending name, phone, email, SMS consent or free text to analytics.
5. In the preview, test with approved test addresses. Confirm one helpdesk notification, one confirmation, the right city in the email, correct reply-to, CAPTCHA behavior and chat fallback. Check GA4 DebugView and GTM Preview. Check failed submissions generate zero leads. Verify the SMS wording and current privacy disclosure. Check any existing consent tooling before enabling tags.
6. Confirm the US team’s actual meeting model and permanent signage before selecting public address settings in Google Business Profile. Never add branch profiles for target towns alone. Publish genuine, permissioned results in src/lib/proof.ts when available.
7. Run a mobile performance test on the preview and again after publishing with production integrations. Record LCP, INP and CLS from field data once available. No measured Lighthouse score or SEO score is claimed.
8. Deploy via the existing Next.js hosting workflow after review. Verify the www redirect and HTTPS, then open /robots.txt and /sitemap.xml. Check the existing sitemap submission for success. Inspect /locations and the first campaign URLs in Search Console. Compare the 28 days before release with the next 28 days for impressions, clicks, qualified leads and signed clients by landing page. Separate Maps activity from organic website clicks.
9. If contact delivery, tracking or essential routes regress, restore the previous hosting deployment and its matching environment settings. Recheck the homepage, contact form, sitemap and current phone number.

## What still needs real-world evidence

Local rankings, Maps placement, verified reviews, booked consultations, traffic and revenue cannot be inferred from the build. Keep a lead log with market, channel, qualified status, appointment, proposal and closed revenue. Only import verified downstream outcomes from the sales system. Do not treat clicks as sales.

## Acceptance checklist for a new campaign

- [ ] Record the city, service and starting spend cap. Verify local meeting availability with the sales team.
- [ ] Confirm the chosen industry and sample match the business you intend to reach. Replace examples only with permissioned results.
- [ ] Match the search ad and the actual landing page. For a campaign landing directly on a guide, use a URL such as `https://www.digitalmarketmart.com/locations/hagerstown-md?utm_source=google&utm_medium=cpc&utm_campaign=hagerstown_contractors`. Keep the canonical clean.
- [ ] Check conversion debugging with consent and test data. A click to call is an expression of interest. Confirm the outcome with the sales team.
- [ ] Decide which market to expand based on cost per qualified lead and accepted proposals.

The market event parameter identifies the selected page. It does not establish a visitor's physical location. A visitor submitting the general contact form is recorded as unspecified. GA4 campaign attribution requires your own tag configuration.
