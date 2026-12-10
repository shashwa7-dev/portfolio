import ExperienceWork from "@/components/ExperienceWork";
import Projects from "@/components/Projects";
import Writing from "@/components/Writing";
import Currently from "@/components/Currently";
import Faq from "@/components/Faq";
import Closing from "@/components/Closing";
import Hero from "@/components/home/Hero";
import ChatBotMount from "@/components/ChatBotMount";
import { profilePageLd } from "@/lib/seo";


export default function Home() {
  return (
    <main>
      {/* The homepage is the entity page for this portfolio. `mainEntity`
          references the Person node emitted from the root layout by @id, so both
          resolve to one entity rather than two. */}
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePageLd()) }}
      />
      <Hero />
      <ExperienceWork />
      <Writing />
      <Currently />
      <Projects />
      <Faq />
      {/* The closing line, directly above the footer rendered from
          `app/layout.tsx`. It carries the visitor-card nudge at its foot:
          that copy is a parting note for someone who has scrolled the whole
          page, so it only reads honestly from here. */}
      <Closing />
      <ChatBotMount />
    </main>
  );
}
