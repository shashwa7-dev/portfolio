"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MONTHS_SHORT } from "@/lib/homepage/months";
import { groupMilestones, type Timeline } from "@/lib/homepage/timeline";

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
    <div ref={strip} className="pulse" role="group" aria-label="Project timeline">
      {years.map(({ year, months }) => {
        const groups = groupMilestones(months);
        return (
          <div
            key={year}
            className="segment"
            onPointerMove={(event) => {
              if (event.pointerType !== "mouse" || groups.length === 0) return;
              const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>(".marks button")];
              const x = event.clientX;
              const button = buttons.reduce((nearest, candidate) => {
                const a = nearest.getBoundingClientRect();
                const b = candidate.getBoundingClientRect();
                return Math.abs(b.left + b.width / 2 - x) < Math.abs(a.left + a.width / 2 - x) ? candidate : nearest;
              });
              const rect = button.getBoundingClientRect();
              const name = button.dataset.name!;
              const months = button.dataset.months!.split(",").map(Number);
              const label = button.getAttribute("aria-label")!;
              setActive((current) => current?.year === year && current.name === name ? current : {
                year, name, months, label,
                x: rect.left + rect.width / 2,
                top: rect.top,
                bottom: rect.bottom,
              });
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") setActive(null);
            }}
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
                      data-name={name}
                      data-months={items.map((item) => item.month).join(",")}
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
                      onClick={(e) => open(e.currentTarget)}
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
                    entries.length
                      ? {
                          height: Math.min(100, 28 + 19 * entries.length) + "%",
                        }
                      : undefined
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
  );
}
