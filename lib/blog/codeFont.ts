import { Fira_Code } from "next/font/google";

/**
 * Code in a post (blocks and inline) is set in Fira Code, ligatures on, at
 * Shashwat's pick on 2026-12-19. It is loaded only by the routes that render
 * posts (the post page and /dev/blog-kit), which put `codeFont.variable` on
 * the article; everything else keeps IBM Plex Mono, code heads included.
 * One variable-weight file, so the 400 text and 500 tokens share it.
 */
export const codeFont = Fira_Code({
  subsets: ["latin"],
  variable: "--font-code",
  display: "swap",
});
