import ShelfRow, { ProductShot, ShelfLink } from "@/components/shelf/ShelfRow";
import { gear } from "@/lib/gear";

/** The brewing gear, in the order it was bought. */
export default function GearTimeline() {
  return gear.map((step) => (
    <ShelfRow
      key={step.slug}
      picture={<ProductShot src={step.image} />}
      name={step.name}
      sub={step.kind}
      fact={step.when}
    >
      <p>{step.short}</p>
      <ShelfLink href={step.url}>{step.vendor}</ShelfLink>
    </ShelfRow>
  ));
}
