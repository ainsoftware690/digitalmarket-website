"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { site } from "@/lib/site";
import { getRecaptchaToken } from "../components/LeadForm";

export default function FeedbackForm() {
  const [status,setStatus] = useState<"idle"|"sending"|"sent"|"error">("idle");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const fields = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      const token = await getRecaptchaToken("feedback");
      if (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && !token) throw new Error();
      const response = await fetch("/api/contact", {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({...Object.fromEntries(fields), kind:"feedback", publish:fields.has("publish"), token})
      });
      if (!response.ok || !(await response.json()).success) throw new Error();
      setStatus("sent");
    } catch { setStatus("error"); }
  }
  if (status === "sent") return <div role="status" className="rounded-2xl bg-white p-8 text-ink">
    <h2 className="title text-2xl">Thank you for your feedback.</h2>
    <p className="my-4">Your message went to our team. Nothing has been posted publicly.</p>
    <Link className="link" href="/work">Back to our work</Link>
  </div>;
  return <form onSubmit={submit} className="grid gap-5 rounded-2xl border border-line bg-white p-6 text-ink sm:p-9">
    <label>Your name<input className="field mt-2" name="name" autoComplete="name" required minLength={2} maxLength={120} /></label>
    <label>Work email<input className="field mt-2" name="email" type="email" autoComplete="email" required maxLength={254} /></label>
    <label>Company<input className="field mt-2" name="company" autoComplete="organization" required maxLength={160}/></label>
    <label>Project or service<input className="field mt-2" name="project" required maxLength={120}/></label>
    <label>Your feedback<textarea className="field mt-2" name="message" required minLength={10} maxLength={2000} rows={5} /></label>
    <label className="flex items-start gap-3 text-sm"><input className="mt-1 size-5 shrink-0" type="checkbox" name="publish" />
      Optional. I authorize Digital Market Mart to quote my feedback with my name and company on its website after confirming the final wording with me.</label>
    <p className="text-sm text-muted">Leave this unchecked to keep your feedback private. <Link href="/privacy" className="underline">Privacy policy</Link></p>
    {status==="error" && <p role="alert">We couldn’t send your feedback. Check the fields or email <a className="link break-all" href={`mailto:${site.email.general}`}>{site.email.general}</a>.</p>}
    <button className="btn btn-primary" disabled={status==="sending"} type="submit">{status==="sending"?"Sending…":"Send feedback"}</button>
  </form>;
}
