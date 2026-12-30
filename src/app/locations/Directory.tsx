import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { markets } from "@/lib/markets";
import { Container, SectionHeading } from "../components/ui/SectionHeading";

export default function Directory({ compact = false }: { compact?: boolean }) {
  return (
    <section className="bg-paper py-16" aria-labelledby="markets">
      <Container>
        <SectionHeading id="markets" title="Marketing plans by city" lead="Based in Hagerstown, we work with businesses across state lines. Explore a sample campaign for each market. Contact us to confirm an on-site visit." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {markets.map(m => (
            <Link key={m.slug} prefetch={false} href={`/locations/${m.slug}`}
              className="group rounded-[var(--radius-card)] border border-line bg-white p-5 text-ink transition-colors hover:border-signal focus-visible:outline-2">
              <span className="title flex items-center justify-between gap-2 text-lg">
                {m.city}, {m.state}<ArrowUpRight size={19} aria-hidden className="text-signal-press" />
              </span>
              {!compact && <span className="mt-3 block text-muted">{m.topic}</span>}
            </Link>
          ))}
        </div>
        {compact && <Link href="/locations" className="link mt-7 inline-block">Compare local plans and calculate your lead budget →</Link>}
      </Container>
    </section>
  );
}
