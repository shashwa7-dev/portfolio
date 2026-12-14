import type { Metadata } from "next";
import CurrentlySection from "@/components/home/CurrentlySection";
import Hero from "@/components/home/Hero";
import ProjectsSection from "@/components/home/ProjectsSection";
import QuestionsSection from "@/components/home/QuestionsSection";
import SayHi from "@/components/home/SayHi";
import WorkSection from "@/components/home/WorkSection";
import WritingSection from "@/components/home/WritingSection";
import ChatBotMount from "@/components/ChatBotMount";
import { profilePageLd } from "@/lib/seo";
import { baseUrl } from "./sitemap";

export const metadata: Metadata = {
  alternates: { canonical: baseUrl },
};

/* Static, regenerated once a day: the hero's timeline reads "now" at render
   time, so a new month (or year) shows up without a deploy. */
export const revalidate = 86400;

export default function Home() {
  return (
    // data-chat-home: the chat bubble lives on this page (ChatBotMount
    // below). Server-rendered, so the footer's bar can clear the bubble
    // from the first paint (Footer.tsx) instead of after it mounts.
    <main data-chat-home>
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
      <CurrentlySection />
      <ProjectsSection />
      <QuestionsSection />
      <SayHi />
      <ChatBotMount />
    </main>
  );
}
