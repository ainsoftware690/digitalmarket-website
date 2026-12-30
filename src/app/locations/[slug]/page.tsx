import Link from "next/link";
import { notFound } from "next/navigation";
import { findMarket, markets } from "@/lib/markets";
import { pageMetadata, jsonLdString, breadcrumbJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { industryPhoto, photos } from "@/lib/photos";
import { getIndustry } from "@/lib/industries";
import PhotoHero from "../../components/ui/PhotoHero";
import { Container, SectionHeading } from "../../components/ui/SectionHeading";
import LeadForm from "../../components/LeadForm";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => markets.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const m = findMarket((await params).slug);
  if (!m) notFound();
  return pageMetadata({
    title: `Digital Marketing & Local SEO in ${m.city}, ${m.state}`,
    description: m.intro,
    path: `/locations/${m.slug}`,
  });
}

export default async function MarketPage({ params }: Props) {
  const m = findMarket((await params).slug);
  if (!m) notFound();
  const name = `${m.city}, ${m.state}`;
  const path = `/locations/${m.slug}`;
  const crumbs = [{name:"Home", path:"/"}, {name:"Locations", path:"/locations"}, {name, path}];
  const service = {
    "@context": "https://schema.org", "@type": "Service",
    name: `Digital marketing for ${name}`, url: site.url + path,
    serviceType: "Web design, local SEO and Google Ads",
    provider: { "@id": site.url + "/#organization" },
    areaServed: { "@type": "Place", name },
    description: m.intro,
  };
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: jsonLdString([breadcrumbJsonLd(crumbs), service])}} />
      <PhotoHero photo={industryPhoto(m.industry) ?? photos["pillar-grow"]}
        breadcrumbs={crumbs.map(c => ({ name: c.name, href: c.path === path ? undefined : c.path }))}
        title={`Digital marketing for ${name}`} intro={m.intro}
        actions={<>
          <a href="#audit" data-track="audit" className="btn btn-primary">Get a free local audit</a>
          <a href={`tel:${site.phones.sales.e164}`} className="btn btn-on-dark">Call {site.phones.sales.display}</a>
        </>} />
      <Container className="grid items-start gap-12 py-16 lg:grid-cols-[1.6fr_1fr]">
        <article>
          <p className="mb-3 font-bold text-signal-press">Sample campaign · {getIndustry(m.industry)?.name}</p>
          <SectionHeading title={m.topic} lead={m.context} />
          <ol className="mt-8 divide-y divide-line border-y border-line">
            {m.steps.map((step, i) => <li className="flex gap-5 py-5 text-lg text-ink" key={step}>
              <span aria-hidden className="title text-signal-press">0{i+1}</span>{step}
            </li>)}
          </ol>
          <p className="mt-5 text-sm text-muted">Local reference · <a className="underline" href={m.url}>{m.source}</a></p>
        </article>
        <aside className="rounded-[var(--radius-panel)] bg-paper p-7 text-ink">
          <p className="text-sm font-bold uppercase tracking-wider text-ink-soft">What to measure</p>
          <h2 className="title mt-3 text-2xl">{m.metric}</h2>
          <p className="mt-3 leading-relaxed text-muted">{m.formula}</p>
          <h3 className="title mt-8 border-t border-line pt-6 text-xl">{m.question}</h3>
          <p className="mt-3 leading-relaxed text-muted">{m.answer}</p>
          <Link className="link mt-6 inline-block" href={`/industries/${m.industry}`}>Explore this industry →</Link>
        </aside>
      </Container>
      <section id="audit" className="scroll-mt-16 bg-paper">
        <Container className="grid items-start gap-10 py-16 lg:grid-cols-2">
          <div>
            <SectionHeading title={`Get your ${m.city} marketing audit`} lead="Tell us what a good customer looks like. We’ll review your website and Google presence, compare three local competitors and email a short video with three priorities within two business days." />
            <p className="mt-5 text-muted">Our US sales team is based in Hagerstown, MD. We work remotely and confirm any in-person meetings in advance.</p>
            <nav aria-label="Explore services" className="mt-6 flex flex-wrap gap-5 font-semibold text-ink underline">
              <Link href="/services/seo-optimizer">Local SEO</Link>
              <Link href="/services/web-development">Web design</Link>
              <Link href="/services/digital-marketing">Google Ads</Link>
              <Link href="/work">Our work</Link>
              <Link href="/pricing">Pricing</Link>
            </nav>
          </div>
          <LeadForm variant="audit" market={name} />
        </Container>
      </section>
    </main>
  );
}
