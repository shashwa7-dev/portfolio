#!/usr/bin/env bash
# Mechanical invariants for the portfolio simplification.
# Spec: docs/superpowers/specs/2026-08-11-portfolio-simplification-design.md
# Usage: ./scripts/verify-simplification.sh
# Exit 0 = all checks pass.

set -uo pipefail
cd "$(dirname "$0")/.."

# Preflight. Without this, running from the wrong directory makes every
# count check find zero matches and report PASS. A gate that goes green
# when it cannot find the source tree is worse than no gate at all.
for required in package.json app components lib tailwind.config.ts; do
  if [ ! -e "$required" ]; then
    printf '\033[31mABORT\033[0m  not at the repo root: %s is missing (cwd: %s)\n' \
      "$required" "$(pwd)" >&2
    exit 2
  fi
done

FAILED=0

# count <label> <expected-count> <grep-args...>
count() {
  local id="$1" label="$2" want="$3"; shift 3
  local got
  got=$("$@" 2>/dev/null | wc -l | tr -d ' ')
  if [ "$got" = "$want" ]; then
    printf '  \033[32mPASS\033[0m  %s  %s\n' "$id" "$label"
  else
    printf '  \033[31mFAIL\033[0m  %s  %s (expected %s, got %s)\n' "$id" "$label" "$want" "$got"
    FAILED=1
  fi
}

# absent <id> <label> <path>
absent() {
  local id="$1" label="$2" path="$3"
  if [ ! -e "$path" ]; then
    printf '  \033[32mPASS\033[0m  %s  %s\n' "$id" "$label"
  else
    printf '  \033[31mFAIL\033[0m  %s  %s (%s still exists)\n' "$id" "$label" "$path"
    FAILED=1
  fi
}

SRC=(app components lib)

echo ""
echo "Typography"
count C01 "no arbitrary text-[Npx]"      0 grep -rEoh "text-\[[0-9.]+px\]" --include=*.tsx app components
count C02 "no arbitrary tracking-[Nem]"  0 grep -rEoh "tracking-\[[0-9.]+em\]|tracking-(wide|wider|widest)\b" --include=*.tsx app components
# Instrument Serif is the section titles' face and nothing else (Shashwat,
# 2026-12-22): it reaches the page through `type-section` in app/globals.css.
# So no component asks for it, and the old mixed heading styles stay gone.
count C03 "font-serif only through type-section" 0 grep -rEoh "[\" ]font-serif|work-(title|name|label|item)|article-heading" --include=*.tsx --include=*.ts app components
count C04 "no Inter/Fraunces/JetBrains"  0 grep -rEoh "Fraunces|font-inter|JetBrains_Mono" --include=*.ts --include=*.tsx app lib tailwind.config.ts

echo ""
echo "Motion"
count C05 "no transition-all"            0 grep -rEoh "transition-all" --include=*.tsx --include=*.css app components
count C06 "no tw-animate keyframes"      0 grep -rEoh "animate-in|animate-out|fade-in-0|zoom-in-95" --include=*.tsx app components
count C07 "single TooltipProvider"       1 grep -rEl "<TooltipProvider" --include=*.tsx app components
count C08 "no whileInView"               0 grep -rEoh "whileInView" --include=*.tsx app components
count C09 "orphaned motion tokens gone"  0 grep -rEoh "ease\.expo|ease\.modal|spring\.soft|spring\.pop|duration\.ambient|duration\.draw|wordCycle|stagger\.section" --include=*.ts --include=*.tsx app components lib

echo ""
echo "Deleted surfaces"
absent C10 "/motion route gone"          app/motion
absent C10 "/motion components gone"     components/motion
absent C11 "/design route gone"          app/design
absent C11 "/skills route gone"          app/skills
absent C11 "skillsData gone"             lib/skillsData.ts
absent C12 "transitions-dev skill gone"  .claude/skills/transitions-dev
count C13 "no dead component imports"    0 grep -rEoh "components/(Marquee|CurrentState|NFT|AvatarWithThemeSwitch|WorkListItem|BottomFadeMask|CurrentTime|AnimatedBackground|HeroTitle)|layout/(Divider|Reveal)|common/Accordion|common/Marquee|ui/CardNav" --include=*.tsx --include=*.ts app components lib
absent C13 "CardNav gone"                components/ui/CardNav

echo ""
echo "Palette"
count C14 "no indigo hue in tokens"      0 grep -rEoh "24[12] [0-9]+%|--accent: *24" app/globals.css

echo ""
echo "Minimal home"
absent C16 "Rails component gone"        components/layout/Rails.tsx
count C17 "Rails not rendered"           0 grep -rEoh "<Rails" --include=*.tsx app components
# C18: the Candy theme is gone. Catches its variant, selector, tokens, flag,
# module and the sticker/tilt helper classes; allows the Vice Hunt "Candy
# gator", the card's sticker drawing code and "sticker" in prose comments.
count C18 "Candy theme removed"          0 grep -rnIE 'candy:|\[data-theme="candy"\]|--candy-|--sticker-|CANDY_[A-Z_]+ *=|lib/candy|\btilt-(md-)?[a-i]\b' app components lib tailwind.config.ts
count C18 "no Candy sticker classes"      0 grep -rnIE --include=*.tsx '"([^"]* )?sticker(-sm|-flat|-hover)?( [^"]*)?"' app components
count C19 "no section numbering"        0 grep -rEoh "HOMEPAGE_SECTION_TOTAL|number=\\{?\"0[0-9]\"" --include=*.tsx --include=*.ts app components lib
absent C19 "sections constant gone"     lib/sections.ts
count C20 "no band gutters or tick"      0 grep -rEoh "band-gutters|band-tick|--dot-gap|var\\(--gutter\\)" --include=*.tsx --include=*.ts --include=*.css app components lib
absent C21 "PageBand gone"               components/layout/PageBand.tsx
absent C21 "Band gone"                   components/layout/Band.tsx
absent C21 "BandLabel gone"              components/layout/BandLabel.tsx
# C22: the Diwali avatar is deleted (2026-12-10, homepage rebuild phase 1).
absent C22 "Diwali components gone"     components/diwali
absent C22 "Diwali lib gone"            lib/diwali
absent C22 "Diwali flag gone"           lib/diwali.ts
count C22 "no Diwali references"        0 grep -rEoh "DIWALI_ENABLED|diwali" --include=*.tsx --include=*.ts --include=*.css app components lib
# C23: GTA 6 mode is deleted (2026-12-10); Vice Hunt lives on at /vice-hunt.
absent C23 "GTA6 components gone"       components/gta6
absent C23 "GTA6 lib gone"              lib/gta6
absent C23 "GTA6 flag gone"             lib/gta6.ts
count C23 "no GTA6 mode references"     0 grep -rEoh "GTA6_ENABLED|VICE_HUNT_ENABLED|GtaMode|FooterPalm|data-mod|wanted-meter|components/gta6|lib/gta6" --include=*.tsx --include=*.ts --include=*.css app components lib games
# C24: Vice Hunt survives the GTA 6 removal.
count C24 "Vice Hunt route kept"        1 grep -l "ViceHuntRoute" app/vice-hunt/page.tsx
echo ""
echo "Button"
# C26: the CTA look lives in components/ui/button.tsx and the .btn-tactile
# block in app/globals.css. Arbitrary values in the Button mean stock shadcn
# classes crept back; a lucide iconLibrary lets the shadcn CLI pull lucide in.
count C26 "no arbitrary values in Button" 0 grep -rEoh "text-\[|rounded-\[|scale-\[|ring-\[" components/ui/button.tsx
count C26 "shadcn CLI not on lucide"      0 grep -rEoh '"iconLibrary": "lucide"' components.json
# C27: every CTA listed in the tactile button spec renders through the Button,
# and no caller squeezes its height back out with h-fit.
CTA_FILES=(components/home/SayHi.tsx app/swoopy/page.tsx app/cv/page.tsx components/common/CopyMarkdown.tsx app/not-found.tsx components/home/GetInTouch.tsx)
count C27 "CTAs use the Button"           0 grep -L "components/ui/button" "${CTA_FILES[@]}"
count C27 "no size overrides on LinkCTA"  0 grep -rEoh "<LinkCTA[^>]*h-fit" --include=*.tsx app components
# C28: the CTAs and stack pills are painted by the --surface-* recipe; the
# earlier tactile bevel and drop tokens must not come back beside it.
count C28 "surface paint replaced the tactile bevel" 0 grep -rEoh -- "--tactile-(bevel|drop)" app components
# C29: the homepage's background brand mark is gone; the badge carries the brand.
absent C29 "BrandBackdrop gone"          components/common/BrandBackdrop.tsx
absent C29 "BrandBackdropFill gone"      components/common/BrandBackdropFill.tsx
count C29 "no backdrop references"       0 grep -rEoh "BrandBackdrop|brand-backdrop|--duration-backdrop" --include=*.tsx --include=*.ts --include=*.css app components lib
# C30: the site nav is a pill; the notch's side layers and slanted edge fills stay out
# (the --dock-edge colour token stays, so a match must not follow a hyphen).
count C30 "the notch dock is gone"       0 grep -rEoh "dock-layer|(^|[^-])dock-edge" --include=*.tsx --include=*.ts --include=*.css app components lib

# C31: the spinning hero photo is deleted (2026-12-10, homepage rebuild phase 1).
absent C31 "SpinAvatar gone"            components/common/SpinAvatar.tsx
absent C31 "spin sound gone"            components/common/spinSound.ts
absent C31 "Goggles gone"               components/common/Goggles.tsx
absent C31 "AvatarHover gone"           components/AvatarHover.tsx
absent C31 "spin clip gone"             public/video/spin-me-round.webm
absent C31 "spin clip mp4 gone"         public/video/spin-me-round.mp4
absent C31 "scold audio gone"           public/audio/mat-kar-lala.mp3
count C31 "no spinner references"       0 grep -rEoh "SpinAvatar|spinSound|Goggles|AvatarHover|status-ring|spin-clip|goggles|Spin the photo" --include=*.tsx --include=*.ts --include=*.css app components lib

# C32: the hero phrase cycle is deleted (2026-12-10, homepage rebuild phase 1).
absent C32 "HeroPhrase gone"            components/common/HeroPhrase.tsx
absent C32 "hero phrases gone"          lib/heroPhrases.ts
count C32 "no phrase cycle references"  0 grep -rEoh "HeroPhrase|HERO_PHRASES|phraseSwapVariants|phraseWordVariants|phraseStart|phraseHold|duration-phrase" --include=*.tsx --include=*.ts --include=*.css app components lib

# C33: the old hero and its satellites are deleted (2026-12-10, homepage rebuild
# phase 2); the grid hero in components/home/ replaced them.
absent C33 "About gone"                 components/About.tsx
absent C33 "StatsTicker gone"           components/common/StatsTicker.tsx
absent C33 "LocalTime gone"             components/LocalTime.tsx
absent C33 "LaunchNudge gone"           components/LaunchNudge.tsx
absent C33 "CardNudge gone"             components/CardNudge.tsx
absent C33 "Closing gone"               components/Closing.tsx
count C33 "no old hero references"      0 grep -rEoh "data-badge-line|starter-pack-hang|tickerStats" --include=*.tsx --include=*.ts --include=*.css app components lib

# C34: the homepage and the footer use spearmint (--signal), not amber.
count C34 "spearmint on the homepage"   0 grep -rEoh "amber-|#b45309|--amber" components/home components/Footer.tsx components/common/MarginNote.tsx components/starter-pack app/page.tsx

# C35: the grid stays on the homepage. Outside components/home/ and
# app/page.tsx, no .tsx or .ts file uses the hero or row classes or names a
# module in components/home/ (the footer reads lib/homepage/content.ts
# instead). Matched on the quoted module specifier itself, so it catches
# `from "..."`, a side-effect `import "..."`, `import("...")`, a specifier on
# its own line in a multi-line import, and `@/components/home` with or
# without the slash. A specifier has no spaces, so a comment that names
# those files (as components/starter-pack/StarterPack.tsx does), even after
# an apostrophe, does not trip it.
c35() {
  grep -rlE --include='*.tsx' --include='*.ts' \
    -e 'home-hero|home-row' \
    -e "[\"']([^\"'[:space:]]*components/home|(\\.\\.?/)+home)[/\"']" \
    app components | grep -vE '^(components/home/|app/page\.tsx$)'
}
count C35 "grid stays on the homepage"  0 c35

# C36: the homepage hologram and its baked foil are deleted (2026-12-12, intro
# plan Task 7). lib/starter-pack/holo.ts, the badge's foil, stays: none of the
# pattern's names matches it. Two tests and this file spell the removed names
# (to assert them gone), so only they are left out of the grep.
absent C36 "Hologram gone"              components/home/Hologram.tsx
absent C36 "lib/holo gone"              lib/holo.ts
absent C36 "lib/holo test gone"         lib/holo.test.ts
absent C36 "lib/holoSoft gone"          lib/holoSoft.ts
absent C36 "lib/holoSoft test gone"     lib/holoSoft.test.ts
absent C36 "holo render script gone"    scripts/render-holo-soft.ts
absent C36 "baked foil gone"            public/home/holo-soft.webp
count C36 "no hologram references"      0 grep -rnE --exclude=tokens.test.ts --exclude=grid.test.ts --exclude=verify-simplification.sh "Hologram|holoSoft|holo-soft|home-holo|home-contact-link|holo-drift|holoDrift|ease\.drift|--ease-drift|render-holo-soft" app components lib scripts package.json

# C37: the first screen's old cells and rule cells stay gone (the intro plan).
count C37 "no old cells or rule cells"  0 grep -rnE --exclude=grid.test.ts "data-rule|data-cell=\"(contact|tag|gap-left|gap-mid|stats)\"" app components lib

# C38: posts and the blog kit paint with the site's tokens (spec
# docs/superpowers/specs/2026-12-18-blog-kit-design.md, section 9; the
# blog-kit skill). No literal colour and no text-[Npx] in a post, in
# components/blog or in lib/blog. A colour literal is a hex value used as
# paint: right after a quote, `=` or `:` (an attribute or a CSS declaration).
# So anchors (`(#bad)`, `href="#add"`), issue numbers ("PR #123") and inline
# code (`#fff`) are not colours (an anchor href is cut out first), and fenced code in a post is skipped, since a
# post about CSS may show one. grep -o reports each occurrence, so a colour
# on a line that also holds an anchor is still caught. Tests are left out:
# they may spell a colour to assert it absent. The other post rules (no bare
# <Image>, no text diagrams, captioned stills) are lib/blog/posts.test.ts's.
C38_PAINT="([\"'=]|:[[:space:]]*)#([[:xdigit:]]{8}|[[:xdigit:]]{6}|[[:xdigit:]]{4}|[[:xdigit:]]{3})\\b|text-\\[[0-9.]+px\\]"
c38() {
  {
    awk 'FNR==1{f=0} /^[[:space:]]*(```|~~~)/{f=!f; next} !f{print FILENAME":"FNR":"$0}' app/blogs/posts/*.mdx
    grep -rnE --include='*.ts' --include='*.tsx' --exclude='*.test.ts' "" components/blog lib/blog
  } | sed -E "s/href=[\"']#[^\"']*//g" | grep -oE "^[^:]+:[0-9]+:|$C38_PAINT" | awk '/^[^:]+:[0-9]+:$/{at=$0; next} {print at $0}'
}
count C38 "no literal colours or px sizes in posts" 0 c38

echo ""
if [ "$FAILED" = 0 ]; then
  printf '\033[32mAll checks pass.\033[0m\n\n'
else
  printf '\033[31mSome checks failed.\033[0m\n\n'
fi
exit "$FAILED"
