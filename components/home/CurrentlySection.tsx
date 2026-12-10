import StackIcon from "@/components/common/StackIcon";
import HomeSection from "@/components/home/HomeSection";
import { currently, type StackGroup } from "@/lib/currently";

/** Row order and wording: each group is named in text beside its chips. */
const GROUPS: { group: StackGroup; label: string }[] = [
  { group: "core", label: "Core" },
  { group: "backend", label: "Backend" },
  { group: "testing", label: "Testing" },
];

/**
 * The everyday stack in labelled rows (Core, Backend, Testing), from
 * `lib/currently.ts`: a 96px mono label column, then the tactile chips. The
 * count sums every group, so adding a tool updates it.
 */
export default function CurrentlySection() {
  const total = Object.values(currently.stack).reduce((n, tools) => n + tools.length, 0);
  return (
    <HomeSection id="currently" title="Currently" count={`${total} tools`}>
      <div className="space-y-(--s-3)">
        {GROUPS.map(({ group, label }) => (
          <div
            key={group}
            role="group"
            aria-labelledby={`stack-${group}`}
            className="grid grid-cols-[6rem_minmax(0,1fr)] items-start gap-(--s-2)"
          >
            {/* pt-1.5 sets the label on the 30px chips' text line. */}
            <span id={`stack-${group}`} className="pt-1.5 font-mono text-meta text-subtle">
              {label}
            </span>
            <div className="flex flex-wrap gap-(--s-1)">
              {currently.stack[group].map((name) => (
                <StackIcon key={name} name={name} size={12} className="h-7.5" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </HomeSection>
  );
}
