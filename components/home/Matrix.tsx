"use client";

import { type CSSProperties, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MONTHS_SHORT } from "@/lib/homepage/months";
import { groupMilestones, type Timeline } from "@/lib/homepage/timeline";
import { buildTune, lift } from "@/lib/homepage/tune";
import { type Launch, useTimelineTune } from "./useTimelineTune";

type Selection = {
  year: number;
  name: string;
  months: number[];
  label: string;
  x: number;
  top: number;
  bottom: number;
};

export default function Matrix({
  timeline: { years },
}: {
  timeline: Timeline;
}) {
  const [active, setActive] = useState<Selection | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  /* The timeline is an instrument (lib/homepage/tune.ts): one dot is one beat. */
  const { tune, launches } = useMemo(() => {
    const launches = years.flatMap(({ year, months }) =>
      months.map((entries, month): Launch | null =>
        entries.length
          ? {
              when: MONTHS_SHORT[month] + " " + year,
              what: entries.map((e) => (e.start ? "Joined " + e.title : e.title)).join(", "),
            }
          : null,
      ),
    );
    const at = launches.flatMap((launch, month) => (launch ? [month] : []));
    return { launches, tune: buildTune(years.length, at) };
  }, [years]);
  const { playing, hint, line, toggle, handlers } = useTimelineTune(strip, tune, launches);
  useLayoutEffect(() => {
    const el = strip.current;
    if (!el) return;

    // Stay at the newest year on resize unless the reader scrolled back.
    let atEnd = true;
    const updateEdges = () => {
      const remaining = el.scrollWidth - el.clientWidth - el.scrollLeft;
      atEnd = remaining <= 1;
      el.toggleAttribute("data-fade-left", el.scrollLeft > 1);
      el.toggleAttribute("data-fade-right", !atEnd);
    };
    const resize = () => {
      if (atEnd) el.scrollLeft = el.scrollWidth;
      updateEdges();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    for (const segment of el.children) observer.observe(segment);
    el.addEventListener("scroll", updateEdges);
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", updateEdges);
    };
  }, []);

  const tooltip = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const tip = tooltip.current;
    if (!active || !tip) return;
    // A scrolled timeline may have less room above than the grouped label needs.
    const above = active.top - tip.offsetHeight - 8;
    tip.style.top = (above >= 8 ? above : active.bottom + 8) + "px";
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const close = () => setActive(null);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const outside = (e: PointerEvent) => {
      if (!(
        e.target instanceof Element && e.target.closest(".pulse .marks button")
      ))
        close();
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [active]);
  return (
    <>
    {/* The timeline itself is the control for a pointer. This button is for
        keyboards and screen readers; its focus outlines the timeline. */}
    <button type="button" className="sr-only pulse-key" onClick={toggle}>
      {playing ? "Stop the timeline melody" : "Play the timeline as a melody"}
    </button>
    <div ref={strip} className="pulse" role="group" aria-label="Project timeline" {...handlers}>
      {years.map(({ year, months }, y) => {
        const groups = groupMilestones(months);
        return (
          <div
            key={year}
            className="segment"
          >
            <div className="year-label">
              <span className="year-backdrop" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i}>{String(year).slice(-2)}</span>
                ))}
              </span>
              <div className="marks" role="group" aria-label={String(year)}>
                {groups.map(({ name, items }) => {
                  const label = items
                    .map(
                      ({ month, title }) =>
                        MONTHS_SHORT[month] + " " + year + " · " + title,
                    )
                    .join("\n");
                  const open = (button: HTMLButtonElement) => {
                    const rect = button.getBoundingClientRect();
                    setActive({
                      year,
                      name,
                      months: items.map((i) => i.month),
                      label,
                      x: rect.left + rect.width / 2,
                      top: rect.top,
                      bottom: rect.bottom,
                    });
                  };
                  const close = () =>
                    setActive((current) =>
                      current?.year === year && current.name === name
                        ? null
                        : current,
                    );
                  return (
                    <button
                      type="button"
                      key={name}
                                            data-at={items.map((item) => y * 12 + item.month).join(",")}
                      aria-label={label}
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") open(e.currentTarget);
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === "mouse") close();
                      }}
                      onFocus={(e) => {
                        if (e.currentTarget.matches(":focus-visible"))
                          open(e.currentTarget);
                      }}
                      onBlur={close}
                      onClick={(e) => {
                        // While the tune is on, any click stops it (the strip's handler).
                        if (!playing) open(e.currentTarget);
                      }}
                    >
                      {name === "side" ? (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinejoin="round"
                        >
                          <path d="M12 2 22 7.5 12 13 2 7.5Z M2 7.5V17L12 22 22 17V7.5M12 13V22" />
                        </svg>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element -- small local timeline icons
                        <img
                          alt=""
                          src={
                            name === "dehidden"
                              ? "/images/dehidden_logo.jpeg"
                              : "/home/logos/" + name + ".webp"
                          }
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="ticks" aria-hidden="true">
              {months.map((entries, i) => (
                <i
                  key={i}
                  className={
                    entries.length
                      ? active?.year === year && active.months.includes(i)
                        ? "busy active"
                        : "busy"
                      : undefined
                  }
                  style={
                    {
                      "--dot": y * 12 + i,
                      "--lift": lift(tune.curve[y * 12 + i]) + "px",
                      height: entries.length ? Math.min(100, 28 + 19 * entries.length) + "%" : undefined,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          </div>
        );
      })}
      {active &&
        createPortal(
          <span
            ref={tooltip}
            role="tooltip"
            className="pulse-tip"
            style={{
              right: Math.max(10, window.innerWidth - active.x - 54),
            }}
          >
            {active.label}
          </span>,
          document.body,
        )}
    </div>
    {hint && !active && <span aria-hidden className="pulse-hint">{hint}</span>}
    <p aria-hidden className="pulse-line">
      {line && (
        <span key={line.when}>
          {line.when} <b>{line.what}</b>
        </span>
      )}
    </p>
    </>
  );
}
