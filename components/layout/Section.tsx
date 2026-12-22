import Container from "./Container";
import SectionLabel from "./SectionLabel";

type Props = {
  id?: string;
  /** The label above the title, e.g. "Work": a dot-matrix glyph, the label in the section title style, then a dotted leader. */
  label?: string;
  title?: string;
  /** Right-aligned beside the label, e.g. a "View all" link. */
  action?: React.ReactNode;
  width?: "reading" | "wide";
  className?: string;
  children: React.ReactNode;
};

/**
 * A homepage-style section: the shared label row (SectionLabel), an optional
 * title, then the content. Top padding only (`pt-article`), so the gap between
 * two sections is one step, the same as the gap under the intro. With padding
 * on both sides it was two steps, and the page read as looser below the hero.
 */
export default function Section({ id, label, title, action, width = "reading", className, children }: Props) {
  return (
    <section id={id} className={className}>
      <Container width={width} className="scroll-mt-16 pt-article">
        {label ? (
          <SectionLabel label={label} as={title ? "p" : "h2"} action={action} className={title ? "mb-caption" : "mb-after-heading"} />
        ) : (
          action && <div className="mb-2 flex justify-end">{action}</div>
        )}
        {title && <h2 className="mb-after-heading type-section text-foreground">{title}</h2>}
        {children}
      </Container>
    </section>
  );
}
