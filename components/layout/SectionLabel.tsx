import Label from "./Label";
import SectionGlyph from "@/components/layout/SectionGlyph";

type Props = {
  label: string;
  /** The label's element: "h2" when it is the section's heading, "p" when a title follows. */
  as?: "h2" | "p";
  action?: React.ReactNode;
  className?: string;
};

export default function SectionLabel({ label, as: Tag = "h2", action, className = "" }: Props) {
  return (
    <div className={`section-head flex items-center gap-3 ${className}`}>
      <SectionGlyph label={label} />
      {Tag === "p" ? (
        <p><Label>{label}</Label></p>
      ) : (
        <h2 className="font-dot text-base font-semibold text-foreground">{label}</h2>
      )}
      {action && <span className="ml-auto">{action}</span>}
    </div>
  );
}
