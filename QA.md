# Release checks • Digital Market Mart

The test target was a local production build using Next.js 16.3.8, Node 24.24.0 and the supplied package-lock.json. The installation used npm ci. No dependency versions were changed.

| Check | Observation |
|---|---|
| Build | Compiled, TypeScript passed, 56 static outputs generated including metadata and utility routes |
| Lint | ESLint exited successfully without code warnings |
| Public page checks | 46 sitemap pages returned 200. Each had a single H1 and unique title and description. Canonicals resolved to the expected www URLs and JSON-LD parsed |
| Discovery | 53 distinct internal page paths tested. Eight market pages were included in the sitemap and linked internally |
| Brand and phone | Original public assets retained byte for byte. Neither old phone format occurred in the returned page HTML. The new sales phone appeared in contact and chat fallback responses |
| Redirects and unavailable routes | /portfolio returned 308. The intentionally invalid /locations/unknown-market returned 404. Next logged an internal NoFallbackError during the unknown-slug test. Valid market URLs returned 200 |
| Invalid inputs | Malformed requests returned 400 and empty bodies supplied as JSON objects returned 422 for both APIs. A short message was rejected |
| Missing service keys | The valid keyless API probes returned the expected 503 fallback with the current number. No messages were delivered |
| Technical limits | Syntax checks do not establish eligibility for Google search features. No live account, production device population, CRM delivery, Google verification, rankings or email delivery were tested |

## Reproduction

Use the instructions in LAUNCH.md. The browser tests use Chromium with reduced motion and intercept valid form requests with simulated responses. Tests run against a local server with third-party browser traffic blocked. The test browser here came from @sparticuz/chromium, outside the project. If using an existing Chromium executable, set CHROMIUM_PATH to it.

## Production acceptance

Before switching traffic, use a preview deployment and permissioned test contact details to verify inbox delivery, consent, chatbot, GA4 and Ads events. Check search snippets, calls, mobile behavior, Safari and real devices. Preserve existing DNS, domain verification and production configuration. Run and record field performance separately.

## Regression findings

- The initial 320px navigation was 57px wider than the viewport. The button visibility and desktop phone spacing were corrected. Six widths were checked per route at 320, 390, 768, 1024, 1150 and 1440 CSS pixels. Tested routes included the home page, directory, eight city guides, free audit and contact pages.
- A contact query parameter initially left the service selector empty. Moving shared options out of the client component fixed the server mapping. All seven supported service slugs were checked in server-rendered HTML.
- The calculator produced $100 for $500 allowed per sale at a 20% close rate. The mobile audit test simulated a rejected request followed by an accepted retry and checked that exactly one generate_lead event carried the correct market.
- The nine PNG files in qa/previews are local browser captures. To review city-specific content, open the local build and scroll below the hero. The fixed chat button floats over page content on small screens.

## Portfolio update

Run python qa/portfolio.py alongside qa/check.py against the local production build with no keys. The project picker, screenshot links, project routes, feedback permission choices, failed requests and retries were tested at 320, 390, 768 and 1440 px. All three site homepages and the three linked detail pages returned 200 during the check. This confirms reachability only. Project attribution comes from the original supplied portfolio. End-to-end external booking, CRM, CAPTCHA and email delivery were not tested.

## Grok and Resend release

Local production build generated 56 static pages. ESLint passed. Run npm run test:providers for simulated request routing, missing keys, busy or empty chat responses, email routing, private feedback and delivery failures. Mobile Playwright checks passed for 12 simulated turns, history limits and direct links. Portfolio, consent and retry checks passed. Live provider access, actual delivery and hosting configuration require the checks in SETUP.md.
