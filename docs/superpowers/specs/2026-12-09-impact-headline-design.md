# Impact as a result headline

Date: 2026-12-09. Branch: `home-cleanup`. A small change, on top of `2026-12-09-org-page-trim-design.md`.

## Why

After the org page trim, each diary entry ends on "**Impact.** sentence" at body size, which Shashwat finds too weak for the entry's payoff.

## Approaches

Shown in the visual companion on 2026-12-09: today's lead-in; **1. result headline (picked by Shashwat)**; 2. Impact in the feature grid's two columns; 3. a pull quote with an ink rule; 4. a soft grey panel.

## Design

1. `TDiaryEntry` keeps `impact` (now the short result, the headline) and gains `impactDetail?: string` (the supporting sentence). Facts do not change, only how each sentence is split, so `data/agent-memory.md` is untouched.
2. `DiaryEntry` renders, when `impact` is set: the "Impact" label in the dot face (`font-label text-xs uppercase tracking-label text-subtle`, the existing `Label` component), then `impact` as `text-lg font-medium text-foreground` with `text-wrap: balance`, then `impactDetail` (when set) as `text-sm text-muted-foreground`. Stacked with small gaps, a little more space above it than between the features. No border, fill or rule.
3. The markdown rendition (`app/work/[org]/markdown/route.ts`) prints `**Impact.** <impact> <impactDetail>`.
4. A data test: every `impact` is at most 90 characters, so it stays a headline.

## Copy (to confirm)

| Entry | Headline (`impact`) | Detail (`impactDetail`) |
|---|---|---|
| Sloosh | A second product on the same packages, without a fork. | Sloosh-only behaviour sits behind optional hooks, and ShopOS runs unchanged. |
| Spacelab | A pipeline built once runs across an entire catalog. | The same engine powers enterprise catalog runs in ShopOS and every one-click tool in Sloosh. |
| ShopOS | Enterprise review used by 8 accounts, including Celio, Bear House and Holy Drip. | Built on Next.js 16 and React 19, with a design system on Base UI and Tailwind v4. |
| PlayAI | Five shipped products, from the 2024 landing page to the 2026 Hub. | Across AI chat, DeFi, node infrastructure, tokens and hardware. |
| Coinbase × Polygon NFT | 1M+ users reached and 100K NFTs minted in the first 24 hours. | none |
| Polygon Copilot | Launched by Polygon as its AI-powered guide to Polygon and Web3. | none |
| NFT Wrapped 2022 | 250+ wraps generated and 100+ NFTs minted within 24 hours of launch. | none |
| Dehidden Quest | 2,000+ conference attendees engaged. | none |

Cope Studio's internship has no impact and shows none.

## Calls made by Claude

The 90-character cap; the split points above; `Label` reused for the label; balance wrapping on the headline.
