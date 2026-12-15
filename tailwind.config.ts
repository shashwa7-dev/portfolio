import type { Config } from "tailwindcss";
/* Tailwind v3's default fallback stacks, written out. They used to come from
   `tailwindcss/defaultTheme`, which v4 no longer ships. */
const SANS = ["ui-sans-serif", "system-ui", "sans-serif", '"Apple Color Emoji"', '"Segoe UI Emoji"', '"Segoe UI Symbol"', '"Noto Color Emoji"'];
const MONO = ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", '"Liberation Mono"', '"Courier New"', "monospace"];

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    // Some lib files hold class names as literal strings
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      animation: {
        blink: "blink 1s step-end infinite",
        "marquee-left": "marquee-left var(--duration, 40s) linear infinite",
        "marquee-up": "marquee-up var(--duration, 40s) linear infinite",
        "loading-bar": "loading-bar 1.2s ease-in-out infinite",
        "tooltip-in": "tooltip-in var(--duration-fast) var(--ease-out)",
        "tooltip-out": "tooltip-out var(--duration-fast) var(--ease-out)",
        // Timing retokenized from shadcn's hardcoded "0.2s ease-out" so the
        // accordion matches the rest of the motion system. Keep the KEYFRAMES
        // as generated: Radix Presence needs a real animationName to time the
        // unmount, so this cannot become a CSS transition.
        "accordion-down": "accordion-down var(--duration-med) var(--ease-out)",
        "accordion-up": "accordion-up var(--duration-med) var(--ease-out)",
        // Runs once per hover, not on a loop. See components/common/Shimmer.tsx
        // for why this is not ambient.
        shimmer: "shimmer var(--duration-sweep) var(--ease-out)",
        // The only loop in here, and the exception is deliberate: it reports
        // that a preview is playing, it is started by a press, and it stops on
        // its own after fifteen seconds. Reuses Tailwind's own `spin`
        // keyframes at a speed a record actually turns at rather than the 1s
        // default, which reads as a loading spinner.
        "spin-record": "spin 4s linear infinite",
      },
      keyframes: {
        "loading-bar": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(300%)" },
        },
        "marquee-left": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(calc(-100% - var(--gap)))" },
        },
        "marquee-up": {
          from: { transform: "translateY(0)" },
          to: { transform: "translateY(calc(-100% - var(--gap)))" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        "tooltip-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "tooltip-out": {
          from: { opacity: "1", transform: "scale(1)" },
          to: { opacity: "0", transform: "scale(0.96)" },
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        // Travels a full width past each edge so the sheen enters and leaves
        // completely, rather than appearing and vanishing inside the surface.
        // Animates `translate`, not `transform`: Shimmer parks the sheen with
        // `-translate-x-full`, which Tailwind 4 writes to `translate`. With
        // `transform` here the two added up, so the sweep ran -200% to 0% and
        // stopped on top of the surface before snapping away.
        shimmer: {
          from: { translate: "-100% 0" },
          to: { translate: "100% 0" },
        },
      },
      container: {
        center: true,
        screens: {
          "2xl": "920px",
        },
      },
      screens: {
        "-2xl": { max: "1535px" },
        "-xl": { max: "1279px" },
        "-lg": { max: "1023px" },
        "-md": { max: "767px" },
        "-sm": { max: "639px" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", ...SANS],
        mono: ["var(--font-mono)", ...MONO],
        // Labels: dot-matrix Doto, pinned heavy so the dots read at 10px. Code stays mono.
        label: [["var(--font-label)", ...MONO].join(", "), { fontVariationSettings: '"wght" 900, "ROND" 100' }],
        // Homepage grid: Doto 900 for stat numerals and section titles, no ROND.
        dot: [["var(--font-label)", ...MONO].join(", "), { fontVariationSettings: '"wght" 900' }],
      },
      // Shared by the Reading homepage, content routes and MDX.
      maxWidth: { reading: "704px" },
      spacing: {
        gutter: "clamp(18px, 3vw, 32px)",
        page: "clamp(34px, 4.9vw, 70px)",
        section: "clamp(64px, 7.4vw, 100px)",
        heading: "clamp(22px, 2vw, 28px)",
        entry: "clamp(18px, 2vw, 24px)",
        caption: "2px",
        // Long-form pages keep a tighter rhythm than homepage sections.
        article: "2.5rem",
        paragraph: "0.875rem",
        "after-heading": "0.75rem",
      },
      fontSize: {
        reading: ['0.875rem', { lineHeight: '1.5rem' }],
        '2xs': ['0.625rem',  { lineHeight: '1.4' }],   // 10px, mono labels
        xs:    ['0.75rem', { lineHeight: '1.45' }],    // 12px
        sm:    ['0.8125rem', { lineHeight: '1.55' }],  // 13px
        base:  ['clamp(0.875rem, 1.1vw, 0.9375rem)', { lineHeight: '1.45' }],
        lg:    ['clamp(0.9375rem, 1.3vw, 1.0625rem)', { lineHeight: '1.55' }],
        xl:    ['1.25rem',   { lineHeight: '1.4' }],   // 20px
        '2xl': ['1.5rem',    { lineHeight: '1.25' }],  // 24px
        '3xl': ['1.875rem',  { lineHeight: '1.15' }],  // 30px
        '4xl': ['2.25rem',   { lineHeight: '1.08' }],  // 36px
        // Homepage grid scale: phones clamp with the screen, desktop is fixed (app/globals.css).
        meta:    ['var(--fs-meta)',    { lineHeight: '1.4' }],
        ui:      ['var(--fs-ui)',      { lineHeight: '1.4' }],
        body:    ['var(--fs-body)',    { lineHeight: '1.5' }],
        row:     ['var(--fs-row)',     { lineHeight: '1.3' }],
        title:   ['var(--fs-title)',   { lineHeight: '1' }],
        numeral: ['var(--fs-numeral)', { lineHeight: '1' }],
      },
      letterSpacing: {
        label:   '0.1em',
        normal:  '0',
        tight:   '-0.02em',
        tighter: '-0.03em',
        wordmark: '-0.045em',
      },
      transitionTimingFunction: {
        // Overrides Tailwind's stock `ease-out` on purpose: this curve is
        // the single sanctioned UI easing (lib/motionVariants.ts `ease.out`),
        // so `ease-out` should mean OUR curve everywhere, not the browser default.
        out: "var(--ease-out)",
      },
      transitionDuration: {
        fast: "var(--duration-fast)",
        base: "var(--duration-base)",
        med:  "var(--duration-med)",
        slow: "var(--duration-slow)",
        curtain: "var(--duration-curtain)",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        /* The only default-palette colour in use, pinned to its Tailwind 3
           values. v4 redrew its palette in oklch, which moved the
           availability dot's green a few points. */
        emerald: { 400: "#34d399", 500: "#10b981" },
        signal: "var(--signal)",
        line: { DEFAULT: "var(--line)", soft: "var(--line-soft)" },
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        good: "hsl(var(--good))",
        caution: "hsl(var(--caution))",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        elevated: "hsl(var(--elevated))",
        subtle: "hsl(var(--subtle))",
        "border-strong": "hsl(var(--border-strong))",
        "accent-hover": "hsl(var(--accent-hover))",
      },
    },
  },
  // tailwindcss-animate re-registers the `duration` and `ease` utilities via
  // matchUtilities, mapping them to animationDuration/animationTimingFunction
  // instead of Tailwind's core transitionDuration/transitionTimingFunction.
  // That silently zeroed out every `ease-[--ease-out]` and
  // duration class built on the --duration-* tokens (see final-fix-report.md,
  // Tier 1). None of its animate-in/out utilities are used here: the four
  // `animate-*` classes in play (blink, loading-bar, tooltip-in/out,
  // accordion-down/up) all come from this file's own theme.extend.animation.
  plugins: [],
};

export default config;
