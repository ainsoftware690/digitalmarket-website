import { pageMetadata } from "@/lib/seo";
import { photos } from "@/lib/photos";
import PhotoHero from "../components/ui/PhotoHero";
import { Container, SectionHeading } from "../components/ui/SectionHeading";
import FinalCta from "../components/home/FinalCta";
import Directory from "./Directory";
import Calculator from "./Calculator";

export const metadata = pageMetadata({
  title: "Local Marketing in Maryland, West Virginia & Pennsylvania",
  description: "Explore eight local SEO, web design and Google Ads plans from Hagerstown to Frederick and calculate what you can afford to spend per lead.",
  path: "/locations",
});

export default function Locations() {
  return (
    <main>
      <PhotoHero photo={photos["pillar-grow"]} breadcrumbs={[{name: "Home", href: "/"}, {name: "Locations"}]}
        title="Where do your best customers come from?"
        intro="Choose a market to explore a local search strategy, a practical website change and a way to measure the result." />
      <Directory />
      <Container className="grid items-center gap-8 py-16 lg:grid-cols-2" >
        <SectionHeading title="What is a lead worth to you?" lead="Multiply your ad budget per new customer by the share of leads that buy. Try your own figures for each city. The starting values are examples. Allow for fees and delivery costs before setting your budget." />
        <Calculator />
      </Container>
      <FinalCta />
    </main>
  );
}
