import Currently from "@/components/Currently";
import Faq from "@/components/Faq";
import Closing from "@/components/Closing";
import Hero from "@/components/home/Hero";
import ProjectsSection from "@/components/home/ProjectsSection";
import WorkSection from "@/components/home/WorkSection";
import WritingSection from "@/components/home/WritingSection";
import ChatBotMount from "@/components/ChatBotMount";
import { profilePageLd } from "@/lib/seo";

/* Static, regenerated once a day: the hero's timeline reads "now" at render
   time, so a new month (or year) shows up without a deploy. */
export const revalidate = 86400;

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
      <WorkSection />
      <WritingSection />
      <Currently />
      <ProjectsSection />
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
