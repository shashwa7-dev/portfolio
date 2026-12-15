import CurrentlySection from "./CurrentlySection";
import ProjectsSection from "./ProjectsSection";
import QuestionsSection from "./QuestionsSection";
import SayHi from "./SayHi";
import WorkSection from "./WorkSection";
import WritingSection from "./WritingSection";

export default function HomeSections({ reading = false }: { reading?: boolean } = {}) {
  return (
    <>
      <WorkSection layout={reading ? "gallery" : undefined} />
      {!reading && <CurrentlySection />}
      <ProjectsSection layout={reading ? "gallery" : undefined} />
      <WritingSection />
      <QuestionsSection />
      <SayHi compact={reading} />
    </>
  );
}
