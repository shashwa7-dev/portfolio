import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import { gear } from "@/lib/gear";

export default function GearTimeline() {
  return (
    <ol className="space-y-entry">
      {gear.map((step) => (
        <li key={step.slug} className="flex items-start gap-3 sm:gap-4">
          <Image
            src={step.image}
            alt=""
            width={88}
            height={88}
            sizes="44px"
            className="size-11 shrink-0 object-contain"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-caption">
              <span>{step.name}</span>
              <a
                href={step.url}
                target="_blank"
                rel="noopener noreferrer"
                className="home-link inline-flex items-center gap-1 text-xs text-subtle hover:text-foreground"
              >
                <span className="home-link-label">{step.vendor}</span>
                <ArrowUpRight aria-hidden className="size-3.5" />
              </a>
            </div>
            <p className="mt-caption text-xs text-subtle">
              {step.current && <span className="mr-1 inline-block size-1 rounded-full bg-signal align-middle" title="In rotation" />}
              {step.kind} · {step.when}
            </p>
            <p className="mt-caption text-muted-foreground">{step.short}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
