# Showing work and gathering client feedback

## For an in-person sales meeting

Open DMM-Portfolio.html in a browser. Its images are embedded, so it also works without Wi-Fi. The links to other sites need a connection. The PDF is the printable version.

Ask what the customer wants visitors to do. Show a relevant step on a project, then ask what would change for their business.

- For a booking business, open ReservationKart and compare calling with searching.
- For a rental business, show the pickup and drop-off controls at ReservationCarRent.
- For a professional services business, open the Pinnacle service directory and ask what a buyer needs before a consultation.

Use the free video audit to show how DMM would approach the prospect’s own site. The supplied projects demonstrate web design. For ad performance requests, use approved reports with spend, dates, conversion definitions and qualified outcomes. Never attribute a sample campaign or illustration to a client.

## After deployment

1. Test /feedback using the production-approved preview environment with Resend and reCAPTCHA v3 configured. Confirm that the action feedback is accepted, helpdesk receives the email, and no sales reply goes out. The existing server skips CAPTCHA without a secret. Configure both keys before launch. Review the privacy disclosure and confirm project display rights.
2. Share the following request with actual clients after delivery. Send it to everyone consistently and do not offer compensation.

> Hi [Name], how did the [project] go from your side? We’d appreciate a few honest lines about what worked, what could have gone better and any changes you noticed. You can send feedback privately at https://www.digitalmarketmart.com/feedback. Sharing a public quote is entirely optional. Thank you, Digital Market Mart.

3. Treat submissions as unverified. Check against project records and use a known client contact channel. The email subject distinguishes private comments from pending permission. Keep private comments out of the site and repository. Never assume ownership of an email address based solely on form input.
4. For an opt-in, send the final text, name, role and company to the client. Ask for explicit written approval of these exact details. Keep permission records in the private client folder. Never publish email, phone, sensitive account information or client logos without authorization.
5. A developer can enter approved material in the reviews array in src/lib/proof.ts using quote, name, role and company. Use an empty role when none was approved. Only add source when an actual public permalink exists. The first three approved quotes appear on the homepage and /work after rebuilding. For a withdrawal, remove the record, rebuild and check both pages.
6. Add verified results only in caseStudies. Track click_project and click_preview as engagement only. No review is auto-published or sent to Google. The feedback page is excluded from the sitemap and marked noindex. The form itself is publicly accessible.

The /feedback link works only after deployment. No requests have been sent by this package.
