import { About } from "@/components/About";
import { ParticleHero } from "@/components/ParticleHero";
import { TopBar } from "@/components/TopBar";

export default function Home() {
  return (
    <main>
      <TopBar />
      <ParticleHero />
      <About />
    </main>
  );
}
