"use client";
import { useEffect, useRef, type ComponentProps } from "react";
import { duration } from "@/lib/motionVariants";

// The centre magnifies slightly. The outer rings bend light back toward the edge.
function displacement() {
  const canvas = document.createElement("canvas");
  const n = 192;
  canvas.width = canvas.height = n;
  const ctx = canvas.getContext("2d")!;
  const field = ctx.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = ((x + 0.5) * 2) / n - 1,
        v = ((y + 0.5) * 2) / n - 1,
        r = Math.min(1, Math.hypot(u, v));
      const power = 0.22 + 0.29 * r ** 6 - 0.51 * r ** 22;
      field.data.set(
        [128 - 255 * u * power, 128 - 255 * v * power, 128, 255],
        (y * n + x) * 4
      );
    }
  ctx.putImageData(field, 0, 0);
  return canvas.toDataURL();
}

function glass(hero: HTMLElement, lens: HTMLDivElement) {
  const allowed = matchMedia(
    "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)"
  );
  const reduce = matchMedia("(prefers-reduced-transparency:reduce)");
  const sample = lens.querySelector<HTMLElement>(".sample")!;
  const filter = lens.querySelector("feDisplacementMap")!;
  const map = lens.querySelector("feImage")!;
  let copy: HTMLElement | undefined;
  let active = false;
  let frame = 0,
    visible = true,
    x = 0,
    y = 0,
    focus = 1,
    clientX = 0,
    clientY = 0,
    last = 0;
  // A direct SVG backdrop filter repeats glyphs in Chromium. Sample inert DOM
  // only during hover. Never mount another React tree or clone filter IDs.
  function snapshot(source: Element) {
    const node = source.cloneNode(true) as HTMLElement;
    node.removeAttribute("id");
    node.removeAttribute("data-dock-away");
    node.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    return node;
  }
  const track = hero.querySelector(".strip-track")!;
  function syncStrip() {
    const run = track.getAnimations()[0];
    const mirror = copy?.querySelector(".strip-track")?.getAnimations()[0];
    if (run && mirror) {
      mirror.currentTime = run.currentTime;
      if (run.playState === "paused") mirror.pause();
      else mirror.play();
    }
  }
  const observer = new MutationObserver((records) => {
    if (!copy) return;
    const changed = new Set<Element>();
    for (const r of records) {
      const cell = (
        r.target instanceof Element ? r.target : r.target.parentElement
      )?.closest("[data-cell]");
      if (cell) changed.add(cell);
    }
    for (const cell of changed) {
      const i = Array.prototype.indexOf.call(hero.children, cell);
      copy.children[i]?.replaceWith(snapshot(cell));
    }
    syncStrip();
  });
  function mount() {
    if (!map.hasAttribute("href")) map.setAttribute("href", displacement());
    copy = hero.cloneNode(false) as HTMLElement;
    copy.removeAttribute("data-hero");
    copy.removeAttribute("id");
    for (const child of hero.children)
      if (child !== lens) copy.append(snapshot(child));
    sample.style.width = hero.getBoundingClientRect().width + "px";
    sample.append(copy);
    syncStrip();
    observer.observe(hero, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["aria-pressed", "disabled", "hidden", "data-paused"],
    });
  }
  function stop() {
    active = false;
    cancelAnimationFrame(frame);
    frame = 0;
    observer.disconnect();
    copy?.remove();
    copy = undefined;
    lens.style.opacity = "0";
  }
  function leave() {
    active = false;
    cancelAnimationFrame(frame);
    frame = 0;
    lens.style.opacity = "0";
  }
  function tick(t: number) {
    const box = hero.getBoundingClientRect();
    const tx = clientX - box.left,
      ty = clientY - box.top;
    if (tx < 0 || ty < 0 || tx > box.width || ty > box.height) return leave();
    const target = document.elementFromPoint(clientX, clientY);
    if (
      target?.closest(".strip") ||
      copy?.querySelector(".strip-track")?.getAnimations()[0]?.playState ===
        "paused"
    )
      syncStrip();
    const strength = target?.closest(
      "button,a,[data-cell=timeline],[data-cell=lede],[data-cell=strip]"
    )
      ? 0
      : target?.closest("[data-stat]")
      ? 0.55
      : 1;
    const k = 1 - Math.exp((-5 * (t - last)) / (duration.base * 1000));
    last = t;
    x += (tx - x) * k;
    y += (ty - y) * k;
    focus += (strength - focus) * k;
    const size =
      Math.min(box.width * 0.113, box.height * 0.19, 192) *
      (0.69 + 0.31 * focus);
    const left = x - size / 2,
      top = y - size / 2;
    lens.style.width = lens.style.height = size + "px";
    sample.style.width = box.width + "px";
    lens.style.transform = `translate3d(${left}px,${top}px,0)`;
    sample.style.transform = `translate3d(${-left}px,${-top}px,0)`;
    filter.setAttribute("scale", String(size * (0.12 + 0.36 * focus)));
    lens.style.setProperty("--light", 18 + (36 * x) / box.width + "%");
    lens.style.setProperty("--gloss", String(0.5 + 0.5 * focus));
    lens.style.opacity = "1";
    frame =
      Math.abs(tx - x) + Math.abs(ty - y) + 100 * Math.abs(strength - focus) >
      0.02
        ? requestAnimationFrame(tick)
        : 0;
  }
  function schedule() {
    if (active && copy && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function move(e: PointerEvent) {
    if (
      !allowed.matches ||
      reduce.matches ||
      document.hidden ||
      !visible ||
      e.pointerType === "touch"
    )
      return stop();
    active = true;
    clientX = e.clientX;
    clientY = e.clientY;
    if (!copy) {
      const box = hero.getBoundingClientRect();
      x = clientX - box.left;
      y = clientY - box.top;
      mount();
    }
    schedule();
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) stop();
  });
  io.observe(hero);
  const events = new AbortController();
  const options = { signal: events.signal };
  allowed.addEventListener("change", stop, options);
  reduce.addEventListener("change", stop, options);
  document.addEventListener("visibilitychange", stop, options);
  window.addEventListener("blur", stop, options);
  window.addEventListener("resize", schedule, options);
  window.addEventListener("scroll", schedule, options);
  hero.addEventListener("pointermove", move, options);
  hero.addEventListener("pointerleave", leave, options);
  lens.addEventListener(
    "transitionend",
    () => {
      if (lens.style.opacity === "0") stop();
    },
    options
  );
  return () => {
    stop();
    io.disconnect();
    events.abort();
  };
}

export default function HeroInteractions({
  children,
  ...props
}: ComponentProps<"section">) {
  const lens = useRef<HTMLDivElement>(null);
  useEffect(() => glass(lens.current!.parentElement!, lens.current!), []);
  return (
    <section {...props}>
      {children}
      <div className="lens" aria-hidden inert ref={lens}>
        <svg width="0" height="0">
          <defs>
            <filter
              id="refract"
              x="0"
              y="0"
              width="100%"
              height="100%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="field"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="field"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
        <div className="refract">
          <div className="sample" />
        </div>
        <span className="mist" />
        <span className="shine" />
      </div>
    </section>
  );
}
