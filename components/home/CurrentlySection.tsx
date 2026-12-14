import StackIcon from "@/components/common/StackIcon";
import HomeSection from "@/components/home/HomeSection";
import { currently, type StackGroup } from "@/lib/currently";

/** Row order and wording: each group is named in text beside its chips. */
const GROUPS: { group: StackGroup; label: string }[] = [
  { group: "core", label: "Core" },
  { group: "backend", label: "Backend" },
  { group: "testing", label: "Testing" },
];

/** The groups a phone folds behind one disclosure, and its words. */
const FOLDED: StackGroup[] = ["backend", "testing"];
const FOLD_LABEL = "Backend and testing";

/**
 * One labelled row of chips. From 1024px a 96px mono label column beside the
 * chips; below it the label sits above them. `idPrefix` keeps the label's id
 * unique where a group renders twice (the desktop row and the phone fold).
 */
function StackRow({ group, label, idPrefix = "stack" }: { group: StackGroup; label: string; idPrefix?: string }) {
  const id = `${idPrefix}-${group}`;
  return (
    <div
      role="group"
      aria-labelledby={id}
      className="grid items-start gap-(--s-1) lg:grid-cols-[6rem_minmax(0,1fr)] lg:gap-(--s-2)"
    >
      {/* pt-1.5 sets the label on the 32px chips' text line. */}
      <span id={id} className="font-mono text-meta text-subtle lg:pt-1.5">
        {label}
      </span>
      <div className="flex flex-wrap gap-2.5">
        {currently.stack[group].map((name) => (
          <StackIcon key={name} name={name} size={14} className="h-8 text-sm" />
        ))}
      </div>
    </div>
  );
}

/**
 * The everyday stack in labelled rows (Core, Backend, Testing), from
 * `lib/currently.ts`, then the tactile chips. The count sums every group, so
 * adding a tool updates it. Below 1024px only Core shows; Backend and Testing
 * fold behind a native disclosure ("Backend and testing · 13", its count from
 * the data). The desktop rows and the fold are each hidden on the other side
 * of 1024px, so only one copy is ever in the accessibility tree.
 */
export default function CurrentlySection() {
  const total = Object.values(currently.stack).reduce((n, tools) => n + tools.length, 0);
  const folded = FOLDED.reduce((n, group) => n + currently.stack[group].length, 0);
  return (
    <HomeSection id="currently" title="Currently" count={`${total} tools`}>
      {/* A flex gap, not space-y: the rows hidden on either side of 1024px
          must leave no margin behind. */}
      <div className="flex flex-col gap-(--s-4)">
        {GROUPS.map(({ group, label }) => (
          <div key={group} className={FOLDED.includes(group) ? "max-lg:hidden" : undefined}>
            <StackRow group={group} label={label} />
          </div>
        ))}
        <details className="group lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-(--s-1) text-ui text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground [&::-webkit-details-marker]:hidden">
            {FOLD_LABEL}
            <span aria-hidden>·</span>
            <span className="font-mono text-meta tabular-nums text-subtle">{folded}</span>
            <span aria-hidden className="ml-auto font-light text-subtle transition-transform duration-fast ease-out group-open:rotate-45">
              +
            </span>
          </summary>
          <div className="space-y-(--s-3) pt-(--s-1)">
            {GROUPS.filter(({ group }) => FOLDED.includes(group)).map(({ group, label }) => (
              <StackRow key={group} group={group} label={label} idPrefix="stack-fold" />
            ))}
          </div>
        </details>
      </div>
    </HomeSection>
  );
}
