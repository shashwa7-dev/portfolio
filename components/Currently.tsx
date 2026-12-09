import Link from "next/link";
import Section from "@/components/layout/Section";
import StackIcon from "@/components/common/StackIcon";
import { books } from "@/lib/books";
import { currently, type StackGroup } from "@/lib/currently";
import { readingNow } from "@/lib/home";

/**
 * One row: label beside value from `sm` up. On a phone the label sits above
 * its value instead, because a 6rem label column left the stack pills a strip
 * about 200px wide and nineteen pills ran nine rows deep.
 */
const ROW = "grid grid-cols-1 gap-1.5 text-base sm:grid-cols-[6rem_1fr] sm:gap-4";

/** Group order and wording. Each group is named in text above its pills. */
const GROUPS: { group: StackGroup; label: string }[] = [
  { group: "core", label: "Frontend" },
  { group: "ai", label: "AI" },
  { group: "backend", label: "Backend" },
  { group: "testing", label: "Testing" },
];

/**
 * What is happening now, in three short rows. Replaced the Toolkit wall and
 * the "Now" bento: one line each for building and reading, and the everyday
 * stack. The Reading row is left out entirely when none of its books exist.
 */
export default function Currently() {
  const reading = readingNow(books);
  const rows: { label: string; value: React.ReactNode }[] = [
    ...(currently.building ? [{ label: "Building", value: currently.building }] : []),
    ...(reading.length
      ? [
          {
            label: "Reading",
            value: (
              <span>
                {reading.map((b, i) => (
                  <span key={b.slug}>
                    {i > 0 && <span className="text-subtle">, </span>}
                    <Link
                      href={`/books/${b.slug}`}
                      className="underline decoration-border-strong underline-offset-4 transition-colors duration-fast ease-out hover:decoration-foreground"
                    >
                      {b.name}
                    </Link>
                  </span>
                ))}
              </span>
            ),
          },
        ]
      : []),
  ];
  return (
    <Section id="currently" label="Currently">
      <dl className="space-y-3">
        {rows.map((r) => (
          <div key={r.label} className={ROW}>
            <dt className="text-subtle">{r.label}</dt>
            <dd className="text-foreground">{r.value}</dd>
          </div>
        ))}
        <div className={ROW}>
          <dt className="text-subtle">Stack</dt>
          <dd className="space-y-4">
            {GROUPS.map(({ group, label }) => (
              <div key={group} role="group" aria-labelledby={`stack-${group}`}>
                <p id={`stack-${group}`} className="mb-2 text-xs text-subtle">{label}</p>
                <div className="flex flex-wrap gap-2">
                  {currently.stack[group].map((name) => (
                    <StackIcon key={name} name={name} size={12} />
                  ))}
                </div>
              </div>
            ))}
          </dd>
        </div>
      </dl>
    </Section>
  );
}
