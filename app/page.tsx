import { About } from "@/components/About";
import { ParticleHero } from "@/components/ParticleHero";
import { TopBar } from "@/components/TopBar";
import { jsonLdScript } from "@/lib/jsonld";

export default function Home() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript() }}
      />
      <TopBar />
      <ParticleHero />
      <About />
    </main>
  );
}
