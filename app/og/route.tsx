import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { glyph, glyphAccent } from "@/lib/glyph";

export const runtime = "nodejs";

// The wordmark is exported on transparency because Satori cannot apply the
// intro's SVG displacement filter to text.
async function readAssets() {
  const [dmRegular, dmSemiBold, ink, flight] = await Promise.all([
    readFile(join(process.cwd(), "public/fonts/DMSans-Regular.woff")),
    readFile(join(process.cwd(), "public/fonts/DMSans-SemiBold.woff")),
    readFile(join(process.cwd(), "public/og/wordmark-ink.png")),
    readFile(join(process.cwd(), "public/og/flight.jpg")),
  ]);
  return {
    dmRegular,
    dmSemiBold,
    onInk: `data:image/png;base64,${ink.toString("base64")}`,
    flightSrc: `data:image/jpeg;base64,${flight.toString("base64")}`,
  };
}

let assets: ReturnType<typeof readAssets> | undefined;

function clamp(value: string, max: number) {
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed.length <= max) return trimmed;
  // Cut back to the last word boundary. Slicing at the character limit ended
  // real summaries on fragments like "with built-in rate limiting an…", which
  // reads as a rendering fault rather than as an abbreviation. The fallback
  // covers a single token longer than the limit, which has no boundary to
  // retreat to.
  const cut = trimmed.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

// Satori can wrap long tokens past lineClamp. Give each line its own
// non-wrapping box and split long titles at the most balanced word break.
function titleLines(title: string) {
  if (title.length <= 20) return [title];
  const middle = Math.min(24, Math.floor(title.length / 2));
  const before = title.lastIndexOf(" ", middle);
  const after = title.indexOf(" ", middle);
  const split = after > 0 && after <= 26 && (before < 0 || after - middle < middle - before)
    ? after
    : before;
  if (split <= 0) return [title];
  return [title.slice(0, split), title.slice(split + 1)];
}

/**
 * A post's glyph, the same pattern as `PostGlyph` from the same hash. Satori
 * has no CSS variables, so the colours are literals: paper white dots on the
 * card's dark gradient and the dark theme's spearmint for the accent.
 */
const DOT = 14;
const DOT_GAP = 8;

function GlyphMark({ slug }: { slug: string }) {
  const dots = glyph(slug);
  const accent = glyphAccent(slug);
  return (
    <div style={{ display: "flex", flexDirection: "column", marginBottom: 24 }}>
      {[0, 1, 2].map((row) => (
        <div key={row} style={{ display: "flex", marginTop: row ? DOT_GAP : 0 }}>
          {[0, 1, 2].map((col) => {
            const i = row * 3 + col;
            return (
              <div
                key={col}
                style={{
                  width: DOT,
                  height: DOT,
                  marginLeft: col ? DOT_GAP : 0,
                  borderRadius: DOT / 2,
                  backgroundColor:
                    i === accent ? "#22c7ad" : dots[i] ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.18)",
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

const singleLine = {
  width: 820,
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
} as const;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = clamp(searchParams.get("title") || "", 90) || "Shashwat Tripathi";
  const subtitle = clamp(searchParams.get("subtitle") || "", 160);
  const meta = clamp(searchParams.get("meta") || "", 48);
  const glyphSlug = (searchParams.get("glyph") || "").slice(0, 120);
  const { dmRegular, dmSemiBold, onInk, flightSrc } = await (assets ??= readAssets());
  const lines = titleLines(title);
  const longest = Math.max(...lines.map(line => line.length));
  const size = Math.max(44, Math.min(64, Math.floor(1460 / longest)));
  const detail = subtitle.length > 52 && meta ? meta : subtitle || meta;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          width: 1200,
          height: 630,
          padding: "0 64px 54px",
          color: "#fff",
          fontFamily: "DM Sans",
          backgroundColor: "#999",
          overflow: "hidden",
        }}
      >
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1200,
          height: 630,
          backgroundImage: `url(${flightSrc})`,
          backgroundSize: "cover",
        }} />
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1200,
          height: 630,
          background: "linear-gradient(180deg, rgba(10,10,10,0) 52%, rgba(10,10,10,0.65) 79%, rgba(10,10,10,0.86) 100%)",
        }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          {glyphSlug ? <GlyphMark slug={glyphSlug} /> : null}
          {lines.map((line, index) => (
            <div key={index} style={{
              ...singleLine,
              fontWeight: 600,
              fontSize: size,
              letterSpacing: -size * 0.05,
              lineHeight: 1.08,
            }}>
              {line}
            </div>
          ))}
          {lines.length === 1 && detail ? (
            <div style={{
              ...singleLine,
              marginTop: 12,
              fontSize: 28,
              color: "#e5e5e5",
              letterSpacing: -0.5,
            }}>
              {detail}
            </div>
          ) : null}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori uses embedded images */}
        <img alt="" src={onInk} width={154} height={33} style={{ marginBottom: 6 }} />
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "DM Sans", data: dmRegular, weight: 400, style: "normal" },
        { name: "DM Sans", data: dmSemiBold, weight: 600, style: "normal" },
      ],
      headers: {
        "cache-control": "public, immutable, no-transform, max-age=604800",
      },
    }
  );
}
