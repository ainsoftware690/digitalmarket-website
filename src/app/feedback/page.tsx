import { pageMetadata } from "@/lib/seo";
import { Container } from "../components/ui/SectionHeading";
import FeedbackForm from "./FeedbackForm";

export const metadata = pageMetadata({
  title: "Share project feedback", description: "Send private feedback to the Digital Market Mart team and choose whether to allow a public quote.",
  path: "/feedback", noindex: true
});

export default function FeedbackPage() {
  return <main className="bg-paper py-16">
    <Container className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
      <div>
        <p className="font-bold text-signal-press">For existing clients</p>
        <h1 className="display mt-4 text-5xl text-ink">How did your project go?</h1>
        <p className="mt-5 text-lg text-muted">Tell us what worked, where we fell short and what changed for your business. A few sentences are enough.</p>
        <p className="mt-5 text-muted">This goes to our team. Your email stays private. We’ll check with you before publishing any quote. Please leave out passwords, customer details and confidential figures.</p>
      </div>
      <FeedbackForm />
    </Container>
  </main>;
}
